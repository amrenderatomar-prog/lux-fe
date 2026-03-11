import { CloseOutlined } from '@ant-design/icons';
import { useRef, useState } from 'react';
import { useEffect } from 'react';
import {
    useGetNotificationsQuery,
    useMarkNotificationsReadMutation,
} from '../../features/notificationApi';
import InfiniteScroll from 'react-infinite-scroll-component';

import moment from 'moment';
import PARCEL_CREATED from '../../assets/icons/PARCEL_CREATED.svg';
import '../../hooks/useOutsideClick';
import useOutsideClick from '../../hooks/useOutsideClick';
import dayjs from 'dayjs';

// Example icons for each notification type
// const iconMap = {
//     PARCEL_CREATED: (
//         <span className="flex items-center justify-center">
//             <img
//                 src={PARCEL_CREATED}
//                 alt="PARCEL_CREATED"
//             />
//         </span>
//     ),
//     PARCEL_UPDATED: (
//         <span className="bg-gray-100 rounded-lg p-2 flex items-center justify-center">
//             <img
//                 src={PARCEL_CREATED}
//                 alt="PARCEL_CREATED"
//             />
//         </span>
//     ),
//     PARCEL_DISPATCHED: (
//         <span className="bg-gray-100 rounded-lg p-2 flex items-center justify-center">
//             <img
//                 src={PARCEL_CREATED}
//                 alt="PARCEL_CREATED"
//             />
//         </span>
//     ),
// };

const AdminNotification = ({ isOpen, onClose, setUnreadNotiFicationsCount }) => {
    const notificationRef = useRef(null);
    useOutsideClick(notificationRef, () => {
        if (isOpen && onClose) onClose();
    });
    const [markNotificationsRead] = useMarkNotificationsReadMutation();

    // Infinite scroll state
    const [page, setPage] = useState(1);
    const [notifications, setNotifications] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [totalNotifications, setTotalNotifications] = useState(0);
    const limit = 10;

    // Fetch notifications for the current page
    const { data, isFetching, error } = useGetNotificationsQuery({ page, limit });

    useEffect(() => {
        if (isOpen) {
            setPage(1);
            setNotifications([]);
            setHasMore(true);
            setTotalNotifications(0);
        }
    }, [isOpen]);

    // Append notifications when data changes
    useEffect(() => {
        if (data?.data?.notifications) {
            const newNotifications = data.data.notifications;
            const total = parseInt(data.data.total) || 0;

            setTotalNotifications(total);

            if (page === 1) {
                setNotifications(newNotifications);
            } else {
                setNotifications((prev) => {
                    // Prevent duplicates
                    const ids = new Set(prev.map((n) => n.id));
                    return [...prev, ...newNotifications.filter((n) => !ids.has(n.id))];
                });
            }

            // Calculate if there are more items based on total count
            const currentItemCount =
                page === 1
                    ? newNotifications.length
                    : notifications.length + newNotifications.length;
            setHasMore(currentItemCount < total);

            // Update unread count if available in response
            if (typeof data.data.unreadCount === 'number') {
                setUnreadNotiFicationsCount(data.data.unreadCount);
            } else {
                //using mock value until api aint returning anything
                setUnreadNotiFicationsCount(0)
            }
        } else if (data?.data && !data.data.notifications) {
            // Handle case where data exists but notifications array is missing
            setHasMore(false);
        }
    }, [data, page, notifications.length, setUnreadNotiFicationsCount]);

    const fetchMoreData = () => {
        if (!hasMore || isFetching) return;
        setPage((prev) => prev + 1);
    };

    if (!isOpen) return null;

    // Mark notification as read
    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            try {
                await markNotificationsRead([notification.id]);

                // Update the notification locally to mark as read
                setNotifications((prev) =>
                    prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n)),
                );
                setUnreadNotiFicationsCount((prev) => Math.max(0, prev - 1));
            } catch (e) {
                console.error('Error marking notification as read:', e);
            }
        }
    };

    return (
        <div
            ref={notificationRef}
            className="shadow-sm border-gray-200 rounded-lg"
        >
            <div className="bg-white rounded-2xl shadow-xl w-[380px] max-w-full p-0 animate-slide-in">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <span className="font-semibold text-sm text-primaryDark">
                        Notifications ({totalNotifications})
                    </span>
                    <button
                        onClick={() => {
                            onClose && onClose();
                        }}
                    >
                        <CloseOutlined className="text-lg text-lightGray hover:text-black cursor-pointer" />
                    </button>
                </div>
                <div
                    id="scrollableNotificationDiv"
                    className="max-h-[70vh] overflow-y-auto px-2 py-2"
                    style={{ minHeight: 100 }}
                >
                    {error ? (
                        <div className="text-center py-4 text-red-500">
                            Error loading notifications
                        </div>
                    ) : (
                        <InfiniteScroll
                            dataLength={notifications.length}
                            next={fetchMoreData}
                            hasMore={hasMore}
                            loader={
                                <div className="text-center py-2 text-xs text-gray-400">
                                    Loading...
                                </div>
                            }
                            
                            endMessage={
                                notifications.length > 0 ? (
                                    <div className="text-center py-2 text-xs text-gray-400">
                                        No more notifications
                                    </div>
                                ) : (
                                    <div className="text-center py-4 text-gray-400">
                                        No notifications yet
                                    </div>
                                )
                            }
                            scrollableTarget="scrollableNotificationDiv"
                            style={{ overflow: 'unset' }}
                        >
                            {notifications.map((n, idx) =>
                                n.id === 'divider' ? (
                                    <div
                                        key={`divider-${idx}`}
                                        className="flex items-center my-2"
                                    >
                                        <div className="flex-1 h-px bg-gray-200" />
                                        <span className="mx-2 text-xs text-lightGray">
                                            Older Notifications
                                        </span>
                                        <div className="flex-1 h-px bg-gray-200" />
                                    </div>
                                ) : (
                                    <div
                                        key={n.id}
                                        className={`flex cursor-pointer items-start gap-3 px-4 py-3 rounded-xl mb-1 ${
                                            !n.isRead ? 'bg-gray-50' : ''
                                        } relative group hover:bg-gray-100 transition-colors`}
                                        onClick={() => handleNotificationClick(n)}
                                    >
                                        {/* {iconMap[n.type]} */}
                                        <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-primaryDark text-sm">
                                                {n.title}
                                            </div>
                                            <div className="text-xs text-lightGray mt-1 leading-snug">
                                                {n.message}
                                            </div>
                                            <div className="text-xs text-lightGray mt-1">
                                                {dayjs(n.createdAt).format('DD/MM/YYYY, HH:mm:ss')}
                                            </div>
                                        </div>
                                        {!n.isRead && (
                                            <span className="absolute top-4 right-2 h-2 w-2 rounded-full bg-[#FF5A5A]" />
                                        )}
                                    </div>
                                ),
                            )}
                        </InfiniteScroll>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminNotification;
