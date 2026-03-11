import { Card, Table } from 'antd';
import { useCallback, useState } from 'react';
import { STATUS_COLOR } from '../../lib/tableConstent';
import InvoicePreview from '../../components/ui/InvoicePreview';
import InvoceDetailsModal from '../../components/Modals/InvoceDetailsModal';
import { useGetInvoiceQuery } from './feature/InvoicesAndPayments';
import {
    useCreateRazorpayOrderMutation,
    useVerifyRazorpayOrderMutation,
    useCreateOrderMutation,
} from './feature/userApi';
import { useOrderMembershipMutation } from './feature/ordersApi';
import { SearchOutlined } from '@ant-design/icons';
import FilterIcon from '../../assets/icons/filters_icon.svg';
import debounce from 'lodash/debounce';
import { Typography } from '../../components/common/Typography/Typography';
import { Button } from '../../components/common/Button/Button';
import magnifyGlass from '../../assets/icons/explore-stores/magnifyingGlass.svg';
import useRazorpayPayment from '../../hooks/useRazorpayPayment';
import { useSelector } from 'react-redux';
import Label from '../../components/common/Labels/Labels';
import { ErrorModal } from '../../components/ui/ErrorModal';
import Modal from '../../components/ui/Modal';
import CheckoutFlow from '../../hooks/CheckoutFlow';
import CommonPagination from '../../components/ui/Pagination';
 
