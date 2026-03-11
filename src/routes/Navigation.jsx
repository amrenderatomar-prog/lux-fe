import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import AdminDashboard from '../pages/dashboard/Dashboard';
import Login from '../pages/auth/Login.jsx';
import NotFound from '../pages/NotFound';
import UserManagement from '../pages/userManagement/UserManagement';
import UserProfile from '../pages/userManagement/userProfile/UserProfile';
import Layout from '../layout/Layout';
// import AdminLayout from "../layout/AdminLayout";
// import UserLayout from "../layout/UserLayout";
import ParcelManagement from '../pages/parcelManagement/ParcelManagement';
import FinanceAndPayments from '../pages/dashboard/financeAndPayments/FinanceAndPayments';
import ShippingRateManagement from '../pages/ShippingRateManagement/ShippingRateManagement';
import DiscountCodeManagement from '../pages/discountAndCodeManagement/DiscountCodeManagement';
import ShipmentTracking from '../pages/shipmentTracking/ShipmentTracking';
import UserDashboard from '../pages/dashboard/CustomerDashboard.jsx';
import RedirectFromRoot from './RedirectFromRoot';
import { ProtectedRoute, AdminRoute, UserRoute } from './ProtectedRoutes';
import ProfilePage from '../pages/usersPage/UserProfile.jsx';
import ExploreStores from '../pages/usersPage/ExploreStores.jsx';
import InvoicesAndPayments from '../pages/usersPage/InvoicesAndPayments.jsx';
import Addresses from '../pages/usersPage/Addresses.jsx';
import Notifications from '../pages/usersPage/Notifications.jsx';
import ShippingEstimator from '../pages/usersPage/ShippingEstimator.jsx';
import LoginRoute from './LoginRoute.jsx';
import MyParcels from '../pages/MyParcels/MyParcels.jsx';
import ProhibittedItems from '../pages/usersPage/ProhibittedItems.jsx';
import KycVerification from '../pages/verification/KycVerification.jsx';
import UiComponent from '../pages/ui-component/ui-component.jsx';
import Signup from '../pages/auth/Signup.jsx';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import TermsAndConditionPage from '../pages/TermsAndConditionPage.jsx';

const router = createBrowserRouter([
    { path: '/', element: <RedirectFromRoot /> },
    {
        path: '/login',
        element: <LoginRoute />,
    },
    {
        path: '/signup',
        element: <Signup />,
    },
    {
        path: '/termscondition',
        element: <TermsAndConditionPage />,
    },
    {
        path: '/privacy',
        element: <PrivacyPolicyPage />,
    },
    { path: 'kyc-verification', element: <KycVerification /> },

    // Admin routes
    {
        path: 'admin',
        // element: <AdminRoute><AdminLayout /></AdminRoute>,
        element: (
            <AdminRoute>
                <Layout />
            </AdminRoute>
        ),
        children: [
            {
                path: 'dashboard',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'user-management',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN', 'SUBADMIN']}>
                        <UserManagement />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'user-management/userDetails/:userId',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN', 'SUBADMIN']}>
                        <UserProfile />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'parcel-management',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE']}>
                        <ParcelManagement />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'finance-payments',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE']}>
                        <FinanceAndPayments />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'shipping-rates',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                        <ShippingRateManagement />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'discounts',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                        <DiscountCodeManagement />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'shipment-tracking',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE']}>
                        <ShipmentTracking />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'notifications',
                element: (
                    <ProtectedRoute allowedRoles={['SUPERADMIN', 'SUBADMIN', 'WAREHOUSE']}>
                        <Notifications />
                    </ProtectedRoute>
                ),
            },
        ],
    },

    // Regular user routes
    {
        path: 'user',
        element: (
            <UserRoute>
                <Layout />
            </UserRoute>
        ),
        children: [
            { path: 'dashboard', element: <UserDashboard isKyc={false} /> },
            { path: 'explore-stores', element: <ExploreStores /> },
            { path: 'Profile', element: <ProfilePage /> },
            { path: 'my-parcels', element: <MyParcels /> },
            { path: 'notifications', element: <Notifications /> },
            { path: 'invoices-and-payments', element: <InvoicesAndPayments /> },
            { path: 'addresses', element: <Addresses /> },
            { path: 'shipping-calculator', element: <ShippingEstimator /> },
            { path: 'prohibited-items', element: <ProhibittedItems /> },
        ],
    },
    { path: 'shipment-rate', element: <ShippingEstimator /> },

    { path: '*', element: <NotFound /> },
    { path: 'ui-component', element: <UiComponent /> },
]);

export default function AppRoutes() {
    return <RouterProvider router={router} />;
}
