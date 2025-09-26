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
  Drawer,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Person as PersonIcon,
  ConnectWithoutContact as ConnectIcon,
  SmartToy as MentorBotIcon,
  Assignment as AssignmentIcon,
  Event as EventIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Notifications as NotificationsIcon,
  Message as MessageIcon,
  Close as CloseIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { projectsAPI, eventsAPI, usersAPI, mentorBotAPI, fundingAPI, testimonialsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import ChatList from '../shared/ChatList';
import RealTimeChat from '../shared/RealTimeChat';

/**
 * Student Dashboard - Main overview page for students
 * Displays personal stats, recent activities, and quick actions
 */
const StudentDashboard = () => {
  // State management
  const { user } = useAuth();
  const [stats, setStats] = useState({
    appliedProjects: 0,
    acceptedProjects: 0,
    completedProjects: 0,
    connections: 0,
    mentorQuestions: 0,
    eventsAttended: 0,
    sentTestimonials: 0,
    receivedTestimonials: 0,
  });
  
  const [recentProjects, setRecentProjects] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [suggestedAlumni, setSuggestedAlumni] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const [fundingTotals, setFundingTotals] = useState({ requested: 0, received: 0 });
  const [mentors, setMentors] = useState([]);
  const [fundDialogOpen, setFundDialogOpen] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [fundReason, setFundReason] = useState('');
  const [fundSubmitting, setFundSubmitting] = useState(false);
  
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
      
      // Load student's applied projects
      const projectsResponse = await projectsAPI.getProjects({ 
        studentId: user?.id,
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

      // Load suggested alumni based on skills/interests
      const alumniResponse = await usersAPI.getUsers({ 
        role: 'alumni',
        limit: 5,
        sort: 'relevance'
      });
      setSuggestedAlumni(alumniResponse.data.users || []);

      // Calculate real stats from data
      const appliedProjects = projectsResponse.data.projects || [];
      const acceptedProjects = appliedProjects.filter(p => p.status === 'accepted');
      const completedProjects = appliedProjects.filter(p => p.status === 'completed');
      
      // Load user's connections count
      let connectionsCount = 0;
      try {
        const connectionsResponse = await usersAPI.getConnections();
        connectionsCount = connectionsResponse.data.connections?.length || 0;
      } catch (error) {
        console.log('No connections data available');
      }

      // Load user's mentor questions count
      let mentorQuestionsCount = 0;
      try {
        const questionsResponse = await mentorBotAPI.getUserQuestions();
        mentorQuestionsCount = questionsResponse.data.questions?.length || 0;
      } catch (error) {
        console.log('No mentor questions data available');
      }

      // Load user's events attended count
      let eventsAttendedCount = 0;
      try {
        const myEventsResponse = await eventsAPI.getMyEvents();
        eventsAttendedCount = myEventsResponse.data.events?.length || 0;
      } catch (error) {
        console.log('No events data available');
      }

      // Load testimonial stats
      let sentTestimonialsCount = 0;
      let receivedTestimonialsCount = 0;
      try {
        const sentTestimonialsResponse = await testimonialsAPI.getSent(user?.id, { limit: 1 });
        const receivedTestimonialsResponse = await testimonialsAPI.getReceived(user?.id, { limit: 1 });
        sentTestimonialsCount = sentTestimonialsResponse.data.total || 0;
        receivedTestimonialsCount = receivedTestimonialsResponse.data.total || 0;
      } catch (error) {
        console.log('No testimonial data available');
      }

      setStats({
        appliedProjects: appliedProjects.length,
        acceptedProjects: acceptedProjects.length,
        completedProjects: completedProjects.length,
        connections: connectionsCount,
        mentorQuestions: mentorQuestionsCount,
        eventsAttended: eventsAttendedCount,
        sentTestimonials: sentTestimonialsCount,
        receivedTestimonials: receivedTestimonialsCount,
      });

      // Funding summary (requested vs received)
      try {
        const hist = await fundingAPI.getStudentHistory(user?.id);
        const requests = hist.data.requests || [];
        const contributions = hist.data.contributions || [];
        const requested = requests.reduce((s, r) => s + (r.amountNeeded || 0), 0);
        const received = contributions.reduce((s, c) => s + (c.amount || 0), 0);
        setFundingTotals({ requested, received });
      } catch (e) {
        setFundingTotals({ requested: 0, received: 0 });
      }

      // Mentors (connections with alumni)
      try {
        const cons = await usersAPI.getConnections();
        const conns = cons.data.connections || [];
        const mentorUsers = conns
          .map(c => (c.user1?._id === user?.id ? c.user2 : c.user1))
          .filter(u => u && u.role === 'alumni');
        setMentors(mentorUsers);
      } catch (e) {
        setMentors([]);
      }

      // Load real notifications
      try {
        const notificationsResponse = await usersAPI.getNotifications();
        setNotifications(notificationsResponse.data.notifications || []);
      } catch (error) {
        console.log('No notifications data available');
        setNotifications([]);
      }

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

  // Find Alumni handler
  const handleFindAlumni = () => {
    // Navigate to connect page or open alumni search
    window.location.href = '/student/connect';
  };

  // Handle connect with alumni
  const handleConnectAlumni = async (alumniId) => {
    try {
      // In a real app, this would send a connection request
      showNotification('Connection request sent!', 'success');
    } catch (error) {
      console.error('Error sending connection request:', error);
      showNotification('Failed to send connection request', 'error');
    }
  };

  const openFundDialog = () => { setFundDialogOpen(true); };
  const closeFundDialog = () => { setFundDialogOpen(false); setFundAmount(''); setFundReason(''); };
  const submitFundingRequest = async () => {
    try {
      const amountNum = Number(fundAmount);
      if (!amountNum || amountNum <= 0 || !fundReason.trim()) {
        showNotification('Enter a valid amount and reason', 'warning');
        return;
      }
      setFundSubmitting(true);
      await fundingAPI.createRequest({ amountNeeded: amountNum, reason: fundReason.trim() });
      showNotification('Funding request created', 'success');
      closeFundDialog();
      await loadDashboardData();
    } catch (e) {
      console.error('Create funding request error:', e);
      showNotification('Failed to create funding request', 'error');
    } finally {
      setFundSubmitting(false);
    }
  };

  // Data for charts
  const projectStatusData = [
    { name: 'Applied', value: stats.appliedProjects, color: '#1976d2' },
    { name: 'Accepted', value: stats.acceptedProjects, color: '#2e7d32' },
    { name: 'Completed', value: stats.completedProjects, color: '#ff9800' },
  ];

  const activityData = [
    { month: 'Jan', projects: 2, connections: 3 },
    { month: 'Feb', projects: 3, connections: 5 },
    { month: 'Mar', projects: 1, connections: 2 },
    { month: 'Apr', projects: 4, connections: 6 },
    { month: 'May', projects: 2, connections: 4 },
    { month: 'Jun', projects: 3, connections: 7 },
  ];

  return (
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <Sidebar open={true} userRole="student" />

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, p: 3,maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              Welcome back, {user?.firstName}!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Ready to learn and grow with your alumni network?
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Tooltip title="Messages">
              <IconButton 
                onClick={handleChatOpen}
                sx={{ 
                  bgcolor: 'secondary.main', 
                  color: 'white', 
                  '&:hover': { bgcolor: 'secondary.dark' }
                }}
              >
                <MessageIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Notifications">
              <IconButton>
                <NotificationsIcon />
              </IconButton>
            </Tooltip>
            <Button variant="contained" startIcon={<ConnectIcon />} onClick={handleFindAlumni}>
              Find Alumni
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
                      Applied Projects
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.appliedProjects}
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
                      Alumni Connections
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.connections}
                    </Typography>
                  </Box>
                  <ConnectIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Mentor Questions
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.mentorQuestions}
                    </Typography>
                  </Box>
                  <MentorBotIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Events Attended
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.eventsAttended}
                    </Typography>
                  </Box>
                  <EventIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Testimonial Stats Row */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Testimonials Sent
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.sentTestimonials}
                    </Typography>
                  </Box>
                  <StarIcon color="primary" sx={{ fontSize: 40 }} />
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
                      Testimonials Received
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.receivedTestimonials}
                    </Typography>
                  </Box>
                  <StarIcon color="warning" sx={{ fontSize: 40 }} />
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
                      View Testimonials
                    </Typography>
                    <Button 
                      variant="contained" 
                      startIcon={<StarIcon />}
                      onClick={() => window.location.href = '/student/testimonials'}
                      sx={{ mt: 1 }}
                    >
                      Manage
                    </Button>
                  </Box>
                  <StarIcon color="secondary" sx={{ fontSize: 40 }} />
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
                      Send Testimonial
                    </Typography>
                    <Button 
                      variant="outlined" 
                      startIcon={<StarIcon />}
                      onClick={() => window.location.href = '/student/testimonials'}
                      sx={{ mt: 1 }}
                    >
                      Send
                    </Button>
                  </Box>
                  <StarIcon color="info" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts and Activities */}
        <Grid container spacing={3}>
          {/* My Funding */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>My Funding</Typography>
                <Typography variant="body2" color="text.secondary">Requested: ₹{(fundingTotals.requested||0).toLocaleString()}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Received: ₹{(fundingTotals.received||0).toLocaleString()}</Typography>
                <Box sx={{ bgcolor: 'action.hover', borderRadius: 1, overflow: 'hidden', height: 10 }}>
                  <Box sx={{ width: `${Math.min(100, Math.round(((fundingTotals.received||0)/Math.max(1,(fundingTotals.requested||1)))*100))}%`, height: '100%', bgcolor: 'primary.main' }} />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Button variant="contained" onClick={openFundDialog}>Request Funding</Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* My Mentors */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>My Mentors</Typography>
                <List>
                  {mentors.map(m => (
                    <ListItem key={m._id} divider>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main' }}>{(m.firstName||'A').charAt(0)}</Avatar>
                      </ListItemAvatar>
                      <ListItemText primary={`${m.firstName||''} ${m.lastName||''}`} secondary={m.email} />
                    </ListItem>
                  ))}
                  {mentors.length === 0 && (
                    <Typography variant="body2" color="text.secondary">No mentors yet. Connect with alumni to get started.</Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>
          {/* Project Status Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Project Applications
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

          {/* Activity Trend Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Monthly Activity
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="projects" fill="#1976d2" name="Projects" />
                    <Bar dataKey="connections" fill="#dc004e" name="Connections" />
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
                    My Project Applications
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
                                color={
                                  project.status === 'accepted' ? 'success' :
                                  project.status === 'rejected' ? 'error' : 'default'
                                }
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No project applications yet. Start applying to projects!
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

          {/* Suggested Alumni */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Suggested Alumni
                  </Typography>
                  <Button size="small" variant="outlined">
                    View All
                  </Button>
                </Box>
                <List>
                  {suggestedAlumni.length > 0 ? (
                    suggestedAlumni.map((alumni, index) => (
                      <ListItem key={index} divider={index < suggestedAlumni.length - 1}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'success.main' }}>
                            {alumni.firstName?.charAt(0)}{alumni.lastName?.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={`${alumni.firstName} ${alumni.lastName}`}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {alumni.position} at {alumni.company}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Batch {alumni.batch}
                              </Typography>
                            </Box>
                          }
                        />
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleConnectAlumni(alumni.id)}
                        >
                          Connect
                        </Button>
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No suggested alumni at the moment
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

        {/* Funding Request Dialog */}
        <Dialog open={fundDialogOpen} onClose={closeFundDialog} maxWidth="sm" fullWidth>
          <DialogTitle>Create Funding Request</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Amount Needed (INR)"
              type="number"
              value={fundAmount}
              onChange={(e) => setFundAmount(e.target.value)}
              sx={{ mt: 1 }}
              disabled={fundSubmitting}
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Reason / Purpose"
              value={fundReason}
              onChange={(e) => setFundReason(e.target.value)}
              sx={{ mt: 2 }}
              disabled={fundSubmitting}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeFundDialog} disabled={fundSubmitting}>Cancel</Button>
            <Button variant="contained" onClick={submitFundingRequest} disabled={fundSubmitting}>Submit</Button>
          </DialogActions>
        </Dialog>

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

export default StudentDashboard;
