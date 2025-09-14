import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, Tooltip } from '@mui/material';
import { Logout as LogoutIcon } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../constants';

/**
 * Logout button component
 * Provides logout functionality with confirmation
 */
const LogoutButton = ({ variant = 'button', size = 'medium', showText = true }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Handle logout action
  const handleLogout = () => {
    // Confirm logout
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  // Render as icon button or regular button based on variant
  if (variant === 'icon') {
    return (
      <Tooltip title="Logout">
        <IconButton
          onClick={handleLogout}
          color="inherit"
          size={size}
          aria-label="logout"
        >
          <LogoutIcon />
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <Button
      onClick={handleLogout}
      variant="outlined"
      color="error"
      size={size}
      startIcon={<LogoutIcon />}
      sx={{ ml: 2 }}
    >
      {showText && 'Logout'}
    </Button>
  );
};

export default LogoutButton;
