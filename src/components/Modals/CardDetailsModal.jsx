import React, { useEffect, useState } from 'react';
import { Frames, CardNumber, ExpiryDate, Cvv } from 'frames-react';
import { Modal } from 'antd';

const CardDetailsModal = ({ isModalOpen, handleCancel }) => {
    const [enablePayment, setEnablePayment] = useState(false);

    const onSubmit = async () => {
        if (Frames.isCardValid()) {
            const response = await Frames.submitCard();
        } else {
            alert('Please enter valid card information.');
        }
    };

    const handleTokenized = (event) => {
        const token = event.token;
        // You can POST token to your backend here
    };

    const handleValidationChanged = (event) => {};

    useEffect(() => {
        if (Frames) {
            Frames.addEventHandler('cardTokenized', function (event) {
                const token = event.token;
            });
        }
    }, []);

    return (
        <Modal
            open={isModalOpen}
            footer={null}
            centered
            className="bg-white rounded-xl shadow-2xl w-full max-w-md relative animate-in fade-in-0 zoom-in-95 duration-200"
            closable={false}
            getContainer={false}
            onCancel={handleCancel}
        >
            <div className="p-6 pb-0 text-center relative">
                <h2 className="text-2xl font-semibold mb-2 text-gray-900">Pay</h2>
                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                    Enter your payment details to complete the transaction
                </p>
            </div>
            <Frames
                config={{
                    publicKey: import.meta.env.VITE_CHECKOUT_PUBLIC_KEY,
                    debug: true,
                    style: {
                        base: {
                            // color: '#1f2937', // text-gray-800
                            // fontSize: '16px',
                            // fontFamily: '"Inter", sans-serif',
                            // fontWeight: '500',
                            // letterSpacing: '0.5px',
                            // padding: '2px',
                            // backgroundColor: 'transparent',
                            // borderRadius: '8px',
                            // border: '1px solid #d1d5db', // border-gray-300,
                            // height: '30px',
                        },
                        focus: {
                            color: '#111827', // text-gray-900
                            borderColor: '#2563eb', // border-blue-600
                        },
                        valid: {
                            color: '#16a34a', // green-600
                            borderColor: '#16a34a',
                        },
                        invalid: {
                            color: '#dc2626', // red-600
                            borderColor: '#dc2626',
                        },
                    },
                }}
                onCardTokenized={handleTokenized}
                onCardValidationChanged={handleValidationChanged}
                frameValidationChanged={(e) => {}}
                paymentMethodChanged={(e) => {}}
                cardValidationChanged={(e) => {
                    if (
                        e?.isElementValid?.cardNumber == true &&
                        e?.isElementValid?.cvv == true &&
                        e?.isElementValid?.expiryDate == true
                    ) {
                        setEnablePayment(true);
                    }
                }}
            >
                <>
                    <div>
                        <label
                            htmlFor="cardNumber"
                            className="block text-sm font-medium text-gray-700 mb-1.5 mt-2"
                        >
                            Card Number
                        </label>
                        <CardNumber className="w-full px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-gray-400 h-[40px]" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                        <div>
                            <label
                                htmlFor="expiryDate"
                                className="block text-sm font-medium text-gray-700 mb-1.5"
                            >
                                Expiry Date
                            </label>
                            <ExpiryDate className="w-full px-4 border-2 border-gray-200 rounded-lg text-base transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-gray-400 h-[40px]" />
                        </div>

                        <div>
                            <label
                                htmlFor="cvv"
                                className="block text-sm font-medium text-gray-700 mb-1.5"
                            >
                                CVV
                            </label>
                            <Cvv className="w-full px-4 border-2 border-gray-200 rounded-lg text-base transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-gray-400 h-[40px]" />
                        </div>
                    </div>
                </>
            </Frames>
            <button
                className={`w-full py-4 px-4 rounded-lg text-base font-semibold transition-all duration-200 mt-6 ${
                    !enablePayment
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 active:translate-y-0'
                }`}
                disabled={!enablePayment}
                onClick={onSubmit}
            >
                Complete Payment
            </button>
        </Modal>
    );
};

export default CardDetailsModal;
