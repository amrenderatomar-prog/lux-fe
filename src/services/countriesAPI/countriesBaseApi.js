import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { errorNotification } from '../../components/Modals/notifications';

export const countriesBaseApi = createApi({
    reducerPath: 'countriesApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'https://api.countrystatecity.in/v1',
        prepareHeaders: (headers) => {
            const apiKey = import.meta.env.VITE_COUNTRY_API_KEY;
            if (!apiKey) {
                errorNotification('Missing VITE_COUNTRY_API_KEY environment variable');
            }
            headers.set('X-CSCAPI-KEY', apiKey);

            return headers;
        },
    }),
    endpoints: () => ({}),
});
