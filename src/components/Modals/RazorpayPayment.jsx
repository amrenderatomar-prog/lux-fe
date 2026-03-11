import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
    useCreateRazorpayOrderMutation,
    useVerifyRazorpayOrderMutation,
} from '../../pages/usersPage/feature/userApi';
import { errorNotification, successNotification } from './notifications';
import useRazorpay from '../../hooks/useRazorpay';

/**
 * RazorpayPayment — fires once when mounted with a valid amount.
 *
 * Props:
 *  amount          – raw amount in rupees/dollars (NO pre-multiplication — backend handles paise)
 *  receipt         – order number from DB (≤40 chars) used as idempotency key
 *  transactionType – 'PARCEL' | 'MEMBERSHIP' (default: 'PARCEL')
 *  onPaymentSuccess(response) – called after verify succeeds
 *  onPaymentError(err)        – called on any failure
 */
const RazorpayPayment = ({
    amount,
    receipt,
    transactionType = 'PARCEL',
    onPaymentSuccess,
    onPaymentError,
}) => {
    const [createRazorpayOrder] = useCreateRazorpayOrderMutation();
    const [verifyRazorpayOrder] = useVerifyRazorpayOrderMutation();

    // User details — currency derived server-side from phoneCode, but prefill uses these
    const { userDetails } = useSelector((state) => state.user);

    const isRazorpayLoaded = useRazorpay();

    // #12 — Guard: prevent double-fire on remount (React StrictMode / parent re-render)
    const hasFiredRef = useRef(false);

    useEffect(() => {
        if (!isRazorpayLoaded || !amount || parseFloat(amount) <= 0) return;
        if (hasFiredRef.current) return; // guard: prevent double-fire
        hasFiredRef.current = true;

        const handlePayment = async () => {
            try {
                // console.log('[FE DEBUG] RazorpayPayment component — userDetails from Redux:',
                //     JSON.stringify({ id: userDetails?.id, fullName: userDetails?.fullName, email: userDetails?.email, phoneNumber: userDetails?.phoneNumber, phoneCode: userDetails?.phoneCode, country: userDetails?.country }, null, 2));
                // console.log('[FE DEBUG] Props received — amount:', amount, '| receipt:', receipt, '| transactionType:', transactionType);

                // Step 1: Create Razorpay order on backend.
                // Backend derives currency from user's phoneCode (+91 = INR, else USD).
                // DO NOT multiply amount by 100 — backend converts to smallest unit (paise/cents).
                const createPayload = {
                    amount: parseFloat(amount),
                    receipt: (receipt || `TXN-${Date.now()}`).slice(0, 40),
                    transactionType,
                };

                // console.log('[FE DEBUG]  createRazorpayOrder payload:', JSON.stringify(createPayload, null, 2));

                const orderResponse = await createRazorpayOrder(createPayload).unwrap();
                // console.log('RECEIVED FROM BACKEND:', orderResponse.data);

                // console.log('[FE DEBUG]  createRazorpayOrder response:', JSON.stringify(orderResponse, null, 2));

                // Backend returns: { id, amount (paise), currency, customer_id, prefill: {name,email,contact}, ... }
                const {
                    id: order_id,
                    amount: order_amount,
                    currency,
                    customer_id,
                    prefill,
                } = orderResponse.data;

                // console.log('[FE DEBUG] Opening Razorpay with options:', JSON.stringify({
                //     key: import.meta.env.VITE_RAZORPAY_KEY_ID ? ' present' : ' MISSING',
                //     amount: order_amount,
                //     currency,
                //     order_id,
                //     prefill,
                // }, null, 2));

                // Step 2: Open Razorpay checkout widget
                const options = {
                    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                    amount: order_amount, // already in paise from backend
                    currency,
                    name: 'ShopandSource',
                    description:
                        transactionType === 'MEMBERSHIP' ? 'Membership Payment' : 'Parcel Payment',
                    order_id,
                    ...(customer_id ? { customer_id } : {}), // required when Razorpay "Customer Details" is mandatory
                    prefill: {
                        name: prefill?.name || userDetails?.fullName || '',
                        email: prefill?.email || userDetails?.email || '',
                        contact: prefill?.contact || userDetails?.phoneNumber || '',
                    },
                    notes: {
                        orderNumber: receipt || '',
                        userId: String(userDetails?.id || ''),
                    },
                    theme: { color: '#000000' },

                    config: {
                        display: {
                            blocks: {
                                banks: {
                                    name: 'Pay using Netbanking',
                                    instruments: [{ method: 'netbanking' }],
                                },
                                card: {
                                    name: 'Debit/Credit Card',
                                    instruments: [{ method: 'card' }],
                                },
                                upi: {
                                    name: 'UPI',
                                    instruments: [{ method: 'upi' }],
                                },
                            },
                            sequence: ['block.banks', 'block.card', 'block.upi'],
                            preferences: {
                                show_default_blocks: false, // This hides wallet, EMI, paylater
                            },
                        },
                    },

                    // Step 3: Verify signature on backend after payment
                    handler: async function (response) {
                        try {
                            await verifyRazorpayOrder({
                                paymentId: response.razorpay_payment_id,
                                orderId: response.razorpay_order_id,
                                signature: response.razorpay_signature,
                            }).unwrap();
                            successNotification('Payment Successful!');
                            if (onPaymentSuccess) onPaymentSuccess(response);
                        } catch (err) {
                            console.error('[RazorpayPayment] Verify failed:', err);
                            errorNotification('Payment verification failed. Contact support.');
                            if (onPaymentError) onPaymentError(err);
                        }
                    },

                    modal: {
                        ondismiss: function () {
                            errorNotification('Payment cancelled.');
                            if (onPaymentError) {
                                onPaymentError({
                                    error: { description: 'Payment cancelled by user.' },
                                });
                            }
                        },
                    },
                };

                const rzp = new window.Razorpay(options);

                rzp.on('payment.failed', function (response) {
                    console.error('[RazorpayPayment] Payment failed:', response.error);
                    errorNotification(response.error?.description || 'Payment failed.');
                    if (onPaymentError) onPaymentError(response.error);
                });

                rzp.open();
            } catch (error) {
                // console.error('[RazorpayPayment] Order creation failed:', error);
                errorNotification(error?.data?.message || 'Could not initiate payment.');
                if (onPaymentError) onPaymentError(error);
            }
        };

        handlePayment();
    }, [amount, receipt, transactionType, isRazorpayLoaded]);

    return null;
};

export default RazorpayPayment;
