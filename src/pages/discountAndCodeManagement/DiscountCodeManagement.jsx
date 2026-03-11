import { Popover, Table } from 'antd';
import BorderCard from '../../components/ui/BorderCard';
import { STATUS_COLOR } from '../../lib/tableConstent';
import Search from 'antd/es/transfer/search';
import filtersIcon from '../../../src/assets/icons/filters_icon.svg';
import downloadIcon from '../../../src/assets/icons/download_icon.svg';
import { useCallback, useState } from 'react';
import DiscountCodeForm from '../../components/Modals/DiscountCodeForm';
import PlusIcon from '../../assets/icons/parcel-management/PlusIcon.svg';

import {
    useDeleteDiscountMutation,
    useGetDiscountsQuery,
    useExportDiscountsCSVMutation,
} from './feature/discountAndCodeManagementApi';
import DotsThreeOutlineVertical from '../../assets/icons/DotsThreeOutlineVertical.svg';
import formatDate from '../../services/helper';
import { errorNotification, successNotification } from '../../components/Modals/notifications';
import { PAGE_SIZE } from '../../constants/constants';
import { debounce } from 'lodash';
import CommonPagination from '../../components/ui/Pagination';
import { downloadCSV } from '../../services/helper';
import FiltersComponent from '../../components/ui/FiltersComponent';
import { Button, Typography } from '../../components/common';
import { TableRenderer } from '../../components/common/TableRenderer';
import { CustomSearch } from '../../components/common/CustomInput';
import { Recentfilter } from '../../components/RecentFIlter';

