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
import AdminChat from './components/admin/AdminChat';
import AdminUsers from './components/admin/AdminUsers';
import AdminEvents from './components/admin/AdminEvents';
import AdminAnalytics from './components/admin/AdminAnalytics';
import AdminFreelancing from './components/admin/AdminFreelancing';
import AdminDataImport from './components/admin/AdminDataImport';
import AdminFunding from './components/admin/AdminFunding';
import AlumniDashboard from './components/alumni/AlumniDashboard';
import AlumniProfile from './components/alumni/AlumniProfile';
import AlumniPods from './components/alumni/AlumniPods';
import AlumniProjects from './components/alumni/AlumniProjects';
import AlumniConnect from './components/alumni/AlumniConnect';
import AlumniCredits from './components/alumni/AlumniCredits';
import AlumniEvents from './components/alumni/AlumniEvents';
import AlumniChat from './components/alumni/AlumniChat';
import AlumniFreelancing from './components/alumni/AlumniFreelancing';
import AlumniExperiences from './components/alumni/AlumniExperiences';
import AlumniFunding from './components/alumni/AlumniFunding';
import StudentDashboard from './components/student/StudentDashboard';
import StudentProfile from './components/student/StudentProfile';
import StudentConnect from './components/student/StudentConnect';
import StudentChat from './components/student/StudentChat';
import StudentMentorBot from './components/student/StudentMentorBot';
import StudentProjects from './components/student/StudentProjects';
import StudentEvents from './components/student/StudentEvents';
import StudentScholarships from './components/student/StudentScholarships';
import StudentPods from './components/student/StudentPods';
import StudentFunding from './components/student/StudentFunding';
import TestimonialsPage from './components/shared/TestimonialsPage';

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
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiContainer: {
      defaultProps: {
        maxWidth: 'lg',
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
        <Router basename='/sihhosting'>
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
              path={ROUTES.ADMIN_CHAT} 
              element={
                <AdminRoute>
                  <AdminChat />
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
                  <AdminAnalytics />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_FUNDING} 
              element={
                <AdminRoute>
                  <AdminFunding />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_FREELANCING} 
              element={
                <AdminRoute>
                  <AdminFreelancing />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_DATA_IMPORT} 
              element={
                <AdminRoute>
                  <AdminDataImport />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_TESTIMONIALS} 
              element={
                <AdminRoute>
                  <TestimonialsPage userRole="admin" />
                </AdminRoute>
              } 
            />
            <Route 
              path={ROUTES.ADMIN_FUNDING} 
              element={
                <AdminRoute>
                  <AdminFunding />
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
                  <AlumniProfile />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_PODS} 
              element={
                <AlumniRoute>
                  <AlumniPods />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_PROJECTS} 
              element={
                <AlumniRoute>
                  <AlumniProjects />
                </AlumniRoute>
              } 
            />
            <Route 
              path={'/alumni/connect'} 
              element={
                <AlumniRoute>
                  <AlumniConnect />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_CREDITS} 
              element={
                <AlumniRoute>
                  <AlumniCredits />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_EVENTS} 
              element={
                <AlumniRoute>
                  <AlumniEvents />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_CHAT} 
              element={
                <AlumniRoute>
                  <AlumniChat />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_FREELANCING} 
              element={
                <AlumniRoute>
                  <AlumniFreelancing />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_EXPERIENCES} 
              element={
                <AlumniRoute>
                  <AlumniExperiences />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_FUNDING} 
              element={
                <AlumniRoute>
                  <AlumniFunding />
                </AlumniRoute>
              } 
            />
            <Route 
              path={ROUTES.ALUMNI_TESTIMONIALS} 
              element={
                <AlumniRoute>
                  <TestimonialsPage userRole="alumni" />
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
                  <StudentProfile />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_CONNECT} 
              element={
                <StudentRoute>
                  <StudentConnect />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_CHAT} 
              element={
                <StudentRoute>
                  <StudentChat />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_MENTOR_BOT} 
              element={
                <StudentRoute>
                  <StudentMentorBot />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_PROJECTS} 
              element={
                <StudentRoute>
                  <StudentProjects />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_EVENTS} 
              element={
                <StudentRoute>
                  <StudentEvents />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_SCHOLARSHIPS} 
              element={
                <StudentRoute>
                  <StudentScholarships />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_PODS} 
              element={
                <StudentRoute>
                  <StudentPods />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_FUNDING} 
              element={
                <StudentRoute>
                  <StudentFunding />
                </StudentRoute>
              } 
            />
            <Route 
              path={ROUTES.STUDENT_TESTIMONIALS} 
              element={
                <StudentRoute>
                  <TestimonialsPage userRole="student" />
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
