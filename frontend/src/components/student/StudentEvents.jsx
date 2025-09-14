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
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  LinearProgress,
  Avatar,
  Paper,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Event as EventIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  People as PeopleIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import { eventsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Student Events component
 * Allows students to browse and register for events
 */
const StudentEvents = () => {
  // State management
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load events data
  useEffect(() => {
    loadEvents();
    loadMyRegistrations();
  }, []);

  // Apply filters when search terms change
  useEffect(() => {
    applyFilters();
  }, [events, searchTerm, statusFilter]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getEvents({ 
        limit: 50
      });
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Error loading events:', error);
      showNotification('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyRegistrations = async () => {
    try {
      // Mock data for now - in real app, this would fetch from API
      const mockRegistrations = [
        {
          id: '1',
          eventId: '1',
          eventTitle: 'Tech Meetup 2024',
          eventDate: new Date('2024-03-15'),
          status: 'registered',
          registeredDate: new Date('2024-01-20'),
        },
        {
          id: '2',
          eventId: '2',
          eventTitle: 'Career Guidance Session',
          eventDate: new Date('2024-03-20'),
          status: 'registered',
          registeredDate: new Date('2024-01-18'),
        },
        {
          id: '3',
          eventId: '3',
          eventTitle: 'Alumni Networking Event',
          eventDate: new Date('2024-02-15'),
          status: 'attended',
          registeredDate: new Date('2024-01-15'),
        },
      ];
      setMyRegistrations(mockRegistrations);
    } catch (error) {
      console.error('Error loading registrations:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...events];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(event => event.status === statusFilter);
    }

    setFilteredEvents(filtered);
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleViewEvent = (event) => {
    setSelectedEvent(event);
    setEventDialogOpen(true);
  };

  const handleRegisterEvent = async (event) => {
    try {
      await eventsAPI.registerForEvent(event._id || event.id);
      showNotification('Successfully registered for event!', 'success');
      loadMyRegistrations();
    } catch (error) {
      console.error('Error registering for event:', error);
      showNotification('Failed to register for event', 'error');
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
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getRegistrationStatusColor = (status) => {
    switch (status) {
      case 'registered':
        return 'primary';
      case 'attended':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const isEventRegistered = (eventId) => {
    return myRegistrations.some(reg => reg.eventId === eventId && reg.status === 'registered');
  };

  const formatEventDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatEventTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Upcoming Events
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {filteredEvents.length} events available
          </Typography>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search events by title, description, or location..."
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
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value="upcoming">Upcoming</MenuItem>
                    <MenuItem value="ongoing">Ongoing</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('');
                  }}
                  fullWidth
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {/* Available Events */}
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Available Events
            </Typography>
            <Grid container spacing={2}>
              {filteredEvents.map((event) => (
                <Grid item xs={12} key={event._id || event.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box flexGrow={1}>
                          <Typography variant="h6" gutterBottom>
                            {event.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {event.description}
                          </Typography>
                          
                          <Grid container spacing={2} sx={{ mb: 2 }}>
                            <Grid item xs={12} sm={6}>
                              <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <CalendarIcon color="primary" fontSize="small" />
                                <Typography variant="body2">
                                  {formatEventDate(event.date)}
                                </Typography>
                              </Box>
                              <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <TimeIcon color="primary" fontSize="small" />
                                <Typography variant="body2">
                                  {formatEventTime(event.date)}
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              {event.location && (
                                <Box display="flex" alignItems="center" gap={1} mb={1}>
                                  <LocationIcon color="primary" fontSize="small" />
                                  <Typography variant="body2">
                                    {event.location}
                                  </Typography>
                                </Box>
                              )}
                              <Box display="flex" alignItems="center" gap={1}>
                                <PeopleIcon color="primary" fontSize="small" />
                                <Typography variant="body2">
                                  {event.participants || event.currentParticipants || 0} participants
                                </Typography>
                              </Box>
                            </Grid>
                          </Grid>

                          <Box display="flex" gap={1} mb={2}>
                            <Chip 
                              label={event.status} 
                              size="small" 
                              color={getStatusColor(event.status)}
                            />
                            {event.targetBatch && (
                              <Chip 
                                label={`Batch ${event.targetBatch}`} 
                                size="small" 
                                variant="outlined"
                              />
                            )}
                            {event.maxParticipants && (
                              <Chip 
                                label={`Max ${event.maxParticipants} participants`} 
                                size="small" 
                                variant="outlined"
                              />
                            )}
                          </Box>
                        </Box>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton onClick={() => handleViewEvent(event)}>
                              <EventIcon />
                            </IconButton>
                          </Tooltip>
                          <Button
                            variant="contained"
                            startIcon={<CheckIcon />}
                            onClick={() => handleRegisterEvent(event)}
                            disabled={event.status !== 'upcoming' || isEventRegistered(event._id || event.id)}
                          >
                            {isEventRegistered(event._id || event.id) ? 'Registered' : 'Register'}
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {filteredEvents.length === 0 && !loading && (
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <EventIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No events found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try adjusting your search criteria or filters
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Grid>

          {/* My Registrations */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  My Event Registrations
                </Typography>
                <List>
                  {myRegistrations.map((registration, index) => (
                    <React.Fragment key={registration.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <EventIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={registration.eventTitle}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {formatEventDate(registration.eventDate)}
                              </Typography>
                              <Chip
                                label={registration.status}
                                size="small"
                                color={getRegistrationStatusColor(registration.status)}
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < myRegistrations.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
                {myRegistrations.length === 0 && (
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    No registrations yet
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Event Details Dialog */}
        <Dialog
          open={eventDialogOpen}
          onClose={() => setEventDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedEvent?.title}
          </DialogTitle>
          <DialogContent>
            {selectedEvent && (
              <Box>
                <Typography variant="body1" paragraph>
                  {selectedEvent.description}
                </Typography>
                
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Date & Time
                    </Typography>
                    <Typography variant="body2">
                      {formatEventDate(selectedEvent.date)} at {formatEventTime(selectedEvent.date)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Location
                    </Typography>
                    <Typography variant="body2">
                      {selectedEvent.location || 'TBD'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Status
                    </Typography>
                    <Chip 
                      label={selectedEvent.status} 
                      size="small" 
                      color={getStatusColor(selectedEvent.status)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Participants
                    </Typography>
                    <Typography variant="body2">
                      {selectedEvent.participants || selectedEvent.currentParticipants || 0}
                      {selectedEvent.maxParticipants && ` / ${selectedEvent.maxParticipants}`}
                    </Typography>
                  </Grid>
                  {selectedEvent.targetBatch && (
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Target Batch
                      </Typography>
                      <Typography variant="body2">
                        {selectedEvent.targetBatch}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEventDialogOpen(false)}>Close</Button>
            <Button
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={() => {
                setEventDialogOpen(false);
                handleRegisterEvent(selectedEvent);
              }}
              disabled={selectedEvent?.status !== 'upcoming' || isEventRegistered(selectedEvent?._id || selectedEvent?.id)}
            >
              {isEventRegistered(selectedEvent?._id || selectedEvent?.id) ? 'Already Registered' : 'Register'}
            </Button>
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

export default StudentEvents;
