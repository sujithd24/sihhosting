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
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Send as SendIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Event as EventIcon,
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { eventsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import ConfirmDialog from '../shared/ConfirmDialog';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { EVENT_STATUS } from '../../constants';

/**
 * Admin Events Management component
 * Allows admins to create, edit, delete events and send reminders
 */
const AdminEvents = () => {
  // State management
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load events data on component mount
  useEffect(() => {
    loadEvents();
  }, []);

  // Load events from API
  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getEvents({
        search: searchTerm,
        status: statusFilter,
      });
      console.log('Events response:', response.data);
      // Ensure we're setting the events array correctly
      const eventsData = response.data?.events || response.data || [];
      setEvents(Array.isArray(eventsData) ? eventsData : []);
    } catch (error) {
      console.error('Error loading events:', error);
      showNotification('Failed to load events', 'error');
      // Set empty array on error to prevent display issues
      setEvents([]);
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

  // Handle search
  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  // Handle filter changes
  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
  };

  // Apply filters
  const applyFilters = () => {
    loadEvents();
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    loadEvents();
  };

  // Handle create event
  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setEventDialogOpen(true);
  };

  // Handle edit event
  const handleEditEvent = (event) => {
    setSelectedEvent(event);
    setEventDialogOpen(true);
  };

  // Handle delete event
  const handleDeleteEvent = (event) => {
    setSelectedEvent(event);
    setConfirmAction('delete');
    setConfirmDialogOpen(true);
  };

  // Handle send reminder
  const handleSendReminder = async (event) => {
    try {
      await eventsAPI.sendEventReminder(event._id || event.id);
      showNotification('Reminder sent successfully', 'success');
    } catch (error) {
      console.error('Error sending reminder:', error);
      showNotification('Failed to send reminder', 'error');
    }
  };

  // Confirm action
  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'delete') {
        await eventsAPI.deleteEvent(selectedEvent._id || selectedEvent.id);
        showNotification('Event deleted successfully', 'success');
      }
      
      setConfirmDialogOpen(false);
      setSelectedEvent(null);
      setConfirmAction(null);
      loadEvents();
    } catch (error) {
      console.error('Error performing action:', error);
      showNotification('Failed to perform action', 'error');
    }
  };

  // Handle event dialog close
  const handleEventDialogClose = () => {
    setEventDialogOpen(false);
    setSelectedEvent(null);
  };

  // Handle event dialog save
  const handleEventDialogSave = async (eventData) => {
    try {
      if (selectedEvent) {
        await eventsAPI.updateEvent(selectedEvent._id || selectedEvent.id, eventData);
        showNotification('Event updated successfully', 'success');
      } else {
        const response = await eventsAPI.createEvent(eventData);
        console.log('Event created:', response.data);
        showNotification('Event created successfully', 'success');
      }
      setEventDialogOpen(false);
      setSelectedEvent(null);
      // Reload events after a short delay to ensure backend has processed the request
      setTimeout(() => {
        loadEvents();
      }, 500);
    } catch (error) {
      console.error('Error saving event:', error);
      showNotification('Failed to save event', 'error');
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case EVENT_STATUS.UPCOMING:
        return 'primary';
      case EVENT_STATUS.ONGOING:
        return 'success';
      case EVENT_STATUS.COMPLETED:
        return 'default';
      case EVENT_STATUS.CANCELLED:
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="admin" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Manage Events
          </Typography>
          <Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateEvent}
              sx={{ mr: 1 }}
            >
              Add Event
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadEvents}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Search Events"
                  value={searchTerm}
                  onChange={handleSearch}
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
                    onChange={handleStatusFilterChange}
                    label="Status"
                  >
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value={EVENT_STATUS.UPCOMING}>Upcoming</MenuItem>
                    <MenuItem value={EVENT_STATUS.ONGOING}>Ongoing</MenuItem>
                    <MenuItem value={EVENT_STATUS.COMPLETED}>Completed</MenuItem>
                    <MenuItem value={EVENT_STATUS.CANCELLED}>Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box display="flex" gap={1}>
                  <Button
                    variant="contained"
                    onClick={applyFilters}
                    startIcon={<FilterIcon />}
                    fullWidth
                  >
                    Filter
                  </Button>
                </Box>
              </Grid>
            </Grid>
            <Box mt={2}>
              <Button
                variant="text"
                onClick={clearFilters}
                size="small"
              >
                Clear Filters
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Events Table */}
        <Card>
          <CardContent>
            <TableContainer component={Paper} sx={{ width: '100%', overflowX: 'auto' }}>
              <Table sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Event</TableCell>
                    <TableCell>Date & Time</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Target Batch</TableCell>
                    <TableCell>Participants</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {events.length > 0 ? (
                    events.map((event) => (
                      <TableRow key={event._id || event.id}>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <EventIcon color="primary" />
                            <Box>
                              <Typography variant="subtitle2">
                                {event.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {event.description}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(event.date).toLocaleDateString()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(event.date).toLocaleTimeString()}
                          </Typography>
                        </TableCell>
                        <TableCell>{event.location}</TableCell>
                        <TableCell>{event.targetBatch}</TableCell>
                        <TableCell>{event.participants || event.currentParticipants || 0}</TableCell>
                        <TableCell>
                          <Chip
                            label={event.status}
                            color={getStatusColor(event.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Tooltip title="Edit Event">
                              <IconButton
                                size="small"
                                onClick={() => handleEditEvent(event)}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Send Reminder">
                              <IconButton
                                size="small"
                                onClick={() => handleSendReminder(event)}
                                disabled={event.status === EVENT_STATUS.COMPLETED}
                              >
                                <SendIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Event">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteEvent(event)}
                                color="error"
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Typography variant="body2" color="text.secondary">
                          No events found. Create your first event!
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Event Dialog */}
        <EventDialog
          open={eventDialogOpen}
          onClose={handleEventDialogClose}
          onSave={handleEventDialogSave}
          event={selectedEvent}
        />

        {/* Confirm Dialog */}
        <ConfirmDialog
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          onConfirm={handleConfirmAction}
          title="Delete Event"
          message={`Are you sure you want to delete "${selectedEvent?.title}"? This action cannot be undone.`}
          confirmText="Delete"
          type="error"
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

/**
 * Event Dialog Component
 */
const EventDialog = ({ open, onClose, onSave, event }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date(),
    location: '',
    targetBatch: '',
    maxParticipants: '',
    status: EVENT_STATUS.UPCOMING,
  });

  // Update form data when event changes
  React.useEffect(() => {
    if (event) {
      setFormData({
        title: event.title || '',
        description: event.description || '',
        date: event.date ? new Date(event.date) : new Date(),
        location: event.location || '',
        targetBatch: event.targetBatch || '',
        maxParticipants: event.maxParticipants || '',
        status: event.status || EVENT_STATUS.UPCOMING,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        date: new Date(),
        location: '',
        targetBatch: '',
        maxParticipants: '',
        status: EVENT_STATUS.UPCOMING,
      });
    }
  }, [event]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date: date
    }));
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>
          {event ? 'Edit Event' : 'Create Event'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Event Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <DateTimePicker
                label="Date & Time"
                value={formData.date}
                onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Target Batch"
                name="targetBatch"
                value={formData.targetBatch}
                onChange={handleChange}
                placeholder="e.g., 2025, 2024"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Max Participants"
                name="maxParticipants"
                type="number"
                value={formData.maxParticipants}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value={EVENT_STATUS.UPCOMING}>Upcoming</MenuItem>
                  <MenuItem value={EVENT_STATUS.ONGOING}>Ongoing</MenuItem>
                  <MenuItem value={EVENT_STATUS.COMPLETED}>Completed</MenuItem>
                  <MenuItem value={EVENT_STATUS.CANCELLED}>Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {event ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default AdminEvents;
