import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Avatar,
  Divider,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Upload as UploadIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Student Profile component
 * Allows students to view and edit their profile information
 */
const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Profile form data
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    batch: '',
    major: '',
    gpa: '',
    skills: [],
    interests: [],
    location: '',
    linkedin: '',
    github: '',
    bio: '',
    resume: null,
  });

  // Load user data on component mount
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        batch: user.batch || '',
        major: user.major || '',
        gpa: user.gpa || '',
        skills: user.skills || [],
        interests: user.interests || [],
        location: user.location || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        bio: user.bio || '',
        resume: user.resume || null,
      });
    }
  }, [user]);

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    // Reset form data to original user data
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        batch: user.batch || '',
        major: user.major || '',
        gpa: user.gpa || '',
        skills: user.skills || [],
        interests: user.interests || [],
        location: user.location || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        bio: user.bio || '',
        resume: user.resume || null,
      });
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const result = await updateUser(profileData);
      
      if (result.success) {
        setEditing(false);
        showNotification('Profile updated successfully', 'success');
      } else {
        showNotification(result.error || 'Failed to update profile', 'error');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showNotification('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSkillsChange = (value) => {
    const skills = value.split(',').map(skill => skill.trim()).filter(skill => skill);
    setProfileData(prev => ({
      ...prev,
      skills
    }));
  };

  const handleInterestsChange = (value) => {
    const interests = value.split(',').map(interest => interest.trim()).filter(interest => interest);
    setProfileData(prev => ({
      ...prev,
      interests
    }));
  };

  const handleResumeUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProfileData(prev => ({
        ...prev,
        resume: file
      }));
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            My Profile
          </Typography>
          <Box>
            {!editing ? (
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={handleEdit}
              >
                Edit Profile
              </Button>
            ) : (
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  disabled={loading}
                >
                  Save Changes
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Grid container spacing={3}>
          {/* Profile Picture and Basic Info */}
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
                    fontSize: '2rem'
                  }}
                >
                  {profileData.firstName?.charAt(0)}{profileData.lastName?.charAt(0)}
                </Avatar>
                <Typography variant="h5" gutterBottom>
                  {profileData.firstName} {profileData.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {profileData.email}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Batch {profileData.batch}
                </Typography>
                {editing && (
                  <Button
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    component="label"
                    sx={{ mt: 2 }}
                    fullWidth
                  >
                    Upload Photo
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => {
                        // Handle photo upload
                        console.log('Photo upload:', e.target.files[0]);
                      }}
                    />
                  </Button>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Profile Details */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Personal Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={profileData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={profileData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      value={profileData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone"
                      value={profileData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Batch"
                      value={profileData.batch}
                      onChange={(e) => handleInputChange('batch', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Major"
                      value={profileData.major}
                      onChange={(e) => handleInputChange('major', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="GPA"
                      value={profileData.gpa}
                      onChange={(e) => handleInputChange('gpa', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Location"
                      value={profileData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Skills and Interests */}
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Skills & Interests
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Skills (comma-separated)"
                      value={profileData.skills.join(', ')}
                      onChange={(e) => handleSkillsChange(e.target.value)}
                      disabled={!editing}
                      placeholder="React, JavaScript, Python, Machine Learning"
                    />
                    {profileData.skills.length > 0 && (
                      <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                        {profileData.skills.map((skill, index) => (
                          <Chip key={index} label={skill} size="small" />
                        ))}
                      </Box>
                    )}
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Interests (comma-separated)"
                      value={profileData.interests.join(', ')}
                      onChange={(e) => handleInterestsChange(e.target.value)}
                      disabled={!editing}
                      placeholder="Web Development, Data Science, AI, Entrepreneurship"
                    />
                    {profileData.interests.length > 0 && (
                      <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                        {profileData.interests.map((interest, index) => (
                          <Chip key={index} label={interest} size="small" color="secondary" />
                        ))}
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Social Links */}
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Social Links
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="LinkedIn Profile"
                      value={profileData.linkedin}
                      onChange={(e) => handleInputChange('linkedin', e.target.value)}
                      disabled={!editing}
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="GitHub Profile"
                      value={profileData.github}
                      onChange={(e) => handleInputChange('github', e.target.value)}
                      disabled={!editing}
                      placeholder="https://github.com/yourusername"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Bio and Resume */}
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Additional Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Bio"
                      value={profileData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      disabled={!editing}
                      multiline
                      rows={4}
                      placeholder="Tell us about yourself, your goals, and what you're looking for..."
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Button
                        variant="outlined"
                        startIcon={<UploadIcon />}
                        component="label"
                        disabled={!editing}
                      >
                        Upload Resume
                        <input
                          type="file"
                          hidden
                          accept=".pdf,.doc,.docx"
                          onChange={handleResumeUpload}
                        />
                      </Button>
                      {profileData.resume && (
                        <Typography variant="body2" color="text.secondary">
                          {typeof profileData.resume === 'string' ? 'Resume uploaded' : profileData.resume.name}
                        </Typography>
                      )}
                    </Box>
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

export default StudentProfile;
