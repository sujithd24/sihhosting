import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useAuth } from '../../contexts/AuthContext';
import { projectsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { PROJECT_STATUS, APPLICATION_STATUS } from '../../constants';

/**
 * Alumni Projects component
 * Allows alumni to create, manage projects and handle applications
 */
const AlumniProjects = () => {
  // State management
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load projects data on component mount
  useEffect(() => {
    loadProjects();
  }, []);

  // Load projects from API
  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getProjects({ alumniId: user?.id });
      setProjects(response.data.projects || []);
    } catch (error) {
      console.error('Error loading projects:', error);
      showNotification('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Handle create project
  const handleCreateProject = () => {
    setSelectedProject(null);
    setProjectDialogOpen(true);
  };

  // Handle edit project
  const handleEditProject = (project) => {
    setSelectedProject(project);
    setProjectDialogOpen(true);
  };

  // Handle delete project
  const handleDeleteProject = (project) => {
    setSelectedProject(project);
    setConfirmAction('delete');
    setConfirmDialogOpen(true);
  };

  // Handle approve application
  const handleApproveApplication = async (projectId, applicationId) => {
    try {
      await projectsAPI.approveApplication(projectId, applicationId);
      showNotification('Application approved successfully', 'success');
      loadProjects();
    } catch (error) {
      console.error('Error approving application:', error);
      showNotification('Failed to approve application', 'error');
    }
  };

  // Handle reject application
  const handleRejectApplication = async (projectId, applicationId) => {
    try {
      await projectsAPI.rejectApplication(projectId, applicationId);
      showNotification('Application rejected', 'info');
      loadProjects();
    } catch (error) {
      console.error('Error rejecting application:', error);
      showNotification('Failed to reject application', 'error');
    }
  };

  // Confirm action
  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'delete') {
        await projectsAPI.deleteProject(selectedProject.id);
        showNotification('Project deleted successfully', 'success');
      }
      
      setConfirmDialogOpen(false);
      setSelectedProject(null);
      setConfirmAction(null);
      loadProjects();
    } catch (error) {
      console.error('Error performing action:', error);
      showNotification('Failed to perform action', 'error');
    }
  };

  // Handle project dialog close
  const handleProjectDialogClose = () => {
    setProjectDialogOpen(false);
    setSelectedProject(null);
  };

  // Handle project dialog save
  const handleProjectDialogSave = async (projectData) => {
    try {
      if (selectedProject) {
        await projectsAPI.updateProject(selectedProject.id, projectData);
        showNotification('Project updated successfully', 'success');
      } else {
        await projectsAPI.createProject(projectData);
        showNotification('Project created successfully', 'success');
      }
      setProjectDialogOpen(false);
      setSelectedProject(null);
      loadProjects();
    } catch (error) {
      console.error('Error saving project:', error);
      showNotification('Failed to save project', 'error');
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case PROJECT_STATUS.OPEN:
        return 'success';
      case PROJECT_STATUS.IN_PROGRESS:
        return 'primary';
      case PROJECT_STATUS.COMPLETED:
        return 'default';
      case PROJECT_STATUS.CANCELLED:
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
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            My Projects
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateProject}
          >
            Create Project
          </Button>
        </Box>

        {/* Projects Grid */}
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} md={6} lg={4} key={project.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="div">
                      {project.title}
                    </Typography>
                    <Chip
                      label={project.status}
                      color={getStatusColor(project.status)}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {project.description}
                  </Typography>
                  
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="body2" color="text.secondary">
                      Applications: {project.applications?.length || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Deadline: {new Date(project.deadline).toLocaleDateString()}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" gap={1}>
                    <Tooltip title="View Details">
                      <IconButton size="small">
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Project">
                      <IconButton size="small" onClick={() => handleEditProject(project)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Project">
                      <IconButton 
                        size="small" 
                        onClick={() => handleDeleteProject(project)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Applications Section */}
        {projects.some(project => project.applications?.length > 0) && (
          <Box mt={4}>
            <Typography variant="h5" gutterBottom>
              Pending Applications
            </Typography>
            
            {projects.map((project) => (
              project.applications?.length > 0 && (
                <Card key={project.id} sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {project.title} - Applications
                    </Typography>
                    
                    <List>
                      {project.applications.map((application) => (
                        <ListItem key={application.id} divider>
                          <ListItemAvatar>
                            <Avatar>
                              <PersonIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={`${application.student.firstName} ${application.student.lastName}`}
                            secondary={
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  {application.student.email}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Applied: {new Date(application.appliedAt).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2">
                                  {application.message}
                                </Typography>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            <Box display="flex" gap={1}>
                              <Tooltip title="Approve">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() => handleApproveApplication(project.id, application.id)}
                                >
                                  <CheckCircleIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Reject">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleRejectApplication(project.id, application.id)}
                                >
                                  <CancelIcon />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              )
            ))}
          </Box>
        )}

        {/* Project Dialog */}
        <ProjectDialog
          open={projectDialogOpen}
          onClose={handleProjectDialogClose}
          onSave={handleProjectDialogSave}
          project={selectedProject}
        />

        {/* Confirm Dialog */}
        <ConfirmDialog
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          onConfirm={handleConfirmAction}
          title="Delete Project"
          message={`Are you sure you want to delete "${selectedProject?.title}"? This action cannot be undone.`}
          confirmText="Delete"
          type="error"
        />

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

/**
 * Project Dialog Component
 */
const ProjectDialog = ({ open, onClose, onSave, project }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    skills: '',
    deadline: new Date(),
    maxParticipants: '',
    status: PROJECT_STATUS.OPEN,
  });

  // Update form data when project changes
  React.useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        requirements: project.requirements || '',
        skills: project.skills || '',
        deadline: project.deadline ? new Date(project.deadline) : new Date(),
        maxParticipants: project.maxParticipants || '',
        status: project.status || PROJECT_STATUS.OPEN,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        requirements: '',
        skills: '',
        deadline: new Date(),
        maxParticipants: '',
        status: PROJECT_STATUS.OPEN,
      });
    }
  }, [project]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      deadline: date
    }));
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>
          {project ? 'Edit Project' : 'Create Project'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Project Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Requirements"
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="What are the requirements for this project?"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Required Skills"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="e.g., React, Node.js, Python"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Max Participants"
                name="maxParticipants"
                type="number"
                value={formData.maxParticipants}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <DateTimePicker
                label="Application Deadline"
                value={formData.deadline}
                onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value={PROJECT_STATUS.OPEN}>Open</MenuItem>
                  <MenuItem value={PROJECT_STATUS.IN_PROGRESS}>In Progress</MenuItem>
                  <MenuItem value={PROJECT_STATUS.COMPLETED}>Completed</MenuItem>
                  <MenuItem value={PROJECT_STATUS.CANCELLED}>Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {project ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default AlumniProjects;
