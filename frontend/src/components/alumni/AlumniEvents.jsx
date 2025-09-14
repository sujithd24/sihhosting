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
    loadEvents();
    loadMyEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      // Mock data
      const mockEvents = [
        {
          id: '1',
          title: 'Tech Meetup 2024',
          description: 'Annual technology meetup for alumni and students',
          date: new Date('2024-03-15'),
          location: 'Virtual',
          maxParticipants: 100,
          currentParticipants: 45,
          status: 'upcoming',
          category: 'Technology',
          organizer: 'Alumni Association',
        },
        {
          id: '2',
          title: 'Career Guidance Session',
          description: 'Get career advice from industry experts',
          date: new Date('2024-03-20'),
          location: 'Campus Auditorium',
          maxParticipants: 50,
          currentParticipants: 23,
          status: 'upcoming',
          category: 'Career',
          organizer: 'Career Services',
        },
        {
          id: '3',
          title: 'Networking Dinner',
          description: 'Connect with fellow alumni over dinner',
          date: new Date('2024-02-28'),
          location: 'Grand Hotel',
          maxParticipants: 30,
          currentParticipants: 30,
          status: 'completed',
          category: 'Networking',
          organizer: 'Alumni Association',
        },
      ];
      setEvents(mockEvents);
    } catch (error) {
      console.error('Error loading events:', error);
      showNotification('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyEvents = async () => {
    try {
      // Mock data for registered events
      const mockMyEvents = [
        {
          id: '1',
          title: 'Tech Meetup 2024',
          date: new Date('2024-03-15'),
          status: 'registered',
        },
        {
          id: '4',
          title: 'Workshop: React Advanced',
          date: new Date('2024-02-25'),
          status: 'attended',
        },
      ];
      setMyEvents(mockMyEvents);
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

  const handleRegisterEvent = async (event) => {
    try {
      // In a real app, you would call the API to register for the event
      showNotification(`Registered for ${event.title}`, 'success');
      loadMyEvents();
    } catch (error) {
      console.error('Error registering for event:', error);
      showNotification('Failed to register for event', 'error');
    }
  };

  const handleUnregisterEvent = async (event) => {
    try {
      // In a real app, you would call the API to unregister from the event
      showNotification(`Unregistered from ${event.title}`, 'info');
      loadMyEvents();
    } catch (error) {
      console.error('Error unregistering from event:', error);
      showNotification('Failed to unregister from event', 'error');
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
    return myEvents.some(event => event.id === eventId);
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
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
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
                      <Button
                        variant="contained"
                        onClick={() => handleRegisterEvent(event)}
                        disabled={event.currentParticipants >= event.maxParticipants}
                      >
                        {event.currentParticipants >= event.maxParticipants ? 'Full' : 'Register'}
                      </Button>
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
