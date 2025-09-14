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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Work as WorkIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { projectsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Projects component
 * Allows alumni to create and manage projects for students
 */
const AlumniProjects = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Project form data
  const [projectData, setProjectData] = useState({
    title: '',
    description: '',
    requirements: '',
    skills: [],
    duration: '',
    budget: '',
    deadline: new Date(),
    maxParticipants: 1,
    category: '',
  });

  // Load projects data
  useEffect(() => {
    if (user) {
      loadProjects();
      loadApplications();
    }
  }, [user]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      
      // Load projects from API
      const response = await projectsAPI.getProjects({ limit: 20 });
      const projectsData = response.data.projects || [];
      
      // Filter projects to show only those created by the current user
      const userProjects = projectsData.filter(project => 
        project.createdBy && project.createdBy._id === user?.id
      );
      
      // Transform API data to match component expectations
      const transformedProjects = userProjects.map(project => ({
        id: project._id,
        title: project.title,
        description: project.description || '',
        requirements: project.requirements || '',
        skills: project.skills || [],
        duration: project.duration || '',
        budget: project.budget || 0,
        deadline: project.deadline ? new Date(project.deadline) : null,
        maxParticipants: project.maxParticipants || 0,
        category: project.category || '',
        status: project.status || '',
        applications: project.applications || 0,
        createdAt: project.createdAt ? new Date(project.createdAt) : null,
      }));
      
      setProjects(transformedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      showNotification('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    try {
      // Load applications from API
      const response = await projectsAPI.getProjectApplications();
      const applicationsData = response.data.applications || [];
      
      // Transform API data to match component expectations
      const transformedApplications = applicationsData.map(application => ({
        id: application._id,
        projectId: application.project,
        studentName: application.student ? `${application.student.firstName} ${application.student.lastName}` : '',
        studentEmail: application.student ? application.student.email : '',
        studentSkills: application.student ? application.student.skills || [] : [],
        coverLetter: application.coverLetter || '',
        status: application.status || '',
        appliedDate: application.createdAt ? new Date(application.createdAt) : null,
      }));
      
      setApplications(transformedApplications);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleCreateProject = () => {
    console.log('Create project button clicked'); // Debug log
    setSelectedProject(null);
    setProjectData({
      title: '',
      description: '',
      requirements: '',
      skills: [],
      duration: '',
      budget: '',
      deadline: new Date(),
      maxParticipants: 1,
      category: '',
    });
    setProjectDialogOpen(true);
  };

  const handleEditProject = (project) => {
    setSelectedProject(project);
    setProjectData({
      title: project.title,
      description: project.description,
      requirements: project.requirements,
      skills: project.skills,
      duration: project.duration,
      budget: project.budget,
      deadline: project.deadline,
      maxParticipants: project.maxParticipants,
      category: project.category,
    });
    setProjectDialogOpen(true);
  };

  const handleViewApplications = (project) => {
    // Filter applications for this specific project
    const projectApplications = applications.filter(app => app.projectId === project.id);
    
    // Show applications in a dialog or navigate to applications view
    if (projectApplications.length === 0) {
      showNotification('No applications found for this project', 'info');
    } else {
      // You can implement a dialog to show applications or navigate to a dedicated view
      showNotification(`Found ${projectApplications.length} application(s) for this project`, 'info');
      // For now, we'll just show a notification. In a real app, you might want to open a dialog
      // or navigate to a dedicated applications page
    }
  };

  const handleDeleteProject = (project) => {
    setSelectedProject(project);
    setConfirmAction('delete');
    setConfirmDialogOpen(true);
  };

  const handleSaveProject = async () => {
    try {
      setLoading(true);
      
      // Validate required fields
      if (!projectData.title.trim()) {
        showNotification('Project title is required', 'error');
        return;
      }
      if (!projectData.description.trim()) {
        showNotification('Project description is required', 'error');
        return;
      }
      if (!projectData.category) {
        showNotification('Project category is required', 'error');
        return;
      }

      if (selectedProject) {
        // Update existing project
        console.log('Updating project:', selectedProject.id, projectData);
        await projectsAPI.updateProject(selectedProject.id, projectData);
        showNotification('Project updated successfully', 'success');
      } else {
        // Create new project
        const projectPayload = {
          title: projectData.title.trim(),
          description: projectData.description.trim(),
          requirements: projectData.requirements.trim(),
          skills: projectData.skills,
          duration: projectData.duration.trim(),
          budget: parseFloat(projectData.budget) || 0,
          deadline: projectData.deadline,
          maxParticipants: parseInt(projectData.maxParticipants) || 1,
          category: projectData.category,
          status: 'active'
        };
        
        console.log('Creating project with data:', projectPayload);
        await projectsAPI.createProject(projectPayload);
        showNotification('Project created successfully', 'success');
      }
      
      setProjectDialogOpen(false);
      setSelectedProject(null);
      loadProjects(); // Reload projects from API
    } catch (error) {
      console.error('Error saving project:', error);
      showNotification('Failed to save project', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveApplication = (application) => {
    setSelectedProject(application);
    setConfirmAction('approve');
    setConfirmDialogOpen(true);
  };

  const handleRejectApplication = (application) => {
    setSelectedProject(application);
    setConfirmAction('reject');
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'approve') {
        setApplications(prev => 
          prev.map(a => 
            a.id === selectedProject.id 
              ? { ...a, status: 'approved' }
              : a
          )
        );
        showNotification('Application approved', 'success');
      } else if (confirmAction === 'reject') {
        setApplications(prev => 
          prev.map(a => 
            a.id === selectedProject.id 
              ? { ...a, status: 'rejected' }
              : a
          )
        );
        showNotification('Application rejected', 'info');
      } else if (confirmAction === 'delete') {
        console.log('Deleting project:', selectedProject.id);
        await projectsAPI.deleteProject(selectedProject.id);
        showNotification('Project deleted successfully', 'success');
        loadProjects(); // Reload projects from API
      }
      setConfirmDialogOpen(false);
      setSelectedProject(null);
    } catch (error) {
      console.error('Error updating:', error);
      showNotification('Failed to update', 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'completed':
        return 'primary';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getApplicationStatusColor = (status) => {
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

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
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

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Summary Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Projects
                    </Typography>
                    <Typography variant="h4" component="div">
                      {projects.length}
                    </Typography>
                  </Box>
                  <WorkIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Active Projects
                    </Typography>
                    <Typography variant="h4" component="div">
                      {projects.filter(p => p.status === 'active').length}
                    </Typography>
                  </Box>
                  <WorkIcon color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Applications
                    </Typography>
                    <Typography variant="h4" component="div">
                      {applications.length}
                    </Typography>
                  </Box>
                  <PersonIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Pending Applications
                    </Typography>
                    <Typography variant="h4" component="div">
                      {applications.filter(a => a.status === 'pending').length}
                    </Typography>
                  </Box>
                  <ScheduleIcon color="warning" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Projects Table */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              My Projects
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Project</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Budget</TableCell>
                    <TableCell>Applications</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Deadline</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProjects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2">{project.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {project.description}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{project.category}</TableCell>
                      <TableCell>${project.budget.toLocaleString()}</TableCell>
                      <TableCell>{project.applications}</TableCell>
                      <TableCell>
                        <Chip
                          label={project.status}
                          color={getStatusColor(project.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {project.deadline.toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Tooltip title="View Applications">
                          <IconButton 
                            size="small"
                            onClick={() => handleViewApplications(project)}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEditProject(project)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteProject(project)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Recent Applications */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Applications
            </Typography>
            <List>
              {applications.slice(0, 5).map((application, index) => (
                <React.Fragment key={application.id}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {application.studentName.charAt(0)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={application.studentName}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {application.studentEmail}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Skills: {application.studentSkills.join(', ')}
                          </Typography>
                        </Box>
                      }
                    />
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip
                        label={application.status}
                        color={getApplicationStatusColor(application.status)}
                        size="small"
                      />
                      {application.status === 'pending' && (
                        <>
                          <Tooltip title="Approve">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApproveApplication(application)}
                            >
                              <ApproveIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRejectApplication(application)}
                            >
                              <RejectIcon />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </ListItem>
                  {index < applications.slice(0, 5).length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>

        {/* Project Dialog */}
        <Dialog
          open={projectDialogOpen}
          onClose={() => setProjectDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedProject ? 'Edit Project' : 'Create New Project'}
          </DialogTitle>
          <DialogContent>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Project Title"
                    value={projectData.title}
                    onChange={(e) => setProjectData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={projectData.description}
                    onChange={(e) => setProjectData(prev => ({ ...prev, description: e.target.value }))}
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Requirements"
                    value={projectData.requirements}
                    onChange={(e) => setProjectData(prev => ({ ...prev, requirements: e.target.value }))}
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Skills Required (comma-separated)"
                    value={projectData.skills.join(', ')}
                    onChange={(e) => {
                      const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
                      setProjectData(prev => ({ ...prev, skills }));
                    }}
                    placeholder="React, Node.js, MongoDB"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={projectData.category}
                      onChange={(e) => setProjectData(prev => ({ ...prev, category: e.target.value }))}
                      label="Category"
                    >
                      <MenuItem value="Web Development">Web Development</MenuItem>
                      <MenuItem value="Mobile Development">Mobile Development</MenuItem>
                      <MenuItem value="Design">Design</MenuItem>
                      <MenuItem value="Data Science">Data Science</MenuItem>
                      <MenuItem value="Machine Learning">Machine Learning</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Duration"
                    value={projectData.duration}
                    onChange={(e) => setProjectData(prev => ({ ...prev, duration: e.target.value }))}
                    placeholder="e.g., 2 months, 6 weeks"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Budget ($)"
                    type="number"
                    value={projectData.budget}
                    onChange={(e) => setProjectData(prev => ({ ...prev, budget: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Max Participants"
                    type="number"
                    value={projectData.maxParticipants}
                    onChange={(e) => setProjectData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DateTimePicker
                    label="Deadline"
                    value={projectData.deadline}
                    onChange={(date) => setProjectData(prev => ({ ...prev, deadline: date }))}
                    renderInput={(params) => <TextField {...params} fullWidth />}
                  />
                </Grid>
              </Grid>
            </LocalizationProvider>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProjectDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveProject} variant="contained">
              {selectedProject ? 'Update' : 'Create'} Project
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirm Dialog */}
        <ConfirmDialog
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          onConfirm={handleConfirmAction}
          title={`${confirmAction === 'delete' ? 'Delete Project' : confirmAction === 'approve' ? 'Approve Application' : 'Reject Application'}`}
          message={`Are you sure you want to ${confirmAction} this ${confirmAction === 'delete' ? 'project' : 'application'}?`}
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

export default AlumniProjects;