import { Modal, Typography, Button, Space, Card, Radio, Select } from 'antd';
import {
    useAdminUpgradeMembershipMutation,
    useGetMembershipItemsQuery,
} from '../../pages/usersPage/feature/MemberShipApi';
import { RocketOutlined, CheckCircleFilled, CloseCircleFilled } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import {
    useCreateRazorpayOrderMutation,
    useLazyGetUsersIpQuery,
    useVerifyRazorpayOrderMutation,
    useGetProfileQuery,
} from '../../pages/usersPage/feature/userApi';
import { useOrderMembershipMutation } from '../../pages/usersPage/feature/ordersApi';
import { useNavigate } from 'react-router-dom';
import useRazorpayPayment from '../../hooks/useRazorpayPayment';
import { useSelector } from 'react-redux';
import { successNotification } from './notifications';

const { Text, Title } = Typography;
const { Option } = Select;

const PlansAndBenefitsModal = ({
    isModalOpen,
    handleOk,
    handleCancel,
    hidePlans = false,
    hideFeaturesButton = false,
    isPaymentAllowed = true,
    userDetails,
}) => {
    const { userDetails: currUser } = useSelector((state) => state.user);
    const currUserRole = currUser?.role?.name || 'USER';
    const isCurrUserFromIndia = currUser.phoneCode === '+91';

    const {
        data: membershipData,
        isLoading,
        isError,
    } = useGetMembershipItemsQuery({ isUSD: !isCurrUserFromIndia });
    console.log('isCurrUserFromIndia', isCurrUserFromIndia);
    console.log('CurrUser', userDetails, currUser);
    
    // Debug: Log raw membership data from Redux
    console.log('[MEMBERSHIP DEBUG - FRONTEND] Redux userDetails:');
    console.log('  userId:', userDetails?.id);
    console.log('  Total Memberships:', userDetails?.userMemberships?.length);
    userDetails?.userMemberships?.forEach((um, index) => {
        console.log(`  Membership ${index + 1}:`, {
            userMembershipId: um.id,
            membershipId: um.membership?.id,
            name: um.membership?.name,
            membershipType: um.membership?.membershipType,
            price: um.membership?.price,
            isActive: um.isActive,
            endDate: um.endDate
        });
    });
    
    // PRODUCTION FIX: Find active membership with priority (paid > free)
    const activePaidMembership = userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'paid'
    );
    const activeMembership = activePaidMembership || userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'free'
    );
    
    const membershipType = activeMembership?.membership?.membershipType === 'paid' ? 'Premium' : 'free';

    console.log('User Membership', membershipType);
    const [getUsersIp, { data: userIpData, isLoading: isLoadingUserIp, error: userIpError }] =
        useLazyGetUsersIpQuery();

    const [adminUpgradeMembership, { isLoading: isLoadingAdminUpgrade }] =
        useAdminUpgradeMembershipMutation();

    const [
        orderMembership,
        {
            data: dataOrderMemberShip,
            isLoading: isLoadingOrderMembership,
            error: errorOrderMembership,
        },
    ] = useOrderMembershipMutation();
    // const [currentLocation, setCurrentLocation] = useState();
    const [viewMode, setViewMode] = useState('default'); // 'default' or 'yearly'
    const [selectedPlanId, setSelectedPlanId] = useState(null);
    const [selectedPlanDetails, setSelectedPlanDetails] = useState(null);
    const navigate = useNavigate();
    const {
        displayRazorpay,
        paymentSuccess,
        paymentError,
        isProcessing,
        setPaymentError,
        setPaymentSuccess,
    } = useRazorpayPayment({ navigate, handleCancel, currency: isCurrUserFromIndia ? 'INR' : 'USD' });
    const [createRazorpayOrder, { isLoading: isLoadingCreateRazorpayOrder }] =
        useCreateRazorpayOrderMutation();
    const [verifyRazorpayOrder, { isLoading: isLoadingVerifyRazorpayOrder }] =
        useVerifyRazorpayOrderMutation();
    const { refetch } = useGetProfileQuery();

    const currentUserLocation = userDetails;

    const handleAdminUpgradeClick = async () => {
        try {
            await adminUpgradeMembership({
                membershipId: selectedPlanId,
                userId: userDetails?.id,
            }).unwrap();

            refetch(); // refresh profile
            successNotification('User Membership Upgraded');
        } catch (err) {
            console.error('Admin upgrade failed', err);
        }
    };
    //
    // const getLocation = () => {
    //     if (navigator?.geolocation) {
    //         navigator.geolocation.getCurrentPosition(
    //             (position) => {
    //                 const { latitude, longitude } = position?.coords ?? {};
    //                 setCurrentLocation({ lat: latitude, lng: longitude });
    //             },
    //             (error) => {
    //                 setPaymentError('Error getting location. Please try again.');
    //             },
    //         );
    //     } else {
    //         setPaymentError('Geolocation is not supported by this browser.');
    //     }
    // };
    console.log('Selected Plan', selectedPlanId);
    useEffect(() => {
        // getLocation();
        setViewMode('default');
        console.log('MemberShip Data', membershipData);
        if (membershipData?.data?.length) {
            // Default to the free plan if available, else first plan
            const paidPlan = membershipData?.data?.find((plan) => plan?.membershipType === 'paid');
            console.log('freePlan', paidPlan);

            setSelectedPlanId(paidPlan?.id ?? membershipData?.data?.[0]?.id);
            setSelectedPlanDetails(paidPlan ?? membershipData?.data?.[0]);

            console.log('Membership Data Changed', paidPlan, membershipData);
        }
    }, [isModalOpen, membershipData]);

    if (isLoading) return <p>Loading memberships...</p>;
    if (isError) return <p>Error loading memberships</p>;

    const plans = membershipData?.data ?? [];
    const freePlan = plans?.find((plan) => plan?.membershipType === 'free');
    const threeMonthPlan = plans?.find(
        (plan) =>
            plan?.name?.toLowerCase()?.includes('month') &&
            !plan?.name?.toLowerCase()?.includes('year'),
    );
    const yearlyPlan = plans?.find((plan) => plan?.name?.toLowerCase()?.includes('year'));

    // Determine which plans to show side by side
    let plansToShow = [];
    if (viewMode === 'default') {
        plansToShow = [freePlan, threeMonthPlan]?.filter(Boolean);
    } else if (viewMode === 'yearly') {
        plansToShow = [freePlan, yearlyPlan]?.filter(Boolean);
    }

    // If selectedPlanId is not in plansToShow, default to first
    let selectedPlan = plans?.find((plan) => plan?.id === selectedPlanId);
    if (!selectedPlan || !plansToShow?.some((p) => p?.id === selectedPlanId)) {
        console.log(plansToShow, 'plan');
        selectedPlan =
            plansToShow?.find((plan) => plan.membershipType === 'paid') || plansToShow?.[0];
        if (selectedPlan) setSelectedPlanId(selectedPlan?.id);
    }

    const maxBenefitCount = Math.max(
        ...(plansToShow?.map((plan) => Object.entries(plan?.benefits ?? {}).length) ?? []),
    );

    const benefitRows = Array.from({ length: maxBenefitCount }, (_, i) =>
        plansToShow.map((plan) => {
            const entries = Object.entries(plan?.benefits ?? {});
            return entries[i] ? { key: entries[i][0], value: entries[i][1] } : null;
        }),
    );

    // New: handle subscribe click with geoIP fetch
    const handleSubscribeClick = async () => {
        try {
            displayRazorpay(
                selectedPlan,
                orderMembership,
                createRazorpayOrder,
                verifyRazorpayOrder,
            );
        } catch (err) {
            setPaymentError('Failed to initiate payment. Please try again.');
        }
    };

    const handleCancelPlanAndBenefits = () => {
        handleCancel();
        setPaymentError(null);
        setPaymentSuccess(null);
    };

    if (paymentSuccess) {
        refetch();
    }

    return (
        <Modal
            title=""
            open={isModalOpen}
            onCancel={handleCancelPlanAndBenefits}
            footer={null}
            width={700}
            centered
        >
            <div className="p-6 max-sm:p-2">
                {paymentSuccess ? (
                    <Space
                        direction="vertical"
                        align="center"
                        className="w-full min-h-[300px] justify-center"
                    >
                        <CheckCircleFilled className="text-3xl text-success" />
                        <Title
                            level={4}
                            className="m-0"
                        >
                            Payment Successful!
                        </Title>
                        <Text type="secondary">Redirecting you to the dashboard...</Text>
                    </Space>
                ) : paymentError ? (
                    <Space
                        direction="vertical"
                        align="center"
                        className="w-full min-h-[300px] justify-center"
                    >
                        <CloseCircleFilled className="text-3xl text-error" />
                        <Title
                            level={4}
                            className="m-0"
                        >
                            Payment Failed
                        </Title>
                        <Text type="secondary">{paymentError}</Text>
                        <Button
                            onClick={() => setPaymentError(null)}
                            type="primary"
                            className="bg-lime hover:bg-lime/80 text-black font-medium"
                        >
                            Try Again
                        </Button>
                    </Space>
                ) : (
                    <>
                        <div className="flex justify-between items-center mb-8">
                            <div className="text-sm font-medium text-gray-700">Plan & Benefits</div>
                            <div className="flex items-center gap-2">
                                <span className="text-[#666666]">Billing Cycle</span>
                                <Select
                                    value={viewMode}
                                    onChange={(value) => setViewMode(value)}
                                    style={{ width: 160 }}
                                >
                                    <Option value="default">3-Month Plan</Option>
                                    <Option value="yearly">Yearly Plan</Option>
                                </Select>
                            </div>
                        </div>
                        <div className={`${hidePlans ? 'hidden' : 'flex'} gap-4 mb-3`}>
                            {plansToShow?.map((plan, index) => {
                                const isSelected = selectedPlanId === plan?.id;
                                return (
                                    <div
                                        key={index}
                                        className={`flex-1 border rounded-lg p-4 mb-1.5 cursor-pointer transition-all duration-200 ${
                                            isSelected
                                                ? 'border-black shadow-lg bg-lime'
                                                : 'border-gray-300 shadow-sm bg-white'
                                        }`}
                                        onClick={() => {
                                            setSelectedPlanId(plan?.id);
                                            setSelectedPlanDetails(plan);
                                        }}
                                    >
                                        <h3 className="text-lg font-semibold mb-2">{plan?.name}</h3>
                                        <p className="text-gray-700 text-sm">
                                            {isCurrUserFromIndia ? '₹' : '$'}
                                            {plan?.price} /month
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                        <Space
                            direction="vertical"
                            className="w-full"
                        >
                            {benefitRows.map((row, rowIndex) => (
                                <div
                                    key={rowIndex}
                                    className="flex gap-3 w-full"
                                >
                                    {row.map((benefit, idx) =>
                                        benefit ? (
                                            <Card
                                                key={`${rowIndex}-${benefit.key}-${idx}`}
                                                className="flex-1"
                                                style={{
                                                    backgroundColor: '#f3f4f6',
                                                    borderColor: '#f3f4f6',
                                                }}
                                                bodyStyle={{
                                                    padding: '6px 12px',
                                                }}
                                            >
                                                <Text className="text-sm">
                                                    {benefit.value === true ? (
                                                        <CheckCircleFilled className="text-green-500" />
                                                    ) : benefit.value === false ? (
                                                        <CloseCircleFilled className="text-red-400" />
                                                    ) : (
                                                        benefit.value
                                                    )}
                                                </Text>
                                            </Card>
                                        ) : (
                                            <div
                                                key={`${rowIndex}-empty-${idx}`}
                                                className="flex-1"
                                            />
                                        ),
                                    )}
                                </div>
                            ))}
                        </Space>

                        {selectedPlan &&
                            selectedPlan?.membershipType !== 'free' &&
                            membershipType !== 'Premium' &&
                            isPaymentAllowed && (
                                <div className="flex justify-end mt-5">
                                    <Button
                                        type="primary"
                                        size="large"
                                        disabled={isLoadingOrderMembership || isProcessing}
                                        onClick={handleSubscribeClick}
                                        icon={<RocketOutlined className="text-black" />}
                                        className="bg-lime hover:bg-lime/80 text-black font-medium [&_.anticon]:text-black"
                                        loading={isLoadingOrderMembership || isProcessing}
                                    >
                                        Subscribe & Proceed to Payment
                                    </Button>
                                </div>
                            )}

                        {/* Admin flow (no payment, different API) */}
                        {currUserRole === 'SUPERADMIN' &&
                            userDetails.id !== currUser.id &&
                            membershipType === 'free' &&
                            selectedPlan?.membershipType !== 'free' && ( // only if target user is still free
                                <div className="flex justify-end mt-5">
                                    <Button
                                        type="primary"
                                        size="large"
                                        disabled={isLoadingAdminUpgrade}
                                        onClick={handleAdminUpgradeClick} // 👈 new handler
                                        icon={<RocketOutlined className="text-black" />}
                                        className="bg-lime hover:bg-lime/80 text-black font-medium [&_.anticon]:text-black"
                                        loading={isLoadingAdminUpgrade}
                                    >
                                        Upgrade User Membership
                                    </Button>
                                </div>
                            )}
                        {/* <Text
                            type="secondary"
                            className="text-xs mt-3 block"
                        >
                            * ₹50.00/per day charges apply after that
                        </Text> */}
                    </>
                )}
            </div>
        </Modal>
    );
};

export default PlansAndBenefitsModal;
