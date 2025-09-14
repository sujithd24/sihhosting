import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { USER_ROLES, ROUTES } from '../../constants';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * ProtectedRoute component that handles role-based access control
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @param {string|Array} props.allowedRoles - Role(s) allowed to access this route
 * @param {boolean} props.requireAuth - Whether authentication is required (default: true)
 * @returns {React.ReactElement} Protected route component
 */
const ProtectedRoute = ({ 
  children, 
  allowedRoles, 
  requireAuth = true 
}) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        gap={2}
      >
        <CircularProgress size={60} />
        <Typography variant="h6" color="text.secondary">
          Loading...
        </Typography>
      </Box>
    );
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated()) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // If user is authenticated but doesn't have required role
  if (requireAuth && allowedRoles) {
    const userRole = user?.role;
    const hasRequiredRole = Array.isArray(allowedRoles) 
      ? allowedRoles.includes(userRole)
      : allowedRoles === userRole;

    if (!hasRequiredRole) {
      // Redirect to appropriate dashboard based on user role
      let redirectPath = ROUTES.LOGIN;
      
      switch (userRole) {
        case USER_ROLES.ADMIN:
          redirectPath = ROUTES.ADMIN_DASHBOARD;
          break;
        case USER_ROLES.ALUMNI:
          redirectPath = ROUTES.ALUMNI_DASHBOARD;
          break;
        case USER_ROLES.STUDENT:
          redirectPath = ROUTES.STUDENT_DASHBOARD;
          break;
        default:
          redirectPath = ROUTES.LOGIN;
      }

      return <Navigate to={redirectPath} replace />;
    }
  }

  // If all checks pass, render the protected content
  return children;
};

/**
 * AdminRoute - Wrapper for admin-only routes
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {React.ReactElement} Admin protected route
 */
export const AdminRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={USER_ROLES.ADMIN}>
    {children}
  </ProtectedRoute>
);

/**
 * AlumniRoute - Wrapper for alumni-only routes
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {React.ReactElement} Alumni protected route
 */
export const AlumniRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={USER_ROLES.ALUMNI}>
    {children}
  </ProtectedRoute>
);

/**
 * StudentRoute - Wrapper for student-only routes
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {React.ReactElement} Student protected route
 */
export const StudentRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={USER_ROLES.STUDENT}>
    {children}
  </ProtectedRoute>
);

/**
 * AlumniOrStudentRoute - Wrapper for routes accessible by both alumni and students
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {React.ReactElement} Alumni or student protected route
 */
export const AlumniOrStudentRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={[USER_ROLES.ALUMNI, USER_ROLES.STUDENT]}>
    {children}
  </ProtectedRoute>
);

/**
 * PublicRoute - Wrapper for public routes (redirects authenticated users)
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @returns {React.ReactElement} Public route
 */
export const PublicRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        gap={2}
      >
        <CircularProgress size={60} />
        <Typography variant="h6" color="text.secondary">
          Loading...
        </Typography>
      </Box>
    );
  }

  // If user is authenticated, redirect to appropriate dashboard
  if (isAuthenticated()) {
    const userRole = user?.role;
    let redirectPath = ROUTES.LOGIN;
    
    switch (userRole) {
      case USER_ROLES.ADMIN:
        redirectPath = ROUTES.ADMIN_DASHBOARD;
        break;
      case USER_ROLES.ALUMNI:
        redirectPath = ROUTES.ALUMNI_DASHBOARD;
        break;
      case USER_ROLES.STUDENT:
        redirectPath = ROUTES.STUDENT_DASHBOARD;
        break;
      default:
        redirectPath = ROUTES.LOGIN;
    }

    return <Navigate to={redirectPath} replace />;
  }

  // If user is not authenticated, show public content
  return children;
};

export { ProtectedRoute };
export default ProtectedRoute;
