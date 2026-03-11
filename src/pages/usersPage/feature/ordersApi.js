// import { METHOD } from "../../../constants";
import { METHOD } from '../../../constants';
import { baseApi } from '../../../services/baseApi';
import { MEMBERSHIP_ITEMS, ORDERS } from '../../../services/endPoint';

export const ordersApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        orderMembership: builder.mutation({
            query: (body) => ({
                url: ORDERS,
                method: METHOD.POST,
                body: body,
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useOrderMembershipMutation } = ordersApi;
