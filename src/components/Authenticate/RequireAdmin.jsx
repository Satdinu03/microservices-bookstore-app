import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RequireAdmin = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, role, loading } = useAuth();
  
  // Show loading while auth is being initialized
  if (loading) {
    return <div>Loading...</div>;
  }
  
  // Check if admin is authenticated (allow both ADMIN and ROLE_ADMIN)
  if (!isAuthenticated || (role && !['ADMIN', 'ROLE_ADMIN'].includes(role))) {
    return <Navigate to="/admin" state={{ from: location.pathname }} replace />;
  }
  
  return children;
};

export default RequireAdmin; 