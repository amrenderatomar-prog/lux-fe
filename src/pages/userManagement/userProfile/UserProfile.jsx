import BorderCard from '../../../components/ui/BorderCard';
import searchIcon from '../../../assets/icons/search_icon.svg';
import ArrowRight from '../../../assets/icons/ArrowRight.svg';
import filtersIcon from '../../../assets/icons/filters_icon.svg';
import UserProfileCard from '../../../components/ui/UserProfileCard';
import { Menu, Table } from 'antd';
import { STATUS_COLOR } from '../../../lib/tableConstent';
import MembershipDetails from '../../../components/ui/MembershipDetails';
import { useParams } from 'react-router-dom';
import { useGetUserByIdQuery, useGetUserParcelByIdQuery } from '../feature/userManagementApi';
import formatDate from '../../../services/helper';
import { Dropdown } from 'antd';
import DotsThreeOutlineVertical from '../../../assets/icons/DotsThreeOutlineVertical.svg';
import { useUpdateUserKycStatusMutation } from '../feature/userManagementApi';
import {
    useGetFinanceQuery,
    useGetInviocesQuery,
} from '../../dashboard/financeAndPayments/FinanceAPI';
import { useCallback, useMemo, useState } from 'react';
import { debounce } from 'lodash';
import { useEffect } from 'react';

