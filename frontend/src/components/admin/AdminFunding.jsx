import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  Star as StarIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { fundingAPI, testimonialsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Admin Funding Dashboard - Comprehensive funding overview
 * Shows funding requests, contributions, and analytics
 */
const AdminFunding = () => {
  // State management
  const [stats, setStats] = useState({
    totalRequests: 0,
    totalContributions: 0,
    totalAmount: 0,
    fulfilledRequests: 0,
    pendingRequests: 0,
  });
  
  const [requests, setRequests] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  
  // Funding request management
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Load dashboard data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Load all dashboard data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load funding requests
      const requestsResponse = await fundingAPI.listRequests({});
      const allRequests = requestsResponse.data.requests || [];
      setRequests(allRequests);

      // Load contributions
      const contributionsResponse = await fundingAPI.getAllContributions();
      const allContributions = contributionsResponse.data.contributions || [];
      setContributions(allContributions);

      // Calculate stats
      const totalRequests = allRequests.length;
      const fulfilledRequests = allRequests.filter(r => r.status === 'funded').length;
      const pendingRequests = allRequests.filter(r => r.status === 'open').length;
      const totalAmount = allRequests.reduce((sum, r) => sum + (r.amountNeeded || 0), 0);
      const totalContributions = allContributions.reduce((sum, c) => sum + (c.amount || 0), 0);

      setStats({
        totalRequests,
        totalContributions,
        totalAmount,
        fulfilledRequests,
        pendingRequests,
      });

    } catch (error) {
      console.error('Error loading funding data:', error);
      showNotification('Failed to load funding data', 'error');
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

  // Refresh data
  const handleRefresh = () => {
    loadDashboardData();
  };

  // Handle funding request actions
  const handleRequestAction = async (requestId, action) => {
    setActionLoading(true);
    try {
      if (action === 'approve') {
        await fundingAPI.approveRequest(requestId);
        showNotification('Funding request approved successfully!', 'success');
      } else if (action === 'reject') {
        await fundingAPI.rejectRequest(requestId);
        showNotification('Funding request rejected successfully!', 'success');
      } else if (action === 'view') {
        const request = requests.find(r => r._id === requestId);
        setSelectedRequest(request);
        setRequestDialogOpen(true);
        return;
      }
      
      // Reload data after action
      loadDashboardData();
    } catch (error) {
      console.error('Request action error:', error);
      showNotification('Failed to perform action', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Close request dialog
  const handleCloseRequestDialog = () => {
    setRequestDialogOpen(false);
    setSelectedRequest(null);
  };

  // Filter requests
  const filteredRequests = requests.filter(request => {
    if (searchTerm && !request.reason?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !request.student?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !request.student?.lastName?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (statusFilter && request.status !== statusFilter) return false;
    return true;
  });

  // Filter contributions
  const filteredContributions = contributions.filter(contribution => {
    if (searchTerm && !contribution.student?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !contribution.alumni?.firstName?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  // Data for charts
  const statusData = [
    { name: 'Fulfilled', value: stats.fulfilledRequests, color: '#4caf50' },
    { name: 'Pending', value: stats.pendingRequests, color: '#ff9800' },
  ];

  const contributionData = contributions.slice(0, 10).map(c => ({
    name: `${c.alumni?.firstName} → ${c.student?.firstName}`,
    amount: c.amount
  }));

  // Table columns for requests
  const requestColumns = [
    { field: 'student', headerName: 'Student', width: 200, renderCell: (params) => 
      `${params.row.student?.firstName || ''} ${params.row.student?.lastName || ''}`
    },
    { field: 'reason', headerName: 'Purpose', width: 250 },
    { field: 'amountNeeded', headerName: 'Amount Needed', width: 130, renderCell: (params) => 
      `₹${(params.value || 0).toLocaleString()}`
    },
    { field: 'fulfilledAmount', headerName: 'Received', width: 130, renderCell: (params) => 
      `₹${(params.value || 0).toLocaleString()}`
    },
    { field: 'status', headerName: 'Status', width: 100, renderCell: (params) => (
      <Chip 
        label={params.value} 
        color={params.value === 'funded' ? 'success' : params.value === 'rejected' ? 'error' : 'warning'}
        size="small"
      />
    )},
    { field: 'createdAt', headerName: 'Created', width: 120, renderCell: (params) => 
      new Date(params.value).toLocaleDateString()
    },
    { 
      field: 'actions', 
      headerName: 'Actions', 
      width: 150, 
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Button
            size="small"
            startIcon={<ViewIcon />}
            onClick={() => handleRequestAction(params.row._id, 'view')}
            disabled={actionLoading}
          >
            View
          </Button>
          {params.row.status === 'open' && (
            <>
              <Button
                size="small"
                color="success"
                startIcon={<ApproveIcon />}
                onClick={() => handleRequestAction(params.row._id, 'approve')}
                disabled={actionLoading}
              >
                Approve
              </Button>
              <Button
                size="small"
                color="error"
                startIcon={<RejectIcon />}
                onClick={() => handleRequestAction(params.row._id, 'reject')}
                disabled={actionLoading}
              >
                Reject
              </Button>
            </>
          )}
        </Box>
      )
    },
  ];

  // Table columns for contributions
  const contributionColumns = [
    { field: 'alumni', headerName: 'Contributor', width: 200, renderCell: (params) => 
      `${params.row.alumni?.firstName || ''} ${params.row.alumni?.lastName || ''}`
    },
    { field: 'student', headerName: 'Student', width: 200, renderCell: (params) => 
      `${params.row.student?.firstName || ''} ${params.row.student?.lastName || ''}`
    },
    { field: 'amount', headerName: 'Amount', width: 150, renderCell: (params) => 
      `₹${(params.value || 0).toLocaleString()}`
    },
    { field: 'createdAt', headerName: 'Date', width: 150, renderCell: (params) => 
      new Date(params.value).toLocaleDateString()
    },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="admin" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Funding Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Monitor funding requests and contributions across the platform.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Stats Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Total Requests
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.totalRequests}
                    </Typography>
                  </Box>
                  <PeopleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Total Amount
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      ₹{stats.totalAmount.toLocaleString()}
                    </Typography>
                  </Box>
                  <MoneyIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Contributions
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      ₹{stats.totalContributions.toLocaleString()}
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Fulfilled
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.fulfilledRequests}
                    </Typography>
                  </Box>
                  <StarIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Pending
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.pendingRequests}
                    </Typography>
                  </Box>
                  <PeopleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        

        {/* Funding Analytics */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Funding Analytics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="primary">
                    {((stats.totalContributions / stats.totalAmount) * 100).toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Funding Completion Rate
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="success.main">
                    ₹{stats.totalContributions.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Raised
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="warning.main">
                    ₹{(stats.totalAmount - stats.totalContributions).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Remaining Goal
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="info.main">
                    {contributions.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Contributions
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<ApproveIcon />}
                onClick={() => {
                  const openRequests = requests.filter(r => r.status === 'open');
                  if (openRequests.length > 0) {
                    showNotification(`${openRequests.length} open requests available for review`, 'info');
                  } else {
                    showNotification('No open requests to review', 'info');
                  }
                }}
              >
                Review Open Requests ({requests.filter(r => r.status === 'open').length})
              </Button>
              <Button
                variant="outlined"
                startIcon={<TrendingUpIcon />}
                onClick={() => {
                  const totalRaised = contributions.reduce((sum, c) => sum + (c.amount || 0), 0);
                  showNotification(`Total raised: ₹${totalRaised.toLocaleString()}`, 'success');
                }}
              >
                View Total Raised
              </Button>
              <Button
                variant="outlined"
                startIcon={<PeopleIcon />}
                onClick={() => {
                  const uniqueContributors = new Set(contributions.map(c => c.alumni?._id)).size;
                  showNotification(`${uniqueContributors} unique contributors`, 'info');
                }}
              >
                View Contributors ({new Set(contributions.map(c => c.alumni?._id)).size})
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search requests and contributions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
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
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value="open">Open</MenuItem>
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="funded">Funded</MenuItem>
                    <MenuItem value="rejected">Rejected</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Date Range</InputLabel>
                  <Select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    label="Date Range"
                  >
                    <MenuItem value="">All Time</MenuItem>
                    <MenuItem value="week">This Week</MenuItem>
                    <MenuItem value="month">This Month</MenuItem>
                    <MenuItem value="year">This Year</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Tables */}
        <Grid container spacing={3}>
          {/* Funding Requests Table */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Funding Requests ({filteredRequests.length})
                </Typography>
                <Box sx={{ height: 400, width: '100%' }}>
                  <DataGrid
                    rows={filteredRequests}
                    columns={requestColumns}
                    pageSize={5}
                    rowsPerPageOptions={[5, 10, 25]}
                    disableSelectionOnClick
                    getRowId={(row) => row._id}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Contributions Table */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Contributions ({filteredContributions.length})
                </Typography>
                <Box sx={{ height: 400, width: '100%' }}>
                  <DataGrid
                    rows={filteredContributions}
                    columns={contributionColumns}
                    pageSize={5}
                    rowsPerPageOptions={[5, 10, 25]}
                    disableSelectionOnClick
                    getRowId={(row) => row._id}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Request Details Dialog */}
        <Dialog
          open={requestDialogOpen}
          onClose={handleCloseRequestDialog}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Funding Request Details
          </DialogTitle>
          <DialogContent>
            {selectedRequest && (
              <Box sx={{ mt: 2 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>
                      Student Information
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Name: {selectedRequest.student?.firstName} {selectedRequest.student?.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Email: {selectedRequest.student?.email}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Batch: {selectedRequest.student?.batch}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>
                      Request Details
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Amount Needed: ₹{selectedRequest.amountNeeded?.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Amount Received: ₹{selectedRequest.fulfilledAmount?.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Status: 
                        <Chip 
                          label={selectedRequest.status} 
                          color={selectedRequest.status === 'funded' ? 'success' : selectedRequest.status === 'rejected' ? 'error' : 'warning'}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Created: {new Date(selectedRequest.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      Purpose
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedRequest.reason}
                    </Typography>
                  </Grid>
                  
                  {selectedRequest.contributions && selectedRequest.contributions.length > 0 && (
                    <Grid item xs={12}>
                      <Typography variant="h6" gutterBottom>
                        Contributions ({selectedRequest.contributions.length})
                      </Typography>
                      <List>
                        {selectedRequest.contributions.map((contribution, index) => (
                          <ListItem key={index} divider>
                            <ListItemAvatar>
                              <Avatar>
                                {contribution.alumni?.firstName?.charAt(0)}
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={`${contribution.alumni?.firstName} ${contribution.alumni?.lastName}`}
                              secondary={`₹${contribution.amount?.toLocaleString()} - ${new Date(contribution.createdAt).toLocaleDateString()}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseRequestDialog}>Close</Button>
            {selectedRequest?.status === 'open' && (
              <>
                <Button 
                  color="success" 
                  startIcon={<ApproveIcon />}
                  onClick={() => handleRequestAction(selectedRequest._id, 'approve')}
                  disabled={actionLoading}
                >
                  Approve
                </Button>
                <Button 
                  color="error" 
                  startIcon={<RejectIcon />}
                  onClick={() => handleRequestAction(selectedRequest._id, 'reject')}
                  disabled={actionLoading}
                >
                  Reject
                </Button>
              </>
            )}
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

export default AdminFunding;
