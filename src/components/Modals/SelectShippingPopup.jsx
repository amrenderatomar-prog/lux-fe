import { v4 as uuidv4 } from 'uuid';
import { Checkbox, Input } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import React, { useState, useEffect, useRef } from 'react';

//UI Components

import Modal from '../ui/Modal';
import AddressSelectModal from './AddressSelectModal';
import ShippingAddressModal from './ShippingAddressModal';
import TooltipIcon from '../../assets/icons/TooltipIcon.svg';
import ShippingCard from '../my-parcels/shipping-card/shipping-card';
import CheckoutSection from '../my-parcels/checkout-section/checkout-section';
import SelectShippingAddress from '../my-parcels/select-shipping-address/select-shipping-address';

import { Typography, Button } from '../common';
import { SuccessModal } from '../ui/SuccessModal';
import { successNotification, errorNotification } from './notifications';

// Hooks
import useRazorpayPayment from '../../hooks/useRazorpayPayment';

// API services
import {
    useGetAddressesQuery,
    useCreateOrderMutation,
    useGetOrderSummaryMutation,
    useVerifyRazorpayOrderMutation,
    useCreateRazorpayOrderMutation,
    useGetProfileQuery,
} from '../../pages/usersPage/feature/userApi';

import {
    useGetShippingRateListQuery,
    useUploadShippingEstimatorValueMutation,
} from '../../pages/ShippingRateManagement/shippingApi';

import { useDiscountParcelMutation } from '../../pages/parcelManagement/feature/parcelApi';
import { useUploadParcelFileMutation } from '../../pages/parcelManagement/feature/parcelApi';
import getMembershipDiscount from '../../lib/getMembershipDiscount';
import { useSelector } from 'react-redux';
import { useCreateTransactionMutation } from '../../pages/MyParcels/feature/myParcelsApi';