const UserProfile = () => {
    const params = useParams();
    const userId = params.userId;
    const [search, setSearch] = useState('');
    const { data: usersData, isLoading, isError } = useGetUserByIdQuery(userId);
    const { data: parcelData, refetch: refetchParcelData } = useGetUserParcelByIdQuery({
        userId,
        search,
    });

    // PRODUCTION FIX: Find active membership with priority (paid > free)
    const activePaidMembership = usersData?.data?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'paid'
    );
    const userMembership = activePaidMembership || usersData?.data?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'free'
    );
    
    const [updateKycStatus, { isLoading: isKycUpdating }] = useUpdateUserKycStatusMutation();

    function combineParcelData(standaloneParcels = [], combinedParcel = []) {
        const combinedParcelsData = combinedParcel?.map((parcel) => ({
            parcelId: parcel.parcelId || '-',
            combinedParcelId: parcel.combinedParcelId,
            status: parcel.status || 'pending',
            trackingNo: parcel.trackingNumber,
            totalCost:
                parcel?.orders?.reduce(
                    (acc, order) => acc + (Number(order?.totalAmount) || 0),
                    0,
                ) || 0,
        }));

        const standaloneParcelsData = standaloneParcels?.map((parcel) => ({
            parcelId: parcel.parcelId || '-',
            combinedParcelId: '-',
            status: parcel.shipmentStatus || parcel.status || null,
            trackingNo: parcel.trackingNumber || null,
            totalCost:
                parcel?.orders?.reduce(
                    (acc, order) => acc + (Number(order?.totalAmount) || 0),
                    0,
                ) || 0,
        }));

        return [...combinedParcelsData, ...standaloneParcelsData];
    }

    const debouncedSearch = useMemo(
        () =>
            debounce((value) => {
                refetchParcelData(); // uses latest `search` value from state
            }, 500),
        [],
    );

    // 2. Handle change and trigger debounce
    const handleInputChange = (value) => {
        setSearch(value);
        debouncedSearch(value);
    };

    const {
        data: financeRes,
        isLoading: financeLoading,
        error: financeError,
    } = useGetFinanceQuery({
        page: 1,
        pageSize: 10,
        transactionType: 'all',
        search: debouncedSearch,
    });

    const { data: paymentsData } = useGetInviocesQuery({ userId });

    const filteredParcels = combineParcelData(
        parcelData?.data?.standaloneParcels,
        parcelData?.data?.combinedParcels,
    );

    // parcel table
    const columns = [
        {
            align: 'center',
            title: 'Parcel ID',
            dataIndex: 'parcelId',
            key: 'id',
            render: (id) => `${id}`,
        },
        {
            align: 'center',
            title: 'Combined Parcel ID',
            dataIndex: 'combinedParcelId',
            key: 'combinedParcelId',
            render: (id) => `${id}`,
        },
        {
            align: 'center',
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <div
                    className={'flex justify-center'} // Remove w-fit
                >
                    <div
                        className={`${STATUS_COLOR[status]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                    >
                        {status}
                    </div>
                </div>
            ),
        },
        {
            align: 'center',
            title: 'Tracking No.',
            dataIndex: 'trackingNo',
            key: 'trackingNo',
        },
        {
            align: 'center',
            title: 'Total Cost',
            dataIndex: 'totalCost',
            key: 'totalCost',
        },
    ];

    // payment table
    const PaymentColumns = [
        {
            title: 'InvoiceId',
            dataIndex: 'invoiceId',
            align: 'center',
            key: 'id',
        },
        {
            title: 'Amount',
            dataIndex: 'invoiceAmount',
            align: 'center',
            key: 'invoiceAmount',
            render: (amt) =>
                amt
                    ? new Intl.NumberFormat('en-IN', {
                        style: 'currency',
                        currency: 'INR',
                    }).format(amt)
                    : '-',
        },
        // {
        //     title: 'Action',
        //     dataIndex: 'action',
        //     align: 'center',
        //     key: 'action',
        //     render: () => (
        //         <img
        //             src={ArrowRight}
        //             alt="Details"
        //         />
        //     ),
        // },
    ];

    const menu = () => (
        <Menu>
            {usersData?.data?.isKycDone !== true && (
                <Menu.Item
                    key="approveKyc"
                    onClick={() => updateKycStatus({ userId, kycStatus: 'success' })}
                    disabled={isKycUpdating}
                >
                    {isKycUpdating ? 'Approving...' : 'Approve KYC'}
                </Menu.Item>
            )}
        </Menu>
    );
    const actionsDropdown = (
        <Dropdown
            overlay={menu}
            trigger={['click']}
        >
            <button className="flex gap-2 border border-stroke rounded px-3 py-2 text-xs font-medium bg-white hover:bg-gray-50">
                Actions
                <img
                    src={DotsThreeOutlineVertical}
                    alt="bell icon"
                />
            </button>
        </Dropdown>
    );
    return (
        <div className="px-6 pt-4 bg-white h-[calc(100vh)] max-sm:h-fit overflow-y-auto min-md:pt-20">
            <div className="flex gap-x-4">
                <div className=" w-[70%] gap-y-4 flex flex-col">
                    <BorderCard className="!p-0">
                        <UserProfileCard
                            name={usersData?.data?.fullName || 'N/A'}
                            email={usersData?.data?.email || 'N/A'}
                            phone={usersData?.data?.phoneNumber || 'N/A'}
                            isPremium={(() => {
                                // PRODUCTION FIX: Find active paid membership (prioritize paid over free)
                                const activePaidMembership = usersData?.data?.userMemberships?.find(
                                    um => um.isActive && um.membership?.membershipType === 'paid'
                                );
                                return activePaidMembership ? true : false;
                            })()}
                            totalOrders={usersData?.data?.parcels?.length || 0}
                            signupDate={formatDate(usersData?.data?.createdAt)}
                            isKycVerified={usersData?.data?.isKycDone}
                            profileImage={usersData?.data?.profileImage}
                            alternateDoc={encodeURI(usersData?.data?.alternateDoc) || ''}
                            actionsDropdown={actionsDropdown}
                            phoneCode={usersData?.data?.phoneCode}
                        />
                    </BorderCard>
                    <div>
                        <BorderCard>
                            <div>
                                <div className=" flex justify-between items-center pb-4">
                                    <div className=" text-primaryDark text-sm font-semibold">
                                        Parcel History
                                    </div>
                                    <div className=" flex gap-x-2 items-center">
                                        <div className="border-[1px] border-stroke rounded-lg flex gap-1 p-3 cursor-pointer">
                                            <img
                                                src={searchIcon}
                                                alt="search icon"
                                            />
                                            <input
                                                value={search}
                                                onChange={(e) => handleInputChange(e.target.value)}
                                                type="text"
                                                placeholder="Search"
                                                className="outline-none"
                                            />
                                        </div>
                                        {/* <button className=" text-lightGray text-xs flex items-center border border-stroke rounded-lg p-3">
                                            Filter
                                            <span>
                                                <img
                                                    className=" ml-1"
                                                    src={filtersIcon}
                                                    alt="filters icon"
                                                />
                                            </span>
                                        </button> */}
                                    </div>
                                </div>
                                {/* <-------------------------- List -------------------------> */}
                                <div className="w-full">
                                    <Table
                                        colSpan={3}
                                        dataSource={filteredParcels || []}
                                        columns={columns}
                                        pagination={false}
                                        rowKey="id"
                                        className="w-full custom-table custom-header-height  border border-stroke items-center rounded-lg payment-table "
                                        bordered={false}
                                        rowHoverable={false}
                                        rowClassName="text-lightGray font-semibold text-sm cursor-pointer"
                                    // scroll={{ x: true, y: 300 }}
                                    />
                                </div>
                            </div>
                        </BorderCard>
                    </div>
                </div>
                <div className=" w-[30%] gap-y-4 flex flex-col">
                    <BorderCard>

                        <MembershipDetails
                            userData={usersData}
                            membershipType={
                                userMembership?.membership?.membershipType === 'paid'
                                    ? 'Premium'
                                    : 'Free'
                            }
                            membershipTier={userMembership?.membership?.type}
                            billingCycle={
                                userMembership?.membership?.membershipType === 'paid'
                                    ? userMembership?.billingCycle
                                    : '-'
                            }
                            subscriptionDate={
                                userMembership?.membership?.membershipType === 'paid'
                                    ? formatDate(userMembership?.startDate)
                                    : '-'
                            }
                            expiryDate={
                                userMembership?.membership?.membershipType === 'paid'
                                    ? formatDate(userMembership?.endDate)
                                    : '-'
                            }
                            benefits={userMembership?.membership?.benefits || []}
                        />
                    </BorderCard>
                    <BorderCard className="">
                        <div className="flex flex-col">
                            <div className="text-primaryDark font-semibold text-sm pb-4">
                                Payment & Billing
                            </div>
                            {financeLoading ? (
                                <p className="p-6 text-center">Loading transactions…</p>
                            ) : financeError ? (
                                <p className="p-6 text-center text-red-600">
                                    Error loading transactions
                                </p>
                            ) : (
                                <Table
                                    dataSource={paymentsData?.data?.invoices}
                                    columns={PaymentColumns}
                                    pagination={false}
                                    className="h-full"
                                    rowKey="key"
                                    bordered={true}
                                    rowClassName="text-lightGray font-semibold text-sm cursor-pointer"
                                    scroll={{ y: 320, x: 'max-content' }}
                                />
                            )}
                        </div>
                    </BorderCard>
                </div>
            </div>
        </div>
    );
};
export default UserProfile;
