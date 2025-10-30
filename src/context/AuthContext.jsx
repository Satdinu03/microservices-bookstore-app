import React, { createContext, useContext, useReducer, useCallback } from 'react';
import userManagementService from '../services/userManagementService';

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  role: null, // 'ROLE_USER' or 'ROLE_ADMIN'
  loading: false,
  error: null,
};

// Action types
const ActionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer function
const authReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
      
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
      
    case ActionTypes.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        role: action.payload.role,
        loading: false,
        error: null,
      };
      
    case ActionTypes.LOGOUT:
      return {
        ...initialState,
      };
      
    case ActionTypes.CLEAR_ERROR:
      return { ...state, error: null };
      
    default:
      return state;
  }
};

// Create contexts
const AuthContext = createContext();
const AuthDispatchContext = createContext();

// Context provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Actions
  const actions = {
    // User signup
    signupUser: useCallback(async (userData) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        
        const signupData = {
          fullName: userData.fullName || userData.name,
          email: userData.email,
          password: userData.password,
          phoneNumber: userData.phoneNumber || userData.phone,
        };
        
        const response = await userManagementService.signupUser(signupData);
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
        
        return response;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      }
    }, []),

    // User login
    loginUser: useCallback(async (credentials) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        
        const response = await userManagementService.loginUser(credentials);
        
        // Store in localStorage for persistence
        localStorage.setItem('bookhub_auth', JSON.stringify({
          isAuthenticated: true,
          user: response,
          role: response.role,
        }));
        
        dispatch({ type: ActionTypes.LOGIN_SUCCESS, payload: response });
        
        return response;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      }
    }, []),

    // Admin signup
    signupAdmin: useCallback(async (adminData) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        
        const signupData = {
          fullName: adminData.fullName || adminData.name,
          email: adminData.email,
          password: adminData.password,
          phoneNumber: adminData.phoneNumber || adminData.phone,
        };
        
        const response = await userManagementService.signupAdmin(signupData);
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
        
        return response;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      }
    }, []),

    // Admin login
    loginAdmin: useCallback(async (credentials) => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        
        const response = await userManagementService.loginAdmin(credentials);
        
        // Store in localStorage for persistence
        localStorage.setItem('bookhub_admin', JSON.stringify({
          isAdmin: true,
          user: response,
          role: response.role,
        }));
        
        dispatch({ type: ActionTypes.LOGIN_SUCCESS, payload: response });
        
        return response;
      } catch (error) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
        throw error;
      }
    }, []),

    // Logout
    logout: useCallback(() => {
      // Clear all authentication data
      localStorage.removeItem('bookhub_auth');
      localStorage.removeItem('bookhub_admin');
      
      // Clear all user-specific data
      localStorage.removeItem('cart');
      localStorage.removeItem('wishlist');
      localStorage.removeItem('userProfile');
      localStorage.removeItem('orders');
      localStorage.removeItem('reviews');
      
      // Clear any cached data
      sessionStorage.clear();
      
      // Dispatch logout action to reset state
      dispatch({ type: ActionTypes.LOGOUT });
    }, []),

    // Clear error
    clearError: useCallback(() => {
      dispatch({ type: ActionTypes.CLEAR_ERROR });
    }, []),

    // Initialize auth from localStorage
    initializeAuth: useCallback(() => {
      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        
        const userAuth = localStorage.getItem('bookhub_auth');
        const adminAuth = localStorage.getItem('bookhub_admin');
        
        if (userAuth) {
          const authData = JSON.parse(userAuth);
          if (authData.isAuthenticated && authData.user && authData.user.id) {
            dispatch({ type: ActionTypes.LOGIN_SUCCESS, payload: authData.user });
            return;
          }
        } else if (adminAuth) {
          const authData = JSON.parse(adminAuth);
          if (authData.isAdmin && authData.user && authData.user.id) {
            dispatch({ type: ActionTypes.LOGIN_SUCCESS, payload: authData.user });
            return;
          }
        }
        
        // No valid auth found - clear any stale data
        localStorage.removeItem('bookhub_auth');
        localStorage.removeItem('bookhub_admin');
        dispatch({ type: ActionTypes.LOGOUT });
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear corrupted auth data
        localStorage.removeItem('bookhub_auth');
        localStorage.removeItem('bookhub_admin');
        dispatch({ type: ActionTypes.LOGOUT });
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      }
    }, []),
  };

  return (
    <AuthContext.Provider value={state}>
      <AuthDispatchContext.Provider value={actions}>
        {children}
      </AuthDispatchContext.Provider>
    </AuthContext.Provider>
  );
};

// Custom hooks
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthActions = () => {
  const context = useContext(AuthDispatchContext);
  if (!context) {
    throw new Error('useAuthActions must be used within an AuthProvider');
  }
  return context;
};

// Combined hook for convenience
export const useAuthContext = () => {
  return {
    ...useAuth(),
    ...useAuthActions(),
  };
};