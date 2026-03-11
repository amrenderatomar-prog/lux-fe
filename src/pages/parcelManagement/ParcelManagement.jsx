import { useCallback, useEffect, useState, useRef } from 'react';
import Search from 'antd/es/transfer/search';
import { Dropdown, Menu, Modal, Pagination, Popover, Table } from 'antd';
import { Button } from '../../components/common';
import filtersIcon from '../../../src/assets/icons/filters_icon.svg';
import { Select } from 'antd';
import downloadIcon from '../../../src/assets/icons/download_icon.svg';
import { STATUS_COLOR } from '../../lib/tableConstent';
import InfoCard from '../../components/ui/InfoCard';
import AddParcelPopup from '../../components/Modals/AddParcelPopup';
import CombineMultipleParcelPopup from '../../components/Modals/CombineMultipleParcel';
import ParcelDetailPopup from '../../components/Modals/ParcelDetailPopup';
import formatDate from '../../services/helper';
import {
    useDeleteCombinePracelMutation,
    useDeletePracelMutation,
    useGetCombineParcelListQuery,
    useGetParcelManagementQuery,
    useGetParcelsSummaryQuery,
    useExportParcelsCSVMutation,
    useGetParcelAirwayBillQuery,
} from './feature/parcelApi';
import { debounce, stubArray } from 'lodash';
import { PAGE_SIZE } from '../../constants/constants';
import NonConsolidatedParcel from '../../components/Modals/NonConsolidatedParcel';
import CommonPagination from '../../components/ui/Pagination';
import DotsThreeOutlineVertical from '../../../src/assets/icons/DotsThreeOutlineVertical.svg';
import { errorNotification, successNotification } from '../../components/Modals/notifications';
import ConsolidatePackage from '../../components/Modals/ConsolidatePackage';
import DeleteParcelModal from '../../components/Modals/DeleteParcelModal';
import FiltersComponent from '../../components/ui/FiltersComponent';

