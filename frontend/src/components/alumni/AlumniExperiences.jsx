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
  Paper,
  Avatar,
  Divider,
  Rating,
  Alert,
  LinearProgress,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Star as StarIcon,
  Work as WorkIcon,
  School as SchoolIcon,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  ThumbUp as ThumbUpIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { experiencesAPI } from '../../services/api';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Experiences Component
 * Allows alumni to share their experiences and view others' experiences
 */
const AlumniExperiences = () => {
  const { user } = useAuth();
  
  // State management
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    company: '',
    position: '',
    experience: '',
    challenges: '',
    learnings: '',
    advice: '',
    rating: 5,
    location: '',
    duration: '',
    skills: [],
    tags: []
  });

  // Experience categories
  const categories = [
    { value: 'internship', label: 'Internship Experience' },
    { value: 'fulltime', label: 'Full-time Job' },
    { value: 'freelance', label: 'Freelance Work' },
    { value: 'startup', label: 'Startup Experience' },
    { value: 'research', label: 'Research Work' },
    { value: 'volunteer', label: 'Volunteer Work' },
    { value: 'other', label: 'Other' }
  ];

  // Load experiences on component mount
  useEffect(() => {
    loadExperiences();
  }, []);

  // Load experiences from API
  const loadExperiences = async () => {
    try {
      setLoading(true);
      const response = await experiencesAPI.getExperiences();
      setExperiences(response.data.experiences || []);
    } catch (error) {
      console.error('Error loading experiences:', error);
      showNotification('Failed to load experiences', 'error');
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

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle skills input
  const handleSkillsChange = (event) => {
    const value = event.target.value;
    const skills = typeof value === 'string' ? value.split(',').map(s => s.trim()) : value;
    setFormData(prev => ({
      ...prev,
      skills: skills
    }));
  };

  // Handle tags input
  const handleTagsChange = (event) => {
    const value = event.target.value;
    const tags = typeof value === 'string' ? value.split(',').map(t => t.trim()) : value;
    setFormData(prev => ({
      ...prev,
      tags: tags
    }));
  };

  // Open dialog for new experience
  const handleOpenDialog = () => {
    setEditingExperience(null);
    setFormData({
      title: '',
      category: '',
      company: '',
      position: '',
      experience: '',
      challenges: '',
      learnings: '',
      advice: '',
      rating: 5,
      location: '',
      duration: '',
      skills: [],
      tags: []
    });
    setOpenDialog(true);
  };

  // Open dialog for editing experience
  const handleEditExperience = (experience) => {
    setEditingExperience(experience);
    setFormData({
      title: experience.title || '',
      category: experience.category || '',
      company: experience.company || '',
      position: experience.position || '',
      experience: experience.experience || '',
      challenges: experience.challenges || '',
      learnings: experience.learnings || '',
      advice: experience.advice || '',
      rating: experience.rating || 5,
      location: experience.location || '',
      duration: experience.duration || '',
      skills: experience.skills || [],
      tags: experience.tags || []
    });
    setOpenDialog(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingExperience(null);
  };

  // Submit experience
  const handleSubmitExperience = async () => {
    try {
      setSubmitting(true);
      
      const experienceData = {
        ...formData,
        author: user.id,
        authorName: `${user.firstName} ${user.lastName}`,
        authorEmail: user.email,
        authorRole: user.role
      };

      if (editingExperience) {
        // Update existing experience
        await experiencesAPI.updateExperience(editingExperience._id, experienceData);
        showNotification('Experience updated successfully', 'success');
      } else {
        // Create new experience
        await experiencesAPI.createExperience(experienceData);
        showNotification('Experience shared successfully', 'success');
      }

      handleCloseDialog();
      loadExperiences();
    } catch (error) {
      console.error('Error submitting experience:', error);
      showNotification('Failed to submit experience', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete experience
  const handleDeleteExperience = async (experienceId) => {
    if (window.confirm('Are you sure you want to delete this experience?')) {
      try {
        await experiencesAPI.deleteExperience(experienceId);
        showNotification('Experience deleted successfully', 'success');
        loadExperiences();
      } catch (error) {
        console.error('Error deleting experience:', error);
        showNotification('Failed to delete experience', 'error');
      }
    }
  };

  // Filter experiences by category
  const filteredExperiences = selectedCategory === 'all' 
    ? experiences 
    : experiences.filter(exp => exp.category === selectedCategory);

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={true} userRole="alumni" />

      <Box sx={{ p: 3, flexGrow: 1 }}>
        <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            Alumni Experiences
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
          >
            Share Experience
          </Button>
        </Box>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Share your professional experiences and learn from others' journeys
        </Typography>

        {/* Category Filter */}
        <Box sx={{ mb: 3 }}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Filter by Category</InputLabel>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              label="Filter by Category"
            >
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Experiences Grid */}
        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
          </Box>
        )}

        {loading && (
          <Grid container spacing={3}>
            {[...Array(6)].map((_, idx) => (
              <Grid item xs={12} md={6} lg={4} key={idx}>
                <Card>
                  <CardContent>
                    <Skeleton variant="text" width="60%" height={28} />
                    <Skeleton variant="text" width="30%" />
                    <Skeleton variant="rectangular" height={90} sx={{ my: 2, borderRadius: 1 }} />
                    <Skeleton variant="text" width="40%" />
                    <Skeleton variant="text" width="80%" />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Grid container spacing={3}>
          {filteredExperiences.map((experience) => (
            <Grid item xs={12} md={6} lg={4} key={experience._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'box-shadow .2s ease', '&:hover': { boxShadow: 6 } }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Header */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {experience.title}
                      </Typography>
                      <Chip 
                        label={categories.find(c => c.value === experience.category)?.label || experience.category}
                        size="small"
                        color="primary"
                        sx={{ mb: 1 }}
                      />
                    </Box>
                    {experience.author === user.id && (
                      <Box>
                        <Tooltip title="Edit">
                          <IconButton 
                            size="small" 
                            onClick={() => handleEditExperience(experience)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton 
                            size="small" 
                            onClick={() => handleDeleteExperience(experience._id)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )}
                  </Box>

                  {/* Company & Position */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <BusinessIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {experience.company} - {experience.position}
                    </Typography>
                  </Box>

                  {/* Location */}
                  {experience.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {experience.location}
                      </Typography>
                    </Box>
                  )}

                  {/* Duration */}
                  {experience.duration && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CalendarIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {experience.duration}
                      </Typography>
                    </Box>
                  )}

                  {/* Rating */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Rating value={experience.rating} readOnly size="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      ({experience.rating}/5)
                    </Typography>
                  </Box>

                  {/* Experience Preview */}
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {experience.experience.substring(0, 150)}...
                  </Typography>

                  {/* Skills */}
                  {experience.skills && experience.skills.length > 0 && (
                    <Box sx={{ mb: 2 }}>
                      {experience.skills.slice(0, 3).map((skill, index) => (
                        <Chip
                          key={index}
                          label={skill}
                          size="small"
                          variant="outlined"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                      {experience.skills.length > 3 && (
                        <Chip
                          label={`+${experience.skills.length - 3} more`}
                          size="small"
                          variant="outlined"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      )}
                    </Box>
                  )}

                  {/* Author & Date */}
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar sx={{ width: 24, height: 24, mr: 1, fontSize: '0.75rem' }}>
                        {experience.authorName?.[0]}
                      </Avatar>
                      <Typography variant="caption" color="text.secondary">
                        {experience.authorName}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(experience.createdAt)}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {filteredExperiences.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No experiences found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to share your experience!
            </Typography>
          </Box>
        )}

        {/* Experience Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {editingExperience ? 'Edit Experience' : 'Share Your Experience'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Experience Title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., My Software Engineering Internship at Google"
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    label="Category"
                  >
                    {categories.map((category) => (
                      <MenuItem key={category.value} value={category.value}>
                        {category.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Company/Organization"
                  value={formData.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Position/Role"
                  value={formData.position}
                  onChange={(e) => handleInputChange('position', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Duration"
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  placeholder="e.g., 3 months, 1 year"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="e.g., San Francisco, CA"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2">Rating:</Typography>
                  <Rating
                    value={formData.rating}
                    onChange={(e, newValue) => handleInputChange('rating', newValue)}
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Your Experience"
                  value={formData.experience}
                  onChange={(e) => handleInputChange('experience', e.target.value)}
                  placeholder="Describe your experience in detail..."
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Challenges Faced"
                  value={formData.challenges}
                  onChange={(e) => handleInputChange('challenges', e.target.value)}
                  placeholder="What challenges did you face and how did you overcome them?"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Key Learnings"
                  value={formData.learnings}
                  onChange={(e) => handleInputChange('learnings', e.target.value)}
                  placeholder="What did you learn from this experience?"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Advice for Others"
                  value={formData.advice}
                  onChange={(e) => handleInputChange('advice', e.target.value)}
                  placeholder="What advice would you give to others in similar situations?"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Skills Gained"
                  value={formData.skills.join(', ')}
                  onChange={handleSkillsChange}
                  placeholder="e.g., React, Python, Leadership, Communication"
                  helperText="Separate skills with commas"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Tags"
                  value={formData.tags.join(', ')}
                  onChange={handleTagsChange}
                  placeholder="e.g., remote-work, startup, mentorship, growth"
                  helperText="Add relevant tags separated by commas"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button 
              onClick={handleSubmitExperience} 
              variant="contained"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : (editingExperience ? 'Update' : 'Share')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notification */}
        <NotificationSnackbar
          open={notification.open}
          message={notification.message}
          type={notification.type}
          onClose={handleNotificationClose}
        />
        </Box>
      </Box>
    </Box>
  );
};

export default AlumniExperiences;
