import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RequireAuth = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, role, loading } = useAuth();
  
  // Show loading while auth is being initialized
  if (loading) {
    return <div>Loading...</div>;
  }
  
  // Check if user is authenticated (allow both USER and ROLE_USER)
  if (!isAuthenticated || (role && !['USER', 'ROLE_USER'].includes(role))) {
    return <Navigate to="/landing" state={{ from: location.pathname }} replace />;
  }
  
  return children;
};

export default RequireAuth; 