import { useSelector } from 'react-redux';

const useGetUserMembership = () => {
    const { userDetails } = useSelector((state) => state.user);

    // PRODUCTION FIX: Find active membership with priority (paid > free)
    const activePaidMembership = userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'paid'
    );
    const activeMembership = activePaidMembership || userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'free'
    );

    // Extract membership type from the active membership
    const { membershipType } = activeMembership?.membership || {};

    // Determine if user is paid (Premium) or free
    const isPaidUser = membershipType === 'paid' && membershipType !== undefined;

    return {
        isPaidUser,
        membershipType: membershipType || 'free',
        membershipDetails: activeMembership || {},
        userDetails,
    };
};

export default useGetUserMembership;
