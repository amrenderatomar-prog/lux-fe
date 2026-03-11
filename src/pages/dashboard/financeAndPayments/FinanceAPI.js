import { METHOD } from '../../../constants';
import {
    FINANCE_LISTING,
    ORDERANDINVOICE,
    ORDERS,
    TRANSACTION_SUMMARY,
} from '../../../services/endPoint';
import { baseApi } from '../../../services/baseApi';

export const FinanceApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFinance: builder.query({
            query: ({
                page = 1,
                pageSize = 10,
                transactionType = 'all',
                filters = {},
                search,
            }) => ({
                url: `${FINANCE_LISTING}`,
                params: {
                    page,
                    pageSize,
                    ...(transactionType && { transactionType }),
                    ...(filters && { ...filters }),
                    ...(search && { search }),
                },
            }),
        }),
        deleteFinance: builder.mutation({
            query: (id) => ({
                url: `${FINANCE_LISTING}/${id}`,
                method: METHOD.DELETE,
            }),
            invalidatesTags: ['Invoice']
        }),
        getFinanceById: builder.query({
            query: (id) => `${FINANCE_LISTING}/${id}`,
        }),

        getTransactionSummary: builder.query({
            query: (timeRange = '30d') => {
                const selectedCurrency = localStorage.getItem('selectedCurrency');
                console.log('getTransactionSummary API called with currency:', selectedCurrency);

                return {
                    url: `${TRANSACTION_SUMMARY}`,
                    params: { timeRange },
                    headers: {
                        ...(selectedCurrency === 'usd' && {
                            currency: 'DOLLARS',
                        }),
                    },
                };
            },
            // Strategy 1: Tag-based invalidation
            providesTags: ['TransactionSummary'],
            // Strategy 2: Time-based caching
            keepUnusedDataFor: 0, // No caching - always fresh data
            // Strategy 3: Polling (automatic refresh)
            // pollingInterval: 30000, // Refresh every 30 seconds
        }),
        exportFinanceCSV: builder.mutation({
            query: (params) => ({
                url: `${FINANCE_LISTING}/export/csv`,
                method: METHOD.GET,
                params,
            }),
        }),
        getInvioces: builder.query({
            query: ({ id, status, search, page = 1, pageSize = 10 }) => {
                const selectedCurrency = localStorage.getItem('selectedCurrency');
                console.log('getInvioces API called with currency:', selectedCurrency);

                return {
                    url: `${ORDERANDINVOICE}s`,
                    method: METHOD.GET,
                    params: {
                        page,
                        pageSize,
                        ...(status && { status }),
                        ...(search && { search }),
                    },
                    headers: {
                        ...(selectedCurrency === 'usd' && {
                            currency: 'DOLLARS',
                        }),
                    },
                };
            },
            // Strategy 1: Tag-based invalidation
            providesTags: ['Invoice'],
            // Strategy 2: Time-based caching
            keepUnusedDataFor: 0, // No caching - always fresh data
            // Strategy 3: Polling (automatic refresh)
            // pollingInterval: 30000, // Refresh every 30 seconds
        }),
        deleteOrder: builder.mutation({
            query: (id) => ({
                url: `${ORDERS}/${id}`,
                method: METHOD.DELETE,
            }),
             invalidatesTags: ['Invoice']
        }),
        createInvoice: builder.mutation({
            query: ({ data }) => ({
                url: `${ORDERANDINVOICE}`,
                method: METHOD.POST,
                body: data,
            }),
            invalidatesTags: [{ type: 'Invoice', id: 'create-invoice' }],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetInviocesQuery,
    useGetFinanceQuery,
    useGetFinanceByIdQuery,
    useGetTransactionSummaryQuery,
    useExportFinanceCSVMutation,
    useDeleteFinanceMutation,
    useCreateInvoiceMutation,
    useDeleteOrderMutation,
} = FinanceApi;