import { Typography } from '../../components/common';
import GlobeIcon from '../../assets/icons/parcel-management/globle.svg';
import ParcelIcon from '../../assets/icons/parcel-management/parcel.svg';
import { PlusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import PlusIcon from '../../assets/icons/parcel-management/PlusIcon.svg';
import { TableRenderer } from '../../components/common/TableRenderer';
import { CustomSearch } from '../../components/common/CustomInput';
import { GenerateBillModal } from '../../components/Modals/GenerateBillModal';
import { Recentfilter } from '../../components/RecentFIlter';
import OutgoingTable from './OutgoingTable';
import DeliveredTable from './DeliveredTable';
import Label from '../../components/common/Labels/Labels';
import daysLeft from '../../lib/daysLeft';
const ParcelManagement = () => {
    const [selected, setSelected] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAddParcelModalOpen, setIsAddParcelModalOpen] = useState(false);
    const [isCombineParcelModalOpen, setIsCombineParcelModalOpen] = useState(false);
    const [isParcelDetailModalOpen, setIsParcelDetailModalOpen] = useState(false);
    const [rowData, setRowData] = useState({});
    const [nonConsolidatedisParcelDetailModalOpen, setNonConsolidatedIsParcelDetailModalOpen] =
        useState(false);
    const [selectedPid, setSelectedPid] = useState(null);
    const [pageSize, setPageSize] = useState(PAGE_SIZE);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedParcelsStatus, setSelectedParcelsStatus] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [isAddConsolidatedParcelModalOpen, setIsAddConsolidatedParcelModalOpen] = useState(false);
    const [consolidatePopupData, setConsolidatePopupData] = useState({});
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedparcelData, setSelectedParcelData] = useState();
    const [filters, setFilters] = useState({});
    const [isFilterShow, setIsFilterShow] = useState(false);
    const [exportParcelsCSV, { isLoading: isExportingParcels }] = useExportParcelsCSVMutation();
    const [isGenerateBillModalOpen, setIsGenetateBillModalOpen] = useState(false);
    const [selectedParcelIdToGenerateBill, setSelectedParcelIdToGenerateBill] = useState(null);
    const [recentFilter, setRecentFilter] = useState(null);
    const {
        data: airwayBillData,
        isLoading: isGeneratingBill,
        isError: isGenerateParcelError,
        error: generateParcelError,
        refetch: refetchGenerateParcel,
    } = useGetParcelAirwayBillQuery(
        { parcelId: selectedParcelIdToGenerateBill },
        { skip: !selectedParcelIdToGenerateBill },
    );

    console.log('Generate Biill Data main', airwayBillData);

    const statusMap = {
        'Incoming': 'Incoming',
        'At Warehouse': 'At Warehouse',
        'Dispatched': 'Dispatched',
        'Delivered': 'Delivered',
        'Cancelled': 'Cancelled',
        'pending': 'Pending',
        'in transit': 'In Transit',
        'in_transit': 'In Transit',
        'In Transit': 'In Transit',
        'out_for_delivery': 'Out for Delivery',
        'out for delivery': 'Forwarded for Delivery',
        'Out For Delivery': 'Forwarded for Delivery',
        'delivered': 'Delivered',
    };
    // useEffect(() => {
    //     if (airwayBillData) {
    //       const blob = new Blob([airwayBillData], { type: 'application/pdf' });
    //       const url = URL.createObjectURL(blob);
    //       window.open(url); // or trigger download as shown below
    //     }
    //   }, [airwayBillData]);
    const status = [
        {
            id: 1,
            key: '',
            title: 'All Parcels',
        },
        {
            id: 2,
            key: 'Incoming',
            title: 'Incoming Parcels',
        },
        {
            id: 3,
            key: 'At Warehouse',
            title: 'At Warehouse',
        },
        {
            id: 4,
            key: 'pending consolidation',
            title: 'Pending Consolidation',
        },
        {
            id: 5,
            key: 'consolidate',
            title: 'Consolidated Parcels',
        },
        {
            id: 6,
            key: 'Out for Delivery',
            title: 'Outgoing Parcels',
        },
        {
            id: 7,
            key: 'Delivered',
            title: 'Delivered Parcels',
        },
        // {
        //     id: 8,
        //     key: 'Dispatched',
        //     title: 'Dispatched Parcels',
        // },
        // {
        //     id: 9,
        //     key: '',
        //     title: '',
        // },
    ];

    const filtersData = [
        // {
        //     label: 'Status',
        //     key: 'status',
        //     options: [
        //         { label: 'Incoming', value: 'Incoming' },
        //         { label: 'At Warehouse', value: 'At Warehouse' },
        //         { label: 'Out for Delivery', value: 'Out for Delivery' },
        //         { label: 'Delivered', value: 'Delivered' },
        //         { label: 'Shipment', value: 'Shipment' },
        //         { label: 'Cancelled', value: 'Cancelled' },
        //         { label: 'Dispatched', value: 'Dispatched' },
        //     ],
        // },
        {
            label: 'Warehouse',
            key: 'country',
            options: [
                { label: 'India', value: 'india' },
                { label: 'United States', value: 'United States' },
                { label: 'United Kingdom', value: 'United Kingdom' },
                { label: 'China', value: 'China' },
            ],
        },
        {
            label: 'Parcel Type',
            key: 'parcelType',
            options: [
                { label: 'Combined', value: 'combined' },
                { label: 'Standalone', value: 'standalone' },
            ],
        },
    ];

    const [deleteCombinePracel, { isDeleting: isCombineParcelDeleting }] =
        useDeleteCombinePracelMutation();
    const [deletePracel, { isDeleting: isParcelDeleting }] = useDeletePracelMutation();
    //
    // Add the query hook with default parameters
    const {
        data: parcelsData,
        isLoading,
        error,
        isError,
        refetch,
    } = useGetParcelManagementQuery(
        {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status:
                status[selectedParcelsStatus]?.key === 'Out for Delivery'
                    ? 'Dispatched'
                    : status[selectedParcelsStatus]?.key,
            filters: filters,
        },
        // Only enable the query when 'Consolidated Parcels' is selected
        {
            skip:
                status[selectedParcelsStatus]?.key === 'consolidate' ||
                status[selectedParcelsStatus]?.key === 'pending consolidation',
        },
    );

    const {
        data: consolidatedData,
        isLoading: loadingConsolidatedTable,
        refetch: refetchCombineparcel,
    } = useGetCombineParcelListQuery(
        {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            consolidationStatus: status[selectedParcelsStatus]?.key,
        },
        {
            skip: !(
                status[selectedParcelsStatus]?.key === 'consolidate' ||
                status[selectedParcelsStatus]?.key === 'pending consolidation'
            ),
        },
    );

    //
    useEffect(() => {
        setCurrentPage(1);
        setPageSize(PAGE_SIZE);
    }, [selectedParcelsStatus]);

    useEffect(() => {
        if (selectedParcelIdToGenerateBill) {
            refetchGenerateParcel();
        }
    }, [selectedParcelIdToGenerateBill]);

    //Temp Call to get (Consolidated Parcel Number (removed after integration in kpi API) )
    const { data: tempconsolidatedData } = useGetCombineParcelListQuery({
        page: 10,
        limit: 1,
        search: '',
        consolidationStatus: 'consolidate',
    });

    // Debounce the search input
    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setCurrentPage(1);
            setDebouncedSearch(value);
        }, 500),
        [],
    );
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        debouncedSearchHandler(value);
    };

    useEffect(() => {
        setSearchTerm('');
        setDebouncedSearch('');
    }, [selectedParcelsStatus]);

    //
    const handleParecelDelete = async (id) => {
        try {
            const res = await deletePracel(id).unwrap();
            successNotification(res?.message || 'Parcel deleted successfully');
            setShowDeleteModal(false);
            res?.message && refetch();
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            console.error('discount API error:', err);
            errorNotification(errorMsg);
            setShowDeleteModal(false);
        }
    };

    function isShipmentStatus() {
        if (
            status[selectedParcelsStatus]?.key === 'Out for Delivery' ||
            status[selectedParcelsStatus]?.key === 'Delivered'
        ) {
            return 'shipmentStatus';
        }

        return 'status';
    }

    const actionParcelContent = (record) => (
        <div>
            <button
                disabled={isParcelDeleting}
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedParcelData(record);
                    setShowDeleteModal(true);
                }}
                className="cursor-pointer text-sm font-medium hover:bg-bg p-1"
            >
                Delete
            </button>
        </div>
    );

    const closeFilter = () => {
        setIsFilterShow(false);
    };

    const handleFilterApply = (filterData) => {
        setFilters(
            Object.fromEntries(Object.entries(filterData).filter(([_, value]) => value != null)),
        );
        setRecentFilter(filterData);
        setCurrentPage(1);
    };

    const menu = (
        <Menu
            items={[
                { key: '1', label: 'Edit' },
                { key: '2', label: 'Delete' },
            ]}
        />
    );

    const getColumns = () => {
        const baseColumns = [
            {
                title: TableRenderer({ data: 'Parcel ID', isHeader: true }),
                dataIndex: 'parcelId',
                key: 'parcelId',
                render: (text) => <span>{`${text}`}</span>,
            },
            {
                title: TableRenderer({ data: 'User Name', isHeader: true }),
                dataIndex: 'user',
                key: 'user',
                render: (text) => {
                    return <span>{text?.fullName || 'userName'}</span>;
                },
            },
            {
                title: TableRenderer({ data: 'Tracking Number', isHeader: true }),
                dataIndex: 'trackingNumber',
                key: 'trackingNumber',
            },
            {
                title: TableRenderer({ data: 'Status', isHeader: true }),
                dataIndex: isShipmentStatus(),
                key: 'status',
                render: (status) => (
                    <div
                        className={`${STATUS_COLOR[status]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                    >
                        {status === 'Out For Delivery' ? 'Forwarded for Delivery' : status}
                    </div>
                ),
            },
            {
                title: TableRenderer({ data: 'Carrier', isHeader: true }),
                dataIndex: 'carrier',
                key: 'carrier',
                render: (carrier) => (carrier ? <span>{carrier}</span> : 'No Carrier'),
            },
            {
                title: TableRenderer({ data: 'Parcel Type', isHeader: true }),
                dataIndex: 'combinedParcel',
                key: 'parcel_type',
                render: (combinedParcel) => (combinedParcel ? 'Combined' : 'Standalone'),
            },
        ];

        // Only show Consolidation ID and No. of Packages for non-Incoming and non-At Warehouse tabs
        //Note: Ticket was raised to not show these two colums in the table
        // if (
        //     status[selectedParcelsStatus]?.key !== 'Incoming' &&
        //     status[selectedParcelsStatus]?.key !== 'At Warehouse'
        // ) {
        //     baseColumns.push(
        //         {
        //             title: TableRenderer({ data: 'Consolidation ID', isHeader: true }),
        //             dataIndex: 'consolidation_id',
        //             key: 'consolidation_id',
        //         },
        //         {
        //             title: TableRenderer({ data: 'No. of Packages', isHeader: true }),
        //             dataIndex: 'no_of_packages',
        //             key: 'no_of_packages',
        //         },
        //     );
        // }

        baseColumns.push(
            {
                title: TableRenderer({ data: 'Parcel Weight', isHeader: true }),
                dataIndex: 'weight',
                key: 'weight',
            },
            {
                title: TableRenderer({ data: 'Warehouse', isHeader: true }),
                dataIndex: 'warehouse',
                key: 'warehouse',
                render: (warehouse) => <>{warehouse?.country}</>,
            },
            {
                title: TableRenderer({ data: 'Storage Location', isHeader: true }),
                dataIndex: 'storeLocation',
                key: 'storeLocation',
            },
            {
                title: TableRenderer({ data: 'Image', isHeader: true }),
                dataIndex: 'image',
                key: 'image',
                render: (url) =>
                    url ? (
                        <Button type="link">View</Button>
                    ) : (
                        <Button
                            type="link"
                            onClick={showModal}
                        >
                            Upload
                        </Button>
                    ),
            },
        );
        if (status[selectedParcelsStatus]?.key === 'At Warehouse') {
            baseColumns.push({
                title: 'Storage End Date',
                dataIndex: 'storageEndDate',
                key: 'storageEndDate',
                render: (_, record) => {
                    if (!record?.storageEndDate || !record?.storageStartDate) {
                        return <span>-</span>;
                    }

                    const { remainingDays, totalDays, percentageLeft } = daysLeft(
                        record.storageStartDate,
                        record.storageEndDate,
                    );

                    let label = '';
                    let colorClass = '';

                    if (remainingDays > 0) {
                        label = `${remainingDays} / ${totalDays} days left`;
                        colorClass = 'bg-[#C8E6C9]';
                    } else if (remainingDays === 0) {
                        label = 'Expires today';
                        colorClass = 'bg-[#FBE7A1]'; // yellow
                    } else {
                        label = `${Math.abs(remainingDays)} days overdue`;
                        colorClass = 'bg-red-300'; // red
                    }

                    return (
                        <div
                            className={`${colorClass} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                        >
                            {/* {formatDate(record.storageEndDate)} */}
                            <div className="text-xs">{label}</div>
                        </div>
                    );
                },
            });
        }

        if (status[selectedParcelsStatus]?.key === 'Out for Delivery') {
            baseColumns.push({
                title: TableRenderer({ data: 'Generate bill', isHeader: true }),
                key: 'generate-bill',
                render: (rowData, record) => (
                    <Button
                        onClick={(e) => {
                            const id = rowData?.id;
                            setRowData(rowData);
                            setSelectedParcelIdToGenerateBill(id);
                            e.stopPropagation(); // Prevent event bubbling to row click
                            setIsGenetateBillModalOpen((prev) => !prev);
                        }}
                        type="secondary"
                    >
                        Generate
                        <img
                            src={GlobeIcon}
                            alt=""
                        />
                    </Button>
                ),
            });
        }
        baseColumns.push(
            {
                title: 'Created At',
                dataIndex: 'createdAt',
                key: 'createdAt',
                render: (createdAt) => <span>{formatDate(createdAt)}</span>,
            },
            ...(status[selectedParcelsStatus]?.key === '' ||
            status[selectedParcelsStatus]?.key === 'Incoming' ||
            status[selectedParcelsStatus]?.key === 'At Warehouse' ||
            status[selectedParcelsStatus]?.key === 'Delivered'
                ? [
                      {
                          title: TableRenderer({ data: 'Action', isHeader: true }),
                          dataIndex: 'id',
                          key: 'id',
                          align: 'center',
                          render: (record) => (
                              <div
                                  className="flex justify-center"
                                  onClick={(e) => e.stopPropagation()}
                              >
                                  <Popover content={actionParcelContent(record)}>
                                      <img
                                          src={DotsThreeOutlineVertical}
                                          alt="DotsThreeOutlineVertical"
                                      />
                                  </Popover>
                              </div>
                          ),
                      },
                  ]
                : []),
        );

        return baseColumns;
    };

    const columns = getColumns();

    //
    const handleCombineParecelDelete = async (id) => {
        try {
            const res = await deleteCombinePracel(id).unwrap();
            successNotification(res?.message || 'Discount deleted successfully');
            res?.message && refetchCombineparcel();
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            console.error('discount API error:', err);
            errorNotification(errorMsg);
        }
    };
    const actionContent = (record) => (
        <div>
            <button
                disabled={isCombineParcelDeleting}
                // onClick={() => }/
                onClick={(e) => {
                    e.stopPropagation();
                    handleCombineParecelDelete(record);
                }}
                className="cursor-pointer text-sm font-medium hover:bg-bg p-1"
            >
                Delete
            </button>
        </div>
    );
    //
    const accumulateTotalWeight = (items) => {
        if (!items?.length) return [];
        return items.reduce((acc, item) => {
            const value = parseFloat(item.weight || '0');
            return acc + value;
        }, 0);
    };
    const ConsolidatedColumns = [
        {
            title: 'Consolidation ID',
            dataIndex: 'combinedParcelId',
            key: 'id',
            render: (id) => <span>{`${id}`}</span>,
        },
        {
            title: 'User Name',
            dataIndex: 'user',
            key: 'user',
            render: (user) => <span>{`${user?.fullName}`}</span>,
        },
        {
            title: 'Total Packages',
            dataIndex: 'parcels',
            key: 'parcels',
            render: (parcels) => <span>{`${parcels?.length}`}</span>,
        },

        {
            title: 'Storage End Date',
            dataIndex: 'storageEndDate',
            key: 'storageEndDate',
            render: (_, record) => {
                if (!record?.storageEndDate || !record?.storageStartDate) {
                    return <span>-</span>;
                }

                const { remainingDays, totalDays } = daysLeft(
                    record.storageStartDate,
                    record.storageEndDate,
                );

                let label = '';
                let colorClass = '';

                if (remainingDays > 0) {
                    label = `${remainingDays} / ${totalDays} days left`;
                    colorClass = 'bg-[#C8E6C9]'; // green-ish
                } else if (remainingDays === 0) {
                    label = 'Expires today';
                    colorClass = 'bg-[#FBE7A1]'; // yellow
                } else {
                    label = `${Math.abs(remainingDays)} days overdue`;
                    colorClass = 'bg-red-300'; // red
                }

                return (
                    <div
                        className={`${colorClass} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                    >
                        {/* {formatDate(record.storageEndDate)} */}
                        <div className="text-xs">{label}</div>
                    </div>
                );
            },
        },
        {
            title: 'Weight (kg/lbs)',
            dataIndex: 'parcels',
            key: 'parcels',
            render: (parcels) => <span>{accumulateTotalWeight(parcels)}</span>,
        },
        {
            title: 'Consolidation Status',
            dataIndex: 'consolidationStatus',
            key: 'consolidationStatus',
            render: (text) => (
                <div className="">{text === 'consolidate' ? 'consolidated' : text}</div>
            ),
        },
        {
            title: 'Warehouse',
            dataIndex: 'warehouse',
            key: 'warehouse',
            render: (warehouse) => <span>{warehouse.country}</span>,
        },
        ...(status[selectedParcelsStatus]?.key !== 'pending consolidation'
            ? [
                   {
                    title: 'Status',
                    dataIndex: 'status',
                    key: 'status',
                    render: (parcelStatus, row) => (
                        <Label
                            className={`${STATUS_COLOR[
                                statusMap[parcelStatus || 'At Warehouse']
                            ]
                                } px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                        >
                            {statusMap[parcelStatus || 'At Warehouse']}
                        </Label>
                    ),
                },
            ]
            : []),
        {
            title: 'Created At',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (createdAt) => <span>{formatDate(createdAt)}</span>,
        },
        {
            title: 'Actions',
            dataIndex: 'id',
            key: 'id',
            align: 'center',
            render: (record) => (
                <div className="flex justify-center">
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

    const timePeriods = [
        { id: 1, label: 'Last 30 Days', days: 30 },
        { id: 2, label: 'Last 6 Months', days: 180 },
        { id: 3, label: 'Last 1 Year', days: 365 },
        { id: 4, label: 'Last 2 Year', days: 730 },
    ];

    const getDaysForPeriod = (id) => {
        const found = timePeriods.find((p) => p.id === id);
        return found ? found.days : 30;
    };

    const {
        data: summaryData,
        isLoading: summaryLoading,
        isError: summaryError,
    } = useGetParcelsSummaryQuery({ days: getDaysForPeriod(selected) });

    const handleSelect = (id) => {
        setSelected(id);
    };

    const showAddConsolidatedParcelModal = () => {
        setIsAddConsolidatedParcelModalOpen(true);
        setIsParcelDetailModalOpen(false);
    };

    const handleCancelAddConsolidatedParcel = () => {
        setIsAddConsolidatedParcelModalOpen(false);
        setIsParcelDetailModalOpen(true);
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

    const showAddParcelModal = () => {
        setIsAddParcelModalOpen(true);
    };
    const handleAddParcelOk = () => {
        setIsAddParcelModalOpen(false);
    };

    const handleAddParcelCancel = () => {
        setIsAddParcelModalOpen(false);
    };

    const showCombineParcelModal = () => {
        setIsCombineParcelModalOpen(true);
    };
    const handleCombineParcelOk = () => {
        setIsCombineParcelModalOpen(false);
    };

    const handleCombineParcelCancel = () => {
        setIsCombineParcelModalOpen(false);
    };

    const showParcelDetailModal = (Pid) => {
        setIsParcelDetailModalOpen(true);
        setSelectedPid(Pid);
    };

    const handleParcelDetailOk = () => {
        setIsParcelDetailModalOpen(false);
    };

    const handleParcelDetailCancel = () => {
        setIsParcelDetailModalOpen(false);
    };
    const showNonConsolidatedParcelDetailModal = (Pid) => {
        setNonConsolidatedIsParcelDetailModalOpen(true);
        setSelectedPid(Pid);
    };
    const handleNonConsolidatedParcelDetailOk = () => {
        setNonConsolidatedIsParcelDetailModalOpen(false);
    };

    const handleNonConsolidatedParcelCancel = () => {
        setNonConsolidatedIsParcelDetailModalOpen(false);
    };

    const cardData = [
        {
            title: 'Total Parcels',
            description: 'Total number of parcels handled',
            value: summaryLoading ? '...' : summaryData?.data?.totalParcels ?? '-',
            bgColor: 'bg-[#E6E6FA]',
        },
        {
            title: 'Incoming Parcels',
            description: 'Shipments arriving at the warehouse',
            value: summaryLoading ? '...' : summaryData?.data?.incomingParcels ?? '-',
            bgColor: 'bg-[#FBE7A1]',
        },
        {
            title: 'At Warehouse',
            description: 'Parcels currently stored',
            value: summaryLoading ? '...' : summaryData?.data?.atWarehouseParcels ?? '-',
            bgColor: 'bg-[#AEDFF7]',
        },
        {
            title: 'Delivered Parcels',
            description: 'Successfully shipped orders',
            value: summaryLoading ? '...' : summaryData?.data?.deliveredParcels ?? '-',
            bgColor: 'bg-[#C8E6C9]',
        },
        {
            title: 'Outgoing Parcels',
            description: 'Parcels ready for final delivery',
            value: summaryLoading ? '...' : summaryData?.data?.outgoingParcels ?? '-',
            bgColor: 'bg-[#B2DFDB]',
        },
        {
            title: 'Consolidated Parcels',
            description: 'Parcels that are combined into a single',
            value: summaryLoading ? '...' : tempconsolidatedData?.data?.pagination?.total ?? '-',
            bgColor: 'bg-[#FFD3B6]',
        },
    ];

    const handleCancelDelete = () => {
        setShowDeleteModal(false);
    };

    const handleOkDelete = () => {
        handleParecelDelete(selectedparcelData);
    };

    const handleDownloadParcelsCSV = async () => {
        try {
            const params = {
                page: currentPage,
                limit: pageSize,
                search: debouncedSearch,
                status: status[selectedParcelsStatus]?.key,
            };
            const response = await exportParcelsCSV(params).unwrap();
            console.log('response', response);
            // response.downloadUrl should be a direct URL to the CSV file
            if (response.data.downloadUrl) {
                const link = document.createElement('a');
                link.href = response.data.downloadUrl;
                link.setAttribute('download', 'users.csv');
                document.body.appendChild(link);
                link.click();
                link.parentNode.removeChild(link);
            } else {
                alert('Download URL not found in response');
            }
        } catch (error) {
            alert('Failed to download parcels CSV');
        }
    };

    return (
        <div className="space-y-6 pb-12 px-6 overflow-y-auto h-[calc(100vh)] max-sm:h-fit bg-white min-md:pt-20">
            <div className="grid grid-cols-3 gap-4 mt-6 mb-4 items-center">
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
                                 ${selected === option.id
                                    ? 'font-semibold !text-black-500 bg-white'
                                    : '!text-gray-800'
                                }`}
                            onClick={() => handleSelect(option.id)} // Update the selected option when clicked
                        >
                            {option.label}
                        </Typography>
                    ))}
                </div>
            </div>
            <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
                {cardData.map((card, index) => (
                    <InfoCard
                        key={index} // Use a unique key if available
                        title={card.title}
                        description={card.description}
                        value={card.value}
                        bgColor={card.bgColor}
                    />
                ))}
            </div>

            <div className=" border border-gray-50 px-4 rounded-2xl pb-8">
                <div className="space-y-4 mt-8">
                    {/* Updated header and search section */}
                    <div className="flex items-center justify-between">
                        <Typography
                            variant="h3"
                            type="b2"
                            className="text-xl !text-black-500 font-semibold"
                        >
                            Parcels
                        </Typography>
                        <div className="flex items-center gap-4">
                            {/* <div className="relative">
                                <Search
                                    placeholder="Search parcels..."
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
                                />
                            </div> */}
                            <CustomSearch
                                placeholder="Search parcels..."
                                value={searchTerm}
                                onChange={handleSearchChange}
                            />
                            <Button
                                type="secondary"
                                className="h-10 rounded-lg border-gray-200 flex items-center justify-center p-2"
                                onClick={() => setIsFilterShow(true)}
                            >
                                <img
                                    src={filtersIcon}
                                    alt="filters icon"
                                    className="h-6 w-6"
                                />
                            </Button>
                            <Button
                                type="secondary"
                                className="h-10 rounded-lg border-gray-200 flex items-center justify-center"
                                onClick={handleDownloadParcelsCSV}
                                disabled={isExportingParcels}
                            >
                                <img
                                    src={downloadIcon}
                                    alt="filters icon"
                                    className="h-6 w-6"
                                />
                                {isExportingParcels && <span className="ml-2">Downloading...</span>}
                            </Button>

                            {/* <Button
                                type="secondary"
                                className="border border-stroke rounded-lg p-3 text-lightGray text-xs"
                            >
                                Generate Shipping Airway Bill
                                <img
                                    src={GlobeIcon}
                                    alt=""
                                />
                            </Button> */}

                            <Button
                                onClick={showCombineParcelModal}
                                type="secondary"
                                className="border border-stroke rounded-lg  p-3 text-lightGray text-xs"
                            >
                                Combine Multiple Parcels
                                <img
                                    src={ParcelIcon}
                                    alt=""
                                />
                            </Button>
                            <Button
                                onClick={showAddParcelModal}
                                className="rounded-lg flex cursor-pointer p-3 text-white bg-primaryDark text-xs"
                            >
                                Add Parcel
                                <img
                                    src={PlusIcon}
                                    alt=""
                                    className="ml-1 mr-1"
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
                {/* <------------------------ status-------------------> */}
                <div className="bg-bg rounded-lg p-1 flex overflow-x-auto mb-4">
                    {status?.map((option, index) => (
                        <div
                            key={index}
                            onClick={() => setSelectedParcelsStatus(index)}
                            className={`flex gap-1 items-center text-xs cursor-pointer rounded-sm p-2 ${selectedParcelsStatus === index
                                ? 'font-semibold text-primaryDark bg-white border-[1px] border-stroke'
                                : 'text-lightGray'
                                }`}
                        >
                            <Typography
                                type="b3"
                                variant="span"
                                 className={`text-nowrap ${selectedParcelsStatus === index
                                    ? '!text-black-500 !font-normal'
                                    : '!text-gray-800 !font-normal'
                                    }`}
                                key={option.id}
                            >
                                {option.title}
                            </Typography>
                        </div>
                    ))}
                </div>

                {/* <-------------------- table --------------------------- */}
                {status[selectedParcelsStatus]?.key === 'consolidate' ||
                 status[selectedParcelsStatus]?.key === 'pending consolidation' ? (
                    <div className="mb-6 overflow-x-auto">
                        <Table
                            className="custom-table border border-gray-50 rounded-lg cursor-pointer "
                            columns={ConsolidatedColumns}
                            dataSource={consolidatedData?.data?.data || []}
                            loading={loadingConsolidatedTable}
                            pagination={false}
                            scroll={{ x: 'max-content' }}
                            onRow={(record) => {
                                return {
                                    onClick: () => showParcelDetailModal(record?.id),
                                    className: 'hover:font-bold hover:text-black',
                                };
                            }}
                        />
                    </div>
                ) : (
                    <div className="mb-6 overflow-x-auto">
                        {status[selectedParcelsStatus]?.key === 'Out for Delivery' ? (
                            <OutgoingTable
                                columns={columns}
                                dataSource={parcelsData?.data?.parcels || []}
                                setSelectedParcelsStatus={setSelectedParcelsStatus}
                                currentPage={currentPage}
                                pageSize={pageSize}
                                debouncedSearch={debouncedSearch}
                                selectedParcelsStatus={selectedParcelsStatus}
                                status={status}
                                filters={filters}
                                consolidatedColumns={ConsolidatedColumns}
                                onRow={(record) => {
                                    return {
                                        onClick: () =>
                                            showNonConsolidatedParcelDetailModal(record?.id),
                                    };
                                }}
                                onConsolidatedRow={(record) => {
                                    return {
                                        onClick: () => showParcelDetailModal(record?.id),
                                    };
                                }}
                            />
                        ) : status[selectedParcelsStatus]?.key === 'Delivered' ? (
                            <DeliveredTable
                                columns={columns}
                                dataSource={parcelsData?.data?.parcels || []}
                                setSelectedParcelsStatus={setSelectedParcelsStatus}
                                currentPage={currentPage}
                                pageSize={pageSize}
                                debouncedSearch={debouncedSearch}
                                selectedParcelsStatus={selectedParcelsStatus}
                                status={status}
                                filters={filters}
                                consolidatedColumns={ConsolidatedColumns}
                                onRow={(record) => {
                                    return {
                                        onClick: () =>
                                            showNonConsolidatedParcelDetailModal(record?.id),
                                    };
                                }}
                                onConsolidatedRow={(record) => {
                                    return {
                                        onClick: () => showParcelDetailModal(record?.id),
                                    };
                                }}
                            />
                        ) : (
                            <Table
                                className="custom-table border border-gray-50 rounded-lg cursor-pointer [&_.ant-table-tbody_tr:hover_td]:font-bold [&_.ant-table-tbody_tr:hover_td]:text-black"
                                columns={columns}
                                dataSource={parcelsData?.data?.parcels || []}
                                loading={isLoading}
                                pagination={false}
                                scroll={{ x: 'max-content' }}
                                onRow={(record) => {
                                    return {
                                        onClick: () =>
                                            showNonConsolidatedParcelDetailModal(record?.id),
                                    };
                                }}
                            />
                        )}
                    </div>
                )}

                {/* <Modal
            title="Upload Image"
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
        >
            <p>Upload form goes here...</p>
        </Modal> */}

                <CommonPagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    pageSize={pageSize}
                    setPageSize={setPageSize}
                    totalItems={
                        status[selectedParcelsStatus]?.key === 'consolidate' ||
                        status[selectedParcelsStatus]?.key === 'pending consolidation'
                            ? consolidatedData?.data?.pagination?.total || 0
                            : parcelsData?.data?.pagination?.total || 0
                    }
                />
            </div>

            <AddParcelPopup
                isModalOpen={isAddParcelModalOpen}
                handleOk={handleAddParcelOk}
                handleCancel={handleAddParcelCancel}
                refetch={refetch}
            />

            <CombineMultipleParcelPopup
                isModalOpen={isCombineParcelModalOpen}
                handleOk={handleCombineParcelOk}
                handleCancel={handleCombineParcelCancel}
            />

            {isParcelDetailModalOpen && (
                <ParcelDetailPopup
                    isModalOpen={isParcelDetailModalOpen}
                    handleOk={handleParcelDetailOk}
                    handleCancel={handleParcelDetailCancel}
                    selectedPid={selectedPid}
                    showAddConsolidatedParcelModal={showAddConsolidatedParcelModal}
                    setConsolidatePopupData={setConsolidatePopupData}
                />
            )}
            {nonConsolidatedisParcelDetailModalOpen && (
                <NonConsolidatedParcel
                    isModalOpen={nonConsolidatedisParcelDetailModalOpen}
                    handleOk={handleNonConsolidatedParcelDetailOk}
                    handleCancel={handleNonConsolidatedParcelCancel}
                    selectedPid={selectedPid}
                />
            )}

            <ConsolidatePackage
                isModalOpen={isAddConsolidatedParcelModalOpen}
                handleCancel={handleCancelAddConsolidatedParcel}
                initialData={consolidatePopupData}
            />
            <DeleteParcelModal
                handleCancel={handleCancelDelete}
                handleOk={handleOkDelete}
                isModalOpen={showDeleteModal}
            />
            <FiltersComponent
                closeFilter={closeFilter}
                filters={filtersData}
                showFilter={isFilterShow}
                onApply={handleFilterApply}
                initialValues={filters}
            />
            <GenerateBillModal
                data={airwayBillData}
                type={rowData?.carrier}
                isOpen={isGenerateBillModalOpen}
                handleCancel={() => setIsGenetateBillModalOpen((prev) => !prev)}
            />
        </div>
    );
};
export default ParcelManagement;