const DiscountCodeManagement = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDiscount, setSelectedDiscount] = useState({});
    const [deleteDiscount, { isDeleting }] = useDeleteDiscountMutation();
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(PAGE_SIZE);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const [filters, setFilters] = useState({});
    const [isFilterShow, setIsFilterShow] = useState(false);
    const {
        data: discountsList,
        error,
        isLoading,
        refetch,
    } = useGetDiscountsQuery({
        params: {
            id: 0,
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            ...filters,
        },
    });
    const [exportDiscountsCSV, { isLoading: isExporting }] = useExportDiscountsCSVMutation();
    const [recentFilter, setRecentFilter] = useState(null)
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

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = () => {
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setSelectedDiscount({});
    };

    // action content
    const actionContent = (record) => (
        <div>
            <p
                onClick={() => {
                    setSelectedDiscount(record);
                    showModal();
                }}
                className="cursor-pointer text-sm font-medium hover:bg-bg p-1"
            >
                Edit
            </p>
            <button
                disabled={isDeleting}
                onClick={() => handleDelete(record?.id)}
                className="cursor-pointer text-sm font-medium hover:bg-bg p-1"
            >
                Delete
            </button>
        </div>
    );

    // delete discount function
    const handleDelete = async (id) => {
        try {
            const res = await deleteDiscount(id).unwrap();
            successNotification(res?.message || 'Discount deleted successfully');
            res?.message && refetch();
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            console.error('discount API error:', err);
            errorNotification(errorMsg);
        }
    };

    const closeFilter = () => {
        setIsFilterShow(false);
    };

    const handleFilterApply = (filterData) => {
        setFilters(
            Object.fromEntries(Object.entries(filterData).filter(([_, value]) => value != null)),
        );
        setRecentFilter(filterData)
        setCurrentPage(1);
    };

    // CSV Download Handler
    const handleDownloadCSV = async () => {
        try {
            const params = {
                page: currentPage,
                limit: pageSize,
                search: debouncedSearch,
            };
            const response = await exportDiscountsCSV(params).unwrap();
            const url = response?.data?.downloadUrl || response?.downloadUrl;
            downloadCSV(url, 'discounts.csv');
        } catch (error) {
            alert('Failed to download discounts CSV');
        }
    };

    // TABLE DATA
    const columns = [
        {
            align: 'center',
            title: TableRenderer({ data: 'Discount Code', isHeader: true }),
            dataIndex: 'discountCode',
            key: 'discountCode',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Discount Type', isHeader: true }),
            dataIndex: 'discountType',
            key: 'discountType',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Discount Value', isHeader: true }),
            dataIndex: 'discountValue',
            key: 'discountValue',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Applicable To', isHeader: true }),
            dataIndex: 'applicableTo',
            key: 'applicableTo',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Usage Limit', isHeader: true }),
            dataIndex: 'usageLimit',
            key: 'usageLimit',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Redemption Count', isHeader: true }),
            dataIndex: 'redemptionCount',
            key: 'redemptionCount',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Expiry Date', isHeader: true }),
            dataIndex: 'expiryDate',
            key: 'expiryDate',
            render: (expiryDate) => <div>{formatDate(expiryDate)}</div>,
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Status', isHeader: true }),
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <div
                    className={`${STATUS_COLOR[status]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                >
                    {status}
                </div>
            ),
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Actions', isHeader: true }),
            dataIndex: 'actions',
            key: 'actions',
            render: (_, record) => (
                <div>
                    <Popover content={actionContent(record)}>
                        <img
                            src={DotsThreeOutlineVertical}
                            alt="DotsThreeOutlineVertical"
                        />
                    </Popover>
                </div>
            ),
        },
    ];

    const usersData =
        discountsList?.data?.data?.length > 0
            ? discountsList?.data?.data?.map((discount) => ({
                discountCode: discount?.discountCode,
                discountType: discount?.discountType,
                discountValue: `${discount?.discountType === "Percentage"
                        ? `${discount?.discountValue}%`
                        : `${discount?.currencyType === "USD" ? "$" : "₹"}${discount?.discountValue}`
                    }`, status: discount?.status,
                applicableTo: discount?.applicableTo,
                redemptionCount: discount?.redemptionCount,
                expiryDate: discount?.expiryDate,
                usageLimit: discount?.usageLimit,
                actions: '',
                id: discount?.id,
                minimumOrderValue: discount?.minimumOrderValue,
                maximumDiscountCap: discount?.maximumDiscountCap,
                userRestrictions: discount?.userRestrictions,
            }))
            : [];

    const filtersData = [
        {
            label: 'Status',
            key: 'status',
            options: [
                { label: 'Expired', value: 'Expired' },
                { label: 'Active', value: 'Active' },
            ],
        },
        {
            label: 'Discount Type',
            key: 'discountType',
            options: [
                { label: 'Percentage', value: 'Percentage' },
                { label: 'Fixed Amount', value: 'Fixed Amount' },
                { label: 'Free Shipping', value: 'Free Shipping' },
            ],
        },
        {
            label: 'Applicable To',
            key: 'applicableTo',
            options: [
                { label: 'Shipping', value: 'Shipping' },
                { label: 'Membership', value: 'Membership' },
            ],
        },
    ];

    return (
        <div className="p-6 bg-white h-full max-sm:h-fit min-md:pt-20">
            <BorderCard>
                <div className="space-y-4">
                    {/* Updated header and search section */}
                    <div className="flex items-center justify-between">
                        <Typography
                            variant="h3"
                            type="b3"
                            className="!text-black-500"
                        >
                            Discount Code List
                        </Typography>
                        <div className="flex items-center gap-4 text-xs">
                            <div className="relative">
                                {/* <Search
                            value={searchValue}
                            onChange={handleSearchChange}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
                            placeholder="Search"
                        /> */}
                                <CustomSearch
                                    value={searchValue}
                                    onChange={handleSearchChange}
                                />
                            </div>
                            {/* filters */}
                            <Button
                                type="secondary"
                                variant="outline"
                                className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-lightGray"
                                onClick={() => setIsFilterShow(true)}
                            >
                                <Typography
                                    variant="h6"
                                    type="b3"
                                >
                                    Filters
                                </Typography>
                                <img
                                    src={filtersIcon}
                                    alt="filters icon"
                                />
                            </Button>
                            <div>
                                <Button
                                    type="secondary"
                                    variant="outline"
                                    className="rounded-lg border-[1px] border-stroke flex items-center justify-center size-10 cursor-pointer"
                                    onClick={() => {
                                        handleDownloadCSV();
                                    }}
                                    disabled={isExporting}
                                >
                                    <img
                                        src={downloadIcon}
                                        alt="filters icon"
                                        className="h-6 w-6 m-3"
                                    />
                                    {isExporting && <span className="ml-2">Downloading...</span>}
                                </Button>
                            </div>
                            <Button
                                onClick={() => {
                                    showModal();
                                }}
                                variant="outline"
                                className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-white bg-primaryDark"
                            >
                                <Typography
                                    variant="h6"
                                    type="b4"
                                    className=" !text-white !font-normal"
                                >
                                    Create New Discount Code
                                </Typography>
                                <img
                                    src={PlusIcon}
                                    alt=""
                                    className="px-1"
                                />
                            </Button>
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
                </div>
                <div className="overflow-x-auto">
                    <Table
                        colSpan={3}
                        dataSource={usersData}
                        columns={columns}
                        pagination={false}
                        rowKey="id"
                        className="w-full custom-table custom-header-height border border-stroke items-center rounded-lg"
                        bordered={false}
                        rowHoverable={false}
                        rowClassName="text-lightGray font-semibold text-sm cursor-pointer "
                        scroll={{ x: 'max-content' }}
                        // onRow={(record, rowIndex) => ({
                        //     onClick: () => handleRowClick(record, rowIndex),
                        // })}
                    />
                    <FiltersComponent
                        closeFilter={closeFilter}
                        filters={filtersData}
                        showFilter={isFilterShow}
                        onApply={handleFilterApply}
                        initialValues={filters}
                    />
                </div>
                <CommonPagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageSize={pageSize}
                    setPageSize={setPageSize}
                    totalItems={discountsList?.data?.pagination?.total}
                />
            </BorderCard>
            <DiscountCodeForm
                isModalOpen={isModalOpen}
                showModal={showModal}
                handleOk={handleOk}
                handleCancel={handleCancel}
                discountData={selectedDiscount}
            />
        </div>
    );
};
export default DiscountCodeManagement;
