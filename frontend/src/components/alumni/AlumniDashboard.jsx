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
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Person as PersonIcon,
  Group as GroupIcon,
  Assignment as AssignmentIcon,
  CreditCard as CreditCardIcon,
  Event as EventIcon,
  Chat as ChatIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { projectsAPI, eventsAPI, creditsAPI, podsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Dashboard - Main overview page for alumni
 * Displays personal stats, recent activities, and quick actions
 */
const AlumniDashboard = () => {
  // State management
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalCredits: 0,
    totalPods: 0,
    mentoringHours: 0,
  });
  
  const [recentProjects, setRecentProjects] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentPods, setRecentPods] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load dashboard data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Load all dashboard data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user's projects
      const projectsResponse = await projectsAPI.getProjects({ 
        alumniId: user?.id,
        limit: 5 
      });
      setRecentProjects(projectsResponse.data.projects || []);

      // Load upcoming events
      const eventsResponse = await eventsAPI.getEvents({ 
        status: 'upcoming', 
        limit: 5,
        sort: 'date' 
      });
      setUpcomingEvents(eventsResponse.data.events || []);

      // Load user's pods
      const podsResponse = await podsAPI.getUserPods();
      setRecentPods(podsResponse.data.pods || []);

      // Load user's credits
      const creditsResponse = await creditsAPI.getCredits();
      setStats(prev => ({
        ...prev,
        totalCredits: creditsResponse.data.totalCredits || 0,
      }));

      // Mock stats for now
      setStats(prev => ({
        ...prev,
        totalProjects: projectsResponse.data.projects?.length || 0,
        activeProjects: projectsResponse.data.projects?.filter(p => p.status === 'in_progress').length || 0,
        completedProjects: projectsResponse.data.projects?.filter(p => p.status === 'completed').length || 0,
        totalPods: podsResponse.data.pods?.length || 0,
        mentoringHours: 45, // Mock data
      }));

      // Mock notifications
      setNotifications([
        { id: 1, message: 'New project application received', type: 'info', time: '2 hours ago' },
        { id: 2, message: 'Pod meeting scheduled for tomorrow', type: 'success', time: '4 hours ago' },
        { id: 3, message: 'You earned 50 credits for mentoring', type: 'success', time: '1 day ago' },
      ]);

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

  // Data for charts
  const projectStatusData = [
    { name: 'Active', value: stats.activeProjects, color: '#1976d2' },
    { name: 'Completed', value: stats.completedProjects, color: '#2e7d32' },
  ];

  const creditsData = [
    { month: 'Jan', credits: 120 },
    { month: 'Feb', credits: 150 },
    { month: 'Mar', credits: 180 },
    { month: 'Apr', credits: 200 },
    { month: 'May', credits: 250 },
    { month: 'Jun', credits: 300 },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              Welcome back, {user?.firstName}!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Here's what's happening in your alumni network
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Tooltip title="Notifications">
              <IconButton>
                <NotificationsIcon />
              </IconButton>
            </Tooltip>
            <Button variant="contained" startIcon={<WorkIcon />}>
              Create Project
            </Button>
          </Box>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Stats Cards */}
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
                      {stats.totalProjects}
                    </Typography>
                  </Box>
                  <AssignmentIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Total Credits
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.totalCredits}
                    </Typography>
                  </Box>
                  <CreditCardIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Active Pods
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.totalPods}
                    </Typography>
                  </Box>
                  <GroupIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Mentoring Hours
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.mentoringHours}
                    </Typography>
                  </Box>
                  <TrendingUpIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts and Activities */}
        <Grid container spacing={3}>
          {/* Project Status Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Project Status
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={projectStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {projectStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Credits Trend Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Credits Earned (Last 6 Months)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={creditsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="credits" fill="#1976d2" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Projects */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Recent Projects
                  </Typography>
                  <Button size="small" variant="outlined">
                    View All
                  </Button>
                </Box>
                <List>
                  {recentProjects.length > 0 ? (
                    recentProjects.map((project, index) => (
                      <ListItem key={index} divider={index < recentProjects.length - 1}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <AssignmentIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={project.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {project.description}
                              </Typography>
                              <Chip 
                                label={project.status} 
                                size="small" 
                                color="primary" 
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No projects yet. Create your first project!
                    </Typography>
                  )}
                </List>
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
                  <Button size="small" variant="outlined">
                    View All
                  </Button>
                </Box>
                <List>
                  {upcomingEvents.length > 0 ? (
                    upcomingEvents.map((event, index) => (
                      <ListItem key={index} divider={index < upcomingEvents.length - 1}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'secondary.main' }}>
                            <EventIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={event.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {new Date(event.date).toLocaleDateString()} at {event.location}
                              </Typography>
                              <Chip 
                                label={event.status} 
                                size="small" 
                                color="secondary" 
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No upcoming events
                    </Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Pods */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    My Pods
                  </Typography>
                  <Button size="small" variant="outlined">
                    View All
                  </Button>
                </Box>
                <List>
                  {recentPods.length > 0 ? (
                    recentPods.map((pod, index) => (
                      <ListItem key={index} divider={index < recentPods.length - 1}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'success.main' }}>
                            <GroupIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={pod.name}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {pod.description}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {pod.members?.length || 0} members
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No pods yet. Join a pod to start collaborating!
                    </Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Notifications */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Recent Notifications
                  </Typography>
                  <Button size="small" variant="outlined">
                    View All
                  </Button>
                </Box>
                <List>
                  {notifications.map((notification, index) => (
                    <ListItem key={notification.id} divider={index < notifications.length - 1}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'info.main' }}>
                          <NotificationsIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={notification.message}
                        secondary={notification.time}
                      />
                    </ListItem>
                  ))}
                </List>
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
      </Box>
    </Box>
  );
};

export default AlumniDashboard;