const SelectShippingPopup = ({
    isModalOpen,
    handleOk,
    handleCancel,
    parcelId,
    orderType,
    parcelData,
    setSelectedTab,
    chargeableWeight = '',
    currentRemainingDays,
}) => {
    const totalConsolidatedParcelWeight = chargeableWeight
        ? chargeableWeight
        : parcelData?.parcels
            ?.reduce((acc, parcel) => {
                const accWeight = parseFloat(acc) || 0;
                const parcelWeight = parseFloat(parcel.weight) || 0;
                return accWeight + parcelWeight;
            }, 0)
            ?.toFixed(2);

    const { userDetails } = useSelector((state) => state.user);

    const isUserFromIndia = userDetails.phoneCode === '+91';

    console.log('totalConsolidatedParcelWeight', totalConsolidatedParcelWeight);

    const { data, isLoading } = useGetProfileQuery();

    const membershipType = data?.data?.userMemberships[0]?.membership?.membershipType;
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [addressType, setAddressType] = useState('shipping'); // or "billing"

    const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
    const [selectModalType, setSelectModalType] = useState('shipping');
    const navigate = useNavigate();
    const { data: addressesList, isLoading: addressesLoading } = useGetAddressesQuery();
    const { data: shippingRateData, isLoading: shippingRateLoading } =
        useGetShippingRateListQuery();

    const countryOfOrigin =
        parcelData?.warehouse?.country || parcelData?.parcels[0]?.warehouse?.country;

    const destinationCountry = addressesList?.data?.filter((address) => address?.isdefault)?.[0]
        ?.country;

    console.log('countryOfOrigin', countryOfOrigin, destinationCountry);

    const shippingRate = shippingRateData?.data || [];

    const { displayRazorpay, paymentSuccess } = useRazorpayPayment({
        navigate,
        handleCancel,
        suppressDefaultRedirect: true,
        currency: isUserFromIndia ? 'INR' : 'USD',
        onSuccess: () => {
            navigate('/user/my-parcels');
            handleCancel();
            setSelectedTab('Out for Delivery');
        },
    });

    const [createRazorpayOrder, { isLoading: isLoadingCreateRazorpayOrder }] =
        useCreateRazorpayOrderMutation();
    const [
        verifyRazorpayOrder,
        { isLoading: isLoadingVerifyRazorpayOrder, data: verifyRazorpayOrderData },
    ] = useVerifyRazorpayOrderMutation();

    const [
        getOrderSummary,
        { isLoading: isLoadingGetOrderSummary, data: orderSummary, error: orderSummaryError },
    ] = useGetOrderSummaryMutation();

    const shippingAddresses = addressesList?.data || []; // TODO: Shipping addresses

    const defaultShippingAddress = shippingAddresses?.filter((address) => address?.isdefault)?.[0];
    const defaultBillingAddress = shippingAddresses?.filter((address) => address?.isdefault)?.[0];

    //
    const [orderDetails, setOrderDetails] = useState({
        isPaymentRequired: true,
        invoiceId: null,
    });

    const [shippingOrderId, setShippingOrderId] = useState(null);
    const [selectedShippingAddress, setSelectedShippingAddress] = useState(); // ^ // TODO: Shipping addresses

    const [shippingAddressList, setShippingAddressList] = useState([]); // TODO: Shipping addresses

    const [selectedBillingAddress, setSelectedBillingAddress] = useState(null);
    const [isCheckout, setIsCheckout] = useState(false);
    const [isBillingSameAsShipping, setIsBillingSameAsShipping] = useState(true);
    const [billingAddressList, setBillingAddressList] = useState([]);
    // Add a temp state to hold the address selection in the modal before confirmation
    const [tempSelectedShippingAddress, setTempSelectedShippingAddress] = useState(null);
    const [tempSelectedBillingAddress, setTempSelectedBillingAddress] = useState(null);

    const [couponInput, setCouponInput] = useState('');
    const [isDiscountApplied, setIsDiscountApplied] = useState(false);
    const [discountCoupon, setDiscountCoupon] = useState('');

    const [createOrder, { data: createOrderData, isLoading: isCreatingOrder }] =
        useCreateOrderMutation();

    const [createTransaction, { isLoading: isTransectionProgress }] =
        useCreateTransactionMutation();

    const [createDiscount] = useDiscountParcelMutation();
    const [successfulOrderData, setSuccessfulOrderData] = useState(null);

    const [shippingRateList, setShippingRateList] = useState([]);
    const [selectedShippingOption, setSelectedShippingOption] = useState(null);
    const [selectedShippingRateId, setSelectedShippingRateId] = useState(null);

    const [selectedShippingMethod, setSelectedShippingMethod] = useState(null);

    const [showUploadButton, setShowUploadButton] = useState(false);
    const fileInputRef = useRef(null);
    const [showDocUploadModal, setShowDocUploadModal] = useState(false);
    const [isDocUploading, setIsDocUploading] = useState(false);
    const [uploadFile] = useUploadParcelFileMutation();
    const [isGSTInputVisible, setIsGSTInputVisible] = useState(false);
    const [GSTNumber, setGSTNumber] = useState(null);
    const [
        uploadShippingEstimatorValue,
        {
            isLoading: isUploadShippingEstimatorValueLoading,
            isSuccess: isUploadShippingEstimatorValueSuccess,
            data: uploadShippingEstimatorValueData,
            isError: isUploadShippingEstimatorValueError,
        },
    ] = useUploadShippingEstimatorValueMutation();

    const handleCheckboxChange = (e) => {
        setShowUploadButton(e.target.checked);
        setIsGSTInputVisible(e.target.checked);
    };

    const openDocUploadModal = () => {
        setShowDocUploadModal(true);
    };

    const closeDocUploadModal = () => {
        setShowDocUploadModal(false);
    };

    const handleUploadFiles = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsDocUploading(true);
        try {
            const form = new FormData();
            form.append('file', file);

            // THIS is your POST /parcels/upload call
            const response = await uploadFile(form).unwrap();

            if (response?.data) {
                successNotification('Document uploaded successfully');
                // if you need the URL, it's in response.data
            }
            closeDocUploadModal();
        } catch (err) {
            console.error('Upload failed', err);
            errorNotification('Failed to upload document. Please try again.');
        } finally {
            setIsDocUploading(false);
        }
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const openSelectModal = (type) => {
        setSelectModalType(type);
        if (type === 'shipping') setTempSelectedShippingAddress(selectedShippingAddress);
        else setTempSelectedBillingAddress(selectedBillingAddress);
        setIsSelectModalOpen(true);
    };

    const formatAddressToString = (address) => {
        if (!address) return '';

        return [
            address.name ?? '',
            address.addressLine1 ?? '',
            address.city ?? '',
            address.state ?? '',
            address.postalCode ?? '',
        ]
            .filter(Boolean)
            .join(', ');
    };

    const getShippingRateList = async () => {
        try {
            const payload = {
                countryOfOrigin: countryOfOrigin,
                destination: destinationCountry,
                weight: parcelData?.weight || totalConsolidatedParcelWeight,
                // dimensions: null,
                currency: isUserFromIndia ? 'INR' : 'USD',
                // declaredValue: null,
            };
            const response = await uploadShippingEstimatorValue(payload).unwrap();

            const appendIdInResponse = response?.data?.rates?.map((rate) => ({
                ...rate,
                id: uuidv4(),
            }));
            setShippingRateList(appendIdInResponse || []);
        } catch (error) {
            setShippingRateList([]);
            const errorMessage =
                error?.data?.message ||
                error?.message ||
                'Failed to fetch shipping rates. Please try again.';
            errorNotification(errorMessage);
        }
    };

    const orignalPrice = isUserFromIndia
        ? selectedShippingMethod?.priceINR
        : selectedShippingMethod?.priceUSD;
    const onCreateOrder = async () => {
        const isCombined = orderType === 'COMBINED';

        const basePrice = isUserFromIndia
            ? Number(selectedShippingMethod?.priceINR) || 0
            : Number(selectedShippingMethod?.priceUSD) || 0;

        const hasMembership = membershipType && membershipType !== 'free';

        const membershipDiscount = hasMembership ? (basePrice * 15) / 100 : 0;

        const orderPayload = {
            orderType,
            ...(isGSTInputVisible && GSTNumber && { gstDocKey: GSTNumber.toUpperCase() }),
            ...(isCombined ? { combineParcelId: parcelId } : { parcelId }),
            totalAmount: basePrice - membershipDiscount,
            currency: isUserFromIndia ? 'INR' : 'USD',
            paymentMethod: 'RAZORPAY',
            billingAddress: formatAddressToString(defaultBillingAddress),
            shippingAddress: formatAddressToString(defaultShippingAddress),
            addressMetadata: {
                country: defaultShippingAddress?.country,
                state: defaultShippingAddress?.state,
                city: defaultShippingAddress?.city,
                pinCode: defaultShippingAddress?.zipcode,
                countryCode: defaultShippingAddress?.countryCode,
            },
        };
        console.log('createOrder payload:', orderPayload);
        const orderResponse = await createOrder(orderPayload).unwrap();
        const orderId = orderResponse?.data?.id;
        setShippingOrderId(orderId);
    };

    const handleCheckout = () => {
        setIsCheckout(true);
        onCreateOrder();
    };

    // Overdue charge: ₹50/day for INR, equivalent in USD for international
    const OVERDUE_CHARGE_PER_DAY_INR = 50;
    const overdueChargePerDay = isUserFromIndia
        ? OVERDUE_CHARGE_PER_DAY_INR
        : OVERDUE_CHARGE_PER_DAY_INR / 83;
    const overdueDays = currentRemainingDays < 0 ? Math.abs(currentRemainingDays) : 0;
    const overdueChargeCalculation = overdueDays * overdueChargePerDay;

    const handleProceedToPayment = async () => {
        const isCombined = orderType === 'COMBINED';
        const currency = isUserFromIndia ? 'INR' : 'USD';

        // Free order — no payment needed
        if (!orderDetails?.isPaymentRequired) {
            try {
                const payload = {
                    invoiceId: orderDetails?.invoiceId,
                    amountPaid: 0,
                    currency,
                    transactionType: isCombined ? 'COMBINED' : 'PARCEL',
                    status: 'paid',
                    paymentMethod: 'free',
                };

                console.log('Free order transaction payload:', payload);
                const res = await createTransaction(payload).unwrap();
                console.log('Transaction success:', res);

                successNotification('Order Placed Successfully');
                navigate('/user/my-parcels');
                handleCancel();
                setSelectedTab('Out for Delivery');
            } catch (err) {
                const errorMsg = err?.data?.message || err?.message || 'Something went wrong';
                errorNotification(errorMsg);
                console.error('Transaction failed:', err);
            }
            return;
        }

        const totalAfterDiscount = Number(orderDetails?.billingSummary?.total) || 0;

        const updatedOrderData = {
            ...createOrderData,
            data: {
                ...createOrderData?.data,
                totalAmount: totalAfterDiscount,
            },
        };

        console.log('Razorpay payment:', {
            totalAfterDiscount,
            currency,
            updatedOrderData,
        });

        displayRazorpay(null, null, createRazorpayOrder, verifyRazorpayOrder, updatedOrderData);
    };

    const handleApplyCoupon = async () => {
        // console.log('couponInput clicked');

        try {
            const response = await getOrderSummary({
                parcelId: shippingOrderId,
                payload: {
                    discountCode: couponInput,
                    currency: isUserFromIndia ? 'INR' : 'USD',
                },
            }).unwrap();

            console.log('couponInput response', response);

            if (
                !response?.data?.billingSummary?.discount ||
                response?.data?.billingSummary?.discount === 0
            ) {
                setIsDiscountApplied(false);
                setDiscountCoupon('');
                errorNotification('Invalid or expired coupon code.');
            } else {
                setIsDiscountApplied(true);
                setDiscountCoupon(couponInput);
                successNotification('Coupon applied successfully!');
            }
        } catch (err) {
            console.error('Coupon apply failed:', err);
            setIsDiscountApplied(false);
            setDiscountCoupon('');
            errorNotification(
                err?.data?.discountError || err?.data?.message || 'Invalid or expired coupon code.',
            );
        }
    };

    const hasDefaultShippingAddress = !!defaultShippingAddress;

    const isCheckoutEnabled =
        hasDefaultShippingAddress && selectedShippingMethod;

    useEffect(() => {
        if (isBillingSameAsShipping) {
            setSelectedBillingAddress(selectedShippingAddress);
        }
    }, [isBillingSameAsShipping, selectedShippingAddress]);

    useEffect(() => {
        // Reset state when modal opens
        if (isModalOpen) {
            setIsCheckout(false);
        }
    }, [isModalOpen]);

    useEffect(() => {
        if (shippingAddresses?.length > 0) {
            setShippingAddressList(shippingAddresses);
        }
    }, [shippingAddresses]);

    useEffect(() => {
        if (countryOfOrigin && destinationCountry) {
            getShippingRateList();
        }
    }, [countryOfOrigin, destinationCountry]);

    useEffect(() => {
        const orderSummaryData = orderSummary?.data;
        const billingSummaryDetails = orderSummaryData?.billingSummary;

        if (!billingSummaryDetails) return;

        setOrderDetails({
            isPaymentRequired: billingSummaryDetails?.total > 0,
            invoiceId: orderSummaryData?.orderNumber,
            billingSummary: billingSummaryDetails,
        });
    }, [orderSummary]);

    useEffect(() => {
        if (!shippingOrderId) return;

        getOrderSummary({
            parcelId: shippingOrderId,
            payload: {
                currency: isUserFromIndia ? 'INR' : 'USD',
            },
        });
    }, [shippingOrderId]);

    const ModalTitle = () => {
        return (
            <div className="flex gap-2">
                {isCheckout ? (
                    <div className="flex gap-2">
                        <ArrowLeftOutlined
                            className="cursor-pointer"
                            onClick={() => setIsCheckout(false)}
                        />
                        <h2 className="font-semibold">Checkout</h2>
                    </div>
                ) : (
                    <div className="flex gap-[8px] flex-col">
                        <Typography
                            variant="h4"
                            type="b2"
                            className="!text-black-500"
                        >
                            Select Your Shipping Option
                        </Typography>
                        <Typography
                            type="b4"
                            className="!text-gray-800 !font-normal"
                        >
                            Choose from available carriers and shipping methods for your parcel.
                        </Typography>
                    </div>
                )}
            </div>
        );
    };

    // const shippingCost = Number(shippingServiceDetails?.shippingCost || 0);

    return (
        <>
            <SuccessModal
                open={paymentSuccess}
                title="Payment Successful!"
                description="Redirecting Please wait..."
            />

            <Modal
                title={<ModalTitle />}
                open={isModalOpen && !paymentSuccess}
                onOk={handleOk}
                onCancel={handleCancel}
                footer={null}
                centered
                className="w-[85vw] max-sm:w-screen lg:!w-[1000px] "
            >
                <div className="mt-6 max-sm:mt-4 ">
                    <div className="grid grid-cols-3 max-sm:grid-cols-1 max-sm:flex max-sm:flex-col gap-6 max-sm:gap-3">
                        {isCheckout ? (
                            <CheckoutSection
                                orderId={shippingOrderId}
                                currency={isUserFromIndia ? '₹' : '$'}
                                hasMembership={membershipType && membershipType !== 'free'}
                                setOrderDetails={setOrderDetails}
                                isUserFromIndia={isUserFromIndia}
                                orignalPrice={orignalPrice}
                                couponInput={couponInput}
                                setCouponInput={setCouponInput}
                                isDiscountApplied={isDiscountApplied}
                                discountCoupon={discountCoupon}
                                handleApplyCoupon={handleApplyCoupon}
                                orderSummary={orderSummary}
                                currentRemainingDays={currentRemainingDays}
                            />
                        ) : (
                            <>
                                <div className="col-span-2 max-sm:col-span-1 flex gap-1 flex-col">
                                    <div className="flex max-h-[500px] overflow-y-auto flex-col gap-2 ">
                                        {shippingRateList?.map((option) => (
                                            <ShippingCard
                                                key={option.id}
                                                option={option}
                                                selectedShippingOption={selectedShippingOption}
                                                isUserFromIndia={isUserFromIndia}
                                                onSelect={() => {
                                                    setSelectedShippingOption(option.id);
                                                    setSelectedShippingRateId(option.id);
                                                    setSelectedShippingMethod(option);
                                                }}
                                            />
                                        ))}
                                    </div>

                                    {shippingRateList?.length === 0 &&
                                        !isUploadShippingEstimatorValueLoading && (
                                            <div className="w-full h-[240px] flex items-center justify-center">
                                                <Typography
                                                    type="b2"
                                                    className="!text-gray-800 !font-semibold"
                                                >
                                                    Shipping Rate Not Found
                                                </Typography>
                                            </div>
                                        )}

                                    <div className="mt-4 flex justify-between items-center">
                                        {/* <Checkbox onChange={handleCheckboxChange}>
                                            Commercial Order
                                        </Checkbox> */}

                                        {/* {showUploadButton && (
                                            <Button
                                                type="default"
                                                className="rounded-md mt-2 self-end"
                                                onClick={openDocUploadModal}
                                                disabled={isDocUploading}
                                            >
                                                Upload Document
                                            </Button>
                                        )} */}

                                        {/* TODO: ADDITIONAL CHANGES */}
                                        {/* {isGSTInputVisible && (
                                            <Input
                                                style={{ textTransform: 'uppercase' }}
                                                onChange={(e) => setGSTNumber(e.target.value)}
                                                className="!w-2/5 !h-11"
                                                placeholder="Enter GST number here..."
                                            />
                                        )} */}

                                        {/* this portion was commented beacause upload doc was removed */}
                                        {/* <Modal
                                            title="Upload Document"
                                            open={showDocUploadModal}
                                            onCancel={closeDocUploadModal}
                                            footer={null}
                                            centered
                                        >
                                            <Input
                                                ref={fileInputRef}
                                                onChange={handleUploadFiles}
                                                type="file"
                                                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                                className="hidden"
                                            />
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'flex-end',
                                                }}
                                            >
                                                <Button
                                                    type="default"
                                                    onClick={triggerFileSelect}
                                                    disabled={isDocUploading}
                                                >
                                                    Select File
                                                </Button>
                                            </div>
                                        </Modal> */}
                                    </div>
                                </div>

                                <div className="max-sm:p-1 flex gap-4 flex-col">
                                    <SelectShippingAddress
                                        shippingAddressList={shippingAddressList}
                                        addressType="Shipping"
                                        onChangeAddress={() => {
                                            openSelectModal('shipping');
                                            setAddressType('shipping');
                                        }}
                                        onAddNewAddress={() => {
                                            setAddressType('shipping');
                                            setShowAddressModal(true);
                                        }}
                                    />

                                    <div className="mt-4">
                                        <Checkbox
                                            checked={isBillingSameAsShipping}
                                            onChange={(e) =>
                                                setIsBillingSameAsShipping(e.target.checked)
                                            }
                                        >
                                            Billing address is the same as shipping address
                                        </Checkbox>
                                    </div>

                                    {!isBillingSameAsShipping && (
                                        <SelectShippingAddress
                                            shippingAddressList={[]}
                                            addressType="Billing"
                                            onChangeAddress={() => {
                                                openSelectModal('billing');
                                                setAddressType('billing');
                                            }}
                                            onAddNewAddress={() => {
                                                setAddressType('billing');
                                                setShowAddressModal(true);
                                            }}
                                        />
                                    )}
                                </div>
                            </>
                        )}

                        {/* Footer Button */}
                        {!successfulOrderData && (
                            <div className="col-span-3 ">
                                <div className="flex max-sm:flex-col justify-between mt-6 max-sm:mt-4 gap-2 font-normal text-sm">
                                    {isCheckout ? (
                                        <div className="flex flex-row gap-2 w-120 max-sm:w-full align-centre">
                                            <img
                                                className="h-5 w-5"
                                                src={TooltipIcon}
                                            />
                                            <p className="text-grey text-xs">
                                                Contact our support staff if you need assistance
                                                with customs fees and declaration
                                            </p>
                                        </div>
                                    ) : (
                                        <div />
                                    )}

                                    {isCheckout && (
                                        <Button
                                            type="primary"
                                            disabled={!isCheckoutEnabled}
                                            onClick={handleProceedToPayment}
                                        >
                                            {orderDetails?.isPaymentRequired
                                                ? 'Proceed to Payment'
                                                : 'Place Order'}
                                        </Button>
                                    )}

                                    {!isCheckout && (
                                        <Button
                                            type="primary"
                                            disabled={!isCheckoutEnabled}
                                            onClick={handleCheckout}
                                        >
                                            Continue to Checkout
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </Modal>

            {showAddressModal && (
                <ShippingAddressModal
                    isModalOpen={showAddressModal}
                    handleCancel={() => setShowAddressModal(false)}
                    addressType={addressType}
                />
            )}
            {isSelectModalOpen && (
                <AddressSelectModal
                    isModalOpen={isSelectModalOpen}
                    handleCancel={() => setIsSelectModalOpen(false)}
                    addresses={shippingAddresses}
                    type={addressType}
                    setAddressType={setAddressType}
                    setShowAddressModal={setShowAddressModal}
                />
            )}
        </>
    );
};

export default SelectShippingPopup;
