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
  Divider,
  InputAdornment,
  IconButton,
  Chip,
  Stack,
  ButtonBase,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  AdminPanelSettings as AdminIcon,
  AutoAwesome as BrandIcon,
  Diversity3 as MentorIcon,
  RocketLaunch as ProjectIcon,
  VolunteerActivism as FundingIcon,
  EventAvailable as EventIcon,
  MailOutline as MailIcon,
  LockOutlined as LockIcon,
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

  const roleOptions = [
    { value: USER_ROLES.STUDENT, label: 'Student', hint: 'Learn & grow', icon: <SchoolIcon /> },
    { value: USER_ROLES.ALUMNI, label: 'Alumni', hint: 'Mentor & give back', icon: <WorkIcon /> },
    { value: USER_ROLES.ADMIN, label: 'Admin', hint: 'Manage platform', icon: <AdminIcon /> },
  ];

  const highlights = [
    { icon: <MentorIcon />, title: 'Mentorship', text: 'Match with alumni who have walked your path.' },
    { icon: <ProjectIcon />, title: 'Real projects', text: 'Apply to alumni-led projects and freelance gigs.' },
    { icon: <FundingIcon />, title: 'Funding', text: 'Request support, funded directly by alumni.' },
    { icon: <EventIcon />, title: 'Events', text: 'Networking and career events in one place.' },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' },
        alignItems: 'center',
        gap: { xs: 0, md: 6 },
        px: { xs: 2, sm: 4, lg: 10 },
        py: { xs: 4, md: 6 },
        maxWidth: 1360,
        mx: 'auto',
      }}
    >
      {/* Hero */}
      <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'relative' }}>
        <Box className="fade-up" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, mb: 4 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 3,
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, #38BDF8, #0284C7)',
              boxShadow: '0 12px 24px -8px rgba(6,182,212,0.6)',
            }}
          >
            <BrandIcon sx={{ color: '#fff' }} />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.01em' }}>AlumniConnect</Typography>
        </Box>

        <Typography
          component="h1"
          className="fade-up"
          sx={{
            fontSize: { md: '3rem', lg: '3.75rem' },
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.035em',
            mb: 2.5,
            animationDelay: '80ms',
          }}
        >
          Where graduates and students{' '}
          <Box component="span" className="text-gradient">grow together.</Box>
        </Typography>
        <Typography
          className="fade-up"
          sx={{ fontSize: '1.125rem', color: 'text.secondary', maxWidth: 520, mb: 5, animationDelay: '160ms' }}
        >
          Mentorship, projects, funding and events, all in one place where your institution's network can actually connect.
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, maxWidth: 560 }}>
          {highlights.map((item, i) => (
            <Box
              key={item.title}
              className="fade-up"
              sx={{
                p: 2.25,
                borderRadius: 4,
                bgcolor: alpha('#FFFFFF', 0.6),
                backdropFilter: 'blur(12px)',
                border: `1px solid ${alpha('#FFFFFF', 0.8)}`,
                boxShadow: '0 8px 24px -12px rgba(15,23,42,0.15)',
                transition: 'transform .4s cubic-bezier(.22,1,.36,1), box-shadow .4s',
                animationDelay: `${260 + i * 90}ms`,
                '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 18px 36px -14px rgba(2,132,199,0.35)' },
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  mb: 1.25,
                  borderRadius: 2.5,
                  display: 'grid',
                  placeItems: 'center',
                  color: 'primary.main',
                  bgcolor: alpha('#0284c7', 0.1),
                }}
              >
                {item.icon}
              </Box>
              <Typography sx={{ fontWeight: 700, mb: 0.25 }}>{item.title}</Typography>
              <Typography variant="body2" color="text.secondary">{item.text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Form card */}
      <Card
        className="fade-up"
        sx={{
          width: '100%',
          maxWidth: 460,
          mx: 'auto',
          borderRadius: 6,
          animationDelay: '120ms',
          boxShadow: '0 40px 80px -24px rgba(2,132,199,0.35)',
          '&:hover': { transform: 'none', boxShadow: '0 40px 80px -24px rgba(2,132,199,0.35)' },
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          {/* Header */}
          <Box mb={3}>
            <Typography variant="h4" component="h2" sx={{ mb: 0.5 }}>
              Welcome back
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
            {/* Role Selection */}
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              I am a…
            </Typography>
            <Box role="radiogroup" aria-label="Select your role" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25, mb: 1 }}>
              {roleOptions.map((option) => {
                const selected = formData.role === option.value;
                return (
                  <ButtonBase
                    key={option.value}
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleChange({ target: { name: 'role', value: option.value } })}
                    sx={{
                      flexDirection: 'column',
                      gap: 0.5,
                      py: 1.5,
                      px: 1,
                      borderRadius: 3,
                      border: '1.5px solid',
                      borderColor: selected ? 'primary.main' : alpha('#0F172A', 0.1),
                      bgcolor: selected ? alpha('#0284c7', 0.08) : alpha('#FFFFFF', 0.7),
                      color: selected ? 'primary.main' : 'text.secondary',
                      boxShadow: selected ? `0 0 0 4px ${alpha('#0284c7', 0.12)}` : 'none',
                      transition: 'all .3s cubic-bezier(.22,1,.36,1)',
                      '&:hover': { borderColor: 'primary.light', transform: 'translateY(-2px)' },
                      '& svg': { transition: 'transform .3s', transform: selected ? 'scale(1.15)' : 'none' },
                    }}
                  >
                    {option.icon}
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: selected ? 'primary.main' : 'text.primary' }}>
                      {option.label}
                    </Typography>
                    <Typography sx={{ fontSize: 11, lineHeight: 1.2 }}>{option.hint}</Typography>
                  </ButtonBase>
                );
              })}
            </Box>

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
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MailIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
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
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleTogglePasswordVisibility}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Login Button */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : getRoleIcon(formData.role)}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                background: 'linear-gradient(100deg, #0284c7, #0284C7 60%, #0369A1)',
              }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            {/* Sign Up Link */}
            <Box textAlign="center">
              <Typography variant="body2" color="text.secondary">
                Don't have an account?{' '}
                <Link
                  component={RouterLink}
                  to={ROUTES.SIGNUP}
                  underline="hover"
                  sx={{ fontWeight: 700 }}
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
