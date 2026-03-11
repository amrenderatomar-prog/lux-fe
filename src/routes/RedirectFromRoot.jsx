import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function RedirectFromRoot() {
    const { isAuthenticated, userRole, isAdmin, isUser } = useAuth();

    if (isAuthenticated === undefined) return null; // or a loading spinner



    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // 🚨 Explicit role-based redirect
    if (userRole === "WAREHOUSE") {
        return <Navigate to="/admin/parcel-management" replace />;
    }


    if (isAdmin()) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    if (isUser()) {
        return <Navigate to="/user/dashboard" replace />;
    }


    // fallback
    return <Navigate to="/login" replace />;
}
