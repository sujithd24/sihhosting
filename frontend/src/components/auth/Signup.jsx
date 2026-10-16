import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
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
  Grid,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  PersonAdd as SignupIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { USER_ROLES, ROUTES, VALIDATION_RULES } from '../../constants';

/**
 * Signup component for user registration
 * Handles user registration with comprehensive form validation
 */
const Signup = () => {
  // State management for form inputs
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    phone: '',
    batch: '',
    company: '',
    position: '',
    skills: '',
    linkedin: '',
    github: '',
  });
  
  // State for UI interactions
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Hooks for navigation and authentication
  const navigate = useNavigate();
  const { signup } = useAuth();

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

  // Toggle confirm password visibility
  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(prev => !prev);
  };

  // Validate form data
  const validateForm = () => {
    const { firstName, lastName, email, password, confirmPassword, role } = formData;

    // Check required fields
    if (!firstName || !lastName || !email || !password || !confirmPassword || !role) {
      setError('Please fill in all required fields');
      return false;
    }

    // Validate email format
    if (!VALIDATION_RULES.EMAIL.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }

    // Validate password length
    if (password.length < VALIDATION_RULES.PASSWORD_MIN_LENGTH) {
      setError(`Password must be at least ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} characters long`);
      return false;
    }

    // Validate password match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    // Validate name length
    if (firstName.length < VALIDATION_RULES.NAME_MIN_LENGTH || lastName.length < VALIDATION_RULES.NAME_MIN_LENGTH) {
      setError('Name must be at least 2 characters long');
      return false;
    }

    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Prepare user data for registration
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        phone: formData.phone,
        batch: formData.batch,
        company: formData.company,
        position: formData.position,
        skills: formData.skills ? formData.skills.split(',').map(skill => skill.trim()) : [],
        linkedin: formData.linkedin,
        github: formData.github,
      };

      // Attempt registration
      const result = await signup(userData);
      
      if (result.success) {
        // Show success message
        setSuccess(true);
        setError('');
        
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          navigate(ROUTES.LOGIN, { 
            replace: true,
            state: { 
              message: 'Account created successfully! Please sign in with your credentials.',
              email: formData.email 
            }
          });
        }, 2000);
      } else {
        setError(result.error || 'Registration failed. Please try again.');
        setSuccess(false);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error('Signup error:', err);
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
        return <SignupIcon />;
    }
  };

  // Check if field should be shown based on role
  const shouldShowField = (fieldName) => {
    const { role } = formData;
    
    switch (fieldName) {
      case 'batch':
        return role === USER_ROLES.STUDENT || role === USER_ROLES.ALUMNI;
      case 'company':
      case 'position':
        return role === USER_ROLES.ALUMNI;
      case 'skills':
      case 'linkedin':
      case 'github':
        return role === USER_ROLES.ALUMNI || role === USER_ROLES.STUDENT;
      default:
        return true;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: { xs: 4, md: 6 },
        margin: 0,
        boxSizing: 'border-box',
      }}
    >
      <Card
        className="fade-up"
        sx={{
          maxWidth: 640,
          width: '100%',
          borderRadius: 6,
          mx: 'auto',
          boxShadow: '0 40px 80px -24px rgba(2,132,199,0.35)',
          '&:hover': { transform: 'none', boxShadow: '0 40px 80px -24px rgba(2,132,199,0.35)' },
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          {/* Header */}
          <Box textAlign="center" mb={3}>
            <Box
              sx={{
                width: 52,
                height: 52,
                mx: 'auto',
                mb: 2,
                borderRadius: 3.5,
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, #38BDF8, #0284C7)',
                boxShadow: '0 12px 24px -8px rgba(6,182,212,0.6)',
              }}
              className="float-y"
            >
              <SignupIcon sx={{ color: '#fff' }} />
            </Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Join Our <Box component="span" className="text-gradient">Network</Box>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create your Alumni Network account
            </Typography>
          </Box>

          {/* Success Alert */}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Account created successfully! Redirecting to login page...
            </Alert>
          )}

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Signup Form */}
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              {/* First Name */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  autoComplete="given-name"
                />
              </Grid>

              {/* Last Name */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  autoComplete="family-name"
                />
              </Grid>

              {/* Email */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </Grid>

              {/* Phone */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                />
              </Grid>

              {/* Role Selection */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Select Your Role</InputLabel>
                  <Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    label="Select Your Role"
                  >
                    {/* <MenuItem value={USER_ROLES.ADMIN}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <AdminIcon color="primary" />
                        <Typography>Admin</Typography>
                      </Box>
                    </MenuItem> */}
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
              </Grid>

              {/* Batch (for Students and Alumni) */}
              {shouldShowField('batch') && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Graduation Batch"
                    name="batch"
                    value={formData.batch}
                    onChange={handleChange}
                    placeholder="e.g., 2020, 2021"
                  />
                </Grid>
              )}

              {/* Company (for Alumni) */}
              {shouldShowField('company') && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Current Company"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                  />
                </Grid>
              )}

              {/* Position (for Alumni) */}
              {shouldShowField('position') && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Current Position"
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                  />
                </Grid>
              )}

              {/* Skills */}
              {shouldShowField('skills') && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Skills (comma-separated)"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    placeholder="e.g., React, Node.js, Python"
                  />
                </Grid>
              )}

              {/* LinkedIn */}
              {shouldShowField('linkedin') && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="LinkedIn Profile"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/username"
                  />
                </Grid>
              )}

              {/* GitHub */}
              {shouldShowField('github') && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="GitHub Profile"
                    name="github"
                    value={formData.github}
                    onChange={handleChange}
                    placeholder="https://github.com/username"
                  />
                </Grid>
              )}

              {/* Password */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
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
              </Grid>

              {/* Confirm Password */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleToggleConfirmPasswordVisibility}
                          edge="end"
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>

            {/* Signup Button */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : getRoleIcon(formData.role)}
              sx={{ mt: 3, mb: 2, py: 1.5 }}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>

            {/* Divider */}
            <Divider sx={{ my: 2 }}>
              <Typography variant="body2" color="text.secondary">
                OR
              </Typography>
            </Divider>

            {/* Login Link */}
            <Box textAlign="center">
              <Typography variant="body2">
                Already have an account?{' '}
                <Link
                  component={RouterLink}
                  to={ROUTES.LOGIN}
                  underline="hover"
                >
                  Sign in here
                </Link>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Signup;
