import { baseApi } from '../services/baseApi';
import { NOTIFICATION_ALL, NOTIFICATION_MARK_READ } from '../services/endPoint';

export const notificationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getNotifications: builder.query({
            query: ({ page = 1, limit = 10 }) => `${NOTIFICATION_ALL}?page=${page}&limit=${limit}`,
            providesTags: [{ type: 'UserNotifications' }],
        }),
        markNotificationsRead: builder.mutation({
            query: (notificationIds) => ({
                url: NOTIFICATION_MARK_READ,
                method: 'POST',
                body: { notificationIds },
            }),
        }),
    }),
});

export const { useGetNotificationsQuery, useMarkNotificationsReadMutation } = notificationApi;
