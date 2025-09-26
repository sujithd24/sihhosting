import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Chip,
  Pagination,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Star as StarIcon,
  FilterList as FilterIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { testimonialsAPI, usersAPI } from '../../services/api';
import TestimonialCard from './TestimonialCard';
import TestimonialDialog from './TestimonialDialog';
import Sidebar from './Sidebar';
import NotificationSnackbar from './NotificationSnackbar';

/**
 * TestimonialsPage - Main component for managing testimonials
 * Displays received and sent testimonials with filtering and search
 */
const TestimonialsPage = ({ userRole = 'student' }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  
  // Testimonial dialog
  const [testimonialDialogOpen, setTestimonialDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // User search for sending testimonials
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [userSearchOpen, setUserSearchOpen] = useState(false);
  const [userSearchLoading, setUserSearchLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'mentorship', label: 'Mentorship' },
    { value: 'collaboration', label: 'Collaboration' },
    { value: 'project', label: 'Project Work' },
    { value: 'general', label: 'General' },
    { value: 'professional', label: 'Professional' },
    { value: 'academic', label: 'Academic' },
  ];

  const ratings = [
    { value: '', label: 'All Ratings' },
    { value: '5', label: '5 Stars' },
    { value: '4', label: '4+ Stars' },
    { value: '3', label: '3+ Stars' },
    { value: '2', label: '2+ Stars' },
    { value: '1', label: '1 Star' },
  ];

  // Load testimonials based on active tab
  const loadTestimonials = async () => {
    setLoading(true);
    setError('');
    
    try {
      const params = {
        page,
        limit: 10,
        ...(categoryFilter && { category: categoryFilter }),
        ...(ratingFilter && { rating: ratingFilter }),
      };

      let response;
      if (activeTab === 0) {
        // Received testimonials
        response = await testimonialsAPI.getReceived(localStorage.getItem('userId'), params);
      } else {
        // Sent testimonials
        response = await testimonialsAPI.getSent(localStorage.getItem('userId'), params);
      }

      setTestimonials(response.data.testimonials || []);
      setTotalPages(response.data.totalPages || 1);
      setTotal(response.data.total || 0);
    } catch (error) {
      console.error('Load testimonials error:', error);
      setError('Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  // Search users for sending testimonials
  const searchUsers = async (term) => {
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }

    setUserSearchLoading(true);
    try {
      // Search for users by name or email
      const response = await usersAPI.getUsers({ 
        search: term,
        limit: 10 
      });
      setSearchResults(response.data.users || []);
    } catch (error) {
      console.error('Search users error:', error);
      setSearchResults([]);
    } finally {
      setUserSearchLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, [activeTab, page, categoryFilter, ratingFilter]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchUsers(userSearchTerm);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [userSearchTerm]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setPage(1);
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleSendTestimonial = (user) => {
    setSelectedUser(user);
    setTestimonialDialogOpen(true);
    setUserSearchOpen(false);
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleTestimonialSuccess = () => {
    loadTestimonials();
    showNotification('Testimonial saved successfully!', 'success');
  };

  const handleTestimonialUpdate = (updatedTestimonial) => {
    setTestimonials(prev => 
      prev.map(t => t._id === updatedTestimonial._id ? updatedTestimonial : t)
    );
    showNotification('Testimonial updated successfully!', 'success');
  };

  const handleTestimonialDelete = (testimonialId) => {
    setTestimonials(prev => prev.filter(t => t._id !== testimonialId));
    showNotification('Testimonial deleted successfully!', 'success');
  };

  const filteredTestimonials = testimonials.filter(testimonial => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      testimonial.title.toLowerCase().includes(searchLower) ||
      testimonial.content.toLowerCase().includes(searchLower) ||
      testimonial.fromUserName.toLowerCase().includes(searchLower) ||
      testimonial.toUserName.toLowerCase().includes(searchLower)
    );
  });

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole={userRole} />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Testimonials
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadTestimonials}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setUserSearchOpen(true)}
            >
              Send Testimonial
            </Button>
          </Box>
        </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            <TextField
              placeholder="Search testimonials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 200 }}
            />
            
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                label="Category"
              >
                {categories.map((category) => (
                  <MenuItem key={category.value} value={category.value}>
                    {category.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Rating</InputLabel>
              <Select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                label="Rating"
              >
                {ratings.map((rating) => (
                  <MenuItem key={rating.value} value={rating.value}>
                    {rating.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label={`Received (${total})`} />
            <Tab label="Sent" />
          </Tabs>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {filteredTestimonials.length === 0 ? (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  No testimonials found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {activeTab === 0 
                    ? "You haven't received any testimonials yet."
                    : "You haven't sent any testimonials yet."
                  }
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Box>
              {filteredTestimonials.map((testimonial) => (
                <TestimonialCard
                  key={testimonial._id}
                  testimonial={testimonial}
                  canEdit={activeTab === 1}
                  onUpdate={handleTestimonialUpdate}
                  onDelete={handleTestimonialDelete}
                />
              ))}
            </Box>
          )}

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {/* User Search Dialog */}
      <Dialog open={userSearchOpen} onClose={() => setUserSearchOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Testimonial</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            placeholder="Search for a user to send testimonial to..."
            value={userSearchTerm}
            onChange={(e) => setUserSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          
          {userSearchLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress />
            </Box>
          ) : (
            <List>
              {searchResults
                .filter(user => user._id !== localStorage.getItem('userId')) // Don't show current user
                .map((user) => (
                <ListItem
                  key={user._id}
                  secondaryAction={
                    <Button
                      variant="outlined"
                      onClick={() => handleSendTestimonial(user)}
                    >
                      Send
                    </Button>
                  }
                >
                  <ListItemAvatar>
                    <Avatar>
                      {user.firstName?.charAt(0) || 'U'}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${user.firstName} ${user.lastName}`}
                    secondary={`${user.role} • ${user.email}`}
                  />
                </ListItem>
              ))}
              {searchResults.filter(user => user._id !== localStorage.getItem('userId')).length === 0 && !userSearchLoading && (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                  No users found. Try a different search term.
                </Typography>
              )}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserSearchOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

        {/* Testimonial Dialog */}
        <TestimonialDialog
          open={testimonialDialogOpen}
          onClose={() => setTestimonialDialogOpen(false)}
          toUser={selectedUser}
          onSuccess={handleTestimonialSuccess}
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

export default TestimonialsPage;

