import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import {
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
} from '@mui/icons-material';

/**
 * Reusable confirmation dialog component
 * Used for confirming actions like delete, block, etc.
 */
const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to perform this action?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "warning", // warning, error, info, success
  loading = false,
  confirmColor = "primary",
}) => {
  // Get icon and color based on dialog type
  const getIconAndColor = () => {
    switch (type) {
      case 'error':
        return {
          icon: <ErrorIcon color="error" />,
          color: 'error',
        };
      case 'success':
        return {
          icon: <SuccessIcon color="success" />,
          color: 'success',
        };
      case 'info':
        return {
          icon: <InfoIcon color="info" />,
          color: 'info',
        };
      case 'warning':
      default:
        return {
          icon: <WarningIcon color="warning" />,
          color: 'warning',
        };
    }
  };

  const { icon, color } = getIconAndColor();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          {icon}
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <DialogContentText sx={{ fontSize: '1rem', lineHeight: 1.6 }}>
          {message}
        </DialogContentText>
      </DialogContent>
      
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={loading}
          variant="outlined"
        >
          {cancelText}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading}
          variant="contained"
          color={confirmColor}
          startIcon={loading ? <Box sx={{ width: 16, height: 16 }} /> : null}
        >
          {loading ? 'Processing...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
