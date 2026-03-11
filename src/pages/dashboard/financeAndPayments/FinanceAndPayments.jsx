import { useCallback, useState } from 'react';
import Search from 'antd/es/transfer/search';
import { Dropdown, Menu, Modal, Pagination, Spin, Table } from 'antd';
import filtersIcon from '../../../../src/assets/icons/filters_icon.svg';
import { Select } from 'antd';
import downloadIcon from '../../../../src/assets/icons/download_icon.svg';
import { STATUS_COLOR } from '../../../lib/tableConstent';
import InfoCard from '../../../components/ui/InfoCard';
import CreateInvoicePopup from '../../../components/Modals/CreateInvoicePopup';
import TransactionDetails from '../../../components/Modals/TransactionDetails';
import FiltersComponent from '../../../components/ui/FiltersComponent';
import {
    useCreateInvoiceMutation,
    useDeleteFinanceMutation,
    useExportFinanceCSVMutation,
    useGetFinanceQuery,
    useGetInviocesQuery,
    useGetTransactionSummaryQuery,
    useDeleteOrderMutation,
} from './FinanceAPI';
import { useCSVDownloader } from '../../../hooks/useCSVDownloader';
import { debounce } from 'lodash';
import { Button, Typography } from '../../../components/common';
import PlusIcon from '../../../assets/icons/parcel-management/PlusIcon.svg';
import { TableRenderer } from '../../../components/common/TableRenderer';
import { CustomSearch } from '../../../components/common/CustomInput';
import DotsThreeOutlineVertical from '../../../assets/icons/DotsThreeOutlineVertical.svg';
import { Recentfilter } from '../../../components/RecentFIlter';
import { errorNotification, successNotification } from '../../../components/Modals/notifications';

