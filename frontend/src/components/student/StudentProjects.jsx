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
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Send as SendIcon,
  Visibility as ViewIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import { projectsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Student Projects component
 * Allows students to browse and apply for alumni projects
 */
const StudentProjects = () => {
  // State management
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    skills: '',
    experience: '',
  });
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load projects data
  useEffect(() => {
    loadProjects();
    loadMyApplications();
  }, []);

  // Apply filters when search terms change
  useEffect(() => {
    applyFilters();
  }, [projects, searchTerm, categoryFilter, statusFilter]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getProjects({ 
        status: 'open',
        limit: 50
      });
      setProjects(response.data.projects || []);
    } catch (error) {
      console.error('Error loading projects:', error);
      showNotification('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyApplications = async () => {
    try {
      // Mock data for now - in real app, this would fetch from API
      const mockApplications = [
        {
          id: '1',
          projectId: '1',
          projectTitle: 'E-commerce Website Development',
          status: 'pending',
          appliedDate: new Date('2024-01-20'),
          coverLetter: 'I have 2 years of experience with React and Node.js...',
        },
        {
          id: '2',
          projectId: '2',
          projectTitle: 'Mobile App UI/UX Design',
          status: 'approved',
          appliedDate: new Date('2024-01-18'),
          coverLetter: 'I specialize in mobile app design and have a strong portfolio...',
        },
        {
          id: '3',
          projectId: '3',
          projectTitle: 'Data Analysis Dashboard',
          status: 'rejected',
          appliedDate: new Date('2024-01-15'),
          coverLetter: 'I have experience with Python and data visualization...',
        },
      ];
      setMyApplications(mockApplications);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...projects];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(project => 
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Category filter
    if (categoryFilter) {
      filtered = filtered.filter(project => project.category === categoryFilter);
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(project => project.status === statusFilter);
    }

    setFilteredProjects(filtered);
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleViewProject = (project) => {
    setSelectedProject(project);
    setProjectDialogOpen(true);
  };

  const handleApplyProject = (project) => {
    setSelectedProject(project);
    setApplicationData({
      coverLetter: '',
      skills: '',
      experience: '',
    });
    setApplicationDialogOpen(true);
  };

  const handleSubmitApplication = async () => {
    try {
      await projectsAPI.applyForProject(selectedProject.id, applicationData);
      showNotification('Application submitted successfully!', 'success');
      setApplicationDialogOpen(false);
      loadMyApplications();
    } catch (error) {
      console.error('Error submitting application:', error);
      showNotification('Failed to submit application', 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getProjectStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'success';
      case 'in_progress':
        return 'primary';
      case 'completed':
        return 'default';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getUniqueCategories = () => {
    const categories = [...new Set(projects.map(project => project.category).filter(Boolean))];
    return categories.sort();
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Available Projects
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {filteredProjects.length} projects available
          </Typography>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search projects by title, description, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    label="Category"
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {getUniqueCategories().map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                  >
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value="open">Open</MenuItem>
                    <MenuItem value="in_progress">In Progress</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSearchTerm('');
                    setCategoryFilter('');
                    setStatusFilter('');
                  }}
                  fullWidth
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {/* Available Projects */}
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Available Projects
            </Typography>
            <Grid container spacing={2}>
              {filteredProjects.map((project) => (
                <Grid item xs={12} key={project.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box flexGrow={1}>
                          <Typography variant="h6" gutterBottom>
                            {project.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {project.description}
                          </Typography>
                          <Box display="flex" gap={1} mb={2}>
                            <Chip label={project.category} size="small" />
                            <Chip 
                              label={project.status} 
                              size="small" 
                              color={getProjectStatusColor(project.status)}
                            />
                            <Chip label={`$${project.budget}`} size="small" variant="outlined" />
                            <Chip label={project.duration} size="small" variant="outlined" />
                          </Box>
                          {project.skills && project.skills.length > 0 && (
                            <Box mb={2}>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Required Skills:
                              </Typography>
                              <Box display="flex" flexWrap="wrap" gap={0.5}>
                                {project.skills.map((skill, index) => (
                                  <Chip key={index} label={skill} size="small" variant="outlined" />
                                ))}
                              </Box>
                            </Box>
                          )}
                        </Box>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton onClick={() => handleViewProject(project)}>
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Button
                            variant="contained"
                            startIcon={<SendIcon />}
                            onClick={() => handleApplyProject(project)}
                            disabled={project.status !== 'open'}
                          >
                            Apply
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {filteredProjects.length === 0 && !loading && (
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No projects found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try adjusting your search criteria or filters
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Grid>

          {/* My Applications */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  My Applications
                </Typography>
                <List>
                  {myApplications.map((application, index) => (
                    <React.Fragment key={application.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <AssignmentIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={application.projectTitle}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Applied: {application.appliedDate.toLocaleDateString()}
                              </Typography>
                              <Chip
                                label={application.status}
                                size="small"
                                color={getStatusColor(application.status)}
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < myApplications.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
                {myApplications.length === 0 && (
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    No applications yet
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Project Details Dialog */}
        <Dialog
          open={projectDialogOpen}
          onClose={() => setProjectDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedProject?.title}
          </DialogTitle>
          <DialogContent>
            {selectedProject && (
              <Box>
                <Typography variant="body1" paragraph>
                  {selectedProject.description}
                </Typography>
                
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Category
                    </Typography>
                    <Typography variant="body2">{selectedProject.category}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Budget
                    </Typography>
                    <Typography variant="body2">${selectedProject.budget}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Duration
                    </Typography>
                    <Typography variant="body2">{selectedProject.duration}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Max Participants
                    </Typography>
                    <Typography variant="body2">{selectedProject.maxParticipants}</Typography>
                  </Grid>
                </Grid>

                {selectedProject.requirements && (
                  <Box mb={2}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Requirements
                    </Typography>
                    <Typography variant="body2">{selectedProject.requirements}</Typography>
                  </Box>
                )}

                {selectedProject.skills && selectedProject.skills.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Required Skills
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {selectedProject.skills.map((skill, index) => (
                        <Chip key={index} label={skill} size="small" />
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProjectDialogOpen(false)}>Close</Button>
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={() => {
                setProjectDialogOpen(false);
                handleApplyProject(selectedProject);
              }}
            >
              Apply Now
            </Button>
          </DialogActions>
        </Dialog>

        {/* Application Dialog */}
        <Dialog
          open={applicationDialogOpen}
          onClose={() => setApplicationDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Apply for {selectedProject?.title}
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Cover Letter"
              multiline
              rows={4}
              value={applicationData.coverLetter}
              onChange={(e) => setApplicationData(prev => ({ ...prev, coverLetter: e.target.value }))}
              placeholder="Tell us why you're interested in this project and what you can bring to it..."
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Relevant Skills"
              value={applicationData.skills}
              onChange={(e) => setApplicationData(prev => ({ ...prev, skills: e.target.value }))}
              placeholder="List your relevant skills separated by commas"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Previous Experience"
              multiline
              rows={3}
              value={applicationData.experience}
              onChange={(e) => setApplicationData(prev => ({ ...prev, experience: e.target.value }))}
              placeholder="Describe any relevant projects or experience you have..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setApplicationDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={handleSubmitApplication}
            >
              Submit Application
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

export default StudentProjects;
