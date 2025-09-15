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
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  LinearProgress,
  Avatar,
  Paper,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Work as WorkIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  VideoCall as VideoCallIcon,
  Chat as ChatIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { freelancingAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Freelancing component
 * Manage freelancing profile and projects
 */
const AlumniFreelancing = () => {
  // State management
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [inquiryDialogOpen, setInquiryDialogOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [profileData, setProfileData] = useState({});
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const [skillsInput, setSkillsInput] = useState('');

  // Load freelancing data
  useEffect(() => {
    loadFreelancingData();
  }, []);

  const loadFreelancingData = async () => {
    try {
      setLoading(true);
      
      // Load freelancing profile from API
      const profileResponse = await freelancingAPI.getFreelancerProfile();
      const profileData = profileResponse.data.freelancer || {};
      
      // Transform API data to match component expectations
      const transformedProfile = {
        id: profileData._id || '',
        isActive: profileData.status === 'active',
        title: profileData.title || '',
        description: profileData.description || '',
        skills: profileData.skills || [],
        hourlyRate: profileData.hourlyRate || 0,
        experience: profileData.experience || '',
        availability: profileData.availability || '',
        rating: profileData.rating || 0,
        completedProjects: profileData.completedProjects || 0,
        totalEarnings: profileData.totalEarnings || 0,
        responseTime: profileData.responseTime || '',
        languages: profileData.languages || [],
        timezone: profileData.timezone || '',
        portfolio: profileData.portfolio || [],
        certifications: profileData.certifications || [],
        education: profileData.education || '',
        location: profileData.location || '',
        joinedDate: profileData.createdAt ? new Date(profileData.createdAt) : null,
        lastActive: profileData.updatedAt ? new Date(profileData.updatedAt) : null
      };
      
      // Load freelancing projects from API
      try {
        const projectsResponse = await freelancingAPI.getFreelanceProjects();
        const projectsData = projectsResponse.data.projects || [];
        
        const transformedProjects = projectsData.map(project => ({
          id: project._id,
          title: project.title || '',
          client: project.client || '',
          description: project.description || '',
          budget: project.budget || 0,
          status: project.status || '',
          startDate: project.startDate ? new Date(project.startDate) : null,
          deadline: project.deadline ? new Date(project.deadline) : null,
          category: project.category || '',
          skills: project.skills || [],
          progress: project.progress || 0
        }));
        setProjects(transformedProjects);
      } catch (error) {
        console.log('No projects found, using empty array');
        setProjects([]);
      }
      
      // Load inquiries from API
      try {
        const inquiriesResponse = await freelancingAPI.getInquiries();
        const inquiriesData = inquiriesResponse.data.inquiries || [];
        
        const transformedInquiries = inquiriesData.map(inquiry => ({
          id: inquiry._id,
          clientName: inquiry.clientName || '',
          clientEmail: inquiry.clientEmail || '',
          projectTitle: inquiry.projectTitle || '',
          message: inquiry.message || '',
          budget: inquiry.budget || 0,
          timeline: inquiry.timeline || '',
          status: inquiry.status || '',
          receivedDate: inquiry.createdAt ? new Date(inquiry.createdAt) : null,
          skills: inquiry.skills || []
        }));
        setInquiries(transformedInquiries);
      } catch (error) {
        console.log('No inquiries found, using empty array');
        setInquiries([]);
      }

      setProfile(transformedProfile);
    } catch (error) {
      console.error('Error loading freelancing data:', error);
      if (error.response?.status === 404) {
        // No freelancer profile exists yet
        setProfile({
          id: '',
          isActive: false,
          title: '',
          description: '',
          skills: [],
          hourlyRate: 0,
          experience: '',
          availability: '',
          rating: 0,
          completedProjects: 0,
          totalEarnings: 0,
          responseTime: '',
          languages: [],
          timezone: '',
          portfolio: [],
          certifications: [],
          education: '',
          location: '',
          joinedDate: null,
          lastActive: null
        });
        setProjects([]);
        setInquiries([]);
        showNotification('No freelancer profile found. Create one to get started!', 'info');
      } else {
        showNotification('Failed to load freelancing data', 'error');
      }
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

  const handleEditProfile = () => {
    setProfileData({ ...profile });
    setSkillsInput('');
    setProfileDialogOpen(true);
  };

  const handleSaveProfile = async () => {
    try {
      // Normalize payload to avoid casting errors on backend
      const payload = {
        title: (profileData.title || '').trim(),
        description: (profileData.description || '').trim(),
        skills: Array.isArray(profileData.skills)
          ? profileData.skills
          : (profileData.skills || '').split(',').map(s => s.trim()).filter(Boolean),
        hourlyRate: Number(profileData.hourlyRate) || 0,
        experience: (profileData.experience || '').trim(),
        availability: profileData.availability || '',
        responseTime: (profileData.responseTime || '').trim(),
        languages: Array.isArray(profileData.languages)
          ? profileData.languages
          : (profileData.languages || []).filter(Boolean),
        timezone: profileData.timezone || ''
      };

      if (profile.id) {
        // Update existing profile
        const res = await freelancingAPI.updateFreelancerProfile(payload);
        setProfile({ ...profile, ...payload, id: res.data.freelancer?._id || profile.id });
        showNotification('Profile updated successfully!', 'success');
      } else {
        // Create new profile
        const response = await freelancingAPI.createFreelancerProfile(payload);
        setProfile({ ...payload, id: response.data.freelancer._id });
        showNotification('Profile created successfully!', 'success');
      }
      setProfileDialogOpen(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      showNotification('Failed to save profile', 'error');
    }
  };

  // Skills chip input helpers
  const handleSkillsInputChange = (e) => {
    setSkillsInput(e.target.value);
  };

  const commitSkillToken = () => {
    const token = skillsInput.trim().replace(/,$/, '');
    if (!token) return;
    setProfileData(prev => ({
      ...prev,
      skills: Array.from(new Set([...(prev.skills || []), token]))
    }));
    setSkillsInput('');
  };

  const handleSkillsKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitSkillToken();
    }
    if (e.key === 'Backspace' && !skillsInput && (profileData.skills?.length || 0) > 0) {
      // Remove last chip when input is empty
      setProfileData(prev => ({ ...prev, skills: prev.skills.slice(0, -1) }));
    }
  };

  const handleRemoveSkill = (index) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const handleViewInquiry = (inquiry) => {
    setSelectedInquiry(inquiry);
    setInquiryDialogOpen(true);
  };

  const handleRespondToInquiry = async (inquiryId, response) => {
    try {
      // In a real app, this would send response via API
      setInquiries(prev =>
        prev.map(inquiry =>
          inquiry.id === inquiryId
            ? { ...inquiry, status: 'responded' }
            : inquiry
        )
      );
      showNotification('Response sent successfully!', 'success');
      setInquiryDialogOpen(false);
    } catch (error) {
      console.error('Error responding to inquiry:', error);
      showNotification('Failed to send response', 'error');
    }
  };

  const handleToggleAvailability = async () => {
    try {
      const newActive = !profile.isActive;
      const res = await freelancingAPI.setAvailability(newActive);
      setProfile(prev => ({ ...prev, isActive: newActive, status: newActive ? 'active' : 'inactive' }));
      showNotification(newActive ? 'Profile activated' : 'Profile deactivated', 'success');
    } catch (error) {
      console.error('Error toggling availability:', error);
      showNotification('Failed to update availability', 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'in_progress':
        return 'primary';
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getInquiryStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'responded':
        return 'success';
      case 'declined':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <Sidebar open={true} userRole="alumni" />

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Freelancing
          </Typography>
          <Box display="flex" gap={1}>
            {profile?.id ? (
              <>
                <FormControlLabel
                  control={
                    <Switch
                      checked={profile?.isActive || false}
                      onChange={handleToggleAvailability}
                    />
                  }
                  label="Available for Work"
                />
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={handleEditProfile}
                >
                  Edit Profile
                </Button>
              </>
            ) : (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleEditProfile}
                color="primary"
              >
                Create Profile
              </Button>
            )}
          </Box>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Welcome Message for New Users */}
        {!profile?.id && !loading && (
          <Card sx={{ mb: 4 }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <WorkIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Welcome to Freelancing!
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Create your freelancer profile to start connecting with clients and showcasing your skills.
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<AddIcon />}
                onClick={handleEditProfile}
                sx={{ mt: 2 }}
              >
                Create Your Profile
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Profile Overview */}
        {profile?.id && (
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 56, height: 56 }}>
                      <WorkIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">{profile.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {profile.experience} • {profile.availability}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" paragraph>
                    {profile.description}
                  </Typography>
                  <Box display="flex" gap={1} mb={2}>
                    <Chip
                      label={`$${profile.hourlyRate}/hr`}
                      color="primary"
                      size="small"
                    />
                    <Chip
                      label={`${profile.rating}/5`}
                      color="secondary"
                      size="small"
                    />
                    <Chip
                      label={profile.responseTime}
                      size="small"
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      Completed Projects
                    </Typography>
                    <Typography variant="body2">{profile.completedProjects}</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Total Earnings
                    </Typography>
                    <Typography variant="body2">${(profile.totalEarnings ?? 0).toLocaleString()}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Skills & Expertise
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                    {profile.skills.map((skill, index) => (
                      <Chip key={index} label={skill} size="small" />
                    ))}
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Languages: {profile.languages.join(', ')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Timezone: {profile.timezone}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Portfolio
                  </Typography>
                  {profile.portfolio.map((item, index) => (
                    <Box key={index} mb={1}>
                      <Typography variant="body2" fontWeight="bold">
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.description}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        <Grid container spacing={3}>
          {/* Active Projects */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Active Projects
                </Typography>
                <List>
                  {projects.map((project, index) => (
                    <React.Fragment key={project.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <WorkIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={project.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {project.client} • ${(project.budget ?? 0).toLocaleString()}
                              </Typography>
                              <Box display="flex" alignItems="center" gap={1} mt={1}>
                                <Chip
                                  label={project.status}
                                  size="small"
                                  color={getStatusColor(project.status)}
                                />
                                <Typography variant="caption">
                                  {project.progress}% complete
                                </Typography>
                              </Box>
                            </Box>
                          }
                        />
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton size="small">
                              <WorkIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Video Call">
                            <IconButton size="small">
                              <VideoCallIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </ListItem>
                      {index < projects.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Project Inquiries */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Project Inquiries
                </Typography>
                <List>
                  {inquiries.map((inquiry, index) => (
                    <React.Fragment key={inquiry.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'secondary.main' }}>
                            <PersonIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={inquiry.projectTitle}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {inquiry.clientName} • ${(inquiry.budget ?? 0).toLocaleString()}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {inquiry.timeline} • {inquiry.receivedDate ? inquiry.receivedDate.toLocaleDateString() : ''}
                              </Typography>
                              <Box display="flex" alignItems="center" gap={1} mt={1}>
                                <Chip
                                  label={inquiry.status}
                                  size="small"
                                  color={getInquiryStatusColor(inquiry.status)}
                                />
                              </Box>
                            </Box>
                          }
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleViewInquiry(inquiry)}
                        >
                          <ChatIcon />
                        </IconButton>
                      </ListItem>
                      {index < inquiries.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Profile Edit Dialog */}
        <Dialog
          open={profileDialogOpen}
          onClose={() => setProfileDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Edit Freelancing Profile
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Professional Title"
                  value={profileData.title || ''}
                  onChange={(e) => setProfileData(prev => ({ ...prev, title: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={profileData.description || ''}
                  onChange={(e) => setProfileData(prev => ({ ...prev, description: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Hourly Rate ($)"
                  type="number"
                  value={profileData.hourlyRate || ''}
                  onChange={(e) => setProfileData(prev => ({ ...prev, hourlyRate: parseInt(e.target.value) }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Experience"
                  value={profileData.experience || ''}
                  onChange={(e) => setProfileData(prev => ({ ...prev, experience: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Add Skill"
                  value={skillsInput}
                  onChange={handleSkillsInputChange}
                  onKeyDown={handleSkillsKeyDown}
                  placeholder="Type a skill and press Enter or ,"
                  helperText="Press Enter or comma to add. Backspace removes last."
                />
                <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {(profileData.skills || []).map((skill, index) => (
                    <Chip
                      key={`${skill}-${index}`}
                      label={skill}
                      onDelete={() => handleRemoveSkill(index)}
                      size="small"
                    />
                  ))}
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Availability</InputLabel>
                  <Select
                    value={profileData.availability || ''}
                    onChange={(e) => setProfileData(prev => ({ ...prev, availability: e.target.value }))}
                    label="Availability"
                  >
                    <MenuItem value="Full-time">Full-time</MenuItem>
                    <MenuItem value="Part-time">Part-time</MenuItem>
                    <MenuItem value="Project-based">Project-based</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Response Time"
                  value={profileData.responseTime || ''}
                  onChange={(e) => setProfileData(prev => ({ ...prev, responseTime: e.target.value }))}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleSaveProfile}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>

        {/* Inquiry Response Dialog */}
        <Dialog
          open={inquiryDialogOpen}
          onClose={() => setInquiryDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Project Inquiry: {selectedInquiry?.projectTitle}
          </DialogTitle>
          <DialogContent>
            {selectedInquiry && (
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  From: {selectedInquiry.clientName} ({selectedInquiry.clientEmail})
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Budget: ${selectedInquiry.budget.toLocaleString()} • Timeline: {selectedInquiry.timeline}
                </Typography>
                <Typography variant="body2" paragraph sx={{ mt: 2 }}>
                  {selectedInquiry.message}
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                  {selectedInquiry.skills.map((skill, index) => (
                    <Chip key={index} label={skill} size="small" />
                  ))}
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setInquiryDialogOpen(false)}>Close</Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => handleRespondToInquiry(selectedInquiry?.id, 'decline')}
            >
              Decline
            </Button>
            <Button
              variant="contained"
              onClick={() => handleRespondToInquiry(selectedInquiry?.id, 'accept')}
            >
              Respond
            </Button>
          </DialogActions>
        </Dialog>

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

export default AlumniFreelancing;