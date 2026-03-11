import searchIcon from '../../../src/assets/icons/search_icon.svg';
import downloadIcon from '../../../src/assets/icons/download_icon.svg';
import filtersIcon from '../../../src/assets/icons/filters_icon.svg';
import { Spin, Table } from 'antd';
import { STATUS_COLOR } from '../../lib/tableConstent';
import { useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import FiltersComponent from '../../components/ui/FiltersComponent';
import {
    useExportUsersCSVMutation,
    useGetUsersListQuery,
    useUpdateAccountStatusMutation,
} from './feature/userManagementApi';
import CommonPagination from '../../components/ui/Pagination';
import { debounce } from 'lodash';
import { PAGE_SIZE } from '../../constants/constants';
import InfoIcon from '../../assets/icons/InfoIcon.svg';
import VerifiedIcon from '../../assets/icons/VerifiedIcon.svg';
import styled from 'styled-components';
import useOutsideClick from '../../hooks/useOutsideClick';
import { useCSVDownloader } from '../../hooks/useCSVDownloader';
import { Typography } from '../../components/common/Typography/Typography';
import { CustomSearch } from '../../components/common/CustomInput';
import { TableRenderer } from '../../components/common/TableRenderer';
import { Recentfilter } from '../../components/RecentFIlter';

const UserManagement = () => {
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(PAGE_SIZE);
    const [isFilterShow, setIsFilterShow] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filters, setFilters] = useState({});
    const [recentFilter, setRecentFilter] = useState(null);
    const [openActionMenu, setOpenActionMenu] = useState(null); // user id of open menu
    const actionMenuRef = useRef(null);
    useOutsideClick(actionMenuRef, () => setOpenActionMenu(null));
    const [updateAccountStatus] = useUpdateAccountStatusMutation();
    const [downloadCSVFormat] = useExportUsersCSVMutation();
    const { downloadCSV, isDownloading } = useCSVDownloader({
        fetchExport: () => downloadCSVFormat({ search: debouncedSearch }),
        successMessage: 'Users list downloaded successfully.',
        errorMessage: 'Failed to download users list.',
    });
    // const StyledTable = styled((props) => <Table {...props} />)`
    //     // Header styling - force background color
    //     && .ant-table-thead > tr > th {
    //         background-color: #f2f3f3 !important;
    //         background: #f2f3f3 !important;
    //     }

    //     // Override any default Antd header background
    //     && .ant-table-thead {
    //         background-color: #f2f3f3 !important;
    //         background: #f2f3f3 !important;
    //     }

    //     // Add left border only to first column
    //     && .ant-table-thead > tr > th:first-child,
    //     && .ant-table-tbody > tr > td:first-child {
    //         border-left: 1px solid #d9d9d9;
    //     }

    //     // Add right border only to last column
    //     && .ant-table-thead > tr > th:last-child,
    //     && .ant-table-tbody > tr > td:last-child {
    //         border-right: 1px solid #d9d9d9;
    //     }

    //     // Remove any existing column borders
    //     && .ant-table-thead > tr > th,
    //     && .ant-table-tbody > tr > td {
    //         border-left: none;
    //         border-right: none;
    //     }

    //     // Hover effect for body rows
    //     && tbody > tr:hover > td {
    //         color: rgba(0, 0, 0, 1);
    //         font-weight: 600;
    //     }
    // `;
    //
    const ACCOUNT_STATUS = {
        ACTIVE: 'active',
        SUSPENDED: 'suspended',
    };

    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setCurrentPage(1);
            setDebouncedSearch(value);
        }, 500),
        [],
    );

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchValue(value);
        debouncedSearchHandler(value);
    };

    // Use debounced value in the query
    const {
        data: userList,
        isLoading,
        isError,
        refetch,
    } = useGetUsersListQuery({
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch.replace(/^u-/i, ''),
        ...filters,
    });

    const columns = [
        {
            title: TableRenderer({ data: 'User ID', isHeader: true }),
            dataIndex: 'id',
            key: 'id',
            render: (id) => `U-${id}`,
        },
        {
            title: TableRenderer({ data: 'Full Name', isHeader: true }),
            dataIndex: 'fullName',
            key: 'fullName',
        },
        {
            title: TableRenderer({ data: 'Email', isHeader: true }),
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: TableRenderer({ data: 'Phone Number', isHeader: true }),
            dataIndex: 'phoneNumber',
            key: 'phoneNumber',
        },
        {
            title: TableRenderer({ data: 'KYC', isHeader: true }),
            dataIndex: 'isKycDone',
            key: 'isKycDone',
            render: (kyc) =>
                kyc == 'Pending' ? (
                    <div className="font-semibold text-sm text-primaryDark bg-[#FBE7A1] rounded-sm py-[2px] px-[6px] flex w-fit gap-1 items-center">
                        KYC Pending{' '}
                        <img src={InfoIcon} alt="InfoIcon" />
                    </div>
                ) : (
                    <div className="font-semibold text-sm text-lightGray flex w-fit gap-1 items-center">
                        Verified{' '}
                        <img src={VerifiedIcon} alt="Verified Icon" />
                    </div>
                ),
        },
        {
            title: TableRenderer({ data: 'Membership Type', isHeader: true }),
            dataIndex: 'userMemberships',
            key: 'userMemberships',
            render: (membership) => (
                <div
                    className={`${STATUS_COLOR[membership]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center`}
                >
                    {membership}
                </div>
            ),
        },
        {
            title: TableRenderer({ data: 'Total Orders', isHeader: true }),
            dataIndex: 'parcelCount',
            key: 'parcelCount',
        },
        {
            title: TableRenderer({ data: 'Account Status', isHeader: true }),
            dataIndex: 'accountStatus',
            key: 'accountStatus',
            render: (status) => (
                <div
                    className={`${STATUS_COLOR[status]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit capitalize`}
                >
                    {status}
                </div>
            ),
        },
        {
            title: TableRenderer({ data: 'Actions', isHeader: true }),
            dataIndex: 'actions',
            key: 'actions',
            render: (_text, record) => (
                <div className="relative" style={{ minWidth: 40 }}>
                    <div
                        className="text-xl cursor-pointer px-2 py-1 hover:bg-gray-100 rounded flex items-center justify-center"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleActionMenuClick(e, record.id);
                        }}
                    >
                        &#8942;
                    </div>
                    {openActionMenu === record.id && (
                        <div
                            ref={actionMenuRef}
                            className="absolute z-10 right-0 top-8 bg-white border border-stroke rounded shadow-md min-w-[100px]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {record.accountStatus === ACCOUNT_STATUS.SUSPENDED && (
                                <button
                                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => handleAction(ACCOUNT_STATUS.ACTIVE, record.id)}
                                >
                                    Active
                                </button>
                            )}
                            {record.accountStatus === ACCOUNT_STATUS.ACTIVE && (
                                <button
                                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                    onClick={() =>
                                        handleAction(ACCOUNT_STATUS.SUSPENDED, record.id)
                                    }
                                >
                                    Suspend
                                </button>
                            )}
                        </div>
                    )}
                </div>
            ),
        },
    ];
    

    const filtersData = [
        // {
        //   label: 'Sort By',     
        //   key: 'sort',          
        //   options: [
        //     { label: 'Name', value: 'fullName' },
        //     { label: 'Total Orders', value: 'totalOrders' },
        //     { label: 'Last Login', value: 'createdAt' },
        //   ]
        // },
        {
          label: 'KYC',
          key: 'kycStatus',
          options: [
            { label: 'Verified', value: 'success' },
            { label: 'KYC Pending', value: 'pending' },
          ]
        },
        {
          label: 'Membership Type',
          key: 'membershipType',
          options: [
            { label: 'Free', value: 'free' },
            { label: 'Premium', value: 'paid' },
          ]
        },
        {
          label: 'Account Status',
          key: 'accountStatus',
          options: [
            { label: 'Suspended', value: 'suspended' },
            { label: 'Active', value: 'active' },
          ]
        },
      ];
      

    const usersData =
        userList?.data?.users?.length > 0
            ? userList?.data?.users?.map((user) => ({
                  id: user?.id,
                  fullName: user?.fullName,
                  email: user?.email,
                  phoneNumber: user?.phoneNumber,
                  isKycDone: user?.kycStatus.charAt(0).toUpperCase() + user?.kycStatus?.slice(1),
                  userMemberships:
                      user?.userMemberships?.length > 0
                          ? user?.userMemberships[0]?.membership?.membershipType === 'paid'
                              ? 'Premium'
                              : 'Free'
                          : 'Free',
                  parcelCount: user?.parcelCount,
                  accountStatus: user?.accountStatus,
              }))
            : [];

    const handleRowClick = (record, rowIndex) => {
        const userId = record?.id;

        navigate(`/admin/user-management/userDetails/${userId}`);
    };

    const closeFilter = () => {
        setIsFilterShow(false);
    };

    const handleFilterApply = (filterData) => {
        setFilters(Object.fromEntries(
            Object.entries(filterData).filter(([_, value]) => value != null)
          ));
        setRecentFilter(filterData);
        setCurrentPage(1);
    };

    const handleActionMenuClick = (e, userId) => {
        e.stopPropagation();
        setOpenActionMenu(openActionMenu === userId ? null : userId);
    };

    const handleAction = (action, userId) => {
        updateAccountStatus({ userId, accountStatus: action });
        setOpenActionMenu(null);
        refetch();
    };

    return (
        <div className="px-6 pt-4 bg-white pb-8 min-md:pt-20">
            {/* header */}
            {/* <CommonHeader /> */}
            {/* search and filters */}
            <div className="flex justify-between ">
                <Typography
                    variant='h3'
                    type='b2'
                    className="text-sm !text-primaryDark !font-semibold">
                    User List
                </Typography>
                <div className="flex gap-2 text-lightGray text-xs">
                    {/* search */}
                    {/* <div className="border-[1px] border-stroke rounded-lg flex gap-1 p-3 cursor-pointer">
                        <img
                            src={searchIcon}
                            alt="search icon"
                        />
                        <input
                            value={searchValue}
                            onChange={handleSearchChange}
                            type="text"
                            placeholder="Search"
                            className="outline-none"
                        />
                    </div> */}
                    <CustomSearch onChange={handleSearchChange} value={searchValue} />
                    {/* download */}
                    <div
                        className="border-[1px] border-stroke rounded-lg flex gap-1 p-3 cursor-pointer"
                        onClick={downloadCSV}
                    >
                        <Typography
                            variant='h6'
                            type='b4'
                            className="!text-lightGray !font-normal">
                            Download CSV
                        </Typography>
                        <img
                            src={downloadIcon}
                            alt="download icon"
                        />
                    </div>
                    {/* filters */}
                    <div
                        onClick={() => setIsFilterShow(true)}
                        className="border-[1px] border-stroke rounded-lg flex gap-1 p-3 cursor-pointer"
                    >
                        <Typography
                            variant='h6'
                            type='b4'
                            className="!text-lightGray !font-normal">
                            Filters
                        </Typography>
                        <img
                            src={filtersIcon}
                            alt="filters icon"
                        />
                    </div>
                </div>
            </div>

            {/* recent filters */}
            <div className="mt-2 mb-4 text-lightGray text-xs flex gap-4 items-center">
                <Typography
                    variant="h6"
                    type="b4"
                    className=" !text-gray-800 !font-normal"
                >
                    Recent Filter:
                </Typography>
                <div className="flex gap-2">
                    {recentFilter ? Recentfilter(recentFilter) : <p>No recent filter</p>}
                </div>
            </div>

            {/* user list table */}
            <div className="mb-6 ">
                <Table
                    dataSource={usersData}
                    columns={columns}
                    pagination={false}
                    rowKey="id"
                    className="custom-table border border-gray-50 rounded-lg"
                    rowHoverable={true}
                    rowClassName="!text-gray-800 !font-semibold text-sm cursor-pointer"
                    // scroll={{ x: true }}
                    onRow={(record, rowIndex) => ({
                        onClick: (e) => {
                            // Prevent opening user details if action menu is open for this row
                            if (openActionMenu === record.id) return;
                            handleRowClick(record, rowIndex);
                        },
                    })}
                />
            </div>
            <CommonPagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
                totalItems={userList?.data?.pagination?.totalItems}
            />

            {/* filters component */}
            <FiltersComponent
                closeFilter={closeFilter}
                filters={filtersData}
                showFilter={isFilterShow}
                onApply={handleFilterApply}
                initialValues={filters}
            />
            {isDownloading && (
                <div className="fixed inset-0 bg-opacity-30 flex items-center justify-center z-50">
                    <Spin size="large" />
                </div>
            )}
        </div>
    );
};

export default UserManagement;
