import React, { useState } from 'react';
import Truck from '../../assets/icons/Truck.svg';
import {
    useGetUserNotificationsQuery,
    useMarkNotificationsReadMutation,
} from './feature/userNotificationApi';
import { useDispatch } from 'react-redux';
import { successNotification, errorNotification } from '../../components/Modals/notifications';
import InfiniteScroll from 'react-infinite-scroll-component';

const Notifications = () => {
    const [selectedTab, setSelectedTab] = useState(1);
    const dispatch = useDispatch();

    const notificationTabs = [
        { id: 1, label: 'All notifications' },
        { id: 2, label: 'Parcels & Shipments' },
        { id: 3, label: 'Payments & Invoices' },
    ];

    // Fetch notifications
    const { data, isLoading, isError, refetch } = useGetUserNotificationsQuery({
        page: 1,
        limit: 10,
    });
    const [markNotificationsRead] = useMarkNotificationsReadMutation();

    const notifications = data?.data?.notifications || [];

    // Filtering logic based on selected tab
    const filteredNotifications = notifications.filter((notification) => {
        if (selectedTab === 1) return true; // All notifications
        if (selectedTab === 2)
            return (
                notification.type === 'PARCEL_UPDATED' ||
                notification.type === 'PARCEL_CREATED' ||
                notification.type === 'SHIPMENT_CREATED' ||
                notification.type === 'SHIPMENT_UPDATED'
            );
        if (selectedTab === 3)
            return (
                notification.type === 'PAYMENT_RECEIVED' ||
                notification.type === 'INVOICE_GENERATED'
            );
        return true;
    });

    // Split into new and older notifications
    const newNotifications = filteredNotifications.filter((n) => !n.isRead);
    const olderNotifications = filteredNotifications.filter((n) => n.isRead);

    // Mark notification as read
    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            try {
                await markNotificationsRead([notification.id]);
                successNotification('Notification marked as read!');
                refetch(); // Refetch notifications for instant UI update
            } catch (e) {
                errorNotification('Failed to mark as read.');
            }
        }
        // You can add navigation or modal opening here if needed
    };

    return (
        <div className="bg-bg overflow-y-auto h-[calc(100vh)] max-sm:h-fit w-[80vw] max-sm:w-screen p-6 max-sm:p-4 min-md:pt-20">
            <div className="bg-white rounded-lg p-6 max-sm:p-4">
                <div className="bg-bg rounded-lg p-1 flex gap-1 overflow-x-auto mb-6 max-sm:mb-4 w-auto">
                    {notificationTabs.map((option) => (
                        <h5
                            key={option.id}
                            className={`text-xs cursor-pointer rounded-sm p-2 text-nowrap ${
                                selectedTab === option.id
                                    ? 'font-semibold text-primaryDark bg-white border-[1px] border-stroke '
                                    : 'text-lightGray'
                            }`}
                            onClick={() => setSelectedTab(option.id)}
                        >
                            {option.label}
                        </h5>
                    ))}
                </div>
                {isLoading && <div>Loading...</div>}
                {isError && <div>Error loading notifications.</div>}
                {!isLoading && !isError && filteredNotifications.length === 0 && (
                    <div>No notifications found.</div>
                )}
                {!isLoading && !isError && (
                    <>
                        {/* New Notifications */}
                        {newNotifications.map((notification, index) => (
                            <div
                                key={notification.id || index}
                                className="flex gap-4 justify-between py-6 border-b-[1px] border-stroke cursor-pointer"
                                onClick={() => handleNotificationClick(notification)}
                            >
                                <div className="border-[1px] border-stroke rounded-sm bg-bg p-1 h-fit relative">
                                    <img
                                        src={Truck}
                                        alt="truck"
                                        className="h-6"
                                    />
                                    {!notification.isRead && (
                                        <span
                                            className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#FF4747] border border-white"
                                            title="New"
                                        />
                                    )}
                                </div>
                                <div className="flex flex-col gap-3 w-full">
                                    <div className="text-sm flex flex-col gap-1">
                                        <div className="flex justify-between gap-2">
                                            <h5 className="font-semibold">
                                                {notification.title || 'Notification'}
                                            </h5>
                                        </div>
                                        <p className="text-lightGray">
                                            {notification.message || ''}
                                        </p>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        {/* <h5 className="text-lightGray underline font-medium text-xs cursor-pointer">
                      View Details
                    </h5> */}
                                        <h6 className="text-lightGray font-normal text-xs text-nowrap sm:hidden">
                                            {notification.createdAt
                                                ? new Date(notification.createdAt).toLocaleString()
                                                : ''}
                                        </h6>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-between items-end max-sm:hidden">
                                    <h6 className="text-lightGray font-normal text-xs text-nowrap">
                                        {notification.createdAt
                                            ? new Date(notification.createdAt).toLocaleString()
                                            : ''}
                                    </h6>
                                </div>
                            </div>
                        ))}

                        {/* Divider for Older Notifications */}
                        {olderNotifications.length > 0 && newNotifications.length > 0 && (
                            <div className="w-full flex justify-between items-center gap-6 my-2">
                                <div className="border-t-[1px] border-stroke w-full"></div>
                                <p className="text-lightGray text-xs text-nowrap">
                                    Older Notifications
                                </p>
                                <div className="border-t-[1px] border-stroke w-full"></div>
                            </div>
                        )}

                        {/* Older Notifications */}
                        {olderNotifications.map((notification, index) => (
                            <div
                                key={notification.id || index}
                                className="flex gap-4 justify-between py-6 border-b-[1px] border-stroke cursor-pointer"
                                onClick={() => handleNotificationClick(notification)}
                            >
                                <div className="border-[1px] border-stroke rounded-sm bg-bg p-1 h-fit relative">
                                    <img
                                        src={Truck}
                                        alt="truck"
                                        className="h-6"
                                    />
                                </div>
                                <div className="flex flex-col gap-3 w-full">
                                    <div className="text-sm flex flex-col gap-1">
                                        <div className="flex justify-between gap-2">
                                            <h5 className="font-semibold">
                                                {notification.title || 'Notification'}
                                            </h5>
                                        </div>
                                        <p className="text-lightGray">
                                            {notification.message || ''}
                                        </p>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        {/* <h5 className="text-lightGray underline font-medium text-xs cursor-pointer">
                                            View Details
                                        </h5> */}
                                        <h6 className="text-lightGray font-normal text-xs text-nowrap sm:hidden">
                                            {notification.createdAt
                                                ? new Date(notification.createdAt).toLocaleString()
                                                : ''}
                                        </h6>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-between items-end max-sm:hidden">
                                    <h6 className="text-lightGray font-normal text-xs text-nowrap">
                                        {notification.createdAt
                                            ? new Date(notification.createdAt).toLocaleString()
                                            : ''}
                                    </h6>
                                </div>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};

export default Notifications;
