import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, isLoading, userType, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>; // Could use a spinner component here
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // user.role is where 'admin' is stored, userType is just 'user' or 'provider'
  const actualRole = user?.role || userType;

  if (allowedRoles && !allowedRoles.includes(actualRole)) {
    // If authenticated but wrong role, send them to their dashboard
    if (actualRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (actualRole === 'provider') return <Navigate to="/provider/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export const GuestRoute = () => {
  const { isAuthenticated, isLoading, userType, user } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated) {
    const actualRole = user?.role || userType;
    if (actualRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (actualRole === 'provider') return <Navigate to="/provider/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
