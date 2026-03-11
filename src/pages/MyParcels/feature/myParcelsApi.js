import { METHOD } from '../../../constants';
import { baseApi } from '../../../services/baseApi';
import {
    COMBINE_PARCEL,
    GET_COMBINE_PARCEL,
    MY_PARCELS,
    COMBINE_PARCEL_LIST,
} from '../../../services/endPoint';

export const myParcelAPI = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        parcels: builder.mutation({
            query: ({ data, params }) => ({
                url: params?.id ? `${MY_PARCELS}/edit/${params.id}` : MY_PARCELS,
                method: params?.id ? METHOD.PUT : METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'Parcel', id: 'LIST' }, { type: 'UserNotifications' }],
        }),

        getMyParcels: builder.query({
            query: ({ page, limit, search, status, sortBy, sortOrder }) => ({
                url: MY_PARCELS,
                params: {
                    status,
                    page,
                    limit,
                    ...(search && { search }),
                    ...(sortBy && { sortBy }),
                    ...(sortOrder && { sortOrder }),
                },
            }),
            providesTags: [{ type: 'Parcel', id: 'LIST' }],
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: 0,
            refetchOnFocus: true,
            refetchOnReconnect: true,
        }),

        getCombineParcels: builder.query({
            query: ({ search, warehouseId }) => ({
                url: `${GET_COMBINE_PARCEL}-user/${warehouseId}`,
                method: METHOD.GET,
                params: {
                    ...(search && { search }),
                },
            }),
            providesTags: [{ type: 'Parcel', id: 'LIST' }],
        }),

        getCombineParcelList: builder.query({
            query: ({ page, limit, search }) => ({
                url: COMBINE_PARCEL_LIST,
                method: METHOD.GET,
                params: {
                    page,
                    limit,
                    ...(search && { search }),
                },
            }),
            providesTags: [{ type: 'Parcel', id: 'LIST' }],
        }),

        combineParcelsPost: builder.mutation({
            query: (data) => ({
                url: COMBINE_PARCEL,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'Parcel', id: 'LIST' }],
        }),

        deleteParcel: builder.mutation({
            query: (parcelId) => ({
                url: `/parcels/${parcelId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Parcel', { type: 'UserNotifications' }],
        }),
        getParcelById: builder.query({
            query: (id) => ({
                url: `${MY_PARCELS}/${id}`,
                method: METHOD.GET,
            }),
            providesTags: (result, error, id) => [{ type: 'Parcel', id }],
        }),
        getMyParcelCount: builder.query({
            query: ({ search, status, page = 1, limit = 10 }) => ({
                url: `${MY_PARCELS}/status-counts`,
                method: METHOD.GET,
                params: {
                    ...(search && { search: search }),
                    limit,
                    page,
                    status,
                },
            }),
            providesTags: [{ type: 'Parcel' }],
        }),
        getCombineParcelById: builder.query({
            query: (id) => ({
                url: `combine-parcels/${id}`,
                method: METHOD.GET,
            }),
        }),

        createTransaction: builder.mutation({
            query: (data) => ({
                url: `/transactions`,
                method: METHOD.PUT,
                body: data,
            }),
        }),
    }),
    tagTypes: ['Parcel'],
    overrideExisting: false,
});

export const {
    useParcelsMutation,
    useCombineParcelsPostMutation,
    useGetMyParcelsQuery,
    useGetCombineParcelsQuery,
    useGetCombineParcelListQuery,
    useDeleteParcelMutation,
    useLazyGetParcelByIdQuery,
    useGetMyParcelCountQuery,
    useGetCombineParcelByIdQuery,
    useLazyGetCombineParcelByIdQuery,

    useCreateTransactionMutation,
} = myParcelAPI;
