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
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Projects component
 * Allows alumni to create and manage projects for students
 */
const AlumniProjects = () => {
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
    loadProjects();
    loadApplications();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      // Mock data for projects
      const mockProjects = [
        {
          id: '1',
          title: 'E-commerce Website Development',
          description: 'Build a full-stack e-commerce platform using React and Node.js',
          requirements: 'Experience with React, Node.js, MongoDB, and payment integration',
          skills: ['React', 'Node.js', 'MongoDB', 'Stripe API'],
          duration: '3 months',
          budget: 2000,
          deadline: new Date('2024-04-15'),
          maxParticipants: 2,
          category: 'Web Development',
          status: 'active',
          applications: 5,
          createdAt: new Date('2024-01-15'),
        },
        {
          id: '2',
          title: 'Mobile App UI/UX Design',
          description: 'Design user interface and user experience for a mobile banking app',
          requirements: 'Proficiency in Figma, Adobe XD, and mobile design principles',
          skills: ['UI/UX Design', 'Figma', 'Adobe XD', 'Mobile Design'],
          duration: '2 months',
          budget: 1500,
          deadline: new Date('2024-03-30'),
          maxParticipants: 1,
          category: 'Design',
          status: 'completed',
          applications: 8,
          createdAt: new Date('2024-01-10'),
        },
        {
          id: '3',
          title: 'Data Analysis Dashboard',
          description: 'Create a Python-based analytics dashboard for business intelligence',
          requirements: 'Python, Pandas, Matplotlib, and data visualization skills',
          skills: ['Python', 'Pandas', 'Matplotlib', 'Data Analysis'],
          duration: '1.5 months',
          budget: 1200,
          deadline: new Date('2024-03-15'),
          maxParticipants: 1,
          category: 'Data Science',
          status: 'active',
          applications: 3,
          createdAt: new Date('2024-01-20'),
        },
      ];
      setProjects(mockProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      showNotification('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    try {
      // Mock data for applications
      const mockApplications = [
        {
          id: '1',
          projectId: '1',
          studentName: 'John Doe',
          studentEmail: 'john@student.com',
          studentSkills: ['React', 'Node.js', 'JavaScript'],
          coverLetter: 'I have 2 years of experience with React and Node.js...',
          status: 'pending',
          appliedDate: new Date('2024-01-20'),
        },
        {
          id: '2',
          projectId: '1',
          studentName: 'Jane Smith',
          studentEmail: 'jane@student.com',
          studentSkills: ['React', 'MongoDB', 'Express'],
          coverLetter: 'I am passionate about web development and have worked on similar projects...',
          status: 'approved',
          appliedDate: new Date('2024-01-18'),
        },
        {
          id: '3',
          projectId: '2',
          studentName: 'Mike Johnson',
          studentEmail: 'mike@student.com',
          studentSkills: ['Figma', 'UI/UX Design', 'Adobe XD'],
          coverLetter: 'I specialize in mobile app design and have a strong portfolio...',
          status: 'rejected',
          appliedDate: new Date('2024-01-15'),
        },
      ];
      setApplications(mockApplications);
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

  const handleDeleteProject = (project) => {
    setSelectedProject(project);
    setConfirmAction('delete');
    setConfirmDialogOpen(true);
  };

  const handleSaveProject = async () => {
    try {
      setLoading(true);
      if (selectedProject) {
        // Update existing project
        setProjects(prev => 
          prev.map(p => 
            p.id === selectedProject.id 
              ? { ...p, ...projectData }
              : p
          )
        );
        showNotification('Project updated successfully', 'success');
      } else {
        // Create new project
        const newProject = {
          id: Date.now().toString(),
          ...projectData,
          status: 'active',
          applications: 0,
          createdAt: new Date(),
        };
        setProjects(prev => [newProject, ...prev]);
        showNotification('Project created successfully', 'success');
      }
      setProjectDialogOpen(false);
      setSelectedProject(null);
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
        setProjects(prev => prev.filter(p => p.id !== selectedProject.id));
        showNotification('Project deleted successfully', 'success');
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
                          <IconButton size="small">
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