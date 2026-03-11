import React, { useState, useMemo } from 'react';
import { Card, Button } from 'antd';
import { useSelector } from 'react-redux';
import { ArrowRightOutlined } from '@ant-design/icons';

import SealCheck from '../../assets/icons/SealCheck.svg';
import InfoIcon from '../../assets/icons/InfoIcon.svg';

import { KYC_STATUS } from '../../constants/constants';
import { Typography } from '../common/Typography/Typography';
import KYCVerificationModal from '../Modals/KYCVerificationModal';

const KYCVerificationCard = ({ onClickAlternateId }) => {
    const { userDetails } = useSelector((state) => state.user || {});
    const [isModalOpen, setIsModalOpen] = useState(false);

    const kycStatus = userDetails?.kycStatus || 'pending';
    const roleId = userDetails?.role?.id;
    const alternateDoc = userDetails?.alternateDoc || '';

    const imageName = useMemo(() => {
        if (!alternateDoc) return '';
        const lastUnderscoreIndex = alternateDoc.lastIndexOf('_');
        return lastUnderscoreIndex !== -1
            ? alternateDoc.substring(lastUnderscoreIndex + 1)
            : alternateDoc;
    }, [alternateDoc]);

    const showModal = () => setIsModalOpen(true);
    const handleCancel = () => setIsModalOpen(false);

    const statusLabel = KYC_STATUS?.[kycStatus] || 'Pending';
    const isPending = kycStatus === 'pending';
    const isVerified = statusLabel === 'KYC Verified';

    return (
        <>
            <KYCVerificationModal
                isModalOpen={isModalOpen}
                handleCancel={handleCancel}
            />

            <Card
                title={
                    <Typography
                        variant="span"
                        type="b2"
                        className="!text-black-500"
                    >
                        KYC Verification
                    </Typography>
                }
                className="rounded-xl !shadow-none !p-1"
                headStyle={{ borderBottom: 'none' }}
                bordered={false}
            >
                <div className="flex flex-col gap-4 -mt-3">
                    {/* Status Section */}
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <Typography
                            variant="span"
                            type="b4"
                            className="!text-gray-800 mb-1 !font-normal"
                        >
                            KYC Status
                        </Typography>

                        <div
                            className={`${
                                isPending ? 'bg-yellow-50' : 'bg-lime-50'
                            } text-black-500 rounded-sm inline-flex items-center text-sm font-medium py-0.5 px-1.5`}
                        >
                            <Typography
                                variant="span"
                                type="l3"
                                className="!text-black-500"
                            >
                                {statusLabel}
                            </Typography>
                            <span className="pl-1">
                                <img
                                    src={isVerified ? SealCheck : InfoIcon}
                                    alt="KYC Status"
                                />
                            </span>
                        </div>
                    </div>

                    {/* Alternate ID Section */}
                    <div className="flex flex-col gap-2">
                        <Typography
                            variant="span"
                            type="b2"
                            className="!text-black-500"
                        >
                            Alternate ID
                        </Typography>
                        <Typography
                            variant="span"
                            type="b4"
                            className="!text-gray-800 !font-normal"
                        >
                            Uploading an alternate ID like a company KYC or commercial invoice helps
                            us process business-related shipments smoothly and ensures proper
                            documentation for customs.
                        </Typography>
                    </div>

                    {/* Buttons Section */}
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        {roleId === 4 && (
                            <Button
                                type="default"
                                className="rounded-md"
                                onClick={onClickAlternateId}
                            >
                                <Typography
                                    variant="span"
                                    type="b4"
                                    className="!text-black-500 !font-medium"
                                >
                                    {alternateDoc ? imageName : 'Add Alternate ID'}
                                </Typography>
                            </Button>
                        )}

                        {/* 🔹 Always show Didit button */}
                        {!userDetails?.isKycDone && (
                            <button
                                onClick={showModal}
                                className="bg-black-500 text-white rounded-lg py-2 px-4 text-xs cursor-pointer hover:opacity-90 transition"
                            >
                                Complete Verification Now
                                <span className="ml-2">
                                    <ArrowRightOutlined className="w-2.5 h-2.5" />
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            </Card>
        </>
    );
};

export default KYCVerificationCard;
