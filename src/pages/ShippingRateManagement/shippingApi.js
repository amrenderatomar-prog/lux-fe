import { METHOD } from '../../constants';
import { baseApi } from '../../services/baseApi';
import {
    SHIPPING_RATE,
    SHIPPING_RATE_UPLOAD,
    SHIPMENT_ESTIMATE_UPLOAD,
} from '../../services/endPoint';

export const shippingApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Upload file (FormData POST)
        uploadShippingfile: builder.mutation({
            query: (formData) => ({
                url: SHIPPING_RATE_UPLOAD,
                method: METHOD.POST,
                body: formData,
            }),
        }),

        uploadShippingEstimatorValue: builder.mutation({
            query: (formData) => ({
                url: SHIPMENT_ESTIMATE_UPLOAD,
                method: METHOD.POST,
                body: formData,
            }),
        }),

        // Get shipping rate list (GET)
        getShippingRateList: builder.query({
            query: ({ page = 1, pageSize = 10, ...filters }) => {
                return {
                    url: `${SHIPPING_RATE}?skip=${page}&limit=${pageSize}`,
                    method: METHOD.GET,
                    params: {
                        ...filters,
                    },
                };
            },
            //   providesTags: ['ShippingRateList'],
        }),

        deleteShipingRateData: builder.mutation({
            query: (id) => ({
                url: `${SHIPPING_RATE}/${id}`, // <-- FIXED

                method: METHOD.DELETE,
            }),
        }),

        bulkDeleteShippingRates: builder.mutation({
            query: (ids) => ({
                url: `${SHIPPING_RATE}/bulk-delete`,
                method: METHOD.DELETE,
                body: { ids },
            }),
        }),

        exportShippingRateCSV: builder.mutation({
            query: (params) => ({
                url: `${SHIPPING_RATE}/export/csv`,
                method: METHOD.GET,
                params,
            }),
        }),
        // Request shipping rate (POST)
        requestShippingRate: builder.mutation({
            query: ({ countryOfOrigin, destination }) => ({
                url: 'shipping-rates/request',
                method: METHOD.POST,
                body: { countryOfOrigin, destination },
            }),
        }),

        requestPublicShippingRate: builder.mutation({
            query: ({ countryOfOrigin, destination }) => ({
                url: 'shipping-rates/request-public-rates',
                method: METHOD.POST,
                body: { countryOfOrigin, destination },
            }),
        }),

        exportShippingRateTemplate: builder.mutation({
            query: (params) => ({
                url: `${SHIPPING_RATE}/export/template`,
                method: METHOD.GET,
                params,
            }),
        }),
    }),
});

export const {
    useUploadShippingfileMutation,
    useGetShippingRateListQuery,
    useDeleteShipingRateDataMutation,
    useBulkDeleteShippingRatesMutation,
    useUploadShippingEstimatorValueMutation,
    useExportShippingRateCSVMutation,
    useExportShippingRateTemplateMutation,
    useRequestShippingRateMutation,
    useRequestPublicShippingRateMutation,
} = shippingApi;
