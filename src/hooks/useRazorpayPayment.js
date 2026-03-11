// hooks/useRazorpayPayment.js
import { useState } from 'react';
import { useSelector } from 'react-redux';

/**
 * useRazorpayPayment — unified hook for Razorpay payments (parcel + membership).
 *
 * Currency is derived from the user's phoneCode:
 *   +91  → INR  (Indian users)
 *   else → USD  (international users)
 * Backend also derives currency server-side the same way, so both stay in sync.
 */
const useRazorpayPayment = ({
    navigate,
    handleCancel = () => {},
    onSuccess = () => {},
    suppressDefaultRedirect = false,
    onError = () => {},
}) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [paymentError, setPaymentError] = useState(null);

    // User info from Redux
    const { userDetails } = useSelector((state) => state.user);

    // Currency from phone code — mirrors backend derivation
    const isIndianUser = userDetails?.phoneCode === '+91';
    const currency = isIndianUser ? 'INR' : 'USD';

    // console.log('[FE DEBUG] 📋 useRazorpayPayment — userDetails from Redux:',
    //     JSON.stringify({ id: userDetails?.id, fullName: userDetails?.fullName, email: userDetails?.email, phoneNumber: userDetails?.phoneNumber, phoneCode: userDetails?.phoneCode, country: userDetails?.country }, null, 2));
    // console.log('[FE DEBUG] isIndianUser:', isIndianUser, '| FE currency:', currency);

    const loadRazorpayScript = () =>
        new Promise((resolve) => {
            if (
                document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
            ) {
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });

    /**
     * displayRazorpay — launch the Razorpay checkout.
     *
     * @param {object|null} plan              - Membership plan (null for parcel payments)
     * @param {function|null} orderMembership - RTK mutation to create a membership order
     * @param {function} createRazorpayOrder  - RTK mutation → POST /payments/razorpay/create-order
     * @param {function} verifyRazorpayOrder  - RTK mutation → POST /payments/razorpay/verify
     * @param {object}   orderId              - Existing order response (for parcel/invoice payments)
     */
    const displayRazorpay = async (
        plan,
        orderMembership,
        createRazorpayOrder,
        verifyRazorpayOrder,
        orderId,
    ) => {
        setIsProcessing(true);
        setPaymentError(null);
        setPaymentSuccess(false);

        try {
            // ── 1. Get/create the app-level order ────────────────────────────────
            let orderResponse;
            if (plan) {
                const apiPayload = {
                    orderType: 'MEMBERSHIP',
                    membershipId: plan?.id,
                    totalAmount: parseFloat(plan?.price),
                    paymentMethod: 'RAZORPAY',
                };
                orderResponse = await orderMembership(apiPayload);
            } else {
                orderResponse = orderId; // pre-created parcel/invoice order
            }

            const orderData = orderResponse?.data?.data || orderResponse?.data;
            if (!orderData) {
                setPaymentError('Order creation failed. Please try again.');
                setIsProcessing(false);
                return;
            }

            // ── 2. Load Razorpay SDK ──────────────────────────────────────────────
            const sdkLoaded = await loadRazorpayScript();
            if (!sdkLoaded) {
                setPaymentError('Razorpay SDK failed to load. Are you online?');
                setIsProcessing(false);
                return;
            }

            // ── 3. Create Razorpay order on backend ───────────────────────────────
            // DO NOT multiply by 100 — backend converts to paise/cents internally.
            // Backend derives currency from user phoneCode (+91→INR, else→USD).
            const rawAmount = parseFloat(plan?.price || orderData?.totalAmount || 0);
            const createOrderPayload = {
                amount: rawAmount,
                receipt: (orderData?.orderNumber || `TXN-${Date.now()}`).slice(0, 40),
                transactionType: orderData?.orderType || (plan ? 'MEMBERSHIP' : 'PARCEL'),
                ...(plan && { membershipId: plan?.id }),
            };

            // console.log('[FE DEBUG] 🚀 createRazorpayOrder payload sent to BE:', JSON.stringify(createOrderPayload, null, 2));

            const result = await createRazorpayOrder(createOrderPayload);

            // console.log('[FE DEBUG] 📥 createRazorpayOrder raw result:', JSON.stringify(result, null, 2));
            // console.log('[FE DEBUG] 📥 createRazorpayOrder raw result:', JSON.stringify(result, null, 2));

            if (!result || result.error) {
                const msg = result?.error?.data?.message || 'Failed to create payment order.';
                setPaymentError(msg);
                setIsProcessing(false);
                return;
            }

            // Backend returns: { id, amount (paise), currency, customer_id, prefill: {name,email,contact}, ... }
            const {
                amount: rzpAmount,
                id: order_id,
                currency: orderCurrency,
                customer_id,
                prefill,
                receipt,
            } = result.data.data;

            // ── 4. Open Razorpay checkout ─────────────────────────────────────────

            // console.log('[FE DEBUG] 💳 Razorpay checkout options:', JSON.stringify({
            //     key: import.meta.env.VITE_RAZORPAY_KEY_ID ? '✅ present' : '❌ MISSING',
            //     amount: String(rzpAmount),
            //     currency: orderCurrency || currency,
            //     order_id,
            //     customer_id: customer_id || '❌ MISSING',
            //     prefill,
            // }, null, 2));

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: String(rzpAmount), // already in smallest unit (paise/cents) from backend
                currency: orderCurrency || currency,
                name: 'Shop & Source',
                description: plan ? 'Membership Subscription' : 'Parcel Shipment Payment',
                order_id,
                ...(customer_id ? { customer_id } : {}), // required when Razorpay "Customer Details" is mandatory
                // Use prefill returned by backend (has real name/email/phone from DB)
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
                                name: 'Pay via Netbanking',
                                instruments: [{ method: 'netbanking' }],
                            },
                            card: {
                                name: 'Pay via Debit/Credit Card',
                                instruments: [{ method: 'card' }],
                            },
                            upi: {
                                name: 'Pay via UPI',
                                instruments: [{ method: 'upi' }],
                            },
                        },
                        sequence: ['block.banks', 'block.card', 'block.upi'], // ✅ Moved outside blocks, fixed typo (block not blocks)
                        preferences: {
                            show_default_blocks: false, // ✅ Moved outside blocks
                        },
                    },
                },

                // ── 5. After payment: verify signature on backend ─────────────────
                handler: async function (response) {
                    try {
                        const verifyPayload = {
                            paymentId: response.razorpay_payment_id,
                            orderId: response.razorpay_order_id,
                            signature: response.razorpay_signature,
                        };
                        const verifyResponse = await verifyRazorpayOrder(verifyPayload);

                        if (verifyResponse?.data?.statusCode === 200) {
                            setPaymentSuccess(true);
                            setPaymentError(null);
                            setTimeout(() => {
                                setPaymentSuccess(false);
                                if (suppressDefaultRedirect) {
                                    onSuccess();
                                } else {
                                    navigate('/user/dashboard');
                                    handleCancel();
                                }
                            }, 2000);
                        } else {
                            const errorMessage =
                                verifyResponse?.error?.data?.message ||
                                'Payment verification failed.';
                            onError(errorMessage);
                            setPaymentError(errorMessage);
                        }
                    } catch (err) {
                        console.error('[useRazorpayPayment] Verify error:', err);
                        onError('Payment verification error.');
                        setPaymentError('Payment verification error.');
                    }
                    setIsProcessing(false);
                },

                modal: {
                    ondismiss: function () {
                        setIsProcessing(false); // reset so user can retry
                    },
                },
            };

            const paymentObject = new window.Razorpay(options);
            // console.log('FINAL WIDGET OPTIONS PASSED TO RAZORPAY:', options);

            // Catch card/OTP/UPI failures surfaced by Razorpay widget
            paymentObject.on('payment.failed', function (response) {
                const errMsg =
                    response?.error?.description || response?.error?.reason || 'Payment failed.';
                console.error('[useRazorpayPayment] Payment failed:', response.error);
                onError(errMsg);
                setPaymentError(errMsg);
                setIsProcessing(false);
            });

            paymentObject.open();
        } catch (err) {
            console.error('[useRazorpayPayment] Unexpected error:', err);
            const msg = err?.data?.message || 'Unexpected error occurred.';
            setPaymentError(msg);
            setIsProcessing(false);
        }
    };

    return {
        displayRazorpay,
        paymentSuccess,
        paymentError,
        isProcessing,
        setPaymentError,
        setPaymentSuccess,
        currency, // 'INR' or 'USD' — use for price display in UI
        isIndianUser, // boolean — use to show ₹ vs $ symbol
    };
};

export default useRazorpayPayment;
