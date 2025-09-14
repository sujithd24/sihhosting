import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Avatar,
  Chip,
  Divider,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  Work as WorkIcon,
  School as SchoolIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Profile component
 * Allows alumni to view and edit their profile information
 */
const AlumniProfile = () => {
  // State management
  const { user, login } = useAuth();
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    batch: '',
    skills: [],
    linkedin: '',
    github: '',
    bio: '',
  });
  
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load profile data on component mount
  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        company: user.company || '',
        position: user.position || '',
        batch: user.batch || '',
        skills: user.skills || [],
        linkedin: user.linkedin || '',
        github: user.github || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle skills change
  const handleSkillsChange = (e) => {
    const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
    setProfile(prev => ({
      ...prev,
      skills
    }));
  };

  // Handle edit toggle
  const handleEditToggle = () => {
    setEditing(!editing);
  };

  // Handle save profile
  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      
      const result = await authAPI.updateProfile(profile);
      
      if (result.data.success) {
        showNotification('Profile updated successfully', 'success');
        setEditing(false);
        // Update user context with new data
        // In a real app, you might want to refresh the user data
      } else {
        showNotification('Failed to update profile', 'error');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showNotification('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    // Reset profile to original user data
    setProfile({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      company: user.company || '',
      position: user.position || '',
      batch: user.batch || '',
      skills: user.skills || [],
      linkedin: user.linkedin || '',
      github: user.github || '',
      bio: user.bio || '',
    });
    setEditing(false);
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    return (profile.firstName.charAt(0) + profile.lastName.charAt(0)).toUpperCase();
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            My Profile
          </Typography>
          <Box>
            {editing ? (
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleCancelEdit}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveProfile}
                  disabled={loading}
                >
                  Save Changes
                </Button>
              </Box>
            ) : (
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={handleEditToggle}
              >
                Edit Profile
              </Button>
            )}
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* Profile Overview Card */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    mx: 'auto',
                    mb: 2,
                    bgcolor: 'primary.main',
                    fontSize: '2rem',
                  }}
                >
                  {getUserInitials()}
                </Avatar>
                
                <Typography variant="h5" gutterBottom>
                  {profile.firstName} {profile.lastName}
                </Typography>
                
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  {profile.position} at {profile.company}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Batch of {profile.batch}
                </Typography>

                <Divider sx={{ my: 2 }} />

                {/* Contact Information */}
                <Box textAlign="left">
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <EmailIcon color="action" />
                    <Typography variant="body2">{profile.email}</Typography>
                  </Box>
                  
                  {profile.phone && (
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <PhoneIcon color="action" />
                      <Typography variant="body2">{profile.phone}</Typography>
                    </Box>
                  )}
                  
                  {profile.linkedin && (
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <LinkedInIcon color="primary" />
                      <Typography 
                        variant="body2" 
                        component="a" 
                        href={profile.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ textDecoration: 'none', color: 'primary.main' }}
                      >
                        LinkedIn Profile
                      </Typography>
                    </Box>
                  )}
                  
                  {profile.github && (
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <GitHubIcon color="action" />
                      <Typography 
                        variant="body2" 
                        component="a" 
                        href={profile.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ textDecoration: 'none', color: 'text.primary' }}
                      >
                        GitHub Profile
                      </Typography>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Profile Details */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Profile Information
                </Typography>
                
                <Grid container spacing={2}>
                  {/* Personal Information */}
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 2, mb: 1 }}>
                      Personal Information
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="First Name"
                      name="firstName"
                      value={profile.firstName}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      name="lastName"
                      value={profile.lastName}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      name="email"
                      type="email"
                      value={profile.email}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone"
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>

                  {/* Professional Information */}
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 2, mb: 1 }}>
                      Professional Information
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Company"
                      name="company"
                      value={profile.company}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Position"
                      name="position"
                      value={profile.position}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Graduation Batch"
                      name="batch"
                      value={profile.batch}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </Grid>

                  {/* Skills */}
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 2, mb: 1 }}>
                      Skills
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Skills (comma-separated)"
                      name="skills"
                      value={profile.skills.join(', ')}
                      onChange={handleSkillsChange}
                      disabled={!editing}
                      placeholder="e.g., React, Node.js, Python, Machine Learning"
                    />
                  </Grid>
                  
                  {/* Display skills as chips */}
                  {profile.skills.length > 0 && (
                    <Grid item xs={12}>
                      <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                        {profile.skills.map((skill, index) => (
                          <Chip
                            key={index}
                            label={skill}
                            color="primary"
                            variant="outlined"
                            size="small"
                          />
                        ))}
                      </Box>
                    </Grid>
                  )}

                  {/* Social Links */}
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 2, mb: 1 }}>
                      Social Links
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="LinkedIn Profile"
                      name="linkedin"
                      value={profile.linkedin}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="GitHub Profile"
                      name="github"
                      value={profile.github}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="https://github.com/username"
                    />
                  </Grid>

                  {/* Bio */}
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 2, mb: 1 }}>
                      Bio
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Bio"
                      name="bio"
                      value={profile.bio}
                      onChange={handleChange}
                      disabled={!editing}
                      multiline
                      rows={4}
                      placeholder="Tell us about yourself, your experience, and what you're passionate about..."
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Notification Snackbar */}
        <NotificationSnackbar
          open={notification.open}
          onClose={handleNotificationClose}
          message={notification.message}
          type={notification.type}
        />
      </Box>
    </Box>
  );
};

export default AlumniProfile;
