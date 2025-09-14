import React from 'react';
import { Snackbar, Alert, AlertTitle } from '@mui/material';

/**
 * Reusable notification snackbar component
 * Displays success, error, warning, and info messages
 */
const NotificationSnackbar = ({
  open,
  onClose,
  message,
  type = 'info', // success, error, warning, info
  title,
  duration = 6000,
  action,
}) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <Alert
        onClose={onClose}
        severity={type}
        variant="filled"
        action={action}
        sx={{ width: '100%' }}
      >
        {title && <AlertTitle>{title}</AlertTitle>}
        {message}
      </Alert>
    </Snackbar>
  );
};

export default NotificationSnackbar;
