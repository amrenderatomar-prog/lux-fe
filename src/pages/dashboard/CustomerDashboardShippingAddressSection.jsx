import React, { useState } from 'react';
import ShippingAddressCard from '../../components/profile/ShippingAddressCard';
import ShippingAddressModal from '../../components/Modals/ShippingAddressModal';
import {
    useAddAddressMutation,
    useGetAddressesQuery,
    useUpdateDefaultAddressMutation,
} from '../../pages/usersPage/feature/userApi';
import PlansAndBenefitsModal from '../../components/Modals/PlanAndBenefitsModal';
import { useSelector } from 'react-redux';
import moment from 'moment';
import { Button, Typography } from '../../components/common';
import { successNotification } from '../../components/Modals/notifications';

const CustomerDashboardShippingAddressSection = ({ isKyc, isDashboard = false }) => {
    const { data: addressesList, error, isLoading, refetch } = useGetAddressesQuery();
    const [selectedAddress, setSelectedAddress] = useState({});
    const { userDetails } = useSelector((state) => state.user);

    const [updateDefaultAddress, { isLoading: isUpdatingDefaultAddress }] =
        useUpdateDefaultAddressMutation();

    const [isModalOpen, setIsModalOpen] = useState(false);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setSelectedAddress({});
    };

    const handleEdit = (address) => {
        setSelectedAddress(address);
        showModal();
    };

    const [isModallOpen, setIsModallOpen] = useState(false);

    const showModall = () => setIsModallOpen(true);
    const handleOkk = () => setIsModallOpen(false);
    const handleCancell = () => setIsModallOpen(false);
    
    // PRODUCTION FIX: Find active membership with priority (paid > free)
    const activePaidMembership = userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'paid'
    );
    const userMembership = activePaidMembership || userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'free'
    ) || {};
    
    let { membershipType, billingCycle } = userMembership?.membership || {};
    membershipType = membershipType !== 'free' ? 'Premium' : 'free';
    const { startDate, endDate } = userMembership || {};
    const [addAddress, { isLoading: isAddressAdding }] = useAddAddressMutation();

    const onChangeDefaultAddress = async (values) => {
        // TODO: Shipping addresses
        try {
            const addressId = values?.id;

            const response = await updateDefaultAddress({
                id: addressId,
            }).unwrap();

            refetch();
            successNotification(response?.message);
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            console.error('discount API error:', err);
            errorNotification(errorMsg);
        }
    };

    const handleToggleDefaultAddress = (address) => {
        // console.log('address', address);
        onChangeDefaultAddress(address);
    };

    return (
        <div className="col-span-1 max-sm:col-span-2">
            <ShippingAddressCard
                addresses={addressesList?.data}
                onAdd={showModal}
                onEdit={handleEdit}
                onToggleDefaultAddress={handleToggleDefaultAddress}
                isAddressAdding={isUpdatingDefaultAddress}
            />

            {isKyc && userDetails?.userMemberships[0]?.membership?.membershipType === 'paid' && (
                <div className="bg-white rounded-lg p-6 max-sm:p-4 mt-6 max-sm:mt-4">
                    <div className="flex flex-col gap-1 mb-4">
                        <Typography
                            variant="h5"
                            type="b4"
                            className="!font-medium !text-gray-800"
                        >
                            Current Plan
                        </Typography>
                        <div className="flex gap-2 items-start">
                            <Typography
                                variant="h1"
                                type="b1"
                                className="font-semibold text-3xl !text-black-500"
                            >
                                {typeof membershipType === 'string' && membershipType
                                    ? membershipType.charAt(0).toUpperCase() +
                                      membershipType.slice(1)
                                    : '-'}
                            </Typography>
                            {/* <Typography
                                variant="h4"
                                type="l3"
                                className="bg-lime font-medium text-sm py-[2px] px-[6px] rounded-sm !text-black-500"
                            >
                                Membership
                            </Typography> */}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 mb-4">
                        <h5
                            variant="h5"
                            type="b4"
                            className="!font-medium !text-gray-800"
                        >
                            Billing Cycle
                        </h5>
                        <Typography
                            variant="h4"
                            type="b2"
                            className="!text-black-500"
                        >
                            {typeof billingCycle === 'string' &&
                            billingCycle &&
                            membershipType !== 'free'
                                ? billingCycle.charAt(0).toUpperCase() + billingCycle.slice(1)
                                : '-'}
                        </Typography>
                    </div>

                    <div className="flex w-full mb-4">
                        <div className="flex flex-col gap-2 w-1/2">
                            <Typography
                                variant="h5"
                                type="b4"
                                className="!font-medium !text-gray-800"
                            >
                                Subscription Date
                            </Typography>
                            <Typography
                                Typography
                                variant="h4"
                                type="b2"
                                className="!text-black-500"
                            >
                                {membershipType !== 'free'
                                    ? moment(startDate).format('D MMMM, YYYY')
                                    : '-'}
                            </Typography>
                        </div>
                        <div className="flex flex-col gap-2 w-1/2">
                            <Typography
                                variant="h5"
                                type="b4"
                                className="!font-medium !text-gray-800"
                            >
                                Expiry Date
                            </Typography>
                            <Typography
                                Typography
                                variant="h4"
                                type="b2"
                                className="!text-black-500"
                            >
                                {membershipType !== 'free'
                                    ? moment(endDate).format('D MMMM, YYYY')
                                    : '-'}
                            </Typography>
                        </div>
                    </div>
                    <Button
                        type="secondary"
                        onClick={showModall}
                        className="border-[1px] border-stroke py-3 px-4 text-center rounded-xl text-sm font-medium cursor-pointer w-full"
                    >
                        See Benefits & Features
                    </Button>
                </div>
            )}

            <ShippingAddressModal
                isModalOpen={isModalOpen}
                handleCancel={handleCancel}
                addressData={selectedAddress}
            />
            <PlansAndBenefitsModal
                isModalOpen={isModallOpen}
                handleOk={handleOkk}
                handleCancel={handleCancell}
                userDetails={userDetails}
            />
        </div>
    );
};

export default CustomerDashboardShippingAddressSection;
