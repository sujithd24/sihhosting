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
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI, projectsAPI, podsAPI } from '../../services/api';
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
  const [stats, setStats] = useState({
    projectsCreated: 0,
    mentoredStudents: 0,
    totalPods: 0,
    yearsExperience: 0
  });
  const [statsLoading, setStatsLoading] = useState(false);

  // Load profile data
  useEffect(() => {
    if (user) {
      loadProfile();
      loadStats();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      console.log('Loading profile for user:', user);
      
      // Try to fetch fresh profile data from API
      try {
        const response = await authAPI.getProfile();
        console.log('Profile API response:', response.data);
        
        if (response.data.success) {
          const userData = response.data.user;
          const realProfile = {
            firstName: userData.firstName || '',
            lastName: userData.lastName || '',
            email: userData.email || '',
            phone: userData.phone || '',
            batch: userData.batch || '',
            company: userData.company || '',
            position: userData.position || '',
            skills: userData.skills || [],
            linkedin: userData.linkedin || '',
            github: userData.github || '',
            bio: userData.bio || '',
            location: userData.location || '',
            website: userData.website || '',
            experience: userData.experience || '',
            education: userData.education || '',
            achievements: userData.achievements || []
          };
          
          console.log('Setting profile from API:', realProfile);
          setProfile(realProfile);
          setProfileData(realProfile);
          return;
        }
      } catch (apiError) {
        console.log('API call failed, using fallback data:', apiError);
      }
      
      // Fallback to auth context data if API fails
      const fallbackProfile = {
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        batch: user?.batch || '',
        company: user?.company || '',
        position: user?.position || '',
        skills: user?.skills || [],
        linkedin: user?.linkedin || '',
        github: user?.github || '',
        bio: user?.bio || '',
        location: user?.location || '',
        website: user?.website || '',
        experience: user?.experience || '',
        education: user?.education || '',
        achievements: user?.achievements || []
      };
      
      console.log('Setting fallback profile:', fallbackProfile);
      setProfile(fallbackProfile);
      setProfileData(fallbackProfile);
      
    } catch (error) {
      console.error('Error loading profile:', error);
      showNotification('Failed to load profile', 'error');
      
      // Final fallback to auth context data
      const fallbackProfile = {
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        batch: user?.batch || '',
        company: user?.company || '',
        position: user?.position || '',
        skills: user?.skills || [],
        linkedin: user?.linkedin || '',
        github: user?.github || '',
        bio: user?.bio || '',
        location: user?.location || '',
        website: user?.website || '',
        experience: user?.experience || '',
        education: user?.education || '',
        achievements: user?.achievements || []
      };
      
      setProfile(fallbackProfile);
      setProfileData(fallbackProfile);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      setStatsLoading(true);
      console.log('Loading stats for user:', user);
      
      // Load projects created by this user
      const projectsResponse = await projectsAPI.getProjects({ limit: 100 });
      const userProjects = (projectsResponse.data.projects || []).filter(project => 
        project.createdBy && project.createdBy._id === user?.id
      );
      
      // Load user's pods
      const podsResponse = await podsAPI.getUserPods();
      const userPods = podsResponse.data.pods || [];
      
      // Calculate years of experience from batch year
      const currentYear = new Date().getFullYear();
      const batchYear = parseInt(profile.batch || user?.batch || currentYear);
      const yearsExperience = Math.max(0, currentYear - batchYear);
      
      // Calculate mentored students (this would come from a separate API in a real app)
      // For now, we'll estimate based on projects and pods
      const mentoredStudents = Math.min(userProjects.length * 2, userPods.length * 3);
      
      const newStats = {
        projectsCreated: userProjects.length,
        mentoredStudents: mentoredStudents,
        totalPods: userPods.length,
        yearsExperience: yearsExperience
      };
      
      console.log('Setting stats:', newStats);
      setStats(newStats);
      
    } catch (error) {
      console.error('Error loading stats:', error);
      // Set default stats if loading fails
      setStats({
        projectsCreated: 0,
        mentoredStudents: 0,
        totalPods: 0,
        yearsExperience: 0
      });
    } finally {
      setStatsLoading(false);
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
      
      // Call API to update profile
      const response = await authAPI.updateProfile(profileData);
      
      if (response.data.success) {
        // Update local profile state
        setProfile({ ...profileData });
        setEditing(false);
        showNotification('Profile updated successfully!', 'success');
        
        // Update user context with new data
        // Note: In a real app, you might want to update the auth context here
        // or reload the user data from the server
      } else {
        showNotification('Failed to update profile', 'error');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      showNotification(error.response?.data?.message || 'Failed to save profile', 'error');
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
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            My Profile
          </Typography>
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => {
                loadProfile();
                loadStats();
              }}
              disabled={loading}
            >
              Refresh
            </Button>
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
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}
        
        {!loading && (!profile || Object.keys(profile).length === 0) && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No profile data available
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please try refreshing the page or contact support if the issue persists.
            </Typography>
          </Box>
        )}

        {profile && Object.keys(profile).length > 0 && (
        <Grid container spacing={3}>
          {/* Profile Overview */}
          <Grid item xs={12} md={4}>
            <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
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
            <Card sx={{ mt: 2, boxShadow: 3, borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Quick Stats
                  </Typography>
                  {statsLoading && <LinearProgress sx={{ width: 100 }} />}
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Years Experience
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {stats.yearsExperience} years
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Skills
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {profile.skills?.length || 0}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Projects Created
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {stats.projectsCreated}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Active Pods
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {stats.totalPods}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Mentored Students
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {stats.mentoredStudents}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Profile Details */}
          <Grid item xs={12} md={8}>
            <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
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
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={editing ? profileData.lastName : profile.lastName}
                      onChange={(e) => handleChange('lastName', e.target.value)}
                      disabled={!editing}
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      value={editing ? profileData.email : profile.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      disabled={!editing}
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Batch"
                      value={editing ? profileData.batch : profile.batch}
                      onChange={(e) => handleChange('batch', e.target.value)}
                      disabled={!editing}
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Education"
                      value={editing ? profileData.education : profile.education}
                      onChange={(e) => handleChange('education', e.target.value)}
                      disabled={!editing}
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                  variant="outlined"
                  sx={{ mb: 2 }}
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
                  variant="outlined"
                  sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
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
                      variant="outlined"
                      sx={{ mb: 2 }}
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
        )}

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