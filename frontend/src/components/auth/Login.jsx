import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  InputAdornment,
  IconButton,
  Chip,
  Stack,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { USER_ROLES, ROUTES } from '../../constants';

/**
 * Login component for user authentication
 * Handles email/password login with role selection
 */
const Login = () => {
  // State management for form inputs
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: '',
  });
  
  // State for UI interactions
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Hooks for navigation and authentication
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Get redirect path from location state or default to admin dashboard
  const from = location.state?.from?.pathname || ROUTES.ADMIN_DASHBOARD;

  // Check for success message from signup
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Pre-fill email if provided
      if (location.state.email) {
        setFormData(prev => ({
          ...prev,
          email: location.state.email
        }));
      }
      // Clear the message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    }
  }, [location.state]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  // Toggle password visibility
  const handleTogglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  // Sample/demo accounts seeded by the backend on first run
  const demoAccounts = [
    { role: USER_ROLES.ADMIN, email: 'admin@test.com', password: 'admin123', label: 'Admin' },
    { role: USER_ROLES.ALUMNI, email: 'alumni@test.com', password: 'alumni123', label: 'Alumni' },
    { role: USER_ROLES.STUDENT, email: 'student@test.com', password: 'student123', label: 'Student' },
  ];

  // Fill the form with a demo account's credentials
  const fillDemoAccount = (account) => {
    setFormData({
      email: account.email,
      password: account.password,
      role: account.role,
    });
    if (error) setError('');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.email || !formData.password || !formData.role) {
      setError('Please fill in all fields');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Attempt login with provided credentials
      const result = await login(formData.email, formData.password, formData.role);
      console.log('Login result:', result);
      
      if (result.success) {
        // Redirect based on user role
        let redirectPath = ROUTES.ADMIN_DASHBOARD;
        
        switch (formData.role) {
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
            redirectPath = from;
        }
        
        console.log('Redirecting to:', redirectPath);
        navigate(redirectPath, { replace: true });
      } else {
        console.log('Login failed:', result.error);
        setError(result.error || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get role icon based on selected role
  const getRoleIcon = (role) => {
    switch (role) {
      case USER_ROLES.ADMIN:
        return <AdminIcon />;
      case USER_ROLES.ALUMNI:
        return <WorkIcon />;
      case USER_ROLES.STUDENT:
        return <SchoolIcon />;
      default:
        return <LoginIcon />;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: 2,
      }}
    >
      <Card
        sx={{
          maxWidth: 400,
          width: '100%',
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box textAlign="center" mb={3}>
            <Typography variant="h4" component="h1" gutterBottom>
              Welcome Back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to your Alumni Network account
            </Typography>
          </Box>

          {/* Success Alert */}
          {successMessage && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMessage}
            </Alert>
          )}

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <Box component="form" onSubmit={handleSubmit}>
            {/* Email Field */}
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              margin="normal"
              required
              autoComplete="email"
              autoFocus
            />

            {/* Password Field */}
            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              margin="normal"
              required
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleTogglePasswordVisibility}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Role Selection */}
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Select Your Role</InputLabel>
              <Select
                name="role"
                value={formData.role}
                onChange={handleChange}
                label="Select Your Role"
              >
                <MenuItem value={USER_ROLES.ADMIN}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <AdminIcon color="primary" />
                    <Typography>Admin</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value={USER_ROLES.ALUMNI}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <WorkIcon color="primary" />
                    <Typography>Alumni</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value={USER_ROLES.STUDENT}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <SchoolIcon color="primary" />
                    <Typography>Student</Typography>
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            {/* Login Button */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : getRoleIcon(formData.role)}
              sx={{ mt: 3, mb: 2, py: 1.5 }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            {/* Divider */}
            <Divider sx={{ my: 2 }}>
              <Typography variant="body2" color="text.secondary">
                OR
              </Typography>
            </Divider>

            {/* Sign Up Link */}
            <Box textAlign="center">
              <Typography variant="body2">
                Don't have an account?{' '}
                <Link
                  component={RouterLink}
                  to={ROUTES.SIGNUP}
                  underline="hover"
                >
                  Sign up here
                </Link>
              </Typography>
            </Box>
          </Box>
          <Box mt={3}>
            <Divider sx={{ mb: 1.5 }}>
              <Typography variant="caption" color="text.secondary">
                Demo Accounts
              </Typography>
            </Divider>
            <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap>
              {demoAccounts.map((account) => (
                <Chip
                  key={account.role}
                  icon={getRoleIcon(account.role)}
                  label={account.label}
                  variant="outlined"
                  clickable
                  onClick={() => fillDemoAccount(account)}
                  size="small"
                />
              ))}
            </Stack>
            <Typography variant="caption" color="text.secondary" align="center" display="block" mt={1}>
              Click a role to autofill demo credentials, then click Sign In.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
