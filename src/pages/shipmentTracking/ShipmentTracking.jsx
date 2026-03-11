import { useCallback, useState } from 'react';
import InfoCard from '../../components/ui/InfoCard';
import BorderCard from '../../components/ui/BorderCard';
import { Pagination, Select, Table } from 'antd';
import { STATUS_COLOR } from '../../lib/tableConstent';
import Search from 'antd/es/transfer/search';
import filtersIcon from '../../../src/assets/icons/filters_icon.svg';
import downloadIcon from '../../../src/assets/icons/download_icon.svg';
import NewTrackingEntry from '../../components/Modals/NewTrackingEntry';
import ShipmentDetailsModal from '../../components/Modals/ShipmentDetailsModal';
import { useGetShippmentTrackingQuery, useGetShipmentKpiQuery } from './shipmentTrackingApi';
import { useGetCsvDownloadQuery } from './shipmentTrackingApi';
import { MoreOutlined } from '@ant-design/icons';
import { downloadCSV } from '../../services/helper';
import FiltersComponent from '../../components/ui/FiltersComponent';
import { Button } from '../../components/common';
import { debounce } from 'lodash';
import { Typography } from '../../components/common';
import PlusIcon from '../../assets/icons/parcel-management/PlusIcon.svg';
import { TableRenderer } from '../../components/common/TableRenderer';
import { CustomSearch } from '../../components/common/CustomInput';
import { Recentfilter } from '../../components/RecentFIlter';

