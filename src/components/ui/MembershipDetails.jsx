import React, { useState } from 'react';
import PlansAndBenefitsModal from '../Modals/PlanAndBenefitsModal';
import { Card } from 'antd';
import { Button, Typography } from '../common';
import BenefitsModal from '../Modals/BenifitsModal';
import { useSelector } from 'react-redux';

const MembershipDetails = ({
    membershipType,
    membershipTier,
    billingCycle,
    subscriptionDate,
    expiryDate,
    benefits,
    showPlansAndFeaturesButton = true,
    userData = null
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { userDetails: currUser } = useSelector((state) => state.user);
    const userDetails = userData ? userData.data : currUser;

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = () => {
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };
    const MembershipDetails = () => {
        return (
            <Card
                className="rounded-xl !shadow-none"
                bordered={false}
            >
                <div className=" mx-auto  ">
                    <Typography
                        variant="h1"
                        type="b2"
                        className="!text-black-500 mb-6 font-semibold text-base"
                    >
                        Memberships Details
                    </Typography>

                    <div className="mb-6 flex flex-col gap-2">
                        <Typography
                            variant="p"
                            type="b4"
                            className="!text-gray-800 !font-normal"
                        >
                            Membership Type
                        </Typography>

                        <div className="flex gap-2">
                            <Typography
                                variant="h2"
                                type="b1"
                                className="!text-black-500 "
                            >
                                {membershipType}
                            </Typography>
                            {/* {membershipType === 'Premium' ? (
                                <Typography
                                    variant="h4"
                                    type="l3"
                                    className="!bg-lime-50 !font-medium text-sm  py-[2px] px-[6px] h-[25px] !rounded-sm w-52 !text-black-500"
                                >
                                    Membership
                                </Typography>
                            ) : (
                                <></>
                            )} */}

                        </div>
                    </div>
                    {billingCycle && (
                        <div className="mb-6 flex flex-col gap-2">
                            <Typography
                                variant="p"
                                type="b4"
                                className="!text-gray-800 !font-normal"
                            >
                                Billing Cycle
                            </Typography>
                            <Typography
                                variant="p"
                                type="b2"
                                className="!text-black-500 "
                            >
                                {billingCycle}
                            </Typography>
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        {subscriptionDate && (
                            <div>
                                <Typography
                                    variant="p"
                                    type="b4"
                                    className="!text-gray-800 mb-1 !font-normal "
                                >
                                    Subscription Date
                                </Typography>
                                <Typography
                                    variant="p"
                                    type="b2"
                                    className="!text-black-500 text-xs font-semibold mt-2"
                                >
                                    {membershipType === "Free" ? "-" : subscriptionDate}
                                </Typography>
                            </div>
                        )}
                        {expiryDate && (
                            <div>
                                <Typography
                                    variant="p"
                                    type="b4"
                                    className="!text-gray-800 mb-1  !font-normal"
                                >
                                    Expiry Date
                                </Typography>
                                <Typography
                                    variant="p"
                                    type="b2"
                                    className="!text-black-500 text-xs font-semibold mt-2"
                                >
                                    {membershipType === "Free" ? "-" : expiryDate}
                                </Typography>
                            </div>
                        )}
                    </div>
                    {showPlansAndFeaturesButton && (
                        <Button
                            type="secondary"
                            className="w-full py-4 text-center border !border-gray-50 !rounded-xl !text-black-500 hover:bg-stroke transition-colors font-medium text-sm"
                            onClick={() => showModal()}
                        >
                             {membershipType === 'Premium' ? 'See Benefits & Features' : 'Upgrade Membership'}
                            {/* See Benefits & Features */}
                        </Button>
                    )}


                </div>
            </Card>
        );
    };
    return (
        // <div className="">
        //   <h2 className="text-sm font-semibold !text-black-500 mb-4">Memberships Details</h2>

        //   {/* Membership Type */}
        //   <div className="mb-4">
        //     <p className="!text-gray-800 text-xs mb-2">Membership Type</p>
        //     <div className="flex justify-between items-start">
        //       <h3 className="font-semibold text-3xl">{membershipType}</h3>
        //       {
        //         membershipTier &&
        //         <span className="bg-lime text-sm font-medium !text-black-500 px-1.5 py-0.5 rounded-sm whitespace-nowrap">
        //           {membershipTier}
        //         </span>
        //       }
        //     </div>
        //   </div>

        //   {/* Billing Cycle */}
        //   {
        //     billingCycle &&
        //     <div className="mb-4">
        //       <p className="!text-gray-800 text-xs mb-2">Billing Cycle</p>
        //       <h3 className="text-base font-semibold tex-primaryDark">{billingCycle}</h3>
        //     </div>
        //   }

        //   {/* Dates Section */}
        //   <div className="flex justify-between mb-4">
        //     {/* Subscription Date */}
        //     {
        //       subscriptionDate &&
        //       <div>
        //         <p className="!text-gray-800 text-xs mb-2">Subscription Date</p>
        //         <h3 className="text-base font-semibold tex-primaryDark">{subscriptionDate}</h3>
        //       </div>
        //     }

        //     {/* Expiry Date */}
        //     {
        //       expiryDate &&
        //       <div>
        //         <p className="!text-gray-800 text-xs mb-2">Expiry Date</p>
        //         <h3 className="text-base font-semibold tex-primaryDark">{expiryDate}</h3>
        //       </div>
        //     }
        //   </div>

        //   {/* Action Button */}
        //   <button
        //     onClick={() => {
        //       showModal();
        //     }}
        //     variant="outline"
        //     className="w-full border !border-gray-50 rounded-xl py-3 cursor-pointer !text-black-500 text-sm font-medium"
        //   >
        //     See Benefits & Features
        //   </button>
        //   <PlansAndBenefitsModal
        //     handleOk={handleOk}
        //     isModalOpen={isModalOpen}
        //     handleCancel={handleCancel}
        //     benefits={benefits}
        //   />
        // </div>
        <>
            <MembershipDetails />
            <PlansAndBenefitsModal
                isModalOpen={isModalOpen}
                handleOk={handleOk}
                handleCancel={handleCancel}
                userDetails={userDetails}
            />
        </>
    );
};

export default MembershipDetails;
