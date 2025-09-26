import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
  FormControlLabel,
  Switch,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { testimonialsAPI } from '../../services/api';

/**
 * TestimonialDialog - Component for creating and editing testimonials
 * Allows users to send testimonials to other users with rating, category, and content
 */
const TestimonialDialog = ({ 
  open, 
  onClose, 
  toUser, 
  onSuccess,
  editData = null 
}) => {
  const [formData, setFormData] = useState({
    title: editData?.title || '',
    content: editData?.content || '',
    rating: editData?.rating || 5,
    category: editData?.category || 'general',
    isPublic: editData?.isPublic !== undefined ? editData.isPublic : true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { value: 'mentorship', label: 'Mentorship' },
    { value: 'collaboration', label: 'Collaboration' },
    { value: 'project', label: 'Project Work' },
    { value: 'general', label: 'General' },
    { value: 'professional', label: 'Professional' },
    { value: 'academic', label: 'Academic' },
  ];

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleRatingChange = (event, newValue) => {
    setFormData(prev => ({
      ...prev,
      rating: newValue
    }));
  };

  const handleSwitchChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.checked
    }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.rating < 1 || formData.rating > 5) {
      setError('Please select a valid rating');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (editData) {
        // Update existing testimonial
        await testimonialsAPI.update(editData._id, formData);
      } else {
        // Create new testimonial
        await testimonialsAPI.create({
          toUserId: toUser._id,
          ...formData
        });
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Testimonial error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to save testimonial';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      content: '',
      rating: 5,
      category: 'general',
      isPublic: true,
    });
    setError('');
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        {editData ? 'Edit Testimonial' : `Send Testimonial to ${toUser?.firstName} ${toUser?.lastName}`}
      </DialogTitle>
      
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Title"
            value={formData.title}
            onChange={handleChange('title')}
            fullWidth
            required
            placeholder="Brief title for your testimonial"
          />

          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select
              value={formData.category}
              onChange={handleChange('category')}
              label="Category"
            >
              {categories.map((category) => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box>
            <Typography component="legend" sx={{ mb: 1 }}>
              Rating
            </Typography>
            <Rating
              value={formData.rating}
              onChange={handleRatingChange}
              size="large"
            />
          </Box>

          <TextField
            label="Testimonial Content"
            value={formData.content}
            onChange={handleChange('content')}
            fullWidth
            multiline
            rows={4}
            required
            placeholder="Share your experience and thoughts about this person..."
          />

          <FormControlLabel
            control={
              <Switch
                checked={formData.isPublic}
                onChange={handleSwitchChange('isPublic')}
              />
            }
            label="Make this testimonial public"
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={loading}
          startIcon={loading && <CircularProgress size={20} />}
        >
          {editData ? 'Update' : 'Send'} Testimonial
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TestimonialDialog;