const ShipmentTracking = () => {
    const [selectedRangeId, setSelectedRangeId] = useState(1);
    const [selectedType, setSelectedType] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filters, setFilters] = useState({});
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isFilterShow, setIsFilterShow] = useState(false);
    const [selectedShipment, setSelectedShipment] = useState(null);
    const [isShipmentDetails, setIsShipmentDetails] = useState(false);
    const {
        data: kpiRes,
        isLoading: kpiLoading,
        isError: kpiError,
    } = useGetShipmentKpiQuery({
        range: ['30d', '60d', '1y', '2y'][selectedRangeId - 1],
    });
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [recentFilter, setRecentFilter] = useState(null);
    const {
        data: shipmentTrackingValue,
        isLoading,
        refetch,
    } = useGetShippmentTrackingQuery({
        searchQuery: debouncedSearch,
        page,
        limit: pageSize,
        ...filters,
    });

    const { data: downloadcsvdata, isFetching: isExporting } = useGetCsvDownloadQuery();

    const pagination = shipmentTrackingValue?.data?.pagination ?? {};

    const startIndex = (page - 1) * pageSize + 1;
    const endIndex = Math.min(page * pageSize, pagination?.totalItems ?? 0);

    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setDebouncedSearch(value);
        }, 500),
        [],
    );

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchValue(value);
        debouncedSearchHandler(value);
    };

    const showSipmentDetails = (record) => {
        console.log(record);
        setSelectedShipment(record);
        setIsShipmentDetails(true);
    };

    const sipmentDetailsOk = () => {
        setIsShipmentDetails(false);
    };

    const sipmentDetailsCancel = () => {
        setIsShipmentDetails(false);
    };

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = () => {
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        refetch();
    };

    const handleDownloadCSV = () => {
        const url = downloadcsvdata?.data?.downloadUrl;
        downloadCSV(url, 'shipments.csv');
    };

    const kpi = kpiRes?.data || {};
    const cardData = [
        // {
        //     title: 'Total Active Shipments',
        //     description: 'Packages in transit',
        //     value: kpi.activeShipments ?? '-',
        //     bgColor: 'bg-[#C8E6C9]',
        // },
        {
            title: 'Out for Delivery',
            description: 'Parcels expected soon',
            value: kpi.outForDelivery ?? '-',
            bgColor: 'bg-[#B2DFDB]',
        },
        {
            title: 'Delivered Shipments',
            description: 'Completed deliveries',
            value: kpi.delivered ?? '-',
            bgColor: 'bg-[#FFD3B6]',
        },
        {
            title: 'Dispatched Shipments',
            description: 'Dispatched packages',
            value: kpi.dispatchedPending ?? '-',
            bgColor: 'bg-[#FBE7A1]',
        },
        // {
        //     title: 'Failed Deliveries',
        //     description: 'Undelivered packages',
        //     value: kpi.failedDeliveries ?? '-',
        //     bgColor: 'bg-[#FBE7A1]',
        // },
        // {
        //     title: 'Carrier API',
        //     description: 'Integration partner', value: kpi.carrierApiName || '-',
        //     bgColor: 'bg-[#FFD3B6]',
        // },
    ];
    const timePeriods = [
        { id: 1, label: 'Last 30 Days' },
        { id: 2, label: 'Last 6 Months' },
        { id: 3, label: 'Last 1 Year' },
        { id: 4, label: 'Last 2 Year' },
    ];
    const shipMentStatusMap = {
        pending: "Pending",
        in_transit: "In Transit",
        out_for_delivery: 'Out For Delivery',
        delivered: 'Delivered',
    };
    const handleSelect = (id) => {
        setSelected(id);
    };
    //
    const columns = [
        {
            title: TableRenderer({ data: 'Parcel ID', isHeader: true }),
            dataIndex: 'parcel_id',
            key: 'parcel_id',
        },
        {
            title: TableRenderer({ data: 'User Name', isHeader: true }),
            dataIndex: 'user_name',
            key: 'user_name',
        },
        {
            title: TableRenderer({ data: 'Tracking Number', isHeader: true }),
            dataIndex: 'tracking_number',
            key: 'tracking_number',
        },
        {
            title: TableRenderer({ data: 'Carrier', isHeader: true }),
            dataIndex: 'carrier',
            key: 'carrier',
        },
        {
            title: TableRenderer({ data: 'Parcel Type', isHeader: true }),
            dataIndex: 'parcel_type',
            key: 'parcel_type',
        },
        {
            title: TableRenderer({ data: 'No. of Packages', isHeader: true }),
            dataIndex: 'no_of_packages',
            key: 'no_of_packages',
        },
        {
            title: TableRenderer({ data: 'Parcel Weight', isHeader: true }),
            dataIndex: 'parcel_weight',
            key: 'parcel_weight',
        },
        {
            title: TableRenderer({ data: 'Warehouse', isHeader: true }),
            dataIndex: 'warehouse',
            key: 'warehouse',
        },
        {
            title: TableRenderer({ data: 'Storage Location', isHeader: true }),
            dataIndex: 'storage_location',
            key: 'storage_location',
        },
        {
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
        // {
        //     title: TableRenderer({ data: 'Action', isHeader: true }),
        //     dataIndex: 'action',
        //     key: 'action',
        //     render: () => (
        //         <span style={{ fontSize: 20, lineHeight: 1, cursor: 'pointer' }}>
        //             <MoreOutlined />
        //         </span>
        //     ),
        // },
    ];

    const usersData = shipmentTrackingValue?.data?.shipments?.map((shipment) => ({
        key: shipment.id,
        parcel_id: shipment.parcelId ?? shipment.combinedParcelId ?? '-',
        user_name: shipment.user?.fullName || '-',
        tracking_number: shipment.trackingNumber || '-',
        carrier: shipment?.carrier || '-',
        parcel_type: shipment.type || '-',
        no_of_packages: shipment?.combinedParcelId ? shipment?.parcelCount : 1,
        parcel_weight: shipment?.weight ? `${shipment.weight}kg` : '-',
        warehouse: shipment.warehouse?.country || '-',
        storage_location: shipment?.storeLocation || '-',
        status:
            shipment.type === 'combined'
                ? shipMentStatusMap[shipment?.shipmentStatus]
                : shipment?.shipmentStatus,
        image: shipment.parcel?.user?.profileImage || null,
    }));

    const types = [{ id: 1, label: 'Shipment Tracking' }];

    const filtersData = [
        // {
        //     label: 'Status',
        //     key: 'status',
        //     options: [
        //         { label: 'Paid', value: 'paid' },
        //         { label: 'Pending', value: 'pending' },
        //     ],
        // },
        {
            label: "Warehouse",
            key: "country",
            options: [
                { label: 'India', value: 'india' },
                { label: 'United States', value: 'United States' },
                { label: 'United Kingdom', value: 'United Kingdom' },
                { label: 'China', value: 'China' },


            ],
        },
        {
            label: 'Shipment Status',
            key: 'shipmentStatus',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'In Transit', value: 'In Transit' },
                { label: 'Out For Delivery', value: 'Out For Delivery' },
                { label: 'Delivered', value: 'Delivered' },
            ],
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
    const handleChange = (value) => {
        setPageSize(value);
    };

    return (
        <div className="space-y-6 px-6 pt-6 overflow-y-auto max-sm:h-fit bg-white pb-4 min-md:pt-20">
            <div className="grid grid-cols-3 gap-4  mb-4">
                <Typography
                    variant="h3"
                    type="b2"
                    className="!text-black-500 col-span-2"
                >
                    Summary
                </Typography>
                <div className="col-span-1 bg-bg rounded-lg p-1 flex gap-1 justify-self-end">
                    {timePeriods.map((option) => (
                        <Typography
                            type="b4"
                            variant="h5"
                            key={option.id}
                            className={`border-[1px] border-stroke text-xs cursor-pointer rounded-sm p-2 
                            ${selectedRangeId === option.id
                                    ? 'font-semibold !text-black-500 bg-white'
                                    : '!text-gray-800'
                                }`}
                            onClick={() => setSelectedRangeId(option.id)}
                        >
                            {option.label}
                        </Typography>
                    ))}
                </div>
            </div>
            <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
                {(kpiLoading ? Array(3).fill({}) : cardData).map((card, idx) => (
                    <InfoCard
                        key={idx}
                        title={card.title}
                        description={card.description}
                        value={card.value}
                        bgColor={card.bgColor}
                    />
                ))}
            </div>
            <div className="border rounded-2xl p-4 border-gray-50">
                <div className="space-y-4">
                    {/* Updated header and search section */}
                    <div className="flex items-center justify-between">
                        <Typography
                            variant="h3"
                            type="b3"
                            className="text-xl !text-black-500 font-semibold"
                        >
                            Tracking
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
                            <div
                                className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-lightGray"
                                onClick={() => setIsFilterShow(true)}
                            >
                                <Typography
                                    variant="h6"
                                    type="b4"
                                    className="!text-gray-800 !font-medium"
                                >
                                    Filters
                                </Typography>
                                <img
                                    src={filtersIcon}
                                    alt="filters icon"
                                />
                            </div>
                            <div>
                                <Button
                                    type="secondary"
                                    variant="outline"
                                    className="rounded-lg border-[1px] border-stroke flex items-center justify-center size-10 cursor-pointer"
                                    onClick={handleDownloadCSV}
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

                            {/* Need to be removed */}
                            {/* <Button
                                onClick={() => {
                                    showModal();
                                }}
                                className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-white bg-primaryDark"
                            >
                                <Typography
                                    variant="h6"
                                    type="b4"
                                    className="!text-white !font-normal"
                                >
                                    Add New Tracking Entry
                                </Typography>
                                <img
                                    src={PlusIcon}
                                    alt=""
                                    className=" px-1"
                                />
                            </Button> */}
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

                    <div className="bg-bg rounded-sm p-1  flex gap-1 justify-start mb-4">
                        {types.map((option) => (
                            <Typography
                                type="b3"
                                variant="h5"
                                key={option.id}
                                className={`py-2 px-3 text-xs cursor-pointer rounded-sm p-2 
                                    ${selectedType === option.id
                                        ? ' !font-medium !text-black-500 bg-white'
                                        : '!text-gray-800 !font-normal'
                                    }`}
                                onClick={() => handleSelectRevenue(option.id)}
                            >
                                {option.label}
                            </Typography>
                        ))}
                    </div>
                    {/* <-------------------- table --------------------------- */}
                    <div className="mb-6 overflow-x-auto">
                        <Table
                            columns={columns}
                            dataSource={usersData}
                            pagination={false}
                            rowClassName="text-lightGray font-semibold text-sm cursor-pointer"
                            scroll={{ x: 'max-content' }} // Ensures the table itself can scroll horizontally
                            onRow={(record, rowIndex) => ({
                                onClick: () => showSipmentDetails(record, rowIndex),
                            })}
                        />
                    </div>
                    {Object.keys(pagination).length && (
                        <div className="flex align-middle justify-between p-6">
                            <div className="text-lightGray text-xs">
                                Showing {startIndex}-{endIndex} of {pagination?.totalItems}
                            </div>
                            {/* <Pagination desfaultCurrent={6} total={500} /> */}
                            <div>
                                <Pagination
                                    current={page}
                                    pageSize={pageSize}
                                    align={'center'}
                                    defaultCurrent={1}
                                    total={pagination?.totalItems}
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
                    )}
                </div>
            </div>
            <NewTrackingEntry
                isModalOpen={isModalOpen}
                handleOk={handleOk}
                handleCancel={handleCancel}
            />
            <ShipmentDetailsModal
                isModalOpen={isShipmentDetails}
                handleOk={sipmentDetailsOk}
                handleCancel={sipmentDetailsCancel}
                selectedShipment={selectedShipment}
            />
            <FiltersComponent
                closeFilter={closeFilter}
                filters={filtersData}
                showFilter={isFilterShow}
                onApply={handleFilterApply}
                initialValues={filters}
            />
        </div>
    );
};
export default ShipmentTracking;
