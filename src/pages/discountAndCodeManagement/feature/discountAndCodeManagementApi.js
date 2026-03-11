import { METHOD } from '../../../constants';
import { baseApi } from '../../../services/baseApi';
import { DISCOUNTS } from '../../../services/endPoint';

export const discountAPI = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        discount: builder.mutation({
            query: ({ data, params }) => ({
                url: params?.id ? `${DISCOUNTS}/${params.id}` : DISCOUNTS,
                method: params?.id ? METHOD.PUT : METHOD.POST,
                body: data,
            }),
            // Invalidate specific tag to refetch getMyParcels
            invalidatesTags: [{ type: 'Discounts', id: 'LIST' }],
        }),

        getDiscounts: builder.query({
            query: ({ params }) => ({
                url: params?.id ? `${DISCOUNTS}/${params.id}` : DISCOUNTS,
                params,
            }),
            // Provide a static tag ID for the parcels list
            providesTags: [{ type: 'Discounts', id: 'LIST' }],
        }),
        deleteDiscount: builder.mutation({
            query: (id) => ({
                url: `${DISCOUNTS}/${id}`,
                method: METHOD.DELETE,
            }),
            invalidatesTags: [{ type: 'Discounts', id: 'LIST' }],
        }),

        exportDiscountsCSV: builder.mutation({
            query: (params) => ({
                url: `${DISCOUNTS}/export/csv`,
                method: METHOD.GET,
                params,
            }),
        }),
    }),
    // Declare the tag types
    tagTypes: ['Discounts'],
    overrideExisting: false,
});

export const {
    useDiscountMutation,
    useGetDiscountsQuery,
    useDeleteDiscountMutation,
    useExportDiscountsCSVMutation,
} = discountAPI;
