// import { METHOD } from "../../../constants";
import { MEMBERSHIP_ITEMS } from '../../../services/endPoint';
import { baseApi } from '../../../services/baseApi';

export const MemberShipApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMembershipItems: builder.query({
            query: ({ isUSD }) => ({
                url: `/membership`,
                method: 'GET',
                params: { isUSD  }, 
            }),
        }),
        adminUpgradeMembership: builder.mutation({
            query: ({ membershipId, userId }) => ({
                url: '/membership/admin/create',
                method: 'POST',
                body: { membershipId, userId },
            }),
            invalidatesTags: ['Membership', 'User'], // so UI refreshes
        }),
    }),

    overrideExisting: false,
});

export const { useGetMembershipItemsQuery, useAdminUpgradeMembershipMutation } = MemberShipApi;
