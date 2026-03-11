import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
    // const [isAuthenticated, setIsAuthenticated] = useState(false);
    const isAuthenticated = localStorage.getItem('authToken');
    
    // const [userRole, setUserRole] = useState(null);
    const userRole = localStorage.getItem('userRole');
    const navigate = useNavigate();

    useEffect(() => {
        // Uncomment and modify this to use in production
        // const token = localStorage.getItem("authToken");
        // const role = localStorage.getItem("userRole");
        // setIsAuthenticated(!!token);
        // setUserRole(role || null);
    }, []);

    const userLogin = (token, role) => {
        localStorage.setItem('authToken', token);
        localStorage.setItem('userRole', role);
        // window.location.reload();
        navigate('/');
        // setIsAuthenticated(true);
        // setUserRole(role);
    };

    const logout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        // setIsAuthenticated(false);
        // setUserRole(null);
    };

    const isAdmin = () => userRole !== 'USER';
    const isUser = () => userRole === 'USER';

    return { isAuthenticated, userRole, isAdmin, isUser, userLogin, logout };
}
