import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '../constants';
import { errorNotification } from '../components/Modals/notifications';


const baseQuery = fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            headers.set('authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

const baseQueryWith401Redirect = async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions);
    const statusCode = result?.meta?.response?.status;

    if (statusCode === 401) {
        localStorage.clear();
        window.location.href = '/';
    }

    if (statusCode === 403) {
        errorNotification('Your account has been suspended.');
        localStorage.clear();
        setTimeout(() => {
            window.location.href = '/';
        }, 5000); // wait 5 seconds so user sees the toast
    }


    return result;
};

export const baseApi = createApi({
    reducerPath: 'api',
    baseQuery: baseQueryWith401Redirect,
    tagTypes: ['Auth', 'User', 'Revenue', 'TransactionSummary', 'Dashboard', 'Invoice',"UserNotifications"],
    endpoints: () => ({}),
});
