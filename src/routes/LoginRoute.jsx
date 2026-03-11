import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Login from '../pages/auth/Login.jsx';

export default function LoginRoute() {
    const { isAuthenticated, isAdmin, isUser, userRole } = useAuth();

    if (isAuthenticated) {
        //  Check Warehouse first
        if (userRole === "WAREHOUSE") {
            return <Navigate to="/admin/parcel-management" replace />;
        }

        // Admins go to admin dashboard
        if (isAdmin()) {
            return <Navigate to="/admin/dashboard" replace />;
        }

        // Regular users go to user dashboard
        if (isUser()) {
            return <Navigate to="/user/dashboard" replace />;
        }
    }

    return <Login />;
}
