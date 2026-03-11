import { METHOD } from '../../../constants';
import { baseApi } from '../../../services/baseApi';
import {
    ADD_PARCEL,
    ADMIN_COMBINE_PARCEL,
    COMBINE_PARCEL,
    CONSOLIDATED_PARCEL_BY_ID,
    GET_COMBINE_MULTIPLE_PARCEL,
    MY_PARCELS,
    PARCEL_BY_ID,
    PARCELS,
    UPLOAD_PARCELS,
    PARCEL_LOGS,
    PARCELS_SUMMARY,
    DISCOUNTS_PARCEL,
    PARCEL_MANAGEMENT_EXPORT_CSV,
    ORDERS,
    COMBINE_PARCEL_LOGS,
} from '../../../services/endPoint';

export const parcelApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getParcelManagement: builder.query({
            query: ({ page, limit, search, status, shipmentStatus, filters }) => ({
                url: PARCELS,
                method: METHOD.GET,
                params: {
                    page,
                    limit,
                    ...(shipmentStatus && { shipmentStatus }),
                    ...(status && { status }),
                    ...(search && { search }),
                    ...(filters && { ...filters }),
                },
            }),
            providesTags: ['Parcels'],
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: 0,
            refetchOnFocus: true,
            refetchOnReconnect: true,
        }),

        getCombineParcel: builder.query({
            query: ({ search, userId, warehouseId }) => ({
                url: `${GET_COMBINE_MULTIPLE_PARCEL}/${warehouseId}`,
                method: METHOD.GET,
                params: {
                    userId,
                    ...(search && { search }),
                },
            }),
            providesTags: ['combineParcels'],
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: true,
        }),
        //
        getNonConsolidatedParcelDetails: builder.query({
            query: ({ parcelId }) => ({
                url: `${PARCEL_BY_ID}/${parcelId}`,
                method: METHOD.GET,
            }),
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: true,
        }),

        editParcelDetail: builder.mutation({
            query: ({ data, parcelId }) => ({
                url: `${PARCEL_BY_ID}/${parcelId}`,
                method: METHOD.PUT,
                body: data,
            }),
            invalidatesTags: [{ type: 'Parcels' }, { type: "UserNotifications" }],
            overrideExisting: false,
        }),

        getCombineParcelList: builder.query({
            query: ({ status, page, limit, search, consolidationStatus, userId }) => ({
                url: COMBINE_PARCEL,
                method: METHOD.GET,
                params: {
                    page,
                    limit,
                    ...(status && { status }),
                    ...(search && { search }),
                    ...(consolidationStatus && { consolidationStatus }),
                    ...(userId && { userId })
                },
            }),
            providesTags: ['combineParcelsList'],
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: 0,
            refetchOnFocus: true,
            refetchOnReconnect: true,
        }),
        getParcelInvoice: builder.query({
            query: ({ combineParcelId, parcelId }) => ({
                url: `${ORDERS}/export-invoice`,
                method: METHOD.GET,
                params: {
                    ...(combineParcelId && { combineParcelId }),
                    ...(parcelId && { parcelId }),
                },
            }),
        }),
        getParcelDetail: builder.query({
            query: ({ combineParcelId, parcelId }) => ({
                url: `${ORDERS}/export-parcel-detail`,
                method: METHOD.GET,
                params: {
                    ...(combineParcelId && { combineParcelId }),
                    ...(parcelId && { parcelId }),
                },
            }),
        }),
        editCombineParcelDetail: builder.mutation({
            query: ({ data, parcelId }) => ({
                url: `${COMBINE_PARCEL}/${parcelId}`,
                method: METHOD.PUT,
                body: data,
            }),
            invalidatesTags: [{ type: 'combineParcelsList' }],
            overrideExisting: false,
        }),

        adminCombineParcelsPost: builder.mutation({
            query: (data) => ({
                url: ADMIN_COMBINE_PARCEL,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'combineParcelsList', id: 'LIST' }],
        }),

        getConsolidatedParcelDetails: builder.query({
            query: ({ parcelId }) => ({
                url: `${CONSOLIDATED_PARCEL_BY_ID}/${parcelId}/admin`,
                method: METHOD.GET,
            }),
            providesTags: ['consolidatedParcelDetails'],
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: true,
        }),

        // New function to get airway bill for a parcel
        getParcelAirwayBill: builder.query({
            query: ({ parcelId }) => ({
                url: `${PARCEL_BY_ID}/${parcelId}/airway-bill`,
                method: METHOD.GET,
                responseHandler: async (response) => {
                    const cloned = response.clone();

                    try {
                        const json = await cloned.json();
                        if (json?.type?.toLowerCase() === "ups") {
                            return json;
                        }

                    } catch (error) {
                        // not JSON → fall back to blob

                    }
                    return await response.blob();

                },
            }),

            providesTags: ['ParcelAirwayBill'],
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: true,
        }),

        addParcel: builder.mutation({
            query: ({ data }) => ({
                url: ADD_PARCEL,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'Parcels' }, { type: "UserNotifications" }],
        }),

        deconsolidateParcel: builder.mutation({
            query: ({ id }) => ({
                url: `${COMBINE_PARCEL}/${id}`,
                method: METHOD.DELETE,
            }),
            invalidatesTags: ['combineParcelsList'],
        }),
        // <------------------------------------------------------------------->
        deleteCombinePracel: builder.mutation({
            query: (id) => ({
                url: `${COMBINE_PARCEL}/${id}`,
                method: METHOD.DELETE,
            }),
        }),
        deletePracel: builder.mutation({
            query: (id) => ({
                url: `${MY_PARCELS}/${id}`,
                method: METHOD.DELETE,
            }),
        }),
        deleteImage: builder.mutation({
            query: ({ parcelId, imageId, isCombined = false }) => ({
                url: `${isCombined ? "combine-parcels" : MY_PARCELS}/${parcelId}/images/${imageId}`,
                method: METHOD.DELETE,
            })
        }),
        uploadParcelFile: builder.mutation({
            query: (formData) => ({
                url: UPLOAD_PARCELS,
                method: METHOD.POST,
                body: formData,
            }),
            keepUnusedDataFor: 0,
            refetchOnMountOrArgChange: true,
        }),

        // Parcel Log
        getParcelLogs: builder.query({
            query: ({ parcelId }) => `/${PARCEL_LOGS}?parcelId=${parcelId}`,
        }),

        createParcelLog: builder.mutation({
            query: (data) => ({
                url: PARCEL_LOGS,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'ParcelLogs' }],
        }),

        editParcelLog: builder.mutation({
            query: ({ id, data }) => ({
                url: `${PARCEL_LOGS}/${id}`,
                method: METHOD.PATCH,
                body: data,
            }),
            invalidatesTags: [{ type: 'ParcelLogs' }],
        }),

        getParcelsSummary: builder.query({
            query: ({ days }) => ({
                url: PARCELS_SUMMARY,
                method: METHOD.GET,
                params: { days },
            }),
        }),
        discountParcel: builder.mutation({
            query: ({ data }) => ({
                url: DISCOUNTS_PARCEL,
                method: METHOD.POST,
                body: data,
            }),
        }),
        exportParcelsCSV: builder.mutation({
            query: (params) => ({
                url: PARCEL_MANAGEMENT_EXPORT_CSV,
                method: METHOD.GET,
                // params,
            }),
        }),

        // Combined Parcel Logs
        getCombinedParcelLogs: builder.query({
            query: ({ combinedParcelId }) => ({
                url: `${COMBINE_PARCEL_LOGS}?combinedParcelId=${combinedParcelId}`,
                method: 'GET',
            }),
            providesTags: [{ type: 'CombinedParcelLogs' }],
        }),
        getCombinedParcelLogById: builder.query({
            query: (id) => ({
                url: `${COMBINE_PARCEL_LOGS}/${id}`,
                method: 'GET',
            }),
            providesTags: [{ type: 'CombinedParcelLogs' }],
        }),
        createCombinedParcelLog: builder.mutation({
            query: (data) => ({
                url: COMBINE_PARCEL_LOGS,
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [{ type: 'CombinedParcelLogs' }],
        }),
        editCombinedParcelLog: builder.mutation({
            query: ({ id, data }) => ({
                url: `${COMBINE_PARCEL_LOGS}/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: [{ type: 'CombinedParcelLogs' }],
        }),
        deleteCombinedParcelLog: builder.mutation({
            query: (id) => ({
                url: `${COMBINE_PARCEL_LOGS}/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'CombinedParcelLogs' }],
        }),
    }),
    overrideExisting: false,
});

export const {
    useDeleteImageMutation,
    useGetParcelInvoiceQuery,
    useGetParcelDetailQuery,
    useDeconsolidateParcelMutation,
    useGetParcelManagementQuery,
    useAddParcelMutation,
    useGetCombineParcelQuery,
    useGetCombineParcelListQuery,
    useDeleteCombinePracelMutation,
    useDeletePracelMutation,
    useAdminCombineParcelsPostMutation,
    useEditParcelDetailMutation,
    useEditCombineParcelDetailMutation,
    useGetNonConsolidatedParcelDetailsQuery,
    useGetConsolidatedParcelDetailsQuery,
    useGetParcelAirwayBillQuery,
    useUploadParcelFileMutation,
    useGetParcelLogsQuery,
    useGetParcelsSummaryQuery,
    useExportParcelsCSVMutation,
    useDiscountParcelMutation,
    useCreateParcelLogMutation,
    useEditParcelLogMutation,
    useGetCombinedParcelLogsQuery,
    useGetCombinedParcelLogByIdQuery,
    useCreateCombinedParcelLogMutation,
    useEditCombinedParcelLogMutation,
    useDeleteCombinedParcelLogMutation,
} = parcelApi;
