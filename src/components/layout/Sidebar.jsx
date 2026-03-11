import { useState, useEffect } from 'react';
import logo from '../../assets/logo/logo.svg';
import dashboardIcon from '../../assets/icons/dashboard_icon.svg';
import discountIcon from '../../assets/icons/discount_icon.svg';
import parcelIcon from '../../assets/icons/parcel_icon.svg';
import shipmentIcon from '../../assets/icons/shipment_icon.svg';
import usersIcon from '../../assets/icons/users_icon.svg';
import paymentIcon from '../../assets/icons/payment_icon.svg';
import AirplaneTilt from '../../assets/icons/AirplaneTilt.svg';
import SignOut from '../../assets/icons/SignOut.svg';
import {
    HomeUserIcon,
    AddressUserIcon,
    ParcelUserIcon,
    NotificationUserIcon,
    ExploreStoreUserIcon,
    CalculatorUserIcon,
    ProhibitedItemsUserIcon,
    InvoiceUserIcon,
    ProfileUserIcon,
    PremiumIcon,
} from '../sidebar';

import { data, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import BorderCard from '../ui/BorderCard';
import { useDispatch, useSelector } from 'react-redux';
import { useGetProfileQuery } from '../../pages/usersPage/feature/userApi';
import { setUserDetails } from '../../pages/usersPage/feature/userSlice';
import PlansAndBenefitsModal from '../Modals/PlanAndBenefitsModal';
import { Switch, Select, Modal, Divider } from 'antd';
import { useOrderMembershipMutation } from '../../pages/usersPage/feature/ordersApi';
import ShopAndSourcelogo from '../../assets/icons/Shop&Source.svg';
import ShopSourceLogo from '../../assets/icons/ShopSourceLogo';
import ShopSourceLogoMobile from '../../assets/icons/ShopSourceLogoMobile';
import { Button, Typography } from '../common';
import { baseApi } from '../../services/baseApi';
import { useGetInvoiceQuery } from '../../pages/usersPage/feature/InvoicesAndPayments';
import { InfoCircleOutlined } from '@ant-design/icons';

const { Option } = Select;

const Sidebar = ({ setIsSidebarOpen }) => {
    const location = useLocation();
    const { pathname } = location;
    const { userRole } = useAuth();

    const { userDetails } = useSelector((state) => state.user);
    const userFullName = userDetails?.fullName?.split(' ');
    const userLogo = userFullName?.map((name) => name[0]).join('');
    const { data, error, isLoading } = useGetProfileQuery();
    const dispatch = useDispatch();

    const [orderMembership] = useOrderMembershipMutation();
    const isUserFromIndia = userDetails.phoneCode === '+91';
    const { data: PendingInvoiceData } = useGetInvoiceQuery({
        params: `?${`status=PENDING`}`,
        isUserFromIndia,
    });



    const [isModalOpen, setIsModalOpen] = useState(false);
    const token = useSelector((state) => state.auth.token);

    // Console the token (e.g., in useEffect)

    const showModal = () => setIsModalOpen(true);
    const handleOk = () => setIsModalOpen(false);
    const handleCancel = () => setIsModalOpen(false);
    const [currentLocation, setCurrentLocation] = useState();
    const [isLogoutCLick, setLogoutClick] = useState(false);
    const [selectedCurrency, setSelectedCurrency] = useState('inr');
    
    // PRODUCTION FIX: Find active membership with priority (paid > free)
    const activePaidMembership = userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'paid'
    );
    const userMembership = activePaidMembership || userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'free'
    ) || {};
    
    const { membershipType: rawType } =
        userMembership?.membership || {};

    const membershipType = rawType && rawType !== "free" ? "Premium" : "Free";

    // let { membershipType } = userMembership?.membership || {};
    // membershipType = membershipType !== 'free' ? 'Premium' : 'free';
    const handleLogoutConfirm = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    // Initialize currency from localStorage on component mount
    useEffect(() => {
        const savedCurrency = localStorage.getItem('selectedCurrency');
        if (savedCurrency) {
            setSelectedCurrency(savedCurrency);
        } else {
            // Set INR as default if no saved currency
            setSelectedCurrency('inr');
            localStorage.setItem('selectedCurrency', 'inr');
        }
    }, []);

    // Handle currency change
    const handleCurrencyChange = (value) => {
        setSelectedCurrency(value);
        localStorage.setItem('selectedCurrency', value);

        // Debug logging
        console.log('Currency changed to:', value);
        console.log('Invalidating tags: Revenue, TransactionSummary');

        // Small delay to ensure localStorage is updated before API calls
        setTimeout(() => {
            // Refetch getRevenue and TransactionSummary APIs with new currency using tag-based invalidation
            dispatch(
                baseApi.util.invalidateTags([
                    'Revenue',
                    'TransactionSummary',
                    'Dashboard',
                    'Invoice',
                ]),
            );
        }, 100);
    };




    // useEffect(() => {
    //   getLocation();
    // }, []);

    const userSidebarSections = [
        {
            heading: 'Shipping & Orders',
            items:
                userRole === 'USER'
                    ? [
                        {
                            id: 1,
                            url: '/user/dashboard',
                            title: 'Dashboard',
                            icon: HomeUserIcon,
                        },
                        // {
                        //   id: 2,
                        //   url: "/user/addresses",
                        //   title: "Addresses",
                        //   icon: AddressUserIcon,
                        // },
                        {
                            id: 2,
                            url: '/user/my-parcels',
                            title: 'My Parcels',
                            icon: ParcelUserIcon,
                        },
                        // { id: 4, url: '/user/notifications', title: 'Notifications', icon: NotificationUserIcon },
                    ]
                    : [
                        {
                            id: 1,
                            url: '/user/dashboard',
                            title: 'Dashboard',
                            icon: HomeUserIcon,
                        },
                        // {
                        //   id: 2,
                        //   url: "/user/addresses",
                        //   title: "Addresses",
                        //   icon: AddressUserIcon,
                        // },
                        {
                            id: 3,
                            url: '/user/my-parcels',
                            title: 'My Parcels',
                            icon: ParcelUserIcon,
                        },
                        {
                            id: 4,
                            url: '/user/notifications',
                            title: 'Notifications',
                            icon: NotificationUserIcon,
                        },
                    ],
        },
        {
            heading: 'Shopping & Assistance',
            items: [
                {
                    id: 5,
                    url: '/user/shipping-calculator',
                    title: 'Shipping Calculator',
                    icon: CalculatorUserIcon,
                },
                {
                    id: 6,
                    url: '/user/explore-stores',
                    title: 'Explore Stores',
                    icon: ExploreStoreUserIcon,
                },
                {
                    id: 7,
                    url: '/user/prohibited-items',
                    title: 'Prohibited Items',
                    icon: ProhibitedItemsUserIcon,
                },
            ],
        },
        {
            heading: 'Payments & Billing',
            items:
                userRole === 'USER'
                    ? [
                        {
                            id: 8,
                            url: '/user/invoices-and-payments',
                            title: 'Invoices & Payments',
                            icon: InvoiceUserIcon,
                            inlineIcon: PendingInvoiceData?.data?.pagination?.total_records > 0 && <InfoCircleOutlined style={{ color: '#FF4D4F' }} />
                        },
                        //  { id: 9, url: '/user/profile', title: 'Profile', icon: ProfileUserIcon },
                    ]
                    : [
                        {
                            id: 8,
                            url: '/user/invoices-and-payments',
                            title: 'Invoices & Payments',
                            icon: InvoiceUserIcon,
                            inlineIcon: PendingInvoiceData?.data?.pagination?.total_records > 0 && <InfoCircleOutlined style={{ color: '#FF4D4F' }} />
                        },
                        {
                            id: 9,
                            url: '/user/profile',
                            title: 'Profile',
                            icon: ProfileUserIcon,
                        },
                    ],
        },
    ];

    const adminSidebarItems = [
        {
            id: 1, url: '/admin/dashboard', title: 'Dashboard', icon: dashboardIcon, roles: ['SUPERADMIN'],
        },
        {
            id: 2,
            url: '/admin/user-management',
            title: 'User Management',
            icon: usersIcon,
            roles: ['SUPERADMIN', 'SUBADMIN'],
        },
        {
            id: 3,
            url: '/admin/parcel-management',
            title: 'Parcel Management',
            icon: parcelIcon,
            roles: ['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE'],
        },
        {
            id: 5,
            url: '/admin/finance-payments',
            title: 'Finance & Payments',
            icon: paymentIcon,
            roles: ['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE'],
        },
        {
            id: 6,
            url: '/admin/shipment-tracking',
            title: 'Shipment Tracking',
            icon: shipmentIcon,
            roles: ['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE'],
        },
        {
            id: 7,
            url: '/admin/discounts',
            title: 'Discount & Code Management',
            icon: discountIcon,
            roles: ['SUPERADMIN'],
        },
        {
            id: 8,
            url: '/admin/shipping-rates',
            title: 'Shipping Rate Management',
            icon: AirplaneTilt,
            roles: ['SUPERADMIN'],
        },
    ];

    const getFilteredAdminItems = () => {
        return adminSidebarItems.filter((item) => {
            if (!item.roles) return true; // If no roles specified, show to all
            return item.roles.includes(userRole);
        });
    };

    useEffect(() => {
        if (data) {
            dispatch(setUserDetails(data));
        }
        if (error) {
            console.error('Error fetching user profile:', error);
        }
    }, [data, error]);
    const handleUpgrade = async (item) => {
        console.log(item, 'selected plan item');
        setIsModalOpen(true);
    };

    const getLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    resolve({ lat: latitude, lng: longitude });
                },
                (error) => {
                    reject(error);
                },
            );
        });
    };

    return (
        <div className="w-[260px] max-sm:w-full max-sm:bg-bg  p-4 pb-1 pt-0 flex flex-col justify-between gap-1 h-full  border-r border-gray-100">
            <div>
                {/* Logo and Role Tag */}
                <div className="h-20 flex items-center max-sm:justify-center border-b border-stroke">
                    {/* <ShopSourceLogo className="w-[150px] h-auto " /> */}
                    
                    <ShopSourceLogo className="w-[190px] h-auto block " />
                    {userRole !== 'USER' && (
                        <h5 className="text-xs bg-lime font-medium py-[1px] px-[6px] rounded-sm capitalize">
                            {userRole}
                        </h5>
                    )}
                </div>

                {/* User Sidebar (Modern UI) */}
                {userRole === 'USER' && (
                    <div className="mt-6 max-md:mt-2 flex flex-col gap-6 max-sm:bg-white max-sm:p-3 max-sm:rounded-md">
                        {userSidebarSections.map((section) => (
                            <div key={section.heading}>
                                <h6 className="text-xs text-lightGray font-medium mb-3">
                                    {section.heading}
                                </h6>
                                <ul className="flex flex-col gap-1">
                                    {section.items.map((item) => {
                                        const isActive = pathname.includes(item.url);
                                        const iconStroke = isActive ? '#1f2223' : '#666666';
                                        const iconFill = isActive ? '#636363' : '';
                                        const IconComponent = item.icon;
                                        return (
                                            <Link
                                                to={item.url}
                                                key={item.id}
                                                onClick={() => setIsSidebarOpen(false)}
                                                className={`flex items-center gap-3 p-2 rounded-lg hover:bg-[#F5F5F5] ${isActive ? 'bg-[#F5F5F5] max-sm:!bg-[#F5F5F5]' : ''
                                                    }`}
                                            >
                                                <IconComponent stroke={iconStroke} />
                                                <span
                                                    className={`text-sm text-darkGray ${item.inlineIcon ? 'flex items-center justify-between' : ''} ${isActive ? 'font-semibold' : 'font-normal'
                                                        }`}
                                                >
                                                    {item.title}

                                                    {item.inlineIcon && <span className="ml-2">{item.inlineIcon}</span>}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}

                {/* Admin Sidebar (Old Design) */}
                {(userRole === 'SUPERADMIN' ||
                    userRole === 'SUBADMIN' ||
                    userRole === 'WAREHOUSE') && (
                        <ul className="mt-6 flex flex-col gap-4">
                            {getFilteredAdminItems().map((item) => (
                                <Typography
                                    variant="span"
                                    type="b3"
                                    className="!font-normal"
                                >
                                    <Link
                                        to={item.url}
                                        key={item.id}
                                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors duration-200 ${pathname.includes(item.url)
                                            ? 'font-semibold text-black-500'
                                            : 'text-gray-800'
                                            } hover:text-black`}
                                    >
                                        <img
                                            src={item.icon}
                                            alt={item.title}
                                            className="w-5 h-5  "
                                        />
                                        <span className="text-sm">{item.title}</span>
                                    </Link>
                                </Typography>
                            ))}
                        </ul>
                    )}
            </div>
            {/* Plan Box only for user */}
            {userRole === 'USER' && membershipType != 'Premium' && (
                <BorderCard className="mb-10 max-sm:bg-white">
                    <div className="flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex flex-col">
                                <div className="text-xs font-medium text-lightGray">
                                    Current Plan
                                </div>
                                <div className="text-sm font-semibold text-primaryDark">Basic</div>
                            </div>
                            <div className="text-xs font-semibold text-primaryDark text-end max-w-[80px] leading-snug">
                                10% off for new members
                            </div>
                        </div>

                        <p className="text-[10px] text-lightGray font-medium mb-2 leading-snug">
                            Upgrade your plan today to enjoy exclusive discounts and additional
                            benefits!
                        </p>

                        {userDetails?.isKycDone ? (
                            <button
                                className="flex items-center justify-center gap-1 bg-lime rounded-md py-2 px-3 text-[11px] text-gray-900 font-medium cursor-pointer"
                                onClick={() => handleUpgrade({ price: 999 })}
                            >
                                Upgrade to Premium
                                <PremiumIcon
                                    color="#FFD700"
                                    className="h-3 w-3"
                                />
                            </button>
                        ) : (
                            <Button
                                type="secondary"
                                disabled={true}
                            >
                                Upgrade to Premium
                                <PremiumIcon
                                    color="#FFD700"
                                    className="h-3 w-3"
                                />
                            </Button>
                        )}
                        <PlansAndBenefitsModal
                            isModalOpen={isModalOpen}
                            handleOk={handleOk}
                            handleCancel={handleCancel}
                            userDetails={userDetails}
                        />
                    </div>
                </BorderCard>
            )}
            {userRole !== 'USER' && (
                <div className="flex flex-col items-center">
                    {/* Currency card */}
                    <>
                        <div className="w-full p-3 rounded-xl shadow-sm bg-white mb-5">
                            {/* <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Units
                                </label>
                                <div className="flex items-center space-x-4">
                                    <span className="text-gray-800 text-xs">Lbs/Inch</span>
                                    <Switch
                                        defaultChecked
                                        className="custom-black-switch"
                                    />
                                    <span className="text-gray-900 font-medium text-xs ml-2">
                                        Kgs/Cms
                                    </span>
                                </div>
                            </div> */}

                            <div className="flex flex-row justify-between">
                                <label className="block text-xs font-semibold text-gray-900 mt-2">
                                    Currency Unit
                                </label>
                                <Select
                                    value={selectedCurrency}
                                    onChange={handleCurrencyChange}
                                    className="w-[50%] border border-gray-300 rounded-md focus:ring-0 focus:border-gray-300 hover:border-gray-300"
                                    size="middle"
                                >
                                    <Option
                                        className="text-xs font-semibold text-gray-900"
                                        value="usd"
                                    >
                                        USD
                                    </Option>
                                    {/* <Option value="eur">Euros (EU)</Option> */}
                                    <Option value="inr">INR</Option>
                                </Select>
                            </div>
                        </div>
                    </>
                    <div
                        onClick={() => {
                            setLogoutClick(true);
                        }}
                        className="border-[1px] border-stroke p-[4px] rounded-lg flex items-center gap-2 w-full justify-between"
                    >
                        <h3 className="bg-lime rounded-sm px-4 py-2 cursor-pointer">{userLogo}</h3>

                        <div
                            className="flex-grow min-w-0 overflow-hidden"
                            onClick={() => {
                                setLogoutClick(true);
                            }}
                        >
                            <h4 className="text-sm font-semibold mb-1 truncate cursor-pointer">
                                {userDetails?.fullName}
                            </h4>
                            <h6 className="text-lightGray text-xs truncate cursor-pointer">
                                {userDetails?.email}
                            </h6>
                        </div>
                        <div>
                            <img
                                src={SignOut}
                                alt="sign out"
                                className="cursor-pointer w-[16px] min-w-[16px] shrink-0"
                            />
                        </div>
                    </div>
                </div>
            )}
            <Modal
                title="Confirm Logout"
                open={isLogoutCLick}
                onOk={handleLogoutConfirm}
                onCancel={() => {
                    setLogoutClick(false);
                }}
                okText="Logout"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
                centered
            >
                <p>Are you sure you want to logout?</p>
            </Modal>
            {/* <button className="text-[11px] text-lightGray font-medium mt-2 underline">
                Terms & Conditions
            </button> */}
        </div>
    );
};

export default Sidebar;
