import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Rating,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Avatar,
  Divider,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Public as PublicIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { testimonialsAPI } from '../../services/api';
import TestimonialDialog from './TestimonialDialog';

/**
 * TestimonialCard - Component for displaying individual testimonials
 * Shows testimonial content, rating, category, and author information
 */
const TestimonialCard = ({ 
  testimonial, 
  canEdit = false, 
  onUpdate,
  onDelete 
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    setEditDialogOpen(true);
    handleMenuClose();
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      await testimonialsAPI.delete(testimonial._id);
      onDelete(testimonial._id);
      setDeleteDialogOpen(false);
    } catch (error) {
      console.error('Delete testimonial error:', error);
      // You could add a notification here if needed
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (updatedTestimonial) => {
    onUpdate(updatedTestimonial);
    setEditDialogOpen(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      mentorship: 'primary',
      collaboration: 'secondary',
      project: 'success',
      general: 'default',
      professional: 'info',
      academic: 'warning',
    };
    return colors[category] || 'default';
  };

  return (
    <>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                {testimonial.fromUser?.firstName?.charAt(0) || 'U'}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  {testimonial.fromUserName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {testimonial.fromUserRole} • {formatDate(testimonial.createdAt)}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {testimonial.isPublic ? (
                <PublicIcon color="action" fontSize="small" />
              ) : (
                <LockIcon color="action" fontSize="small" />
              )}
              
              {canEdit && (
                <IconButton size="small" onClick={handleMenuOpen}>
                  <MoreVertIcon />
                </IconButton>
              )}
            </Box>
          </Box>

          <Typography variant="h6" gutterBottom>
            {testimonial.title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Rating value={testimonial.rating} readOnly size="small" />
            <Chip 
              label={testimonial.category.charAt(0).toUpperCase() + testimonial.category.slice(1)}
              color={getCategoryColor(testimonial.category)}
              size="small"
            />
          </Box>

          <Typography variant="body1" sx={{ mb: 2 }}>
            {testimonial.content}
          </Typography>

          <Divider sx={{ my: 1 }} />
          
          <Typography variant="body2" color="text.secondary">
            Testimonial for: <strong>{testimonial.toUserName}</strong>
          </Typography>
        </CardContent>
      </Card>

      {/* Edit Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Edit Dialog */}
      <TestimonialDialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        toUser={testimonial.toUser}
        onSuccess={handleUpdate}
        editData={testimonial}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Testimonial</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this testimonial? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TestimonialCard;

