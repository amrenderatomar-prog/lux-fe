import React, { useState, useEffect } from 'react';
import { Modal, Select } from 'antd';
import { Button } from '../common';
import { DiditSdk } from '@didit-protocol/sdk-web';
import {
    useUpdateUserProfileMutation,
    useGetProfileQuery,
    useGenerateDiditSessionMutation,
} from '../../pages/usersPage/feature/userApi';
import { useGetAllCountriesQuery } from '../../services/countriesAPI/countriesApi';
import TermsAndConditionsModal from './TermsAndConditionsModal';
import { successNotification, errorNotification } from './notifications';
import { Link } from 'react-router-dom';

const { Option } = Select;

const KYCVerificationModal = ({ isModalOpen, handleCancel }) => {
    const [updateUserProfile, { isLoading }] = useUpdateUserProfileMutation();
    const [generateDiditSession] = useGenerateDiditSessionMutation();
    const [isStartingDidit, setIsStartingDidit] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

    const [userData, setUserData] = useState({
        fullName: '',
        phoneNumber: '',
        phoneCode: 'IN:+91',
    });

    const { data: profileData } = useGetProfileQuery(undefined, {
        skip: !isModalOpen,
        refetchOnMountOrArgChange: true,
    });

    const { data: countriesList } = useGetAllCountriesQuery();

    // Helper functions (same as second UI code)
    const getPhoneCodeValue = (phoneCode) => {
        if (!countriesList) return phoneCode || 'IN:+91';
        const code = phoneCode ? (phoneCode.startsWith('+') ? phoneCode : `+${phoneCode}`) : '+91';

        const match = countriesList.find((c) => `+${c.phonecode}` === code);
        if (match) return `${match.iso2}:${code}`;
        return `IN:${code}`;
    };

    const extractPhoneCode = (compositeValue) => {
        if (!compositeValue) return '';
        return compositeValue.includes(':') ? compositeValue.split(':')[1] : compositeValue;
    };

    useEffect(() => {
        if (isModalOpen && profileData?.data) {
            setUserData({
                fullName: profileData.data.fullName || '',
                phoneNumber: profileData.data.phoneNumber || '',
                phoneCode: getPhoneCodeValue(profileData.data.phoneCode),
            });
        }
    }, [isModalOpen, profileData?.data, countriesList]);

    // Didit completion listener
    useEffect(() => {
        DiditSdk.shared.onComplete = (result) => {
            if (result.type === 'completed') {
                successNotification('Verification submitted! Awaiting approval.');
                window.location.reload();
            } else if (result.type === 'failed') {
                errorNotification(result.error?.message || 'Verification failed');
            }
        };
    }, []);

    const onSubmit = async () => {
        if (!userData.fullName || !userData.phoneNumber || !acceptedTerms) return;

        try {
            setIsStartingDidit(true);

            await updateUserProfile({
                ...userData,
                phoneCode: extractPhoneCode(userData.phoneCode),
            }).unwrap();

            const sessionData = await generateDiditSession(profileData.data.id).unwrap();
            const sessionUrl = sessionData?.url || sessionData?.data?.url;

            if (!sessionUrl) throw new Error('Session URL not received');

            handleCancel();

            DiditSdk.shared.startVerification({
                url: sessionUrl,
                configuration: { showCloseButton: true, zIndex: 999999 },
            });
        } catch (err) {
            console.error(err);
            errorNotification(err?.message || 'Verification start failed');
        } finally {
            setIsStartingDidit(false);
        }
    };

    return (
        <Modal
            title={
                <div className="flex gap-2 flex-col px-10 max-sm:px-6">
                    <h2 className="font-semibold">Complete Your KYC Verification</h2>
                    <p className="text-lightGray text-xs font-normal">
                        Verify your identity in just 15 seconds. Your data stays 100% private,
                        encrypted, and used only for customs and fraud prevention. We never share it
                        without your consent.
                    </p>
                </div>
            }
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            width={600}
            className="combineParcelsModal"
        >
            <div className="flex flex-col gap-4 px-10 max-sm:px-6 my-6">
                {/* Full Name */}
                <div className="flex flex-col gap-2">
                    <h6 className="text-xs text-lightGray">Your Full Name</h6>
                    <input
                        className="rounded-lg p-4 bg-bg"
                        type="text"
                        value={userData.fullName}
                        onChange={(e) =>
                            setUserData((prev) => ({
                                ...prev,
                                fullName: e.target.value,
                            }))
                        }
                    />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-2">
                    <h6 className="text-xs text-lightGray">Phone Number</h6>
                    <div className="flex gap-2 w-full">
                        <Select
                            className="w-[100px] custom-select"
                            popupClassName="custom-select-dropdown"
                            showSearch
                            optionFilterProp="children"
                            value={userData.phoneCode || 'IN:+91'}
                            onChange={(value) =>
                                setUserData((prev) => ({
                                    ...prev,
                                    phoneCode: value,
                                }))
                            }
                        >
                            {countriesList
                                ?.filter((country) => country.iso2 !== 'UM')
                                .map((country) => (
                                    <Option
                                        key={country.id}
                                        value={`${country.iso2}:+${country.phonecode}`}
                                    >
                                        {country.iso2} +{country.phonecode}
                                    </Option>
                                ))}
                        </Select>

                        <input
                            className="rounded-lg p-4 bg-bg w-[75%]"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={userData.phoneNumber}
                            placeholder="9876543210"
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setUserData((prev) => ({
                                        ...prev,
                                        phoneNumber: value,
                                    }));
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Terms */}
                <div className="flex items-start gap-3">
                    <input
                        type="checkbox"
                        id="terms-checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-1 h-4 w-4 text-primaryDark border-gray-300 rounded focus:ring-primaryDark"
                    />
                    <label
                        htmlFor="terms-checkbox"
                        className="text-sm text-gray-700"
                    >
                        I agree to the
                        <Link
                            to="/termscondition"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="!text-primaryDark font-medium hover:!underline hover:underline ml-1"
                        >
                            Terms & Conditions
                        </Link>
                    </label>
                </div>
            </div>

            {/* Bottom Button Section */}
            <div className="flex justify-end pt-6 max-sm:pt-4 px-10 max-sm:px-4 gap-2 font-normal text-sm border-t-[1px] border-stroke">
                <Button
                    onClick={onSubmit}
                    disabled={
                        isStartingDidit ||
                        !userData.fullName ||
                        !userData.phoneNumber ||
                        userData.phoneNumber.length < 7 ||
                        userData.phoneNumber.length > 13 ||
                        !acceptedTerms
                    }
                    isLoading={isStartingDidit}
                >
                    {isStartingDidit ? 'Submitting...' : 'Start Verification'}
                </Button>
            </div>

            <TermsAndConditionsModal
                isOpen={isTermsModalOpen}
                onClose={() => setIsTermsModalOpen(false)}
            />
        </Modal>
    );
};

export default KYCVerificationModal;
