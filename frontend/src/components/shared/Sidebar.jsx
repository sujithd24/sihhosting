import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  Collapse,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Event as EventIcon,
  Analytics as AnalyticsIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Chat as ChatIcon,
  CreditCard as CreditCardIcon,
  Group as GroupIcon,
  Assignment as AssignmentIcon,
  ConnectWithoutContact as ConnectIcon,
  SmartToy as MentorBotIcon,
  CloudUpload as DataImportIcon,
  Book as ExperiencesIcon,
  Star as TestimonialIcon,
  ExpandLess,
  ExpandMore,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { USER_ROLES, ROUTES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Sidebar component for navigation
 * Displays different menu items based on user role
 */
const Sidebar = ({ open, onClose, userRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [expandedItems, setExpandedItems] = React.useState({});

  // Handle menu item click
  const handleItemClick = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  // Handle expandable item toggle
  const handleExpandClick = (itemKey) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  // Check if current path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  // Handle logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  // Get menu items based on user role
  const getMenuItems = () => {
    switch (userRole) {
      case USER_ROLES.ADMIN:
        return [
          {
            key: 'dashboard',
            text: 'Dashboard',
            icon: <DashboardIcon />,
            path: ROUTES.ADMIN_DASHBOARD,
          },
          {
            key: 'users',
            text: 'Manage Users',
            icon: <PeopleIcon />,
            path: ROUTES.ADMIN_USERS,
          },
          {
            key: 'chat',
            text: 'Messages',
            icon: <ChatIcon />,
            path: ROUTES.ADMIN_CHAT,
          },
          {
            key: 'events',
            text: 'Events',
            icon: <EventIcon />,
            path: ROUTES.ADMIN_EVENTS,
          },
          {
            key: 'analytics',
            text: 'Analytics',
            icon: <AnalyticsIcon />,
            path: ROUTES.ADMIN_ANALYTICS,
          },
          {
            key: 'data-import',
            text: 'Data Import',
            icon: <DataImportIcon />,
            path: ROUTES.ADMIN_DATA_IMPORT,
          },
          {
            key: 'funding',
            text: 'Funding',
            icon: <SchoolIcon />,
            path: ROUTES.ADMIN_FUNDING,
          },
          {
            key: 'freelancing',
            text: 'Freelancing',
            icon: <WorkIcon />,
            path: ROUTES.ADMIN_FREELANCING,
          },
          {
            key: 'testimonials',
            text: 'Testimonials',
            icon: <TestimonialIcon />,
            path: ROUTES.ADMIN_TESTIMONIALS,
          },
        ];

      case USER_ROLES.ALUMNI:
        return [
          {
            key: 'dashboard',
            text: 'Dashboard',
            icon: <DashboardIcon />,
            path: ROUTES.ALUMNI_DASHBOARD,
          },
          {
            key: 'profile',
            text: 'Profile',
            icon: <PeopleIcon />,
            path: ROUTES.ALUMNI_PROFILE,
          },
          {
            key: 'pods',
            text: 'Pods',
            icon: <GroupIcon />,
            path: ROUTES.ALUMNI_PODS,
          },
          {
            key: 'projects',
            text: 'Projects',
            icon: <AssignmentIcon />,
            path: ROUTES.ALUMNI_PROJECTS,
          },
          {
            key: 'connect',
            text: 'Connect',
            icon: <ConnectIcon />,
            path: '/alumni/connect',
          },
          {
            key: 'credits',
            text: 'Credits',
            icon: <CreditCardIcon />,
            path: ROUTES.ALUMNI_CREDITS,
          },
          {
            key: 'experiences',
            text: 'Experiences',
            icon: <ExperiencesIcon />,
            path: ROUTES.ALUMNI_EXPERIENCES,
          },
          {
            key: 'funding',
            text: 'Funding',
            icon: <CreditCardIcon />,
            path: ROUTES.ALUMNI_FUNDING,
          },
          {
            key: 'events',
            text: 'Events',
            icon: <EventIcon />,
            path: ROUTES.ALUMNI_EVENTS,
          },
          {
            key: 'chat',
            text: 'Messages',
            icon: <ChatIcon />,
            path: ROUTES.ALUMNI_CHAT,
          },
          {
            key: 'freelancing',
            text: 'Freelancing',
            icon: <WorkIcon />,
            path: ROUTES.ALUMNI_FREELANCING,
          },
          {
            key: 'testimonials',
            text: 'Testimonials',
            icon: <TestimonialIcon />,
            path: ROUTES.ALUMNI_TESTIMONIALS,
          },
        ];

      case USER_ROLES.STUDENT:
        return [
          {
            key: 'dashboard',
            text: 'Dashboard',
            icon: <DashboardIcon />,
            path: ROUTES.STUDENT_DASHBOARD,
          },
          {
            key: 'profile',
            text: 'Profile',
            icon: <PeopleIcon />,
            path: ROUTES.STUDENT_PROFILE,
          },
          {
            key: 'connect',
            text: 'Connect',
            icon: <ConnectIcon />,
            path: ROUTES.STUDENT_CONNECT,
          },
          {
            key: 'chat',
            text: 'Messages',
            icon: <ChatIcon />,
            path: ROUTES.STUDENT_CHAT,
          },
          {
            key: 'mentor-bot',
            text: 'MentorBot',
            icon: <MentorBotIcon />,
            path: ROUTES.STUDENT_MENTOR_BOT,
          },
          {
            key: 'projects',
            text: 'Projects',
            icon: <AssignmentIcon />,
            path: ROUTES.STUDENT_PROJECTS,
          },
          {
            key: 'events',
            text: 'Events',
            icon: <EventIcon />,
            path: ROUTES.STUDENT_EVENTS,
          },
          // {
          //   key: 'scholarships',
          //   text: 'Scholarships',
          //   icon: <SchoolIcon />,
          //   path: ROUTES.STUDENT_SCHOLARSHIPS,
          // },
          {
            key: 'funding',
            text: 'Funding',
            icon: <CreditCardIcon />,
            path: ROUTES.STUDENT_FUNDING,
          },
          {
            key: 'pods',
            text: 'Pods',
            icon: <GroupIcon />,
            path: ROUTES.STUDENT_PODS,
          },
          {
            key: 'testimonials',
            text: 'Testimonials',
            icon: <TestimonialIcon />,
            path: ROUTES.STUDENT_TESTIMONIALS,
          },
        ];

      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open}
      sx={{
        width: 280,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          bgcolor: 'background.paper',
          borderRight: 1,
          borderColor: 'divider',
        },
      }}
    >
      {/* Sidebar Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
          {userRole === USER_ROLES.ADMIN ? 'Admin Panel' : 
           userRole === USER_ROLES.ALUMNI ? 'Alumni Portal' : 
           'Student Portal'}
        </Typography>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ px: 1, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.key} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              onClick={() => handleItemClick(item.path)}
              selected={isActive(item.path)}
              sx={{
                borderRadius: 1,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                  '& .MuiListItemIcon-root': {
                    color: 'primary.contrastText',
                  },
                },
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: isActive(item.path) ? 'primary.contrastText' : 'text.secondary',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: isActive(item.path) ? 'bold' : 'normal',
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Logout Button */}
      <Box sx={{ mt: 'auto', p: 1 }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 1,
              color: 'error.main',
              '&:hover': {
                bgcolor: 'error.light',
                color: 'error.contrastText',
              },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText 
              primary="Logout"
              primaryTypographyProps={{
                fontSize: '0.9rem',
                fontWeight: 'medium',
              }}
            />
          </ListItemButton>
        </ListItem>
      </Box>

      {/* Sidebar Footer */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary" display="block" textAlign="center">
          Alumni Network Platform v1.0
        </Typography>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
