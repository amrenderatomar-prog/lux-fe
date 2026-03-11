// src/components/layout/CommonHeader.jsx
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MenuOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector } from 'react-redux';
import { getBreadcrumbs } from '../../lib/utils';
import { Typography } from '../common';
import bellIcon from '../../../src/assets/icons/bell_icon.svg';
import ShopSourceLogo from '../../assets/icons/ShopSourceLogo';
import ShopSourceLogoMobile from '../../assets/icons/ShopSourceLogoMobile';
import { UserCard } from '../profile/UserCard';
import AdminNotification from '../ui/AdminNotification';
import { useGetNotificationsQuery } from '../../features/notificationApi';
import {
    useGetUserNotificationsQuery,
    useReadAllUserNotificationsMutation,
    useReadAllAdminNotificationsMutation,
} from '../../pages/usersPage/feature/userNotificationApi';

const CommonHeader = ({ setIsSidebarOpen }) => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { userRole, isAdmin } = useAuth();
    const { userDetails } = useSelector((state) => state.user);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
    const [userUnreadNotificationCount, setUserUnreadNotificationCount] = useState(0);
    const { data, isLoading, isError, refetch } = useGetUserNotificationsQuery({
        page: 1,
        limit: 10,
    });

    const { refetch: refetchAdminNotifications } = useGetNotificationsQuery({
        page: 1,
        limit: 10,
    });

    const [readAllUserNotifications] = useReadAllUserNotificationsMutation();
    const [readAllAdminNotifications] = useReadAllAdminNotificationsMutation();

    useEffect(() => {
        setUserUnreadNotificationCount(data?.data?.unreadCount ?? 0);
    }, [data]);

    const crumbs = getBreadcrumbs(pathname);

    const handleReadAllUserNotification = async () => {
        const response = await readAllUserNotifications(
            data?.data?.notifications?.map((item) => item.id),
        );
        if (response.data) {
            refetch();
        }
    };

    const handleReadAllAdminNotification = async () => {
        const response = await readAllAdminNotifications();
        if (response.data) {
            refetchAdminNotifications();
        }
    };
    useEffect(() => {
        if (window.visualViewport) {
            const header = document.querySelector('.navbar');
            if (!header) return;

            const onResize = () => {
                const viewport = window.visualViewport;
                const offset = viewport.offsetTop;

                // When keyboard opens (viewport shrinks)
                if (offset > 0) {
                    header.style.transform = `translateY(${offset}px)`;
                } else {
                    // Reset position when keyboard closes
                    header.style.transform = 'translateY(0)';
                }
            };

            // Also reset when user scrolls up
            const onScroll = () => {
                header.style.transform = 'translateY(0)';
            };

            window.visualViewport.addEventListener('resize', onResize);
            window.visualViewport.addEventListener('scroll', onScroll);

            return () => {
                window.visualViewport.removeEventListener('resize', onResize);
                window.visualViewport.removeEventListener('scroll', onScroll);
            };
        }
    }, []);

    return (
        <>
            {/* Desktop Header */}
            <div className="w-full px-6 max-sm:px-2">
                <div className="flex justify-between items-center py-4 h-17 sm:h-20">
                    {/* Breadcrumbs (desktop) */}
                    <div className="hidden sm:flex items-center gap-1 text-sm font-semibold text-primaryDark">
                        {crumbs.map((crumb, idx) => (
                            <React.Fragment key={crumb.path}>
                                <span
                                    onClick={() => idx < crumbs.length - 1 && navigate(crumb.path)}
                                    className={`cursor-pointer hover:text-gray-700 ${
                                        idx === crumbs.length - 1
                                            ? 'text-primaryDark'
                                            : 'text-lightGray'
                                    }`}
                                >
                                    {crumb.label}
                                </span>
                                {idx < crumbs.length - 1 && <span>/</span>}
                            </React.Fragment>
                        ))}
                    </div>

                    {/* Logo (mobile) */}
                    <Link
                        to={'/'}
                        className="sm:hidden flex items-center  "
                    >
                        {/* <ShopSourceLogo className="w-[150px] hidden md:block" /> */}
                        <img
                            src="/Main_Icon.png"
                            alt=""
                            className="w-[35px] md:hidden ml-3"
                        />
                        {/* <ShopSourceLogoMobile className="w-[150px] md:hidden" /> */}
                    </Link>

                    {/* Actions & Profile */}
                    <div className="flex gap-6 items-center relative">
                        {/* Notifications */}
                        {isAdmin() ? (
                            <div
                                onClick={() => {
                                    handleReadAllAdminNotification();
                                    setIsNotificationOpen(true);
                                }}
                                className="hidden relative sm:flex items-center gap-3 border border-stroke p-2 rounded-lg cursor-pointer"
                            >
                                <img
                                    src={bellIcon}
                                    alt="Notifications"
                                />
                                <Typography
                                    type="b4"
                                    className="text-lightGray"
                                >
                                    Notifications
                                </Typography>
                                {unreadNotificationCount > 0 && (
                                    <span className=" bg-red-500 size-5 flex  px-[12px] items-center justify-center text-xs rounded-full text-white/75 absolute -top-2 -right-2">
                                        {unreadNotificationCount > 99
                                            ? '99+'
                                            : unreadNotificationCount}
                                    </span>
                                )}
                            </div>
                        ) : (
                            userRole === 'USER' && (
                                <div className="max-sm:hidden  relative">
                                    <img
                                        src={bellIcon}
                                        alt="Notifications"
                                        className="cursor-pointer w-6 h-6"
                                        onClick={() => {
                                            handleReadAllUserNotification();
                                            navigate('/user/notifications');
                                        }}
                                    />
                                    {userUnreadNotificationCount > 0 && (
                                        <span className=" text-[10px] bg-red-500 size-5 px-[12px] rounded-full text-white/75 flex items-center justify-center absolute -top-3 -right-2">
                                            {userUnreadNotificationCount > 99
                                                ? '99+'
                                                : userUnreadNotificationCount}{' '}
                                        </span>
                                    )}
                                </div>
                            )
                        )}

                        {/* User Profile */}
                        <UserCard
                            userDetails={userDetails}
                            isPremium={
                                userDetails?.role?.name === 'USER' &&
                                userDetails?.userMemberships?.length > 0
                                    ? userDetails.userMemberships[0]?.membership?.membershipType ===
                                      'paid'
                                        ? true
                                        : false
                                    : false
                            }
                        />

                        {/* Mobile menu icon */}
                        <div className="sm:hidden flex gap-2">
                            <MenuOutlined
                                className="text-2xl cursor-pointer pr-2"
                                // className="text-xl cursor-pointer"
                                onClick={() => setIsSidebarOpen(true)}
                            />
                        </div>
                        <div className="absolute top-0 right-0 z-50 shadow-sm">
                            <AdminNotification
                                isOpen={isNotificationOpen}
                                onClose={() => setIsNotificationOpen(false)}
                                setUnreadNotiFicationsCount={setUnreadNotificationCount}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Breadcrumbs */}
            <div className="sm:hidden px-4 py-1.5 mb-4 font-semibold text-sm flex items-center gap-1">
                {crumbs.map((crumb, idx) => (
                    <React.Fragment key={crumb.path}>
                        <span
                            onClick={() => idx < crumbs.length - 1 && navigate(crumb.path)}
                            className={`cursor-pointer ${
                                idx === crumbs.length - 1 ? 'text-primaryDark' : 'text-lightGray'
                            }`}
                        >
                            {crumb.label}
                        </span>
                        {idx < crumbs.length - 1 && <span>/</span>}
                    </React.Fragment>
                ))}
            </div>
        </>
    );
};

export default CommonHeader;
