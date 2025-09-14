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
  IconButton,
  Divider,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  Work as WorkIcon,
  School as SchoolIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { usersAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Profile component
 * Allows alumni to view and edit their profile information
 */
const AlumniProfile = () => {
  // State management
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState({});
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load profile data
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      // In a real app, this would fetch from API
      const mockProfile = {
        firstName: user?.firstName || 'John',
        lastName: user?.lastName || 'Doe',
        email: user?.email || 'john@alumni.com',
        phone: '+1 (555) 123-4567',
        batch: user?.batch || '2020',
        company: user?.company || 'Tech Corp',
        position: user?.position || 'Senior Developer',
        skills: user?.skills || ['React', 'Node.js', 'MongoDB', 'JavaScript'],
        linkedin: user?.linkedin || 'https://linkedin.com/in/johndoe',
        github: user?.github || 'https://github.com/johndoe',
        bio: 'Experienced software developer with 5+ years in full-stack development. Passionate about mentoring students and contributing to the tech community.',
        location: 'San Francisco, CA',
        website: 'https://johndoe.dev',
        experience: '5 years',
        education: 'Bachelor of Computer Science',
        achievements: [
          'Led development of 3 major products',
          'Mentored 15+ students',
          'Open source contributor',
          'Tech conference speaker'
        ]
      };
      setProfile(mockProfile);
      setProfileData(mockProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
      showNotification('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleEdit = () => {
    setEditing(true);
    setProfileData({ ...profile });
  };

  const handleCancel = () => {
    setEditing(false);
    setProfileData({ ...profile });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      // In a real app, this would update via API
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      setProfile({ ...profileData });
      setEditing(false);
      showNotification('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error saving profile:', error);
      showNotification('Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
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

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            My Profile
          </Typography>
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
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </Box>
          )}
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Grid container spacing={3}>
          {/* Profile Overview */}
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
                  {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
                </Avatar>
                <Typography variant="h5" gutterBottom>
                  {profile.firstName} {profile.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {profile.position} at {profile.company}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Batch {profile.batch}
                </Typography>
                <Box display="flex" justifyContent="center" gap={1} mt={2}>
                  {profile.linkedin && (
                    <IconButton
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="primary"
                    >
                      <LinkedInIcon />
                    </IconButton>
                  )}
                  {profile.github && (
                    <IconButton
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="primary"
                    >
                      <GitHubIcon />
                    </IconButton>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Stats
                </Typography>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Experience
                  </Typography>
                  <Typography variant="body2">
                    {profile.experience}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Skills
                  </Typography>
                  <Typography variant="body2">
                    {profile.skills?.length || 0}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Mentored Students
                  </Typography>
                  <Typography variant="body2">
                    15
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Projects Created
                  </Typography>
                  <Typography variant="body2">
                    8
                  </Typography>
                </Box>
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
                      value={editing ? profileData.firstName : profile.firstName}
                      onChange={(e) => handleChange('firstName', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={editing ? profileData.lastName : profile.lastName}
                      onChange={(e) => handleChange('lastName', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      value={editing ? profileData.email : profile.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone"
                      value={editing ? profileData.phone : profile.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Location"
                      value={editing ? profileData.location : profile.location}
                      onChange={(e) => handleChange('location', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Website"
                      value={editing ? profileData.website : profile.website}
                      onChange={(e) => handleChange('website', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom>
                  Professional Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Company"
                      value={editing ? profileData.company : profile.company}
                      onChange={(e) => handleChange('company', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <WorkIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Position"
                      value={editing ? profileData.position : profile.position}
                      onChange={(e) => handleChange('position', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Batch"
                      value={editing ? profileData.batch : profile.batch}
                      onChange={(e) => handleChange('batch', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <SchoolIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Experience"
                      value={editing ? profileData.experience : profile.experience}
                      onChange={(e) => handleChange('experience', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Education"
                      value={editing ? profileData.education : profile.education}
                      onChange={(e) => handleChange('education', e.target.value)}
                      disabled={!editing}
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom>
                  Skills & Expertise
                </Typography>
                <TextField
                  fullWidth
                  label="Skills (comma-separated)"
                  value={editing ? profileData.skills?.join(', ') : profile.skills?.join(', ')}
                  onChange={(e) => handleSkillsChange(e.target.value)}
                  disabled={!editing}
                  placeholder="React, Node.js, MongoDB, JavaScript"
                />
                {!editing && profile.skills && (
                  <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
                    {profile.skills.map((skill, index) => (
                      <Chip key={index} label={skill} />
                    ))}
                  </Box>
                )}

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom>
                  Bio
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={editing ? profileData.bio : profile.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  disabled={!editing}
                  placeholder="Tell us about yourself, your experience, and what you can offer to students..."
                />

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom>
                  Social Links
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="LinkedIn URL"
                      value={editing ? profileData.linkedin : profile.linkedin}
                      onChange={(e) => handleChange('linkedin', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <LinkedInIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="GitHub URL"
                      value={editing ? profileData.github : profile.github}
                      onChange={(e) => handleChange('github', e.target.value)}
                      disabled={!editing}
                      InputProps={{
                        startAdornment: <GitHubIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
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