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

  // Load freelancing data
  useEffect(() => {
    loadFreelancingData();
  }, []);

  const loadFreelancingData = async () => {
    try {
      setLoading(true);
      // Mock data for freelancing profile
      const mockProfile = {
        id: '1',
        isActive: true,
        title: 'Senior Full-Stack Developer',
        description: 'Experienced developer specializing in React, Node.js, and cloud technologies. Available for mentoring and project collaboration.',
        skills: ['React', 'Node.js', 'MongoDB', 'AWS', 'TypeScript', 'Docker'],
        hourlyRate: 75,
        experience: '5+ years',
        availability: 'Part-time',
        rating: 4.8,
        completedProjects: 12,
        totalEarnings: 15000,
        responseTime: 'Within 2 hours',
        languages: ['English', 'Spanish'],
        timezone: 'PST',
        portfolio: [
          {
            title: 'E-commerce Platform',
            description: 'Full-stack e-commerce solution with React and Node.js',
            url: 'https://example.com/project1',
            image: null
          },
          {
            title: 'Mobile App Backend',
            description: 'Scalable API for mobile application',
            url: 'https://example.com/project2',
            image: null
          }
        ]
      };

      const mockProjects = [
        {
          id: '1',
          title: 'E-commerce Website Development',
          client: 'Tech Startup Inc.',
          description: 'Build a full-stack e-commerce platform',
          budget: 5000,
          status: 'in_progress',
          startDate: new Date('2024-01-15'),
          deadline: new Date('2024-03-15'),
          category: 'Web Development',
          skills: ['React', 'Node.js', 'MongoDB'],
          progress: 65
        },
        {
          id: '2',
          title: 'Mobile App Backend API',
          client: 'Mobile Corp',
          description: 'Develop RESTful API for mobile application',
          budget: 3000,
          status: 'completed',
          startDate: new Date('2023-12-01'),
          deadline: new Date('2024-01-31'),
          category: 'Backend Development',
          skills: ['Node.js', 'Express', 'MongoDB'],
          progress: 100
        }
      ];

      const mockInquiries = [
        {
          id: '1',
          clientName: 'John Smith',
          clientEmail: 'john@company.com',
          projectTitle: 'Data Visualization Dashboard',
          message: 'Hi! I\'m looking for someone to help build a React dashboard for data visualization. Are you available?',
          budget: 4000,
          timeline: '2 months',
          status: 'pending',
          receivedDate: new Date('2024-02-10'),
          skills: ['React', 'D3.js', 'Data Visualization']
        },
        {
          id: '2',
          clientName: 'Sarah Johnson',
          clientEmail: 'sarah@startup.com',
          projectTitle: 'API Integration',
          message: 'We need help integrating third-party APIs into our existing system. Can you help?',
          budget: 2500,
          timeline: '1 month',
          status: 'responded',
          receivedDate: new Date('2024-02-08'),
          skills: ['Node.js', 'API Integration', 'REST']
        }
      ];

      setProfile(mockProfile);
      setProjects(mockProjects);
      setInquiries(mockInquiries);
    } catch (error) {
      console.error('Error loading freelancing data:', error);
      showNotification('Failed to load freelancing data', 'error');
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
    setProfileDialogOpen(true);
  };

  const handleSaveProfile = async () => {
    try {
      // In a real app, this would update via API
      setProfile({ ...profileData });
      setProfileDialogOpen(false);
      showNotification('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error saving profile:', error);
      showNotification('Failed to save profile', 'error');
    }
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
      setProfile(prev => ({ ...prev, isActive: !prev.isActive }));
      showNotification(
        profile.isActive ? 'Profile deactivated' : 'Profile activated',
        'info'
      );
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
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Freelancing
          </Typography>
          <Box display="flex" gap={1}>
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
          </Box>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Profile Overview */}
        {profile && (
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
                    <Typography variant="body2">${profile.totalEarnings.toLocaleString()}</Typography>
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
                                {project.client} • ${project.budget.toLocaleString()}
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
                                {inquiry.clientName} • ${inquiry.budget.toLocaleString()}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {inquiry.timeline} • {inquiry.receivedDate.toLocaleDateString()}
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
                  label="Skills (comma-separated)"
                  value={profileData.skills?.join(', ') || ''}
                  onChange={(e) => {
                    const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
                    setProfileData(prev => ({ ...prev, skills }));
                  }}
                  placeholder="React, Node.js, MongoDB"
                />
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