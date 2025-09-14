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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Work as WorkIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { freelancingAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Admin Freelancing Management component
 * Manages freelancing profiles and projects
 */
const AdminFreelancing = () => {
  const [loading, setLoading] = useState(true);
  const [freelancers, setFreelancers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load freelancing data
  useEffect(() => {
    loadFreelancingData();
  }, []);

  const loadFreelancingData = async () => {
    try {
      setLoading(true);
      // Mock data for freelancers
      const mockFreelancers = [
        {
          id: '1',
          name: 'Sarah Wilson',
          email: 'sarah@alumni.com',
          skills: ['React', 'Node.js', 'MongoDB'],
          hourlyRate: 75,
          experience: '5 years',
          status: 'active',
          completedProjects: 12,
          rating: 4.8,
          profileImage: null,
        },
        {
          id: '2',
          name: 'David Brown',
          email: 'david@alumni.com',
          skills: ['Python', 'Django', 'AWS'],
          hourlyRate: 90,
          experience: '7 years',
          status: 'active',
          completedProjects: 18,
          rating: 4.9,
          profileImage: null,
        },
        {
          id: '3',
          name: 'Lisa Davis',
          email: 'lisa@alumni.com',
          skills: ['UI/UX Design', 'Figma', 'Adobe Creative Suite'],
          hourlyRate: 60,
          experience: '4 years',
          status: 'inactive',
          completedProjects: 8,
          rating: 4.7,
          profileImage: null,
        },
      ];

      // Mock data for projects
      const mockProjects = [
        {
          id: '1',
          title: 'E-commerce Website Development',
          description: 'Full-stack e-commerce platform with React and Node.js',
          client: 'Tech Startup Inc.',
          freelancer: 'Sarah Wilson',
          budget: 5000,
          status: 'in_progress',
          startDate: new Date('2024-01-15'),
          deadline: new Date('2024-03-15'),
          category: 'Web Development',
        },
        {
          id: '2',
          title: 'Mobile App Design',
          description: 'UI/UX design for a mobile banking application',
          client: 'Finance Corp',
          freelancer: 'Lisa Davis',
          budget: 3000,
          status: 'completed',
          startDate: new Date('2024-01-01'),
          deadline: new Date('2024-02-01'),
          category: 'Design',
        },
        {
          id: '3',
          title: 'Data Analysis Dashboard',
          description: 'Python-based analytics dashboard for business intelligence',
          client: 'Analytics Ltd',
          freelancer: 'David Brown',
          budget: 4000,
          status: 'pending',
          startDate: new Date('2024-02-01'),
          deadline: new Date('2024-04-01'),
          category: 'Data Science',
        },
      ];

      setFreelancers(mockFreelancers);
      setProjects(mockProjects);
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

  const handleApproveFreelancer = (freelancer) => {
    setSelectedItem(freelancer);
    setConfirmAction('approve');
    setConfirmDialogOpen(true);
  };

  const handleSuspendFreelancer = (freelancer) => {
    setSelectedItem(freelancer);
    setConfirmAction('suspend');
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'approve') {
        setFreelancers(prev => 
          prev.map(f => 
            f.id === selectedItem.id 
              ? { ...f, status: 'active' }
              : f
          )
        );
        showNotification('Freelancer approved successfully', 'success');
      } else if (confirmAction === 'suspend') {
        setFreelancers(prev => 
          prev.map(f => 
            f.id === selectedItem.id 
              ? { ...f, status: 'inactive' }
              : f
          )
        );
        showNotification('Freelancer suspended', 'info');
      }
      setConfirmDialogOpen(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Error updating freelancer:', error);
      showNotification('Failed to update freelancer', 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getProjectStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'primary';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredFreelancers = freelancers.filter(freelancer => {
    const matchesSearch = freelancer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         freelancer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         freelancer.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || freelancer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.client.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || project.category.toLowerCase().includes(typeFilter.toLowerCase());
    return matchesSearch && matchesType;
  });

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="admin" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Freelancing Management
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadFreelancingData}
          >
            Refresh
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
                      Total Freelancers
                    </Typography>
                    <Typography variant="h4" component="div">
                      {freelancers.length}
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
                      Active Projects
                    </Typography>
                    <Typography variant="h4" component="div">
                      {projects.filter(p => p.status === 'in_progress').length}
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
                      Completed Projects
                    </Typography>
                    <Typography variant="h4" component="div">
                      {projects.filter(p => p.status === 'completed').length}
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
                      Total Revenue
                    </Typography>
                    <Typography variant="h4" component="div">
                      ${projects.reduce((sum, p) => sum + p.budget, 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <WorkIcon color="info" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search freelancers or projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    label="Category"
                  >
                    <MenuItem value="all">All Categories</MenuItem>
                    <MenuItem value="web development">Web Development</MenuItem>
                    <MenuItem value="design">Design</MenuItem>
                    <MenuItem value="data science">Data Science</MenuItem>
                    <MenuItem value="mobile">Mobile Development</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Freelancers Table */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Freelancers
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Freelancer</TableCell>
                    <TableCell>Skills</TableCell>
                    <TableCell>Rate</TableCell>
                    <TableCell>Experience</TableCell>
                    <TableCell>Projects</TableCell>
                    <TableCell>Rating</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredFreelancers.map((freelancer) => (
                    <TableRow key={freelancer.id}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {freelancer.name.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2">{freelancer.name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {freelancer.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                          {freelancer.skills.map((skill, index) => (
                            <Chip key={index} label={skill} size="small" />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell>${freelancer.hourlyRate}/hr</TableCell>
                      <TableCell>{freelancer.experience}</TableCell>
                      <TableCell>{freelancer.completedProjects}</TableCell>
                      <TableCell>{freelancer.rating}/5</TableCell>
                      <TableCell>
                        <Chip
                          label={freelancer.status}
                          color={getStatusColor(freelancer.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {freelancer.status === 'pending' && (
                          <Tooltip title="Approve">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApproveFreelancer(freelancer)}
                            >
                              <ApproveIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {freelancer.status === 'active' && (
                          <Tooltip title="Suspend">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleSuspendFreelancer(freelancer)}
                            >
                              <RejectIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Projects Table */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Projects
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Project</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell>Freelancer</TableCell>
                    <TableCell>Budget</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Deadline</TableCell>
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
                      <TableCell>{project.client}</TableCell>
                      <TableCell>{project.freelancer}</TableCell>
                      <TableCell>${project.budget.toLocaleString()}</TableCell>
                      <TableCell>{project.category}</TableCell>
                      <TableCell>
                        <Chip
                          label={project.status}
                          color={getProjectStatusColor(project.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {project.deadline.toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Confirm Dialog */}
        <ConfirmDialog
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          onConfirm={handleConfirmAction}
          title={`${confirmAction === 'approve' ? 'Approve' : 'Suspend'} Freelancer`}
          message={`Are you sure you want to ${confirmAction} this freelancer?`}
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

export default AdminFreelancing;
