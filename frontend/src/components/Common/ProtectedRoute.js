import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    console.log('ProtectedRoute - User:', user);
    console.log('ProtectedRoute - Loading:', loading);
    console.log('ProtectedRoute - Allowed Roles:', allowedRoles);

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    if (!user) {
        console.log('ProtectedRoute - No user, redirecting to login');
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        console.log('ProtectedRoute - Role not allowed:', user.role);
        // Redirect to appropriate dashboard based on role
        if (user.role === 'admin') {
            return <Navigate to="/admin/dashboard" replace />;
        } else if (user.role === 'customer') {
            return <Navigate to="/customer/search" replace />;
        } else {
            return <Navigate to="/staff/dashboard" replace />;
        }
        return <Navigate to="/login" replace />;
    }

    console.log('ProtectedRoute - Access granted');
    return children;
};

export default ProtectedRoute;