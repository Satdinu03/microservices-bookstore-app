import React, { useEffect } from 'react';
import { useAuthActions, useAuth } from '../context/AuthContext';
import App from '../App';

const AppWrapper = () => {
  const { initializeAuth } = useAuthActions();
  const { user } = useAuth();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Clear user-specific data when user changes (login/logout)
  useEffect(() => {
    if (!user?.id) {
      // Clear any cached user data when not authenticated
      sessionStorage.removeItem('userCache');
      sessionStorage.removeItem('cartCache');
      sessionStorage.removeItem('wishlistCache');
    }
  }, [user]);

  return <App />;
};

export default AppWrapper;