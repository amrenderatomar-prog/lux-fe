import { Pagination, Popover, Select, Table, Spin, Modal } from 'antd';
import BorderCard from '../../components/ui/BorderCard';
import { STATUS_COLOR } from '../../lib/tableConstent';
import Search from 'antd/es/transfer/search';
import filtersIcon from '../../../src/assets/icons/filters_icon.svg';
import downloadIcon from '../../../src/assets/icons/download_icon.svg';
import { useState } from 'react';
import FileUploadModal from '../../components/Modals/FileUploadModal';
import {
    useBulkDeleteShippingRatesMutation,
    useDeleteShipingRateDataMutation,
    useExportShippingRateCSVMutation,
    useGetShippingRateListQuery,
} from './shippingApi';
import DotsThreeOutlineVertical from '../../assets/icons/DotsThreeOutlineVertical.svg';
import { errorNotification, successNotification } from '../../components/Modals/notifications';
import { useCSVDownloader } from '../../hooks/useCSVDownloader';
import { Button, Typography } from '../../components/common';
import { TableRenderer } from '../../components/common/TableRenderer';
import { Recentfilter } from '../../components/RecentFIlter';
const ShippingRateManagement = () => {
    const [isDeleteAllVisible, setIsDeleteAllVisible] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [filters, setFilters] = useState({});
    const [isFilterShow, setIsFilterShow] = useState(false);
    const [deleteShipingRateData, { isLoading: isDeletingSingle }] =
        useDeleteShipingRateDataMutation();

    const [bulkDeleteShippingRates, { isLoading: isDeletingBulk }] =
        useBulkDeleteShippingRatesMutation();
    const [recentFilter, setRecentFilter] = useState(null);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [downloadShippingRateCSVFormat] = useExportShippingRateCSVMutation();
    const { downloadCSV, isDownloading } = useCSVDownloader({
        fetchExport: () => downloadShippingRateCSVFormat(),
        successMessage: 'Shipping rate list downloaded successfully.',
        errorMessage: 'Failed to download shipping rate list.',
    });
    const { data, isError, isLoading, refetch } = useGetShippingRateListQuery({
        page: page,
        pageSize: pageSize,
        ...filters,
    });

    const totalItems = !isError ? data?.data?.totalItems : 0;

    const startIndex = (page - 1) * pageSize + 1;
    const endIndex = Math.min(page * pageSize, totalItems);

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = () => {
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };
    const handleChange = (value) => {
        setPageSize(value);
    };

    // const handleDeleteAll = async () => {
    //     try {
    //         await deleteAllShippingRates().unwrap();

    //         successNotification('All records deleted successfully');
    //         setIsDeleteAllVisible(false);
    //         refetch();
    //     } catch (err) {
    //         errorNotification(err?.data?.message || 'Failed to delete all records');
    //     }
    // };

    const handleDelete = async (id) => {
        try {
            const res = await deleteShipingRateData(id).unwrap();
            // console.log('Delete Id:', id);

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

    const handleBulkDelete = async () => {
        if (selectedRowKeys.length === 0) {
            return errorNotification('Please select at least one record');
        }

        try {
            const res = await bulkDeleteShippingRates(selectedRowKeys).unwrap();

            successNotification(res?.message || 'Selected records deleted');

            setSelectedRowKeys([]);

            refetch();
        } catch (err) {
            errorNotification(err?.data?.message || 'Bulk delete failed');
        }
    };

    // action content
    const actionContent = (record) => (
        <div>
            <button
                disabled={isDeletingSingle}
                onClick={() => handleDelete(record?.id)}
                className="cursor-pointer text-sm font-medium hover:bg-bg p-1"
            >
                Delete
            </button>
        </div>
    );
    const columns = [
        {
            align: 'center',
            title: TableRenderer({ data: 'Country of Origin', isHeader: true }),
            dataIndex: 'countryOfOrigin',
            key: 'countryOfOrigin',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Destination', isHeader: true }),
            dataIndex: 'destination',
            key: 'destination',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Weight Slabs (kg)', isHeader: true }),
            dataIndex: 'weightSlab',
            key: 'weightSlab',
            sorter: (a, b) => parseFloat(a.weightSlab) - parseFloat(b.weightSlab),
            defaultSortOrder: 'ascend',
            sortDirections: ['ascend', 'descend'],
        },
        // {
        //     align: 'center',
        //     title: TableRenderer({ data: 'Membership Type', isHeader: true }),
        //     dataIndex: 'membershipType',
        //     key: 'membershipType',
        //     render: (status) => (
        //         <div
        //             className={`${STATUS_COLOR[status]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
        //         >
        //             {status}
        //         </div>
        //     ),
        // },
        {
            align: 'center',
            title: TableRenderer({ data: 'Carrier', isHeader: true }),
            dataIndex: 'carrier',
            key: 'carrier',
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
            title: TableRenderer({ data: 'Price (INR)', isHeader: true }),
            dataIndex: 'priceINR',
            key: 'priceINR',
        },
        {
            align: 'center',
            title: TableRenderer({ data: 'Price (USD)', isHeader: true }),
            dataIndex: 'priceUSD',
            key: 'priceUSD',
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

    const closeFilter = () => {
        setIsFilterShow(false);
    };

    const handleFilterApply = (filterData) => {
        setFilters(
            Object.fromEntries(Object.entries(filterData).filter(([_, value]) => value != null)),
        );
        setRecentFilter(filterData);
        setPage(1);
    };

    const filtersData = [
        {
            label: 'Membership Type',
            key: 'membershipType',
            options: [
                { label: 'Free', value: 'Free' },
                { label: 'Premium', value: 'Premium' },
            ],
        },
    ];

    return (
        <div className="p-6 bg-white min-md:pt-20">
            <BorderCard>
                <div className="flex items-center justify-between">
                    <Typography
                        variant="h3"
                        type="b3"
                        className="!text-black-500"
                    >
                        Shipping Rate List
                    </Typography>
                    <div className="flex items-center gap-4 text-xs">
                        <div className="relative">
                            {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" placeholder="Search" /> */}
                        </div>
                        {/* filters
                        <Button
                            className="border-[1px] border-gray-50  rounded-lg flex gap-1 size-10 cursor-pointer p-3 text-lightGray"
                            type="secondary"
                            onClick={() => setIsFilterShow(true)}
                        >
                            <img
                                src={filtersIcon}
                                alt="filters icon"
                            />
                        </Button> */}
                        <div>
                            <Button
                                className="border-[1px] border-gray-50  rounded-lg flex gap-1 size-10 cursor-pointer p-3 text-lightGray"
                                type="secondary"
                                onClick={downloadCSV}
                            >
                                <img
                                    src={downloadIcon}
                                    alt="filters icon"
                                    className="h-6 w-6 m-3"
                                />
                            </Button>
                        </div>

                        <Button
                            className="border-[1px] border-gray-50  rounded-lg flex gap-1  cursor-pointer p-3 text-lightGray"
                            type="secondary"
                            onClick={showModal}
                        >
                            <h3 className="text-xs text-lightGray cursor-pointer">Upload .CSV</h3>
                            <img
                                src={downloadIcon}
                                alt="filters icon"
                                className="h-6 w-6 rotate-180"
                            />
                        </Button>
                        {selectedRowKeys.length > 0 && (
                            <Button
                                onClick={handleBulkDelete}
                                loading={isDeletingBulk}
                                className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-lg px-4 py-2 transition-colors duration-200"
                            >
                                Delete Selected ({selectedRowKeys.length})
                            </Button>
                        )}
                    </div>
                </div>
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
                {!isError && (
                    <>
                        <Table
                            colSpan={3}
                            rowSelection={rowSelection}
                            dataSource={data?.data?.data || []}
                            columns={columns}
                            pagination={false}
                            rowKey="id"
                            className="w-full custom-table custom-header-height border border-stroke items-center rounded-lg"
                            bordered={false}
                            rowHoverable={true}
                            rowClassName="text-lightGray font-semibold text-sm cursor-pointer"
                            scroll={{ x: true }}
                            onRow={(record, rowIndex) => ({
                                onClick: () => handleRowClick(record, rowIndex),
                            })}
                        />
                        <div className="flex align-middle justify-between p-6">
                            <div className="text-lightGray text-xs">
                                Showing {startIndex}-{endIndex} of {totalItems}
                            </div>
                            {/* <Pagination desfaultCurrent={6} total={500} /> */}
                            <div>
                                <Pagination
                                    current={page}
                                    pageSize={pageSize}
                                    align={'center'}
                                    defaultCurrent={1}
                                    total={totalItems}
                                    showSizeChanger={false}
                                    onChange={(page, _) => {
                                        setPage(page);
                                    }}
                                />
                            </div>
                            <div className="flex items-center">
                                <div className="pr-4 text-lightGray text-xs">Rows Per Page</div>
                                <Select
                                    value={pageSize}
                                    onChange={handleChange}
                                >
                                    <Option value={10}>10</Option>
                                    <Option value={20}>20</Option>
                                    <Option value={50}>50</Option>
                                    <Option value={100}>100</Option>
                                </Select>
                            </div>
                        </div>
                    </>
                )}
            </BorderCard>
            
            <FileUploadModal
                isOpen={isModalOpen}
                onClose={handleCancel}
                handleOk={handleOk}
                handleCancel={handleCancel}
                refetch={refetch}
                // onUpload,
            />
            {isDownloading && (
                <div className="fixed inset-0 bg-opacity-30 flex items-center justify-center z-50">
                    <Spin size="large" />
                </div>
            )}
        </div>
    );
};
export default ShippingRateManagement;
