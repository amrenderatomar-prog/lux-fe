import { METHOD } from '../../../constants';
import {
    SUMSUB_LINK,
    UPDATE_USER,
    EDIT_USER_EMAIL,
    VERIFY_EMAIL,
    USER_INFO,
    WAREHOUSE_ADDRESE,
    ADDRESSES,
    STORES,
    STORES_COUNTRIES,
    STORES_CATEGORIES,
    PROHIBITED_COUNTRY_FROM,
    PROHIBITED_ITEMS,
    GENERATE_SUMSUB_TOKEM,
    CHECK_IP,
    RAZORPAY_CREATE_ORDER,
    RAZORPAY_VERIFY_ORDER,
    ORDERS,
    GENERATE_DIDIT_SESSION
} from '../../../services/endPoint';
import { baseApi } from '../../../services/baseApi';

export const userApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getProfile: builder.query({
            query: () => USER_INFO,
            providesTags: [{ type: 'userInfo' }],
        }),
        getWarehouseAddresses: builder.query({
            query: () => WAREHOUSE_ADDRESE,
        }),
        getSumSub: builder.query({
            query: () => SUMSUB_LINK,
        }),
        // SUMSUB_LINK
        getAddresses: builder.query({
            query: () => ADDRESSES,
            providesTags: [{ type: 'Address', id: 'LIST' }],
        }),
        addAddress: builder.mutation({
            query: ({ data, params }) => ({
                url: params?.id ? `${ADDRESSES}/${params.id}` : ADDRESSES,
                method: params?.id ? METHOD.PUT : METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'Address', id: 'LIST' }],
        }),
         generateDiditSession: builder.mutation({
            query: (userId) => ({
                url: GENERATE_DIDIT_SESSION, // '/users/generate-didit-session'
                method: METHOD.POST,
                body: { userId },
            }),
        }),
        updateUserProfile: builder.mutation({
            query: (data) => ({
                url: UPDATE_USER,
                method: METHOD.PUT,
                body: data,
            }),
            invalidatesTags: [{ type: 'userInfo' }],
        }),
        editUserEmail: builder.mutation({
            query: (data) => ({
                url: EDIT_USER_EMAIL,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'userInfo' }],
        }),
        verifyUserEmail: builder.mutation({
            query: (data) => ({
                url: VERIFY_EMAIL,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'userInfo' }],
        }),
        // EXPLORE STORES
        getStores: builder.query({
            query: ({ params }) => ({
                url: STORES,
                params: params,
            }),
        }),
        getStoreCountries: builder.query({
            query: () => STORES_COUNTRIES,
        }),
        getStoreCategories: builder.query({
            query: () => STORES_CATEGORIES,
        }),
        createRazorpayOrder: builder.mutation({
            query: (data) => ({
                url: `${RAZORPAY_CREATE_ORDER}`,
                method: METHOD.POST,
                body: data,
            }),
        }),

        verifyRazorpayOrder: builder.mutation({
            query: (data) => ({
                url: `${RAZORPAY_VERIFY_ORDER}`,
                method: METHOD.POST,
                body: data,
            }),
        }),
        createOrder: builder.mutation({
            query: (data) => ({
                url: ORDERS,
                method: METHOD.POST,
                body: data,
            }),
        }),
        //  Prohibited Countries From
        // getProhibitedCountries: builder.query({
        //   query: () => PROHIBITED_COUNTRY_FROM,
        // }),

        getProhibitedCountries: builder.query({
            query: (from) =>
                from ? `${PROHIBITED_COUNTRY_FROM}?from=${from}` : PROHIBITED_COUNTRY_FROM,
        }),

        //  Prohibited Items
        getProhibitedItems: builder.query({
            query: ({ from, to }) => ({
                url: 'prohibited-items',
                params: { from, to },
            }),
        }),
        getSumSubToken: builder.query({
            query: () => GENERATE_SUMSUB_TOKEM,
        }),
        getUsersIp: builder.query({
            query: ({ latitude, longitude }) => ({
                url: CHECK_IP,
                params: { latitude, longitude },
            }),
        }),
        // Checkout.com removed — all payments now via Razorpay
        updateDefaultAddress: builder.mutation({
            query: (data) => ({
                url: `/address/${data?.id}/default`,
                method: METHOD.PUT,
                body: data,
            }),
        }),
        getOrderSummary: builder.mutation({
            query: (data) => ({
                url: `/orders/${data?.parcelId}/summary`,
                method: METHOD.POST,
                body: data?.payload,
            }),
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetProfileQuery,
    useGetSumSubQuery,
    useGetWarehouseAddressesQuery,
    useGetAddressesQuery,
    useUpdateUserProfileMutation,
    useEditUserEmailMutation,
    useVerifyUserEmailMutation,
    useAddAddressMutation,
    useGetStoresQuery,
    useGetStoreCountriesQuery,
    useGetStoreCategoriesQuery,
    useGetProhibitedCountriesQuery,
    useGetProhibitedItemsQuery,
    useLazyGetSumSubTokenQuery,
    useLazyGetUsersIpQuery,
    useCreateRazorpayOrderMutation,
    useVerifyRazorpayOrderMutation,
    useCreateOrderMutation,
    useUpdateDefaultAddressMutation,
    useGetOrderSummaryMutation,
    useGenerateDiditSessionMutation,
} = userApi;
