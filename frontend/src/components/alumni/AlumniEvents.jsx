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
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Event as EventIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  People as PeopleIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  CheckCircle as RegisteredIcon,
} from '@mui/icons-material';
import { eventsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Events component
 * Displays and manages events for alumni
 */
const AlumniEvents = () => {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  useEffect(() => {
    const initializeData = async () => {
      // Clear any existing notifications when component loads
      setNotification({ open: false, message: '', type: 'info' });
      
      // Load events and my events data
      await loadEvents();
      await loadMyEvents();
    };
    
    initializeData();
  }, []);


  const loadEvents = async () => {
    try {
      setLoading(true);
      
      // Load events from API
      const response = await eventsAPI.getEvents({ limit: 20 });
      const eventsData = response.data.events || [];
      
      // Transform API data to match component expectations
      const transformedEvents = eventsData.map(event => ({
        id: event._id,
        title: event.title,
        description: event.description || '',
        date: new Date(event.date),
        location: event.location || '',
        maxParticipants: event.maxParticipants || 0,
        currentParticipants: event.currentParticipants || 0, // Use currentParticipants from API
        status: event.status || '',
        category: event.category || '',
        organizer: event.organizer || '',
        isRegistered: event.isRegistered || false, // Include registration status
        isFull: event.isFull || false, // Include full status
        hasSameDayConflict: event.hasSameDayConflict || false, // Include same-day conflict status
        conflictingEvent: event.conflictingEvent || null, // Include conflicting event name
      }));
      
      
      setEvents(transformedEvents);
    } catch (error) {
      console.error('Error loading events:', error);
      showNotification('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyEvents = async () => {
    try {
      // Load user's registered events from API
      const response = await eventsAPI.getMyEvents();
      const myEventsData = response.data.events || [];
      
      // Transform API data to match component expectations
      const transformedMyEvents = myEventsData.map(event => ({
        id: event._id,
        title: event.title,
        description: event.description || '',
        date: new Date(event.date),
        location: event.location || '',
        status: event.status || '',
        category: event.category || '',
        organizer: event.organizer || '',
      }));
      setMyEvents(transformedMyEvents);
    } catch (error) {
      console.error('Error loading my events:', error);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleRefresh = async () => {
    await loadEvents();
    await loadMyEvents();
    showNotification('Data refreshed', 'success');
  };

  const handleRegisterEvent = async (event) => {
    try {
      
      // Call API to register for the event
      await eventsAPI.registerForEvent(event.id);
      showNotification(`Successfully registered for ${event.title}`, 'success');
      
      // Reload events to update participant count and registration status
      loadEvents();
      loadMyEvents();
    } catch (error) {
      console.error('Error registering for event:', error);
      console.error('Full error object:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      console.error('Error response status:', error.response?.status);
      console.error('Error response statusText:', error.response?.statusText);
      
      const errorMessage = error.response?.data?.message || 'Failed to register for event';
      
      // If user is already registered, reload data to sync UI state instead of showing error
      if (errorMessage.includes('already registered')) {
        // Don't show error notification, just reload data to sync UI
        await loadEvents();
        await loadMyEvents();
        showNotification('Registration status updated', 'info');
      } else {
        showNotification(errorMessage, 'error');
      }
    }
  };

  const handleUnregisterEvent = async (event) => {
    try {
      // Call API to unregister from the event
      await eventsAPI.unregisterFromEvent(event.id);
      showNotification(`Successfully unregistered from ${event.title}`, 'info');
      
      // Reload events to update participant count
      loadEvents();
      loadMyEvents();
    } catch (error) {
      console.error('Error unregistering from event:', error);
      showNotification(error.response?.data?.message || 'Failed to unregister from event', 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming':
        return 'primary';
      case 'ongoing':
        return 'success';
      case 'completed':
        return 'default';
      default:
        return 'default';
    }
  };

  const isRegistered = (eventId) => {
    // Check if the event has isRegistered property from API
    const event = events.find(e => e.id === eventId);
    return event ? event.isRegistered : false;
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3,maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Events
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadEvents}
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
                      Upcoming Events
                    </Typography>
                    <Typography variant="h4" component="div">
                      {events.filter(e => e.status === 'upcoming').length}
                    </Typography>
                  </Box>
                  <EventIcon color="primary" sx={{ fontSize: 40 }} />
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
                      My Events
                    </Typography>
                    <Typography variant="h4" component="div">
                      {myEvents.length}
                    </Typography>
                  </Box>
                  <RegisteredIcon color="success" sx={{ fontSize: 40 }} />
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
                      Total Participants
                    </Typography>
                    <Typography variant="h4" component="div">
                      {events.reduce((sum, event) => sum + event.currentParticipants, 0)}
                    </Typography>
                  </Box>
                  <PeopleIcon color="info" sx={{ fontSize: 40 }} />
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
                      {myEvents.filter(e => e.status === 'attended').length}
                    </Typography>
                  </Box>
                  <EventIcon color="warning" sx={{ fontSize: 40 }} />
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
                  placeholder="Search events..."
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
                    <MenuItem value="all">All Events</MenuItem>
                    <MenuItem value="upcoming">Upcoming</MenuItem>
                    <MenuItem value="ongoing">Ongoing</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={handleRefresh}
                  disabled={loading}
                >
                  Refresh
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Events List */}
        <Grid container spacing={3}>
          {filteredEvents.map((event) => (
            <Grid item xs={12} md={6} key={event.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="div">
                      {event.title}
                    </Typography>
                    <Chip
                      label={event.status}
                      color={getStatusColor(event.status)}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {event.description}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <ScheduleIcon fontSize="small" color="action" />
                      <Typography variant="caption">
                        {event.date.toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <LocationIcon fontSize="small" color="action" />
                      <Typography variant="caption">
                        {event.location}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <PeopleIcon fontSize="small" color="action" />
                      <Typography variant="caption">
                        {event.currentParticipants}/{event.maxParticipants}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    Category: {event.category} • Organized by: {event.organizer}
                  </Typography>
                  
                  <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                    {isRegistered(event.id) ? (
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleUnregisterEvent(event)}
                      >
                        Unregister
                      </Button>
                    ) : (
                      <Tooltip 
                        title={event.hasSameDayConflict ? 
                          `You are already registered for "${event.conflictingEvent}" on the same day` : 
                          event.isFull ? 'Event is full' : 'Register for this event'
                        }
                      >
                        <span>
                          <Button
                            variant="contained"
                            onClick={() => handleRegisterEvent(event)}
                            disabled={event.isFull || event.hasSameDayConflict}
                            color={event.hasSameDayConflict ? 'warning' : 'primary'}
                          >
                            {event.isFull ? 'Full' : 
                             event.hasSameDayConflict ? 'Same Day Conflict' : 'Register'}
                          </Button>
                        </span>
                      </Tooltip>
                    )}
                    <Box display="flex" gap={1}>
                      <Tooltip title="Add to Calendar">
                        <IconButton size="small">
                          <ScheduleIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* My Events */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              My Registered Events
            </Typography>
            <List>
              {myEvents.map((event, index) => (
                <React.Fragment key={event.id}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <EventIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={event.title}
                      secondary={event.date.toLocaleDateString()}
                    />
                    <Chip
                      label={event.status}
                      color={event.status === 'attended' ? 'success' : 'primary'}
                      size="small"
                    />
                  </ListItem>
                  {index < myEvents.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>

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

export default AlumniEvents;
