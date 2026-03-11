import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// export function ProtectedRoute({ children }) {
//     const { isAuthenticated } = useAuth();
//     return isAuthenticated ? children : <Navigate to="/login" />;
// }

export const ProtectedRoute = ({ allowedRoles, children }) => {
    const { isAuthenticated, userRole } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // If allowedRoles is passed, check it
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        return <Navigate to="/not-found" replace />;
    }

    return children
};

export function AdminRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    return isAdmin() ? children : <Navigate to="/user/dashboard" />;
}

export function UserRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    return !isAdmin() ? children : <Navigate to="/admin/dashboard" />;
}
