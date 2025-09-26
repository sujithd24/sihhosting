import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Message as MessageIcon,
  Close as CloseIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { projectsAPI, eventsAPI, creditsAPI, podsAPI, authAPI, usersAPI, fundingAPI, mentorshipsAPI, testimonialsAPI } from '../../services/api';
import { io } from 'socket.io-client';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import ChatList from '../shared/ChatList';
import RealTimeChat from '../shared/RealTimeChat';

/**
 * Alumni Dashboard - Main overview page for alumni
 * Displays personal stats, recent activities, and quick actions
 */
const AlumniDashboard = () => {
  const navigate = useNavigate();
  // State management
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalCredits: 0,
    totalPods: 0,
    mentoringHours: 0,
    receivedTestimonials: 0,
    averageRating: 0,
  });
  
  const [recentProjects, setRecentProjects] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentPods, setRecentPods] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  // Alumni tools
  const [studentSearch, setStudentSearch] = useState('');
  const [studentBatch, setStudentBatch] = useState('');
  const [students, setStudents] = useState([]);
  const [fundingRequests, setFundingRequests] = useState([]);
  const [fundingTotals, setFundingTotals] = useState({ totalNeeded: 0, totalFulfilled: 0 });
  const [contributeLoadingId, setContributeLoadingId] = useState(null);
  const [socket, setSocket] = useState(null);
  // Mentorship state
  const [mentees, setMentees] = useState([]);
  const [menteeLimit, setMenteeLimit] = useState(5);
  const [updatingLimit, setUpdatingLimit] = useState(false);
  const [mentorshipRequests, setMentorshipRequests] = useState([]);
  
  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Load dashboard data on component mount
  useEffect(() => {
    loadDashboardData();
    // socket for funding updates
    const s = io('http://localhost:5002');
    s.on('funding_update', (payload) => {
      setFundingRequests(prev => prev.map(r => (r._id === payload.requestId ? { ...r, fulfilledAmount: payload.fulfilledAmount, status: payload.status } : r)));
      // reload totals quietly
      loadFundingAnalytics();
    });
    setSocket(s);
    return () => { s.disconnect(); };
  }, []);

  // Load fresh user data from API
  const loadUserData = async () => {
    try {
      const response = await authAPI.getProfile();
      if (response.data.success) {
        // Update the user context with fresh data
        // Note: In a real app, you might want to update the auth context here
        console.log('Fresh user data loaded:', response.data.user);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  // Load all dashboard data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load fresh user data first
      await loadUserData();
      
      // Load user's projects (created by alumni)
      const projectsResponse = await projectsAPI.getProjects({ 
        limit: 5 
      });
      // Filter projects created by current user
      const userProjects = (projectsResponse.data.projects || []).filter(project => 
        project.createdBy && project.createdBy._id === user?.id
      );
      setRecentProjects(userProjects);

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
      try {
        const creditsResponse = await creditsAPI.getCredits();
        setStats(prev => ({
          ...prev,
          totalCredits: creditsResponse.data.totalCredits || 0,
        }));
      } catch (creditsError) {
        console.log('Credits API not available');
        setStats(prev => ({
          ...prev,
          totalCredits: 0,
        }));
      }

      // Load testimonial stats
      try {
        const testimonialStatsResponse = await testimonialsAPI.getStats(user?.id);
        setStats(prev => ({
          ...prev,
          receivedTestimonials: testimonialStatsResponse.data.totalTestimonials || 0,
          averageRating: testimonialStatsResponse.data.averageRating || 0,
        }));
      } catch (testimonialError) {
        console.log('Testimonial stats not available');
        setStats(prev => ({
          ...prev,
          receivedTestimonials: 0,
          averageRating: 0,
        }));
      }

      // Calculate real stats from data
      setStats(prev => ({
        ...prev,
        totalProjects: userProjects.length,
        activeProjects: userProjects.filter(p => p.status === 'active').length,
        completedProjects: userProjects.filter(p => p.status === 'completed').length,
        totalPods: podsResponse.data.pods?.length || 0,
        mentoringHours: 0, // Load from database when API is available
      }));

      // Real notifications based on data
      const notifications = [];
      
      // Check for new project applications
      const projectsWithApplications = userProjects.filter(p => p.applications && p.applications.length > 0);
      if (projectsWithApplications.length > 0) {
        notifications.push({
          id: 1,
          message: `${projectsWithApplications.length} project(s) have new applications`,
          type: 'info',
          time: 'Recently'
        });
      }

      // Check for upcoming pod meetings
      if (podsResponse.data.pods && podsResponse.data.pods.length > 0) {
        notifications.push({
          id: 2,
          message: `You are part of ${podsResponse.data.pods.length} pod(s)`,
          type: 'success',
          time: 'Active'
        });
      }

      // Check for upcoming events
      if (eventsResponse.data.events && eventsResponse.data.events.length > 0) {
        notifications.push({
          id: 3,
          message: `${eventsResponse.data.events.length} upcoming event(s)`,
          type: 'info',
          time: 'This week'
        });
      }

      setNotifications(notifications);

      // Load initial students, funding, mentees, and requests
      await Promise.all([loadStudents(), loadFundingRequests(), loadFundingAnalytics(), loadMentees(), loadMentorshipRequests()]);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      showNotification('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMentees = async () => {
    try {
      const res = await mentorshipsAPI.getMyMentees();
      setMentees(res.data.mentees || []);
      if (typeof res.data.limit === 'number') setMenteeLimit(res.data.limit);
    } catch (e) {
      console.error('Load mentees error:', e);
      setMentees([]);
    }
  };

  const loadMentorshipRequests = async () => {
    try {
      const res = await mentorshipsAPI.listRequests();
      setMentorshipRequests(res.data.requests || []);
    } catch (e) {
      console.error('Load mentorship requests error:', e);
      setMentorshipRequests([]);
    }
  };

  const loadStudents = async () => {
    try {
      const res = await usersAPI.searchStudents({ search: studentSearch || undefined, batch: studentBatch || undefined, limit: 10 });
      setStudents(res.data.users || []);
    } catch (e) {
      console.error('Load students error:', e);
      setStudents([]);
    }
  };

  const loadFundingRequests = async () => {
    try {
      const res = await fundingAPI.listRequests({ status: 'open' });
      setFundingRequests(res.data.requests || []);
    } catch (e) {
      console.error('Load funding requests error:', e);
      setFundingRequests([]);
    }
  };

  const loadFundingAnalytics = async () => {
    try {
      const res = await fundingAPI.getAnalytics();
      setFundingTotals({ totalNeeded: res.data.totalNeeded || 0, totalFulfilled: res.data.totalFulfilled || 0 });
    } catch (e) {
      console.error('Load funding analytics error:', e);
      setFundingTotals({ totalNeeded: 0, totalFulfilled: 0 });
    }
  };

  const handleContribute = async (requestId, amount = 1000) => {
    try {
      setContributeLoadingId(requestId);
      const session = await fundingAPI.createCheckoutSession(requestId, amount);
      if (session.data?.url) {
        window.location.href = session.data.url;
        return;
      }
      throw new Error('Stripe checkout unavailable');
    } catch (e) {
      console.error('Contribute error:', e);
      showNotification('Payment failed to initialize. Please try again.', 'error');
    } finally {
      setContributeLoadingId(null);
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

  const handleAddMentee = async (studentId) => {
    try {
      await mentorshipsAPI.addMentee({ studentId });
      await loadMentees();
      showNotification('Added to your study list', 'success');
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to add mentee';
      showNotification(msg, 'error');
    }
  };

  const handleRemoveMentee = async (studentId) => {
    try {
      await mentorshipsAPI.removeMentee(studentId);
      await loadMentees();
      showNotification('Removed from your study list', 'info');
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to remove mentee';
      showNotification(msg, 'error');
    }
  };

  const handleMentorshipRequest = async (requestId, action) => {
    try {
      await mentorshipsAPI.actOnRequest(requestId, action);
      await loadMentorshipRequests();
      await loadMentees(); // Refresh mentees if accepted
      showNotification(`Request ${action}ed`, 'success');
    } catch (e) {
      const msg = e.response?.data?.message || `Failed to ${action} request`;
      showNotification(msg, 'error');
    }
  };

  // Data for charts
  const projectStatusData = [
    { name: 'Active', value: stats.activeProjects, color: '#1976d2' },
    { name: 'Completed', value: stats.completedProjects, color: '#2e7d32' },
  ];

  // Credits trend
  const [creditsData, setCreditsData] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await creditsAPI.getCreditsByMonth();
        setCreditsData(res.data.data || []);
      } catch (e) {
        setCreditsData([]);
      }
    })();
  }, []);

  return (
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <Sidebar open={true} userRole="alumni" />

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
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
            <Tooltip title="Messages">
              <IconButton 
                onClick={() => navigate('/alumni/chat')}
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
            <Button 
              variant="contained" 
              startIcon={<WorkIcon />}
              onClick={() => window.location.href = '/alumni/projects'}
            >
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

        {/* Testimonial Stats Row */}
        <Grid container spacing={3} mb={4}>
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
                      Average Rating
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.averageRating > 0 ? `${stats.averageRating}/5` : 'N/A'}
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
                      onClick={() => navigate('/alumni/testimonials')}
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
                      onClick={() => navigate('/alumni/testimonials')}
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
          {/* Funding Overview */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">Funding Overview</Typography>
                  <Chip label={`Fulfilled ${Math.min(100, Math.round((fundingTotals.totalFulfilled/(fundingTotals.totalNeeded||1))*100))}%`} color="primary" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary">Total Needed: ${(fundingTotals.totalNeeded||0).toLocaleString()}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Total Fulfilled: ${(fundingTotals.totalFulfilled||0).toLocaleString()}</Typography>
                <Box>
                  <List>
                    {fundingRequests.slice(0,5).map((req) => (
                      <ListItem key={req._id} divider>
                        <ListItemText
                          primary={`${req.student?.firstName || ''} ${req.student?.lastName || ''} - ${req.reason}`}
                          secondary={`₹${(req.fulfilledAmount||0).toLocaleString()} of ₹${(req.amountNeeded||0).toLocaleString()} • ${req.status}`}
                        />
                        <Button size="small" variant="contained" disabled={contributeLoadingId===req._id || req.status!=='open'} onClick={() => handleContribute(req._id)}>
                          {contributeLoadingId===req._id ? 'Processing...' : 'Contribute'}
                        </Button>
                      </ListItem>
                    ))}
                    {fundingRequests.length===0 && (
                      <Typography variant="body2" color="text.secondary">No open requests.</Typography>
                    )}
                  </List>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Student Search */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Find Students</Typography>
                <Box display="flex" gap={1} mb={2}>
                  <input style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #ddd' }} placeholder="Search by name/email" value={studentSearch} onChange={(e)=>setStudentSearch(e.target.value)} />
                  <input style={{ width: 140, padding: 8, borderRadius: 6, border: '1px solid #ddd' }} placeholder="Batch (e.g., 2025)" value={studentBatch} onChange={(e)=>setStudentBatch(e.target.value)} />
                  <Button variant="outlined" onClick={loadStudents}>Search</Button>
                </Box>
                <List>
                  {students.map((stu) => (
                    <ListItem key={stu._id} divider>
                      <ListItemAvatar>
                        <Avatar><PersonIcon /></Avatar>
                      </ListItemAvatar>
                      <ListItemText primary={`${stu.firstName||''} ${stu.lastName||''}`} secondary={`${stu.email} • ${stu.batch || '-'}`} />
                      <Button size="small" sx={{ mr: 1 }} onClick={() => navigate('/alumni/chat')}>Message</Button>
                      <Button size="small" variant="contained" onClick={() => handleAddMentee(stu._id)} disabled={mentees.some(m => m.student?._id === stu._id) || mentees.length >= menteeLimit}>
                        {mentees.some(m => m.student?._id === stu._id) ? 'Added' : 'Add to Study List'}
                      </Button>
                    </ListItem>
                  ))}
                  {students.length===0 && (
                    <Typography variant="body2" color="text.secondary">No students found.</Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* My Mentees */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">My Mentees</Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip label={`${mentees.length} / ${menteeLimit}`} size="small" />
                    <Button size="small" variant="outlined" onClick={async ()=>{
                      const newLimit = prompt('Set max mentees (1-50):', String(menteeLimit));
                      if (!newLimit) return;
                      const val = parseInt(newLimit);
                      if (!Number.isFinite(val)) return showNotification('Invalid number', 'error');
                      try {
                        setUpdatingLimit(true);
                        const res = await mentorshipsAPI.updateLimit(val);
                        setMenteeLimit(res.data.limit);
                        showNotification('Mentee limit updated', 'success');
                      } catch (e) {
                        showNotification(e.response?.data?.message || 'Failed to update limit', 'error');
                      } finally {
                        setUpdatingLimit(false);
                      }
                    }} disabled={updatingLimit}>Change</Button>
                  </Box>
                </Box>
                <List>
                  {mentees.map((m) => (
                    <ListItem key={m.student?._id} divider>
                      <ListItemAvatar>
                        <Avatar><PersonIcon /></Avatar>
                      </ListItemAvatar>
                      <ListItemText primary={`${m.student?.firstName||''} ${m.student?.lastName||''}`} secondary={`${m.student?.email}${m.pod ? ` • Pod: ${m.pod?.name}` : ''}`} />
                      <Button size="small" onClick={() => handleRemoveMentee(m.student?._id)} color="error">Remove</Button>
                    </ListItem>
                  ))}
                  {mentees.length===0 && (
                    <Typography variant="body2" color="text.secondary">No mentees yet. Add students to your study list.</Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Mentorship Requests */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Mentorship Requests</Typography>
                <List>
                  {mentorshipRequests.map((req) => (
                    <ListItem key={req._id} divider>
                      <ListItemAvatar>
                        <Avatar><PersonIcon /></Avatar>
                      </ListItemAvatar>
                      <ListItemText 
                        primary={`${req.student?.firstName||''} ${req.student?.lastName||''}`} 
                        secondary={`${req.student?.email} • Batch ${req.student?.batch || '-'}${req.message ? ` • "${req.message}"` : ''}`} 
                      />
                      <Box display="flex" gap={1}>
                        <Button size="small" variant="contained" color="success" onClick={() => handleMentorshipRequest(req._id, 'accept')}>Accept</Button>
                        <Button size="small" variant="outlined" color="error" onClick={() => handleMentorshipRequest(req._id, 'reject')}>Reject</Button>
                      </Box>
                    </ListItem>
                  ))}
                  {mentorshipRequests.length===0 && (
                    <Typography variant="body2" color="text.secondary">No pending requests.</Typography>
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
                  <Button 
                    size="small" 
                    variant="outlined"
                    onClick={() => window.location.href = '/alumni/projects'}
                  >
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
                  <Button 
                    size="small" 
                    variant="outlined"
                    onClick={() => window.location.href = '/alumni/events'}
                  >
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
                  <Button 
                    size="small" 
                    variant="outlined"
                    onClick={() => window.location.href = '/alumni/pods'}
                  >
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

export default AlumniDashboard;
