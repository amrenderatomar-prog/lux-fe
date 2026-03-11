import React, { useState } from 'react';
// import { Shield, Package, Handshake, Mail, Phone, MoreVertical } from "lucide-react";
// import { Button } from "@/components/ui/button";
import DotsThreeOutlineVertical from '../../assets/icons/DotsThreeOutlineVertical.svg';
import SealCheck from '../../assets/icons/SealCheck.svg';
import EnvelopeSimple from '../../assets/icons/EnvelopeSimple.svg';
import WarningOctagon from '../../assets/icons/WarningOctagon.svg';
import PersonPlaceholder from '../../assets/images/personPlaceholder.png';
import PhoneIcon from '../../assets/icons/Phone.svg';
import ParcelIcon from '../../assets/icons/Package.svg';
import HandShakeIcon from '../../assets/icons/Handshake.svg';
import InfoIcon from '../../assets/icons/InfoIcon.svg';
import { Modal } from 'antd';

const UserProfileCard = ({
    name,
    email,
    phone,
    isPremium,
    totalOrders,
    signupDate,
    isKycVerified,
    profileImage,
    alternateDoc,
    actionsDropdown,
    phoneCode,
}) => {
    const [isKycModalOpen, setIsKycModalOpen] = useState(false);
    const [isAltDocModalOpen, setIsAltDocModalOpen] = useState(false);

    const [docImage, setDocImage] = useState('');

    const openKycModal = () => setIsKycModalOpen(true);
    const closeKycModal = () => setIsKycModalOpen(false);

    const openAltDocModal = (docUrl) => {
        setDocImage(docUrl);
        setIsAltDocModalOpen(true);
    };
    const closeAltDocModal = () => {
        setIsAltDocModalOpen(false);
        setDocImage('');
    };

    return (
        <div>
            {/* Header with User Details and Action Button */}
            <div className="flex justify-between px-6 py-6">
                <div className="text-primaryDark font-semibold text-sm">User Details</div>
                {!isKycVerified && (
                    <div>
                        {actionsDropdown ? (
                            actionsDropdown
                        ) : (
                            <div className="flex border border-stroke items-center p-3 rounded-lg">
                                <div className="pr-1 text-lightGray text-xs cursor-pointer">
                                    Action
                                </div>
                                <img
                                    src={DotsThreeOutlineVertical}
                                    alt="Actions"
                                />
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* User Identity Section */}
            <div className="flex items-center gap-6 mb-12 px-6">
                <div className="w-24 h-24 rounded-full overflow-hidden">
                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt={name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <img
                            src={PersonPlaceholder}
                            alt={name}
                            className="w-full h-full object-cover"
                        />
                    )}
                </div>
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-semibold text-primaryDark">{name}</h1>
                        {isPremium && (
                            <span className="bg-lime text-primaryDark px-3 py-1 rounded-full flex items-center text-sm font-medium">
                                Premium
                                {/* <Shield className="ml-1 h-4 w-4 fill-gray-700 stroke-gray-700" /> */}
                            </span>
                        )}
                    </div>
                    <div className="flex gap-4">
                        <div className="flex items-center text-lightGray text-xs">
                            <span>
                                <img
                                    src={EnvelopeSimple}
                                    alt="EnvelopeSimple"
                                    className=" mr-2"
                                />
                            </span>{' '}
                            {email}
                        </div>
                        <div className="border-l border-stroke h-6"></div>
                        <div className="flex items-center text-lightGray text-xs">
                            <span>
                                <img
                                    src={PhoneIcon}
                                    alt="EnvelopeSimple"
                                    className=" mr-2"
                                />
                            </span>{' '}
                            {phoneCode} - {phone}
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics Section */}
            <div
                className={`grid ${
                    alternateDoc !== 'null' && alternateDoc !== 'undefined' && alternateDoc?.trim()
                        ? 'grid-cols-4'
                        : 'grid-cols-3'
                } border-t border-gray-100`}
            >
                {/* Orders Placed */}
                <div className="p-6 border-r border-gray-100">
                    <div className="flex flex-col gap-2 items-start mb-1 ">
                        {/* <Package className="h-5 w-5 text-gray-500 mr-2" /> */}
                        <img
                            src={ParcelIcon}
                            alt="EnvelopeSimple"
                            className=" mr-2"
                        />
                        <span className="text-lightGray text-xs">Total Orders Placed</span>
                    </div>
                    <h3 className="text-base font-semibold text-primaryDark">{totalOrders}</h3>
                </div>

                {/* Sign-up Date */}
                <div className="p-6 border-r border-gray-100">
                    <div className="flex flex-col gap-2 items-start mb-1 ">
                        {/* <Handshake className="h-5 w-5 text-gray-500 mr-2" /> */}
                        <img
                            src={HandShakeIcon}
                            alt="signup"
                            className=" mr-2"
                        />
                        <span className="text-lightGray text-xs">Sign-up Date</span>
                    </div>
                    <h3 className="text-base font-semibold text-primaryDark">{signupDate}</h3>
                </div>

                {/* KYC Status */}
                <div className="p-6 border-r border-gray-100">
                    <div className="mb-1">
                        <span className="text-lightGray text-xs">KYC</span>
                    </div>
                    {isKycVerified ? (
                        <>
                            <div className="bg-lime text-primaryDark rounded-sm inline-flex items-center text-sm font-medium py-0.5 px-1.5">
                                KYC Verified
                                <span className=" pl-1">
                                    <img
                                        src={SealCheck}
                                        alt="SealCheck"
                                    />
                                </span>
                                {/* <Shield className="ml-1 h-4 w-4 fill-gray-700 stroke-gray-700" /> */}
                            </div>
                            {/* <div>
                                <button
                                    variant="ghost"
                                    className="text-primaryDark text-xs font-medium underline cursor-pointer"
                                    onClick={openKycModal}
                                >
                                    View Details
                                </button>
                            </div> */}
                        </>
                    ) : (
                        <>
                            <div className="bg-[#FBE7A1] text-primaryDark font-medium   text-xs px-3 py-1 rounded-sm inline-flex items-center">
                                KYC Pending
                                <span className=" pl-1">
                                    <img
                                        src={InfoIcon}
                                        alt="InfoIcon"
                                    />
                                </span>
                            </div>
                            {/* <div>
                                <button
                                    variant="ghost"
                                    className="text-primaryDark text-xs font-medium underline cursor-pointer"
                                    onClick={openKycModal}
                                >
                                    View Details
                                </button>
                            </div> */}
                        </>
                    )}
                </div>

                {/* Alternate Id*/}
                {alternateDoc !== 'null' &&
                    alternateDoc !== 'undefined' &&
                    alternateDoc?.trim() !== '' && (
                        <div className="p-6">
                            <div className="mb-1">
                                <span className="text-lightGray text-xs">Alternate ID</span>
                            </div>

                            <div>
                                <button
                                    variant="ghost"
                                    className="text-primaryDark text-xs font-medium underline cursor-pointer"
                                    onClick={() => openAltDocModal(alternateDoc)}
                                >
                                    View
                                </button>
                            </div>
                        </div>
                    )}
            </div>

            {/* Modal for KYC Details */}
            <Modal
                title="KYC Details"
                open={isKycModalOpen}
                onCancel={closeKycModal}
                footer={null}
                centered
                className="antModal"
                style={{ width: 'auto', maxWidth: '50vw' }}
            >
                <div className="flex gap-x-10">
                    <div className=" flex flex-1 border border-stroke rounded-2xl h-full">
                        <img
                            className=" object-contain rounded-2xl"
                            src="https://s3-alpha-sig.figma.com/img/e1a8/1478/426cbafdc8e3426c3e31b13d8ad4eef7?Expires=1745193600&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=tQLdUMVDJRihBL3FRleE3I7wXLV3MzKbv0PJX5eY2qcS0TjOsIITekmby4qK5fPClBvnUqSR5iTbSreni5pQKEPvfw~JusjMAHi0kF92RSq7SgjSSRy6DCcauvqAi1MwCFrRb15MGvM18~qHHm2Km7WiJpAnayZWJkDn-TYcDN-A5dqEhNPUSLOwA4Ro8M-fid40OGNQk4UmeHKkYqfgslp5UVDx7sRhw~3IZSyOIX76xDDazQEDJ7QFnWof-vu38IpJIxoCi5jeK3YqqZLM3nWwHlw60fxXW3iILynypkeS5iD33rOm354v5S5eFT3MULuAxEd8N2kquqVg~~rk-Q__"
                            alt="user profile"
                        />
                    </div>
                    <div className=" bg-bg border border-stroke rounded-2xl flex flex-1 h-auto flex-col p-6 relative">
                        <div className="text-primaryDark font-semibold text-3xl mb-6">
                            Shreya Saha
                        </div>
                        <div className="mb-4">
                            <div className="text-lightGray text-xs mb-1">KYC Document</div>
                            <div className="text-primaryDark text-base font-semibold">
                                Aadhaar Card
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="text-lightGray text-xs mb-1">Aadhaar Card Number</div>
                            <div className="text-primaryDark text-base font-semibold">
                                1234 5678 9087
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="text-lightGray text-xs mb-1">Lorem Ipsum</div>
                            <div className="text-primaryDark text-base font-semibold">
                                Dolor Sit
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="text-lightGray text-xs mb-1">Lorem Ipsum</div>
                            <div className="text-primaryDark text-base font-semibold">
                                Dolor Sit
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="text-lightGray text-xs mb-1">Lorem Ipsum</div>
                            <div className="text-primaryDark text-base font-semibold">
                                Dolor Sit
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="text-lightGray text-xs mb-1">KYC</div>
                            <button className="bg-[#FBE7A1] px-1.5 py-0.5 text-primaryDark font-medium text-sm rounded-sm flex items-center">
                                KYC Pending
                                <span className="ml-1">
                                    <img
                                        src={WarningOctagon}
                                        alt="WarningOctagon"
                                    />
                                </span>
                            </button>
                        </div>
                        <div className="absolute border border-stroke bg-white bottom-6 right-6 p-3 text-primaryDark text-sm rounded-lg cursor-pointer">
                            Skip KYC verification
                        </div>
                    </div>
                </div>
                <div className="flex justify-center items-center">
                    <img
                        src={docImage}
                        alt="KYC Document"
                        className="object-contain"
                    />
                </div>
            </Modal>

            <Modal
                title="Alternate ID Document"
                open={isAltDocModalOpen}
                onCancel={closeAltDocModal}
                footer={null}
                centered
                className="antModal"
                style={{ width: 'auto', maxWidth: '50vw' }}
            >
                <div className="flex justify-center items-center">
                    <img
                        src={docImage}
                        alt="Alternate Document"
                        className="object-contain max-h-[70vh]"
                    />
                </div>
            </Modal>
        </div>
    );
};

export default UserProfileCard;
