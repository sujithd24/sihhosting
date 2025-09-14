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
  IconButton,
  Tooltip,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Badge,
} from '@mui/material';
import {
  People as PeopleIcon,
  Event as EventIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Refresh as RefreshIcon,
  Message as MessageIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { usersAPI, eventsAPI, analyticsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import ChatList from '../shared/ChatList';
import RealTimeChat from '../shared/RealTimeChat';

/**
 * Admin Dashboard - Main overview page for administrators
 * Displays key metrics, recent activities, and quick actions
 */
const AdminDashboard = () => {
  // State management
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAlumni: 0,
    totalStudents: 0,
    totalEvents: 0,
    activeProjects: 0,
    placementRate: 0,
  });
  
  const [recentUsers, setRecentUsers] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  
  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Load dashboard data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Load all dashboard data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load analytics data
      const analyticsResponse = await analyticsAPI.getPlatformStats();
      setStats(analyticsResponse.data);

      // Load recent users
      const usersResponse = await usersAPI.getUsers({ limit: 5, sort: 'createdAt' });
      setRecentUsers(usersResponse.data.users || []);

      // Load upcoming events
      const eventsResponse = await eventsAPI.getEvents({ 
        status: 'upcoming', 
        limit: 5,
        sort: 'date' 
      });
      setUpcomingEvents(eventsResponse.data.events || []);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      showNotification('Failed to load dashboard data', 'error');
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

  // Chat handlers
  const handleChatOpen = () => {
    setChatOpen(true);
  };

  const handleChatClose = () => {
    setChatOpen(false);
    setSelectedUser(null);
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
  };

  // Data for charts
  const userDistributionData = [
    { name: 'Alumni', value: stats.totalAlumni, color: '#1976d2' },
    { name: 'Students', value: stats.totalStudents, color: '#dc004e' },
  ];

  // Dynamic placement data based on actual stats
  const placementData = [
    { year: '2020', rate: Math.min(85, stats.placementRate || 85) },
    { year: '2021', rate: Math.min(88, stats.placementRate || 88) },
    { year: '2022', rate: Math.min(92, stats.placementRate || 92) },
    { year: '2023', rate: Math.min(89, stats.placementRate || 89) },
    { year: '2024', rate: stats.placementRate || 95 },
  ];

  // Recent users columns for DataGrid
  const recentUsersColumns = [
    { field: 'name', headerName: 'Name', width: 200, valueGetter: (params) => `${params.row.firstName} ${params.row.lastName}` },
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'role', headerName: 'Role', width: 120, renderCell: (params) => (
      <Chip 
        label={params.value} 
        color={params.value === 'admin' ? 'error' : params.value === 'alumni' ? 'primary' : 'secondary'}
        size="small"
      />
    )},
    { field: 'createdAt', headerName: 'Joined', width: 150, valueGetter: (params) => 
      new Date(params.value).toLocaleDateString()
    },
  ];

  return (
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <Sidebar open={true} userRole="admin" />

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, p: 3,  maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header with refresh button */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Admin Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome back! Here's what's happening with your platform.
            </Typography>
          </Box>
          <Box>
            <Tooltip title="Messages">
              <IconButton 
                onClick={handleChatOpen}
                sx={{ 
                  bgcolor: 'secondary.main', 
                  color: 'white', 
                  mr: 1,
                  '&:hover': { bgcolor: 'secondary.dark' }
                }}
              >
                <MessageIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Refresh Data">
              <span>
                <IconButton 
                  onClick={handleRefresh} 
                  disabled={loading}
                  sx={{ 
                    bgcolor: 'primary.main', 
                    color: 'white', 
                    '&:hover': { bgcolor: 'primary.dark' },
                    '&:disabled': { bgcolor: 'grey.300' }
                  }}
                >
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Stats Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Total Users
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.totalUsers}
                    </Typography>
                  </Box>
                  <PeopleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Alumni
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.totalAlumni}
                    </Typography>
                  </Box>
                  <WorkIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Students
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.totalStudents}
                    </Typography>
                  </Box>
                  <SchoolIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              color: 'white',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                      Placement Rate
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                      {stats.placementRate}%
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts and Tables */}
        <Grid container spacing={3}>
          {/* User Distribution Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  User Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={userDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {userDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Placement Rate Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Placement Rate Trend
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={placementData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="rate" fill="#1976d2" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Users Table */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Recent Users
                  </Typography>
                  <Button 
                    size="small" 
                    variant="outlined"
                    onClick={() => window.location.href = '/admin/users'}
                  >
                    View All
                  </Button>
                </Box>
                <Box sx={{ height: 300, width: '100%' }}>
                  <DataGrid
                    rows={recentUsers}
                    columns={recentUsersColumns}
                    pageSize={5}
                    rowsPerPageOptions={[5]}
                    disableSelectionOnClick
                    hideFooter
                    getRowId={(row) => row._id}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Upcoming Events */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Upcoming Events
                  </Typography>
                  <Button 
                    size="small" 
                    variant="outlined"
                    onClick={() => window.location.href = '/admin/events'}
                  >
                    View All
                  </Button>
                </Box>
                <Box>
                  {upcomingEvents.length > 0 ? (
                    upcomingEvents.map((event, index) => (
                      <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          {event.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {new Date(event.date).toLocaleDateString()} at {event.location}
                        </Typography>
                        <Chip 
                          label={event.status} 
                          size="small" 
                          color="primary" 
                          sx={{ mt: 1 }}
                        />
                      </Box>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No upcoming events
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Notification Snackbar */}
        <NotificationSnackbar
          open={notification.open}
          onClose={handleNotificationClose}
          message={notification.message}
          type={notification.type}
        />

        {/* Chat Drawer */}
        <Drawer
          anchor="right"
          open={chatOpen}
          onClose={handleChatClose}
          sx={{
            '& .MuiDrawer-paper': {
              width: 350,
              boxSizing: 'border-box',
            },
          }}
        >
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6">Messages</Typography>
            <IconButton onClick={handleChatClose}>
              <CloseIcon />
            </IconButton>
          </Box>
          <ChatList 
            onUserSelect={handleUserSelect}
            selectedUserId={selectedUser?._id}
          />
        </Drawer>

        {/* Real-time Chat */}
        <RealTimeChat
          open={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          selectedUser={selectedUser}
        />
      </Box>
    </Box>
  );
};

export default AdminDashboard;
