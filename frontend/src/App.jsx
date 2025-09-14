import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

// Import contexts
import { AuthProvider } from './contexts/AuthContext';

// Import components
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminUsers from './components/admin/AdminUsers';
import AdminEvents from './components/admin/AdminEvents';
import AlumniDashboard from './components/alumni/AlumniDashboard';
import StudentDashboard from './components/student/StudentDashboard';

// Import protected route components
import { 
  ProtectedRoute, 
  AdminRoute, 
  AlumniRoute, 
  StudentRoute, 
  PublicRoute 
} from './components/shared/ProtectedRoute';

// Import constants
import { ROUTES } from './constants';

// Create MUI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

/**
 * Main App component
 * Sets up routing, theme, and authentication context
 */
function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route 
              path={ROUTES.LOGIN} 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            <Route 
              path={ROUTES.SIGNUP} 
              element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              } 
            />

            {/* Admin Routes */}
            <Route 
              path={ROUTES.ADMIN_DASHBOARD} 
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_USERS} 
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_EVENTS} 
              element={
                <AdminRoute>
                  <AdminEvents />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_ANALYTICS} 
              element={
                <AdminRoute>
                  <div>Analytics Page - Coming Soon</div>
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_SCHOLARSHIPS} 
              element={
                <AdminRoute>
                  <div>Scholarships Page - Coming Soon</div>
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_FREELANCING} 
              element={
                <AdminRoute>
                  <div>Freelancing Page - Coming Soon</div>
                </AdminRoute>
              } 
            />

            {/* Alumni Routes */}
            <Route 
              path={ROUTES.ALUMNI_DASHBOARD} 
              element={
                <AlumniRoute>
                  <AlumniDashboard />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_PROFILE} 
              element={
                <AlumniRoute>
                  <div>Alumni Profile - Coming Soon</div>
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_PODS} 
              element={
                <AlumniRoute>
                  <div>Alumni Pods - Coming Soon</div>
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_PROJECTS} 
              element={
                <AlumniRoute>
                  <div>Alumni Projects - Coming Soon</div>
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_CREDITS} 
              element={
                <AlumniRoute>
                  <div>Alumni Credits - Coming Soon</div>
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_EVENTS} 
              element={
                <AlumniRoute>
                  <div>Alumni Events - Coming Soon</div>
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_CHAT} 
              element={
                <AlumniRoute>
                  <div>Alumni Chat - Coming Soon</div>
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_FREELANCING} 
              element={
                <AlumniRoute>
                  <div>Alumni Freelancing - Coming Soon</div>
                </AlumniRoute>
              } 
            />

            {/* Student Routes */}
            <Route 
              path={ROUTES.STUDENT_DASHBOARD} 
              element={
                <StudentRoute>
                  <StudentDashboard />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_PROFILE} 
              element={
                <StudentRoute>
                  <div>Student Profile - Coming Soon</div>
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_CONNECT} 
              element={
                <StudentRoute>
                  <div>Student Connect - Coming Soon</div>
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_MENTOR_BOT} 
              element={
                <StudentRoute>
                  <div>Student MentorBot - Coming Soon</div>
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_PROJECTS} 
              element={
                <StudentRoute>
                  <div>Student Projects - Coming Soon</div>
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_EVENTS} 
              element={
                <StudentRoute>
                  <div>Student Events - Coming Soon</div>
                </StudentRoute>
              } 
            />

            {/* Default redirect to login */}
            <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