const InvoicesAndPayments = () => {
    const [selectedStatus, setSelectedStatus] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isCheckoutFlow, setIsCheckoutFlow] = useState(false);
 
    // console.log('selectedInvoice', selectedInvoice);
    const [grandTotalAmount, setGrandTotalAmount] = useState(null);
 
    const statusMap = {
        1: undefined, // All
        2: 'pending',
        3: 'paid',
    };
    const { userDetails } = useSelector((state) => state.user);
    const isUserFromIndia = userDetails.phoneCode === '+91';
 
    // console.log('userDetails', userDetails);
 
    const { data: allInvoiceData, isLoading } = useGetInvoiceQuery({
        params: `?page=${currentPage}`,
        isUserFromIndia,
    });
    const { data: PendingInvoiceData } = useGetInvoiceQuery({
        params: `?page=${currentPage}${`&status=PENDING`}`,
        isUserFromIndia,
    });
 
    // Razorpay API hooks
    const [createRazorpayOrder] = useCreateRazorpayOrderMutation();
    const [verifyRazorpayOrder] = useVerifyRazorpayOrderMutation();
    const [orderMembership] = useOrderMembershipMutation();
    const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
 
    const [isPaymentError, setIsPaymentError] = useState(false);
    const [paymentErrorMessage, setPaymentErrorMessage] = useState('');
    // Razorpay payment hook
    const {
        displayRazorpay,
        paymentSuccess,
        paymentError,
        isProcessing,
        setPaymentError,
        setPaymentSuccess,
    } = useRazorpayPayment({
        navigate: () => { }, // We'll handle success differently for invoices
        handleCancel: () => { },
        onSuccess: () => {
            // Refresh invoice data after successful payment
            window.location.reload();
        },
        onError: (message) => {
            // console.log('paymentErrorMessage', message);
            setIsPaymentError(true);
            setPaymentErrorMessage(message);
        },
        suppressDefaultRedirect: true,
    });
    const { data: PaidInvoiceData } = useGetInvoiceQuery({
        params: `?page=${currentPage}${`&status=PAID`}`,
        isUserFromIndia,
    });
    const [selectedInvoiceIdToViewDetails, setSelectedInvoiceIdToViewDetails] = useState(null);
    const dataInUse = {
        1: allInvoiceData?.data?.invoices || [],
        2: PendingInvoiceData?.data?.invoices || [],
        3: PaidInvoiceData?.data?.invoices || [],
    };
    const pagination = dataInUse[selectedStatus]?.data?.pagination;
    // console.log('pagination', pagination, dataInUse[selectedStatus]);
 
    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setCurrentPage(1);
            setDebouncedSearch(value);
        }, 500),
        [],
    );
    // Helper function to capitalize first letter
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        debouncedSearchHandler(value);
    };
 
    const capitalize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : str);
 
    const showModal = () => {
        setIsModalOpen(true);
    };
 
    const handleOk = () => {
        setIsModalOpen(false);
    };
 
    const handleCancel = () => {
        setIsModalOpen(false);
    };
 
    const handlePayInvoice = async (invoice) => {
        if (!invoice) {
            setPaymentError('No invoice selected for payment');
            return;
        }
        // console.log(invoice);
        // Check if invoice is already paid
        if (invoice.status === 'PAID') {
            setPaymentError('Invoice is already paid');
            return;
        }
 
        try {
            if (isUserFromIndia) {
                // Create order data for invoice payment
                const orderPayload = {
                    totalAmount: parseFloat(invoice.invoiceAmount),
                    currency: 'INR',
                    paymentMethod: 'RAZORPAY',
                    // paymentMethod:'INVOICE_PAYMENT',
                    orderNumber: invoice.invoiceId,
                    orderType: invoice.invoiceType,
                };
                // console.log(orderPayload);
 
                // Call displayRazorpay with the order payload
                await displayRazorpay(null, null, createRazorpayOrder, verifyRazorpayOrder, {
                    data: orderPayload,
                });
            } else {
                setSelectedInvoice(invoice);
                setIsCheckoutFlow(true);
            }
        } catch (error) {
            console.error('Payment initiation failed:', error);
            setPaymentError('Failed to initiate payment. Please try again.');
        }
    };
    const toReadable = (text) =>
        text
            ?.toLowerCase()
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());
 
    const parcelStatus = [
        { id: 1, label: 'All Invoices' },
        { id: 2, label: 'Pending' },
        { id: 3, label: 'Paid' },
    ];
    const columns = [
        {
            title: 'Invoice ID',
            dataIndex: 'invoiceId',
            key: 'invoiceId',
            render: (invoice_id) => (
                <Typography
                    variant="span"
                    type="b3"
                    className="!text-gray-800"
                >
                    {invoice_id}
                </Typography>
            ),
        },
        {
            title: 'Name',
            dataIndex: 'userName',
            key: 'name',
            render: (name) => (
                <Typography
                    variant="span"
                    type="b3"
                    className="!text-gray-800"
                >
                    {name}
                </Typography>
            ),
        },
        {
            title: 'Date Issued',
            dataIndex: 'invoiceDate',
            key: 'invoiceDate',
            render: (date_issued) => (
                <Typography
                    variant="span"
                    type="b3"
                    className="!text-gray-800"
                >
                    {date_issued}
                </Typography>
            ),
        },
        {
            title: 'Total Amount ',
            dataIndex: 'invoiceAmount',
            key: 'invoiceAmount',
            render: (totalAmmount) => (
                <Typography
                    variant="span"
                    type="b3"
                    className="!text-gray-800"
                >
                    {isUserFromIndia ? '₹' : '$'} {totalAmmount}
                </Typography>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                // #4 — show real status; do NOT flip pending → paid
                const finalStatus = status?.toLowerCase();
 
                return <Label status={finalStatus}>{finalStatus}</Label>;
            },
        },
        {
            title: 'Type',
            dataIndex: 'invoiceCategory',
            key: 'invoiceCategory',
            render: (cat, record) => (
                <Typography
                    variant="span"
                    type="b3"
                    className="!text-gray-800"
                >
                    {cat ? toReadable(cat) : record?.invoiceType}
                </Typography>
            ),
        },
        // {
        //     title: 'Due Date',
        //     dataIndex: 'dueDate',
        //     key: 'dueDate',
        //     render: (due_date) => (
        //         <Typography
        //             variant="span"
        //             type="b3"
        //             className="!text-gray-800"
        //         >
        //             {due_date}
        //         </Typography>
        //     ),
        // },
 
        // {
        //     title: 'Action',
        //     dataIndex: 'action',
        //     key: 'action',
        //     render: (actions, record) =>
        //         record.status === 'PAID' ? (
        //             <Button
        //                 type="secondary"
        //                 className="text-xs border-[1px] !text-black-500 rounded-lg border-stroke p-2 text-center cursor-pointer"
        //                 onClick={() => {
        //                     setSelectedInvoiceIdToViewDetails(record?.id);
        //                     setGrandTotalAmount(record?.invoiceAmount);
        //                     showModal();
        //                 }}
        //             >
        //                 View
        //             </Button>
        //         ) : (
        //             <Button
        //                 type="primary"
        //                 className="text-xs border-[1px] rounded-lg border-stroke p-2 text-center cursor-pointer bg-black text-white"
        //                 onClick={() => handlePayInvoice(record)}
        //             >
        //                 Pay Now
        //             </Button>
        //         ),
        // },
        {
            title: 'Action',
            dataIndex: 'action',
            key: 'action',
            render: (_, record) => {
                // #4 — show real status; do NOT flip pending → paid
                const finalStatus = record.status?.toLowerCase();
 
                return finalStatus === 'paid' ? (
                    <Button
                        type="secondary"
                        className="text-xs border-[1px] !text-black-500 rounded-lg border-stroke p-2 text-center cursor-pointer"
                        onClick={() => {
                            setSelectedInvoiceIdToViewDetails(record?.id);
                            setGrandTotalAmount(record?.invoiceAmount);
                            showModal();
                        }}
                    >
                        View
                    </Button>
                ) : (
                    <Button
                        type="primary"
                        className="text-xs border-[1px] rounded-lg border-stroke p-2 text-center cursor-pointer bg-black text-white"
                        onClick={() => handlePayInvoice(record)}
                    >
                        Pay Now
                    </Button>
                );
            },
        },
    ];
 
    return (
        <>
            <div className="p-6 max-sm:p-4 bg-bg space-y-6 max-sm:space-y-4 h-full max-sm:h-fit overflow-y-auto w-full max-sm:w-screen min-md:pt-20">
                <div className="bg-white p-6 rounded-lg space-y-6 h-max">
                    {/* <----------------------------- Pending Invoices --------------------------> */}
                    {PendingInvoiceData?.data?.invoices.length > 0 && (
                        <div>
                            <Typography
                                variant="h2"
                                type="b2"
                                className=" mb-4 !text-black-500"
                            >
                                Pending Invoices
                            </Typography>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {PendingInvoiceData?.data.invoices
                                    .slice(0, 3)
                                    .map((invoice, index) => (
                                        <InvoicePreview
                                            key={invoice.invoice_id || index}
                                            invoice={invoice}
                                            isUserFromIndia={isUserFromIndia}
                                            onPayAmount={() => handlePayInvoice(invoice)}
                                        />
                                    ))}
                            </div>
                        </div>
                    )}
                    {/* <--------------------------- My Parcel -------------------------> */}
                    <div>
                        <div className="flex justify-between max-sm:flex-col max-sm:justify-start">
                            <Typography
                                variant="h3"
                                type="b2"
                                className=" !text-black-500 mb-4"
                            >
                                Invoices List
                            </Typography>
                            <div className="flex flex-row gap-4 max-sm:w-full">
                                <div className="border-[1px] max-sm:w-full border-stroke rounded-lg px-3 py-2 cursor-pointer flex gap-2 ">
                                    <img
                                        src={magnifyGlass}
                                        alt="glass"
                                        className="max-sm:w-3"
                                    />
                                    <input
                                        onChange={handleSearchChange}
                                        value={searchTerm}
                                        type="text"
                                        placeholder="Search"
                                        className="outline-none placeholder-gray-800 placeholder:text-[12px]"
                                    />
                                </div>
 
                                {/* Filter Drawer */}
                                {/* <div
                                    onClick={() => setOpen(true)}
                                    type="primary"
                                    className="border-[1px] border-stroke rounded-lg p-2 cursor-pointer flex justify-center "
                                >
                                    <img
                                        src={FilterIcon}
                                        alt="filter"
                                        className="h-6"
                                    />
                                </div> */}
                            </div>
                        </div>
 
                        <div className="bg-bg rounded-lg p-1 flex gap-1 justify-between overflow-x-auto my-4 w-fit">
                            {parcelStatus.map((option) => (
                                <h5
                                    key={option.id}
                                    className={` text-sm font-semibold cursor-pointer rounded-sm p-2 text-nowrap ${selectedStatus === option.id
                                            ? 'text-primaryDark bg-white border-[1px] border-stroke'
                                            : 'text-lightGray'
                                        }`}
                                    onClick={() => {
                                        setSelectedStatus(option.id);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <Typography
                                        variant="span"
                                        type="b3"
                                        className="!text-black-500 !font-medium"
                                    >
                                        {option.label}
                                    </Typography>
                                </h5>
                            ))}
                        </div>
 
                        {/* for web */}
                        <div className="mb-6 max-sm:hidden">
                            <Table
                                columns={columns}
                                dataSource={dataInUse[selectedStatus]}
                                pagination={
                                    pagination?.total_records
                                        ? {
                                            current: pagination.pageRange?.currentPage || 1,
                                            total: pagination.total_records,
                                            pageSize: pagination.pageSize,
                                            onChange: (page) => setCurrentPage(page),
                                        }
                                        : false
                                }
                                loading={isLoading}
                                bordered={false}
                                rowHoverable={false}
                                className="w-full custom-table custom-header-height border border-stroke items-center rounded-lg"
                                rowClassName="text-gray-800 font-semibold text-sm cursor-pointer"
                                scroll={{ x: 'max-content' }}
                            />
                        </div>
 
                        {/* for mobile */}
                        <div className="flex flex-col gap-4 sm:hidden">
                            {dataInUse[selectedStatus].map((data, i) => {
                                // console.log('datadatadata', data);
                                return (
                                    <div
                                        key={data?.invoiceId}
                                        className="border-b-[1px] border-stroke bg-bg p-4 flex flex-col gap-4 rounded-lg"
                                    >
                                        <h5 className="font-semibold">{data?.name}</h5>
                                        <div className="flex gap-4 justify-between">
                                            <div className="flex flex-col gap-1">
                                                <h6 className="text-lightGray text-xs">
                                                    Invoice ID
                                                </h6>
                                                <h5 className="font-medium text-sm">
                                                    {data?.invoiceId}
                                                </h5>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <h6 className="text-lightGray text-xs">
                                                    Date Issues
                                                </h6>
                                                <h5 className="font-medium text-sm">
                                                    {data?.invoiceDate}
                                                </h5>
                                            </div>
                                        </div>
                                        <div className="flex gap-4 justify-between">
                                            <div className="flex flex-col gap-1">
                                                <h6 className="text-lightGray text-xs">
                                                    Total Amount
                                                </h6>
                                                <h5 className="font-medium text-sm">
                                                    {' '}
                                                    {isUserFromIndia ? '₹' : '$'}{' '}
                                                    {data?.invoiceAmount}
                                                </h5>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <h6 className="text-lightGray text-xs">Status</h6>
                                                <div
                                                    className={`${STATUS_COLOR[data?.status]
                                                        } px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
                                                >
                                                    {/* #4 — show real status */}
                                                    {data?.status?.toLowerCase()}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-4 justify-between">
                                            <div className="flex flex-col gap-1">
                                                <h6 className="text-lightGray text-xs">Type</h6>
                                                <h5 className="font-medium text-sm">
                                                    {data.invoiceCategory
                                                        ? toReadable(data.invoiceCategory)
                                                        : data?.invoiceType}
                                                </h5>
                                            </div>
                                            {/* <div className="flex flex-col gap-1">
                                                <h6 className="text-lightGray text-xs">Due Date</h6>
                                                <h5 className="font-medium text-sm">-</h5>
                                            </div> */}
                                        </div>
                                        {data?.status === 'PENDING' ? (
                                            <Button
                                                type="primary"
                                                className="text-xs border-[1px] rounded-lg border-stroke p-2 text-center cursor-pointer bg-black text-white"
                                                onClick={() => handlePayInvoice(data)}
                                            >
                                                Pay Now
                                            </Button>
                                        ) : (
                                            <button
                                                onClick={() => {
                                                    setSelectedInvoiceIdToViewDetails(data?.id);
                                                    setGrandTotalAmount(data?.invoiceAmount);
                                                    showModal();
                                                }}
                                                className="rounded-lg border-[1px] border-stroke py-2 px-3 text-xs font-medium bg-white"
                                            >
                                                View Invocie Details
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
 
                            {/* <CommonPagination
                                currentPage={pagination?.pageRange?.currentPage || 1}
                                setCurrentPage={setCurrentPage}
                                pageSize={pagination?.pageSize}
                                setPageSize={setPageSize}
                                totalItems={pagination?.total_records}
                            /> */}
                        </div>
                    </div>
                </div>
                {/* <------------------------------ InvoceDetailsModal ------------------> */}
                <InvoceDetailsModal
                    handleOk={handleOk}
                    handleCancel={handleCancel}
                    isModalOpen={isModalOpen}
                    selectedInvoiceId={selectedInvoiceIdToViewDetails}
                    grandTotalAmount={grandTotalAmount}
                    isUserFromIndia={isUserFromIndia}
                />
            </div>
 
            {isCheckoutFlow && (
                <Modal
                    open={isCheckoutFlow}
                    className="!w-[70vw] !max-h-[90vh]  overflow-y-auto "
                    footer={null}
                    onCancel={() => {
                        setIsCheckoutFlow(false);
                    }}
                >
                    {isCheckoutFlow && (
                        <CheckoutFlow
                            publicKey={import.meta.env.VITE_CHECKOUT_PUBLIC_KEY}
                            onSuccessPayment={() => {
                                setIsCheckoutFlow(false);
                            }}
                            selectedPlanDetails={{
                                price: selectedInvoice?.invoiceAmount?.toString(),
                                id: selectedInvoice?.id?.toString(),
                            }}
                            onErrorPayment={(error) => {
                                setIsCheckoutFlow(false);
                                setIsPaymentError(true);
                                setPaymentErrorMessage(error);
                            }}
                            paymentType={
                                selectedInvoice?.invoiceType === 'MEMBERSHIP'
                                    ? 'membership'
                                    : 'shipping'
                            }
                        />
                    )}
                </Modal>
            )}
            <ErrorModal
                open={isPaymentError}
                onCancel={() => setIsPaymentError(false)}
                title="Payment Verification Failed"
                description={paymentErrorMessage}
            />
        </>
    );
};
export default InvoicesAndPayments;
 
 