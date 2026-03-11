import { Divider, Typography, Modal } from 'antd';
import { useGetInvoiceDetailQuery } from '../../pages/usersPage/feature/InvoicesAndPayments';
const { Title, Text } = Typography;
import useGetUserMembership from '../../hooks/useGetUserMembership';

const InvoceDetailsModal = ({
    isModalOpen,
    handleOk,
    handleCancel,
    selectedInvoiceId,
    grandTotalAmount,
    isUserFromIndia,
}) => {
    const { data: InvoiceData } = useGetInvoiceDetailQuery(selectedInvoiceId);
    const { isPaidUser } = useGetUserMembership();

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    // Helper function to format order type
    const formatOrderType = (orderType) => {
        if (orderType === 'COMBINED') return 'Combined Parcel';
        return orderType || 'Parcel Forwarding';
    };

    // Helper function to format payment method
    const formatPaymentMethod = (paymentMethod) => {
        if (paymentMethod === 'RAZORPAY') return 'Razorpay';
        return paymentMethod || 'N/A';
    };

    // Get order data
    const orderData = InvoiceData?.data;
    return (
        <Modal
            title="Invoice"
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal-invoice no-scrollbar"
        >
            <div className="bg-white rounded-lg relative">
                <div className="flex max-sm:flex-wrap justify-between gap-20 max-sm:gap-0 w-full">
                    {/* Left - Basic Info */}
                    <div className="w-1/2 max-sm:w-full">
                        <div className="w-[40%] max-sm:w-full">
                            <div className=" text-primaryDark font-semibold text-[28px] mb-4">
                                {orderData?.user?.fullName || 'N/A'}
                            </div>
                            <div className="space-y-2 w-full max-sm:py-4 max-sm:border-t-[1px] max-sm:border-stroke">
                                <div className="flex gap-4 text-sm justify-between">
                                    <h5
                                        type="secondary"
                                        className="text-xs text-lightGray"
                                    >
                                        Invoice ID
                                    </h5>
                                    <h5 className="font-medium text-sm">
                                        {orderData?.orderNumber || 'N/A'}
                                    </h5>
                                </div>
                                <div className="flex gap-4 text-sm justify-between">
                                    <h5
                                        type="secondary"
                                        className="text-xs text-lightGray"
                                    >
                                        Date
                                    </h5>
                                    <h5 className="font-medium text-sm">
                                        {formatDate(orderData?.createdAt)}
                                    </h5>
                                </div>
                                <div className="flex gap-4 text-sm justify-between">
                                    <h5
                                        type="secondary"
                                        className="text-xs text-lightGray"
                                    >
                                        Type
                                    </h5>
                                    <h5 className="font-medium text-sm">
                                        {formatOrderType(orderData?.orderType)}
                                    </h5>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-1/2 max-sm:w-full flex gap-20 max-sm:gap-4 max-sm:py-4 max-sm:border-t-[1px] max-sm:border-stroke justify-between">
                        {/* Middle - Shipping Address */}
                        <div className="">
                            <Text
                                strong
                                className="text-sm"
                            >
                                Shipping Address
                            </Text>
                            <div className="mt-2 text-sm text-gray-600 space-y-1">
                                <p>{orderData?.user?.fullName || 'N/A'}</p>
                                <p>{orderData?.shippingAddress || 'Address not available'}</p>
                            </div>
                        </div>

                        {/* Right - Billing Address */}
                        <div className=" ">
                            <Text
                                strong
                                className="text-sm"
                            >
                                Billing Address
                            </Text>
                            <div className="mt-2 text-sm text-gray-600 space-y-1">
                                <p>{orderData?.user?.fullName || 'N/A'}</p>
                                <p>{orderData?.billingAddress || 'Address not available'}</p>
                            </div>
                        </div>
                    </div>
                </div>
                {/* <---------------- Order Details -----------------------> */}
                <div className="mt-10 max-sm:mt-4 max-sm:py-4 max-sm:border-t-[1px] max-sm:border-stroke">
                    <div className="mb-4">
                        <Text
                            strong
                            className="text-sm"
                        >
                            Order Details
                        </Text>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Order Type:</span>
                            <span className="text-sm font-medium">
                                {formatOrderType(orderData?.orderType)}
                            </span>
                        </div>
                        {/* <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Status:</span>
                            <span className="text-sm font-medium">
                                {orderData?.status || 'N/A'}
                            </span>
                        </div> */}
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Payment Status:</span>
                            <span className="text-sm font-medium">
                                {orderData?.paymentStatus || 'N/A'}
                            </span>
                        </div>
                        {orderData?.combineParcel && (
                            <>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Parcel ID:</span>
                                    <span className="text-sm font-medium">
                                        {orderData.combineParcel.combinedParcelId}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Shipment Status:</span>
                                    <span className="text-sm font-medium">
                                        {orderData.combineParcel.shipmentStatus}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">
                                        Consolidation Status:
                                    </span>
                                    <span className="text-sm font-medium">
                                        {orderData.combineParcel.consolidationStatus}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                {/* <-------------------- Billing ----------------------> */}
                <div className="flex justify-between flex-wrap p-6 max-sm:p-0 max-sm:flex-col-reverse">
                    {/* Left - Payment Method */}
                    <div className="flex-1">
                        <div
                            strong
                            className="text-sm block mb-4 font-semibold"
                        >
                            Payment Method
                        </div>
                        <div className="text-lightGray text-sm font-normal">
                            {formatPaymentMethod(orderData?.paymentMethod)}
                        </div>
                    </div>

                    {/* Right - Totals */}
                    <div className="text-right space-y-2 w-full sm:w-auto flex-1">
                        <div className="flex justify-between gap-10 text-sm">
                            <div className="text-primaryDark text-sm font-semibold">Sub Total</div>
                            <div className=" text-base font-semibold text-primaryDark">
                                {isUserFromIndia ? '₹' : '$'}
                                {grandTotalAmount || '0.00'}
                            </div>
                        </div>
                        {/* <div className="flex justify-between gap-10 text-sm text-gray-600">
                            <div className=" text-sm text-lightGray font-semibold">Tax</div>
                            <div className="text-base text-lightGray font-semibold">$0.00</div>
                        </div> */}
                        <div className="flex justify-between gap-10 text-sm text-gray-600">
                            <div className="text-sm text-lightGray font-semibold">Discount</div>
                            <div className="text-base text-lightGray font-semibold">0%</div>
                        </div>

                        <Divider />

                        <div className="flex justify-between gap-10 text-lg font-semibold items-center">
                            <div className="text-sm text-primaryDark font-semibold">
                                Grand Total
                            </div>
                            <div className="text-3xl text-primaryDark font-semibold">
                                {isUserFromIndia ? '₹' : '$'} {grandTotalAmount || '0.00'}
                            </div>
                        </div>
                        <div className="sm:hidden">
                            <Divider />
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};
export default InvoceDetailsModal;