const FinanceAndPayments = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTransactionsModalOpen, setIsTransactionsModalOpen] = useState(false);
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [selected, setSelected] = useState(1);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedType, setSelectedType] = useState(1);
    const [selectedTransactionId, setSelectedTransactionId] = useState(null);
    const [selectedTransactionData, setSelectedTransactionData] = useState(null);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [downloadFinanceCSVFormat] = useExportFinanceCSVMutation();
    const [recentFilter, setRecentFilter] = useState(null);
    const { downloadCSV, isDownloading } = useCSVDownloader({
        fetchExport: () => downloadFinanceCSVFormat({ search: debouncedSearch }),
        successMessage: 'Finance list downloaded successfully.',
        errorMessage: 'Failed to download finance list.',
    });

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

    const [filters, setFilters] = useState({});
    const [isFilterShow, setIsFilterShow] = useState(false);

    const {
        data,
        isLoading,
        error,
        refetch: refetchFinance,
    } = useGetFinanceQuery({
        page: page,
        pageSize: pageSize,
        transactionType: selectedType == 1 ? 'all' : selectedType == 2 ? 'PARCEL' : 'MEMBERSHIP',
        filters: filters,
        search: debouncedSearch,
    });
    const [deleteFinance, { isSuccess, isError }] = useDeleteFinanceMutation();
    const [deleteOrder, { isSuccess: isOrderSuccess, isError: isOrderError }] =
        useDeleteOrderMutation();
    const { data: invoiceData } = useGetInviocesQuery(
        {
            page: page,
            pageSize: pageSize,
            search: searchValue,
        },
        {
            skip: selectedType != 2, //skip the call if the if selected type is not 2nd index (invoice)
        },
    );
    const timePeriods = [
        { id: 1, label: 'Last 30 Days', value: '30d' },
        { id: 2, label: 'Last 60 Days', value: '60d' },
        { id: 3, label: 'Last 1 Year', value: '1y' },
        { id: 4, label: 'Last 2 Year', value: '2y' },
    ];
    const selectedPeriod = timePeriods.find((period) => period.id === selected) || timePeriods[0];
    const { data: summaryApiData, isLoading: isSummaryLoading } = useGetTransactionSummaryQuery(
        selectedPeriod.value,
    );
    const [
        createInvoice,
        {
            isSuccess: isCreateInvoiceSuccess,
            isError: isCreateInvoiceError,
            isLoading: isCreateInvoiceLoading,
        },
    ] = useCreateInvoiceMutation();
    const summaryData = summaryApiData?.data;

    if (isLoading) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    const transactions = data?.data?.transactions ?? [];
    const pagination =
        (selectedType === 2 ? invoiceData?.data?.pagination : data?.data?.pagination) ?? {};

    const startIndex = (page - 1) * pageSize + 1;
    const endIndex = Math.min(page * pageSize, pagination?.total_records ?? 0);
    const getMenuItems = (id) => ({
        items: [
            {
                key: '2',
                label: (
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            if (selectedType !== 2) {
                                deleteFinance(id);
                                refetchFinance();
                            } else {
                                deleteOrder(id);
                            }
                        }}
                    >
                        Delete
                    </div>
                ),
            },
        ],
    });

    const STATUS_COLOR = {
        membership: 'bg-blue-100 text-blue-700',
        paid: 'bg-[#A8E6CF] text-green-700',
        pending: 'bg-[#FBE7A1] text-yellow-700',
    };

    const transactionsColumns = [
        {
            title: 'Transaction ID',
            dataIndex: 'transaction_id',
            key: 'transaction_id',
        },
        { title: 'User Name', dataIndex: 'user_name', key: 'user_name' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        {
            title: 'Transaction Date & Time',
            dataIndex: 'transaction_date_time',
            key: 'transaction_date_time',
            render: (date) => new Date(date).toLocaleString(),
        },
        {
            title: 'Amount Paid',
            dataIndex:
                localStorage.getItem('selectedCurrency') === 'usd'
                    ? 'amount_paid_usd'
                    : 'amount_paid_inr',
            key:
                localStorage.getItem('selectedCurrency') === 'usd'
                    ? 'amount_paid_usd'
                    : 'amount_paid_inr',
            render: (amount) =>
                amount
                    ? new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency:
                              localStorage.getItem('selectedCurrency') === 'usd' ? 'USD' : 'INR',
                      }).format(amount)
                    : '-',
        },
        {
            title: 'Payment Method',
            dataIndex: 'payment_method',
            key: 'payment_method',
        },
        { title: 'Invoice ID', dataIndex: 'invoice_id', key: 'invoice_id' },
        {
            title: 'Transaction Type',
            dataIndex: 'transaction_type',
            key: 'transaction_type',
            render: (type) => (
                <div
                    className={`${
                        STATUS_COLOR[type] ?? ''
                    } px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                >
                    {type}
                </div>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <div
                    className={`${
                        STATUS_COLOR[status] ?? ''
                    } px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                </div>
            ),
        },

        {
            title: 'Action',
            dataIndex: 'action',
            key: 'action',
            render: (_, record) => {
                const isDisabled = record?.status === 'paid';

                return (
                    <Dropdown
                        // menu={getMenuItems(record?.transaction_id)}
                        menu={getMenuItems(Number(record?.key))}
                        trigger={['hover']}
                        // trigger={['click']}
                        // disabled={isDisabled}
                    >
                        <img
                            onClick={(e) => {
                                e.stopPropagation();
                                // if (isDisabled) return;
                                // console.log(record?.transaction_id);
                                // console.log('Record ID:', record);
                                // console.log(record?.id);
                            }}
                            src={DotsThreeOutlineVertical}
                            alt="DotsThreeOutlineVertical"
                            className="hover:bg-gray-50 transition p-3 rounded-full"
                            //      ${
                            //     isDisabled
                            //         ? 'opacity-40 pointer-events-none cursor-not-allowed'
                            //         : ''
                            // }`
                            // }
                        />
                    </Dropdown>
                );
            },
        },
    ];
    const invoiceColumns = [
        {
            title: 'Invoice ID',
            dataIndex: 'invoiceId',
            key: 'invoiceId',
            render: (id) => (id ? `${id}` : '-'),
        },
        {
            title: 'User Name',
            dataIndex: 'userName',
            key: 'user_name',
            render: (name) => name || '-',
        },
        {
            title: 'Invoice Date',
            dataIndex: 'invoiceDate',
            key: 'invoiceDate',
            render: (date) =>
                date
                    ? new Date(date).toLocaleString('en-GB', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                      })
                    : '-',
        },
        {
            title: 'Invoice Amount',
            dataIndex: 'invoiceAmount',
            key: 'invoice_amount',
            render: (amount) =>
                amount
                    ? new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency:
                              localStorage.getItem('selectedCurrency') === 'usd' ? 'USD' : 'INR',
                      }).format(amount)
                    : '-',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <div
                    className={`${
                        STATUS_COLOR[status] ?? ''
                    } px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                >
                    {status}
                </div>
            ),
        },
        {
            title: 'Invoice Type',
            dataIndex: 'invoiceType',
            key: 'invoiceType',
            render: (type) => (
                <div
                    className={`${
                        STATUS_COLOR[type] ?? ''
                    } px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                >
                    {type}
                </div>
            ),
        },
        {
            title: 'Action',
            dataIndex: 'action',
            key: 'action',
            render: (_, record) => (
                <Dropdown
                    menu={getMenuItems(record?.id)}
                    // trigger={['click']}
                    trigger={['hover']}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="cursor-pointer"
                    >
                        <img
                            src={DotsThreeOutlineVertical}
                            alt="DotsThreeOutlineVertical"
                        />
                    </div>
                    {/* <MoreOutlined style={{ fontSize: 20, cursor: "pointer" }} /> */}
                </Dropdown>
            ),
        },
    ];

    const subscriptionColumns = [
        { title: 'Subscription ID', dataIndex: 'transactionId', key: 'transactionId' },
        {
            title: 'User Name',
            dataIndex: ['user', 'fullName'],
            key: 'user_name',
            render: (name) => name || '-',
        },
        // { title: 'Plan Name', dataIndex: 'plan_name', key: 'plan_name' }, //TODO: Confirm Key

        { title: 'Plan Name', dataIndex: ['membershipDetails', 'planName'], key: 'plan_name' },
        {
            title: 'Plan Price',
            dataIndex:
                localStorage.getItem('selectedCurrency') === 'usd'
                    ? 'amountPaidUSD'
                    : 'amountPaidINR',
            key:
                localStorage.getItem('selectedCurrency') === 'usd'
                    ? 'amountPaidUSD'
                    : 'amountPaidINR',
            render: (price) =>
                price
                    ? new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency:
                              localStorage.getItem('selectedCurrency') === 'usd' ? 'USD' : 'INR',
                      }).format(price)
                    : '-',
        },
        {
            title: 'Billing Cycle',
            dataIndex: ['membershipDetails', 'billingCycle'],
            key: 'billing_cycle',
        },
        {
            title: 'Next Billing Date',
            dataIndex: ['membershipDetails', 'nextBillingDate'],
            key: 'next_billing_date',
            render: (date) => new Date(date).toLocaleDateString(),
        },
        {
            title: 'Plan Status',
            dataIndex: ['membershipDetails', 'planStatus'],
            key: 'plan_status',
            render: (status) =>
                status ? <div className={`${status.toLowerCase()}`}>{status}</div> : '-',
        },
        {
            title: 'Action',
            dataIndex: 'action',
            key: 'action',
            render: (_, record) => (
                <Dropdown
                    menu={getMenuItems(record?.id)}
                    // trigger={['click']}
                    trigger={['hover']}
                >
                    <img
                        onClick={(e) => e.stopPropagation()}
                        src={DotsThreeOutlineVertical}
                        alt="DotsThreeOutlineVertical"
                    />
                    {/* <MoreOutlined style={{ fontSize: 20, cursor: "pointer" }} /> */}
                </Dropdown>
            ),
        },
    ];

    const transactionsDataSource = transactions.map((txn, index) => ({
        key: txn.id,
        transaction_id: txn?.transactionId,
        user_name: txn.user?.fullName,
        email: txn.user?.email,
        transaction_date_time: txn.transactionDateTime,
        amount_paid: txn.amountPaid,
        payment_method: txn.paymentMethod,
        invoice_id: txn.invoiceId,
        transaction_type: txn.transactionType,
        status: txn.status,
        membershipDetails: txn.membershipDetails,
        amount_paid_usd: txn.amountPaidUSD,
        amount_paid_inr: txn.amountPaidINR,
    }));

    const getTableProps = () => {
        switch (selectedType) {
            case 2:
                return {
                    columns: invoiceColumns,
                    dataSource: invoiceData?.data?.invoices || [],
                };
            case 3:
                return {
                    columns: subscriptionColumns,
                    dataSource: transactions,
                };
            default:
                return {
                    columns: transactionsColumns,
                    dataSource: transactionsDataSource,
                };
        }
    };

    const { columns, dataSource } = getTableProps();

    const handleSelect = (id) => {
        setSelected(id);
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

    const showInvoiceModal = () => {
        setIsInvoiceModalOpen(true);
    };

    const handleInvoiceOk = async (data) => {
        try {
            const currency = localStorage.getItem('selectedCurrency') === 'usd' ? 'USD' : 'INR';
            const payload = { ...data, currency };
            const response = await createInvoice({ data: payload }).unwrap();
            successNotification('Invoice created successfully...');
        } catch (error) {
            errorNotification(
                `There was some error in creating the invoice please try agian, ${error?.message} `,
            );
        }
        setIsInvoiceModalOpen(false);
    };

    const handleInvoiceCancel = () => {
        setIsInvoiceModalOpen(false);
    };

    const handleChange = (value) => {
        setPageSize(value);
    };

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

    const types = [
        { id: 1, label: 'All Transactions' },
        { id: 2, label: 'Invoices' },
        { id: 3, label: 'Subscription & Membership' },
        // { id: 4, label: "Overdue" },
    ];

    const filtersData = [
        {
            label: 'Status',
            key: 'status',
            options: [
                { label: 'Paid', value: 'paid' },
                { label: 'Pending', value: 'pending' },
            ],
        },
        {
            label: 'Transaction Type',
            key: 'transactionType',
            options: [
                { label: 'MEMBERSHIP', value: 'MEMBERSHIP' },
                { label: 'PARCEL', value: 'PARCEL' },
            ],
        },
    ];

    const transactionsshowModal = () => {
        setIsTransactionsModalOpen(true);
    };

    const handleRowClick = (transaction) => {
        setSelectedTransactionData(transaction);
        setIsTransactionsModalOpen(true); // open the modal
    };

    const transactionshandleOk = () => {
        setIsTransactionsModalOpen(false);
        setSelectedTransactionData(null); // clear selected data on close
    };

    const transactionshandleCancel = () => {
        setIsTransactionsModalOpen(false);
        setSelectedTransactionData(null);
    };

    const handleSelectRevenue = (id) => {
        setPage(1);
        setSelectedType(id);
    };

    const cardData = summaryData
        ? [
              {
                  title: 'Total Revenue This Month',
                  description: 'Overall revenue from all transactions',
                  value: `${summaryData.totalRevenue || '0'}`,
                  bgColor: 'bg-[#C8E6C9]',
                  isValueACurrency: true,
              },
              {
                  title: 'Membership Payments',
                  description: 'Revenue from subscription plans',
                  value: `${summaryData.membershipPayments || '0'}`,
                  bgColor: 'bg-[#B2DFDB]',
                  isValueACurrency: true,
              },
              {
                  title: 'Shipping Payments',
                  description: 'Revenue from parcel shipments',
                  value: `${summaryData.shippingPayments || '0'}`,
                  bgColor: 'bg-[#AEDFF7]',
                  isValueACurrency: true,
              },
              {
                  title: 'Total Refunds Issued',
                  description: 'Amount refunded to users',
                  value: `${summaryData.totalRefunds || '0'}`,
                  bgColor: 'bg-[#E6E6FA]',
                  isValueACurrency: false,
              },
              {
                  title: 'Pending Payments',
                  description: 'Unpaid invoices',
                  value: `${summaryData.pendingPayments || '0'}`,
                  bgColor: 'bg-[#FBE7A1]',
                  isValueACurrency: false,
              },
              {
                  title: 'Overdue Payments',
                  description: 'Invoices past due date',
                  value: `${summaryData.overduePayments || '0'}`,
                  bgColor: 'bg-[#FFD3B6]',
                  isValueACurrency: false,
              },
          ]
        : [];

    return (
        <div className="space-y-6 px-6 pt-4 overflow-y-auto  max-sm:h-fit bg-white min-md:pt-20">
            <div className="grid grid-cols-3 gap-4 mt-6 mb-4">
                <Typography
                    variant="h3"
                    type="b2"
                    className="!text-black-500 col-span-2"
                >
                    Summary
                </Typography>
                <div className=" col-span-1 bg-bg rounded-lg p-1 flex gap-1 justify-self-end">
                    {timePeriods.map((option) => (
                        <Typography
                            type="b4"
                            variant="h5"
                            key={option.id}
                            className={`border-[1px] border-stroke text-xs cursor-pointer rounded-sm p-2 
                            ${
                                selected === option.id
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
                        isValueACurrency={card.isValueACurrency}
                    />
                ))}
            </div>
            <div className="border rounded-2xl p-4 border-gray-50">
                <div className="space-y-4 ">
                    {/* Updated header and search section */}
                    <div className="flex items-center justify-between">
                        <Typography
                            variant="h3"
                            type="b3"
                            className="text-xl !text-black-500 font-semibold"
                        >
                            Transactions
                        </Typography>
                        <div className="flex items-center gap-4 text-xs">
                            {/* <div className="relative">
                                <Search
                                    value={searchValue}
                                    onChange={handleSearchChange}
                                    className="search-custom absolute left-3 top-1/2 transform -translate-y-1/2"
                                    placeholder="Search"
                                />
                            </div> */}

                            <CustomSearch
                                onChange={handleSearchChange}
                                value={searchValue}
                            />
                            {/* filters */}
                            <Button
                                type="secondary"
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
                            </Button>
                            <div>
                                <Button
                                    type="secondary"
                                    variant="outline"
                                    className="rounded-lg border-[1px] border-stroke flex items-center justify-center  size-10 cursor-pointer"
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
                                type="primary"
                                onClick={showInvoiceModal}
                                className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-white bg-primaryDark"
                            >
                                <Typography
                                    variant="h6"
                                    type="b4"
                                    className="!text-white !font-normal"
                                >
                                    Create New Invoice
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

                    <div className="bg-bg rounded-sm p-1 flex gap-1 justify-start mb-4">
                        {types.map((option) => (
                            <Typography
                                type="b3"
                                variant="h5"
                                key={option.id}
                                className={`py-2 px-3 text-xs cursor-pointer rounded-sm p-2 
                                    ${
                                        selectedType === option.id
                                            ? ' !font-medium !text-black-500 bg-white'
                                            : '!text-gray-800 !font-normal'
                                    }`}
                                onClick={() => handleSelectRevenue(option.id)}
                            >
                                {option.label}
                            </Typography>
                        ))}
                    </div>
                </div>
                {/* <-------------------- table --------------------------- */}
                <div className="mb-6 overflow-x-auto ">
                    <Table
                        columns={columns}
                        dataSource={dataSource}
                        pagination={false}
                        bordered={false}
                        rowHoverable={true}
                        rowClassName="text-lightGray font-semibold text-sm cursor-pointer"
                        // onRow={(record, rowIndex) => ({
                        //     onClick: () => transactionsshowModal(record, rowIndex),
                        // })}
                        onRow={(record) => ({
                            onClick: () => handleRowClick(record), // pass entire record to the modal
                        })}
                        scroll={{ x: 'max-content' }} // Ensures the table itself can scroll horizontally
                    />

                    <Modal
                        title="Upload Image"
                        open={isModalOpen}
                        onOk={handleOk}
                        onCancel={handleCancel}
                    >
                        <p>Upload form goes here...</p>
                    </Modal>
                </div>
                {Object.keys(pagination).length && (
                    <div className="flex align-middle justify-between p-6">
                        <div className="text-lightGray text-xs">
                            Showing {startIndex}-{endIndex} of {pagination?.total_records}
                        </div>
                        {/* <Pagination desfaultCurrent={6} total={500} /> */}
                        <div>
                            <Pagination
                                current={page}
                                pageSize={pageSize}
                                align={'center'}
                                defaultCurrent={1}
                                total={pagination?.total_records}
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

                <CreateInvoicePopup
                    isModalOpen={isInvoiceModalOpen}
                    handleOk={handleInvoiceOk}
                    handleCancel={handleInvoiceCancel}
                    isLoading={isCreateInvoiceLoading}
                />
                <TransactionDetails
                    isModalOpen={isTransactionsModalOpen}
                    handleOk={transactionshandleOk}
                    handleCancel={transactionshandleCancel}
                    transactionData={selectedTransactionData}
                />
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
        </div>
    );
};
export default FinanceAndPayments;
