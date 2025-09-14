import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { authAPI } from '../services/api';

// Create AuthContext for managing authentication state
const AuthContext = createContext();

// Custom hook to use AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// AuthProvider component that wraps the entire app
export const AuthProvider = ({ children }) => {
  // State for user authentication
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated on app load
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (storedToken && storedUser) {
        try {
          // Decode JWT token to check if it's still valid
          const decodedToken = jwtDecode(storedToken);
          const currentTime = Date.now() / 1000;
          
          // Check if token is expired
          if (decodedToken.exp > currentTime) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
          } else {
            // Token expired, clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } catch (error) {
          console.error('Token validation error:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Login function - stores JWT token and user data
  const login = async (email, password, role) => {
    try {
      setLoading(true);
      console.log('Attempting login with:', { email, role });
      
      // Use the API service for login
      const response = await authAPI.login({ email, password, role });
      console.log('Login response:', response.data);
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        setToken(response.data.token);
        setUser(response.data.user);
        
        console.log('Login successful, user set:', response.data.user);
        return { success: true };
      } else {
        console.log('Login failed:', response.data.message);
        return { success: false, error: response.data.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message || 'Login failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  // Signup function - creates new user account
  const signup = async (userData) => {
    try {
      setLoading(true);
      
      // Use the API service for signup
      const response = await authAPI.signup(userData);
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        setToken(response.data.token);
        setUser(response.data.user);
        
        return { success: true };
      } else {
        return { success: false, error: response.data.message || 'Signup failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message || 'Signup failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout function - clears authentication data
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  // Check if user has specific role
  const hasRole = (requiredRole) => {
    return user && user.role === requiredRole;
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!token && !!user;
  };

  // Get user's role
  const getUserRole = () => {
    return user ? user.role : null;
  };

  // Update user profile
  const updateUser = async (userData) => {
    try {
      setLoading(true);
      const response = await authAPI.updateProfile(userData);
      
      if (response.data.success) {
        // Update local user data
        const updatedUser = { ...user, ...response.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true };
      } else {
        return { success: false, error: response.data.message || 'Update failed' };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message || 'Update failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  // Context value object
  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    hasRole,
    isAuthenticated,
    getUserRole,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
