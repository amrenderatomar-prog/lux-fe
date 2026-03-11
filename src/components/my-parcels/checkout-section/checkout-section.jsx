import React, { useEffect, useState } from 'react';
// import { useGetOrderSummaryMutation } from '../../../pages/usersPage/feature/userApi';
import shipmaticIcon from '../../../assets/icons/SHIPMATIC-3.png';
import { errorNotification } from '../../Modals/notifications';
const CheckoutSection = (props) => {
    const {
        orderId,
        companyBrandLogo,
        companyName,
        estimatedDeliveryTime,
        serviceType,
        shippingCost,
        data,
        currency = true,
        hasMembership,
        setOrderDetails,
        orignalPrice,
        couponInput,
        setCouponInput,
        isDiscountApplied,
        discountCoupon,
        handleApplyCoupon,
        orderSummary,
        currentRemainingDays,
    } = props;

    const [cachedSummaryData, setCachedSummaryData] = useState(null);
    // const [couponInput, setCouponInput] = useState('');
    // const [isDiscountApplied, setIsDiscountApplied] = useState(false);
    // const [discountCoupon, setDiscountCoupon] = useState("");
    // let error = orderSummaryError;

    // const [getOrderSummary, { isLoading: isLoadingGetOrderSummary, data: orderSummary, error }] = useGetOrderSummaryMutation();

    // const orderSummaryData = orderSummary?.data ?? error?.data?.data;
    // const orderSummaryData = orderSummary?.data;
    const orderSummaryData = orderSummary?.data || cachedSummaryData;

    // const shippingCharges = orderSummaryData?.shippingCharges;
    const extraStorage = orderSummaryData?.extraStorage;
    // const serviceFee = orderSummaryData?.serviceFee;
    // const customsFee = orderSummaryData?.customsFee;
    // const total = orderSummaryData?.total;

    const shippingServiceDetails = orderSummaryData?.shippingService;
    const shippingAddressDetails = orderSummaryData?.shippingAddress;
    const billingAddressDetails = orderSummaryData?.billingAddress;
    const billingSummaryDetails = orderSummaryData?.billingSummary;
    const billing = billingSummaryDetails || {};
    const currencySymbol = orderSummaryData?.currencySymbol || '';


    // Use hasMembership from API response as the most reliable source
    const isUserMember = orderSummaryData?.hasMembership ?? hasMembership;

    // For non-members: calculate what they COULD save (15% of base shipping)
    const potentialMembershipSavings = !isUserMember
        ? Math.round((Number(billing.baseShipping) * 15) / 100)
        : 0;

    // useEffect(() => {
    //     if (orderId) {
    //         getOrderSummary({
    //             parcelId: orderId, payload: {
    //                 currency: currency === "$" ? "USD" : "INR"
    //             }
    //         });
    //     }
    // }, [orderId]);

    // useEffect(() => {
    //     if (error) {
    //         console.log("Order Summary Error", error?.data);

    //         // Show error message
    //         if (error?.data?.discountError || error?.data?.message) {
    //             errorNotification(error?.data?.discountError ?? error?.data?.message);
    //         }
    //     }
    // }, [error]);

    useEffect(() => {
        if (!orderSummaryData || !billingSummaryDetails) return;

        setOrderDetails({
            isPaymentRequired: billingSummaryDetails?.total > 0,
            invoiceId: orderSummaryData?.orderNumber,
            billingSummary: billingSummaryDetails,
        });
    }, [orderSummaryData]);

    useEffect(() => {
        if (orderSummary?.data) {
            setCachedSummaryData(orderSummary.data);
        }
    }, [orderSummary]);

    const handleApplyCouponClick = () => {
        if (handleApplyCoupon) {
            handleApplyCoupon();
        }
    };

    const overdueChargePerDayMap = {
        '₹': 50, // ₹50 per day
        '$': 50 / 83, // $1 per day
    };

    const isExtraStorage = currentRemainingDays < 0;

    const overdueChargePerDay = overdueChargePerDayMap[currency] || 0;

    const overdueChargeCalculation = isExtraStorage
        ? Math.abs(currentRemainingDays) * overdueChargePerDay
        : 0;

    // const shippingCharges = Number(billingSummaryDetails?.shippingCharges || 0);
    // const couponDiscount = Number(billingSummaryDetails?.discount || 0);

    return (
        <>
            <div className="col-span-2 max-sm:col-span-1">
                <h5 className="text-sm font-semibold mb-4">Shipping Service</h5>
                <div className={`cursor-pointer rounded-lg border-[1px] border-stroke bg-bg p-4`}>
                    <div className="w-full flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-base">{shippingServiceDetails?.name}</h4>
                        <div className="h-[24px] w-[74px]">
                            <img
                                src={shipmaticIcon}
                                alt="company-brand-logo"
                                className="h-[24px] w-[74px] object-contain"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-4">
                        <div className="col-span-1 flex flex-col gap-1">
                            <h6 className="text-xs text-lightGray font-normal">
                                Estimated Delivery Time
                            </h6>
                            <h5 className="font-semibold text-sm ">
                                {/* {shippingServiceDetails?.estimatedDelivery?.replace(
                                    /\b0(\d)/g,
                                    '$1',
                                )} */}
                                3-10 Business Days
                            </h5>
                        </div>
                        <div className="col-span-1 flex flex-col gap-1">
                            <h6 className="text-xs text-lightGray font-normal">Service Type</h6>
                            <h5 className="font-semibold text-sm capitalize">
                                {/* {shippingServiceDetails?.serviceType} */}
                                Express
                            </h5>
                        </div>
                        <div className="col-span-1 flex flex-col gap-1">
                            <h6 className="text-xs text-lightGray font-normal">Shipping Cost</h6>
                            <h6 className="font-semibold text-sm ">
                                {currencySymbol}
                                {Number(billing.baseShipping).toFixed(2)}

                                {/* {`${currency}${shippingServiceDetails?.shippingCost || '0.00'}`} */}
                                {/* {`${currency}${billingSummaryDetails?.shippingCharges || '0.00'}`} */}
                            </h6>
                        </div>
                    </div>
                </div>
                <div className="flex flex-row max-sm:flex-col max-sm:gap-1 gap-5">
                    <div>
                        <h5 className="text-sm font-semibold my-4">Shipping Address</h5>
                        <div
                            className={`cursor-pointer rounded-lg border-[1px] border-stroke p-4 flex gap-2 items-start bg-bg mb-6 max-sm:mb-4`}
                        >
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs font-normal text-lightGray">
                                    {/* {selectedShippingAddressDetails.addressTitle} */}
                                </h5>
                                <h4 className="text-xs font-medium">
                                    {/* {[
                                        selectedShippingAddressDetails?.username,
                                        selectedShippingAddressDetails?.addressLine1,
                                        selectedShippingAddressDetails?.addressLine2,
                                        selectedShippingAddressDetails?.city,
                                        selectedShippingAddressDetails?.state,
                                        selectedShippingAddressDetails?.country,
                                        selectedShippingAddressDetails?.zipcode,
                                    ]
                                        .filter(Boolean)
                                        .join(', ')} */}
                                    {shippingAddressDetails}
                                </h4>
                                <h5 className="text-xs font-normal text-lightGray">
                                    {/* {selectedShippingAddressDetails.mobileNo} */}
                                </h5>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h5 className="text-sm font-semibold my-4">Billing Address</h5>
                        <div
                            className={`cursor-pointer rounded-lg border-[1px] border-stroke p-4 flex gap-2 items-start bg-bg mb-6 max-sm:mb-4`}
                        >
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs font-normal text-lightGray">
                                    {/* {selectedBillingAddressDetails.addressTitle} */}
                                </h5>
                                <h4 className="text-xs font-medium">
                                    {/* {[
                                        selectedBillingAddressDetails?.username,
                                        selectedBillingAddressDetails?.addressLine1,
                                        selectedBillingAddressDetails?.addressLine2,
                                        selectedBillingAddressDetails?.city,
                                        selectedBillingAddressDetails?.state,
                                        selectedBillingAddressDetails?.country,
                                        selectedBillingAddressDetails?.zipcode,
                                    ]
                                        .filter(Boolean)
                                        .join(', ')} */}
                                    {billingAddressDetails}
                                </h4>
                                <h5 className="text-xs font-normal text-lightGray">
                                    {/* {selectedBillingAddressDetails.mobileNo} */}
                                </h5>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t-[1px] border-stroke flex max-sm:flex-col max-sm:items-start items-center gap-10 max-sm:gap-4 pt-6 max-sm:pt-4">
                    <div className="flex flex-col gap-2">
                        <h4 className="text-sm font-semibold">Have a Coupon ?</h4>
                        <p className="font-normal text-xs text-lightGray text-nowrap">
                            Enter code to get instant discount
                        </p>
                    </div>
                    <div className="p-2 rounded-lg flex gap-2 bg-bg w-full h-fit justify-between items-center">
                        <input
                            type="text"
                            placeholder="Enter"
                            className="outline-none h-fit w-full"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                        />
                        <h5
                            className="py-2 px-3 bg-white rounded-lg border-[1px] border-stroke font-medium text-xs cursor-pointer"
                            onClick={handleApplyCouponClick}
                        >
                            Apply
                        </h5>
                    </div>
                </div>
            </div>
            <div className="col-span-1 border-[1px] border-stroke rounded-lg p-6 max-sm:p-4 flex gap-4 flex-col">
                <h5 className="text-sm font-semibold">Billing Summary</h5>
                <div className="flex gap-2 flex-col text-xs font-semibold">
                    <div className="w-full flex justify-between">
                        <h6 className="text-lightGray">Shipping Charges</h6>
                        {/* <h6>${shippingCharges.toFixed(2)}</h6> */}
                        {/* billingSummaryDetails?.shippingCharges */}
                        <h6>
                            {currencySymbol}
                            {Number(billing.baseShipping).toFixed(2)}
                        </h6>
                    </div>

                    {!isUserMember && potentialMembershipSavings > 0 && (
                        <p className="text-xs text-green-600 mt-1">
                            💡 You could save {currencySymbol}
                            {potentialMembershipSavings} with Membership!
                        </p>
                    )}

                    {billing.membershipDiscount > 0 && (
                        <div className="w-full flex justify-between text-green-600">
                            <h6>Membership Discount</h6>
                            <h6>
                                15% -{currencySymbol}
                                {billing.membershipDiscount}
                            </h6>
                        </div>
                    )}

                    {billing.couponDiscount > 0 && (
                        <div className="w-full flex justify-between">
                            <h6>Coupon</h6>
                            <h6>
                                -{currencySymbol}
                                {billing.couponDiscount}
                            </h6>
                        </div>
                    )}

                    {billing.extraStorage > 0 && (
                        <div className="w-full flex justify-between">
                            <h6>Extra Storage</h6>
                            <h6>
                                -{currencySymbol}
                                {billing.extraStorage}
                            </h6>
                        </div>
                    )}
                </div>
                <div className="w-full flex justify-between font-semibold pt-4 border-t">
                    <h6>Total</h6>
                    <h6>
                        {currencySymbol}
                        {billing.total}
                    </h6>
                </div>
            </div>
        </>
    );
};

export default CheckoutSection;
