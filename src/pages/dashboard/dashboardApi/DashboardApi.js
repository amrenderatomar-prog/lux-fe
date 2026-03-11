import { METHOD } from '../../../constants';
import { ADMIN_PARCEL_DASHBOARD, TRANSACTIONS_REVENUE } from '../../../services/endPoint';
import { baseApi } from '../../../services/baseApi';

export const DashboardApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getParcelDashboard: builder.query({
            query: ({ timeRange }) => `${ADMIN_PARCEL_DASHBOARD}?period=${timeRange}`,
            // Strategy 1: Tag-based invalidation
            providesTags: ['Dashboard'],
            // Strategy 2: Time-based caching
            keepUnusedDataFor: 0, // seconds
        }),

        getRevenue: builder.query({
            query: ({ timeRange }) => {
                const selectedCurrency = localStorage.getItem('selectedCurrency');
                console.log('getRevenue API called with currency:', selectedCurrency);

                return {
                    url: `${TRANSACTIONS_REVENUE}?timeRange=${timeRange}`,
                    method: 'GET',
                    headers: {
                        ...(selectedCurrency === 'usd' && {
                            currency: 'DOLLARS',
                        }),
                    },
                };
            },
            // Strategy 1: Tag-based invalidation
            providesTags: ['Revenue'],
            // Strategy 2: Time-based caching
            keepUnusedDataFor: 0, // Cache for 1 minute
            // Strategy 3: Polling (automatic refresh)
            // pollingInterval: 30000, // Refresh every 30 seconds
        }),
    }),
    overrideExisting: false,
});

export const { useGetParcelDashboardQuery, useGetRevenueQuery } = DashboardApi;
