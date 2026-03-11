import { METHOD } from '../../../constants';
import { baseApi } from '../../../services/baseApi';
import { ACCOUNT_STATUS, USER_PARCEL, USERS } from '../../../services/endPoint';

export const userManagementApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllUsersForDropdown: builder.query({
            query: () => ({
                url: USERS,
                params: {
                    page: 1,
                    limit: 10000,
                },
            }),
        }),
        getUsersList: builder.query({
            query: (params) => ({
                url: USERS,
                params,
            }),
            providesTags: [{ type: 'Users', id: 'LIST' }],
        }),
        getUserById: builder.query({
            query: (id) => ({
                url: `${USERS}/${id}`,
            }),
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        getUserParcelById: builder.query({
            query: ({userId, search}) => ({
                url: `${USER_PARCEL}/${userId}`,
                params: { search },
            }),
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        exportUsersCSV: builder.mutation({
            query: (params) => ({
                url: `${USERS}/export/csv`,
                method: METHOD.GET,
                params,
            }),
        }),
        updateUserKycStatus: builder.mutation({
            query: ({ userId, kycStatus }) => ({
                url: `${USERS}/${userId}/kyc-status`,
                method: METHOD.PUT,
                body: { kycStatus },
            }),
            invalidatesTags: (result, error, { userId }) => [
                { type: 'User', id: userId },
                { type: 'Users', id: 'LIST' },
            ],
        }),
        updateAccountStatus: builder.mutation({
            query: ({ userId, accountStatus }) => ({
                url: `${USERS}/${userId}${ACCOUNT_STATUS}`,
                method: METHOD.PUT,
                body: { accountStatus },
            }),
        }),
    }),
    // Declare the tag types
    tagTypes: ['Users'],
    overrideExisting: false,
});

export const {
    useGetAllUsersForDropdownQuery,
    useGetUsersListQuery,
    useGetUserByIdQuery,
    useGetUserParcelByIdQuery,
    useExportUsersCSVMutation,
    useUpdateUserKycStatusMutation,
    useUpdateAccountStatusMutation,
} = userManagementApi;
