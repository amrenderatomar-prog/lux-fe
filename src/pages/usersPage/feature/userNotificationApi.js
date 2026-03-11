import { baseApi } from '../../../services/baseApi';
import {
    NOTIFICATION,
    NOTIFICATION_MARK_READ,
    READ_ALL_ADMIN_NOTIFICATION,
    READ_ALL_USER_NOTIFICATION,
} from '../../../services/endPoint';

export const notificationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getUserNotifications: builder.query({
            query: ({ page = 1, limit = 10 }) => `${NOTIFICATION}/?page=${page}&limit=${limit}`,
            providesTags: [{ type: 'UserNotifications' }],
        }),
        markNotificationsRead: builder.mutation({
            query: (notificationIds) => ({
                url: NOTIFICATION_MARK_READ,
                method: 'POST',
                body: { notificationIds },
            }),
        }),
        readAllUserNotifications: builder.mutation({
            query: (notificationIds) => ({
                url: READ_ALL_USER_NOTIFICATION,
                method: 'POST',
                // body: { notificationIds },
            }),
        }),
        readAllAdminNotifications: builder.mutation({
            query: () => ({
                url: READ_ALL_ADMIN_NOTIFICATION,
                method: 'POST',
            }),
        }),
    }),
});

export const {
    useGetUserNotificationsQuery,
    useMarkNotificationsReadMutation,
    useReadAllUserNotificationsMutation,
    useReadAllAdminNotificationsMutation,
} = notificationApi;
