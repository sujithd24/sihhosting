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
  School as SchoolIcon,
} from '@mui/icons-material';
import { scholarshipsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Admin Scholarships Management component
 * Manages scholarship applications and alumni contributions
 */
const AdminScholarships = () => {
  const [loading, setLoading] = useState(true);
  const [scholarships, setScholarships] = useState([]);
  const [alumniContributions, setAlumniContributions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [scholarshipDialogOpen, setScholarshipDialogOpen] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load scholarships data
  useEffect(() => {
    loadScholarships();
    loadAlumniContributions();
  }, []);

  const loadScholarships = async () => {
    try {
      setLoading(true);
      // Mock data for now
      const mockScholarships = [
        {
          id: '1',
          studentName: 'John Doe',
          studentEmail: 'john@student.com',
          amount: 5000,
          reason: 'Merit-based scholarship for academic excellence',
          status: 'pending',
          appliedDate: new Date('2024-01-15'),
          batch: '2024',
          gpa: 3.8,
        },
        {
          id: '2',
          studentName: 'Jane Smith',
          studentEmail: 'jane@student.com',
          amount: 3000,
          reason: 'Financial need assistance',
          status: 'approved',
          appliedDate: new Date('2024-01-10'),
          batch: '2024',
          gpa: 3.6,
        },
        {
          id: '3',
          studentName: 'Mike Johnson',
          studentEmail: 'mike@student.com',
          amount: 4000,
          reason: 'Research project funding',
          status: 'rejected',
          appliedDate: new Date('2024-01-05'),
          batch: '2023',
          gpa: 3.4,
        },
      ];
      setScholarships(mockScholarships);
    } catch (error) {
      console.error('Error loading scholarships:', error);
      showNotification('Failed to load scholarships', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadAlumniContributions = async () => {
    try {
      // Mock data for alumni contributions
      const mockContributions = [
        {
          id: '1',
          alumniName: 'Sarah Wilson',
          alumniEmail: 'sarah@alumni.com',
          amount: 10000,
          purpose: 'General scholarship fund',
          contributedDate: new Date('2024-01-20'),
          status: 'completed',
        },
        {
          id: '2',
          alumniName: 'David Brown',
          alumniEmail: 'david@alumni.com',
          amount: 5000,
          purpose: 'Technology scholarship',
          contributedDate: new Date('2024-01-18'),
          status: 'completed',
        },
        {
          id: '3',
          alumniName: 'Lisa Davis',
          alumniEmail: 'lisa@alumni.com',
          amount: 7500,
          purpose: 'Merit-based scholarships',
          contributedDate: new Date('2024-01-15'),
          status: 'pending',
        },
      ];
      setAlumniContributions(mockContributions);
    } catch (error) {
      console.error('Error loading contributions:', error);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleApproveScholarship = (scholarship) => {
    setSelectedScholarship(scholarship);
    setConfirmAction('approve');
    setConfirmDialogOpen(true);
  };

  const handleRejectScholarship = (scholarship) => {
    setSelectedScholarship(scholarship);
    setConfirmAction('reject');
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'approve') {
        // Update scholarship status to approved
        setScholarships(prev => 
          prev.map(s => 
            s.id === selectedScholarship.id 
              ? { ...s, status: 'approved' }
              : s
          )
        );
        showNotification('Scholarship approved successfully', 'success');
      } else if (confirmAction === 'reject') {
        // Update scholarship status to rejected
        setScholarships(prev => 
          prev.map(s => 
            s.id === selectedScholarship.id 
              ? { ...s, status: 'rejected' }
              : s
          )
        );
        showNotification('Scholarship rejected', 'info');
      }
      setConfirmDialogOpen(false);
      setSelectedScholarship(null);
    } catch (error) {
      console.error('Error updating scholarship:', error);
      showNotification('Failed to update scholarship', 'error');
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

  const filteredScholarships = scholarships.filter(scholarship => {
    const matchesSearch = scholarship.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scholarship.studentEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || scholarship.status === statusFilter;
    return matchesSearch && matchesStatus;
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
            Scholarships Management
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadScholarships}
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
                      Total Applications
                    </Typography>
                    <Typography variant="h4" component="div">
                      {scholarships.length}
                    </Typography>
                  </Box>
                  <SchoolIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Pending
                    </Typography>
                    <Typography variant="h4" component="div">
                      {scholarships.filter(s => s.status === 'pending').length}
                    </Typography>
                  </Box>
                  <SchoolIcon color="warning" sx={{ fontSize: 40 }} />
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
                      Approved
                    </Typography>
                    <Typography variant="h4" component="div">
                      {scholarships.filter(s => s.status === 'approved').length}
                    </Typography>
                  </Box>
                  <SchoolIcon color="success" sx={{ fontSize: 40 }} />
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
                      Total Contributions
                    </Typography>
                    <Typography variant="h4" component="div">
                      ${alumniContributions.reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <SchoolIcon color="info" sx={{ fontSize: 40 }} />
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
                  placeholder="Search by student name or email..."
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
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="rejected">Rejected</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Scholarships Table */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Scholarship Applications
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Reason</TableCell>
                    <TableCell>GPA</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Applied Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredScholarships.map((scholarship) => (
                    <TableRow key={scholarship.id}>
                      <TableCell>{scholarship.studentName}</TableCell>
                      <TableCell>{scholarship.studentEmail}</TableCell>
                      <TableCell>${scholarship.amount.toLocaleString()}</TableCell>
                      <TableCell>{scholarship.reason}</TableCell>
                      <TableCell>{scholarship.gpa}</TableCell>
                      <TableCell>
                        <Chip
                          label={scholarship.status}
                          color={getStatusColor(scholarship.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {scholarship.appliedDate.toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {scholarship.status === 'pending' && (
                          <>
                            <Tooltip title="Approve">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleApproveScholarship(scholarship)}
                              >
                                <ApproveIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRejectScholarship(scholarship)}
                              >
                                <RejectIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Alumni Contributions */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Alumni Contributions
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Alumni</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Purpose</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alumniContributions.map((contribution) => (
                    <TableRow key={contribution.id}>
                      <TableCell>{contribution.alumniName}</TableCell>
                      <TableCell>{contribution.alumniEmail}</TableCell>
                      <TableCell>${contribution.amount.toLocaleString()}</TableCell>
                      <TableCell>{contribution.purpose}</TableCell>
                      <TableCell>
                        <Chip
                          label={contribution.status}
                          color={contribution.status === 'completed' ? 'success' : 'warning'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {contribution.contributedDate.toLocaleDateString()}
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
          title={`${confirmAction === 'approve' ? 'Approve' : 'Reject'} Scholarship`}
          message={`Are you sure you want to ${confirmAction} this scholarship application?`}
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

export default AdminScholarships;
