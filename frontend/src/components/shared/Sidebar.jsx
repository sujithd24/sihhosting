import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Avatar,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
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
  Logout as LogoutIcon,
  AutoAwesome as BrandIcon,
} from '@mui/icons-material';
import { USER_ROLES, ROUTES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';

const SIDEBAR_WIDTH = 280;
const SKY = '#0284C7';
const SKY_TINT = '#F0F9FF';
const INK = '#0F172A';
const MUTED = '#64748B';
const BRAND_GRADIENT = 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)';
const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Admin Panel',
  [USER_ROLES.ALUMNI]: 'Alumni Portal',
  [USER_ROLES.STUDENT]: 'Student Portal',
};

// Every page mounts its own Sidebar, so only play the entrance stagger once per load
let hasPlayedEntrance = false;

/**
 * Sidebar component for navigation
 * Displays different menu items based on user role
 */
const Sidebar = ({ open, onClose, userRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();
  const [animateEntrance] = React.useState(() => !hasPlayedEntrance);

  const listRef = React.useRef(null);

  React.useEffect(() => {
    hasPlayedEntrance = true;
  }, []);

  // The sidebar remounts on every page, so bring the current page's item into view
  React.useEffect(() => {
    const activeItem = listRef.current?.querySelector('[data-active]');
    activeItem?.scrollIntoView({ block: 'nearest' });
  }, [location.pathname]);

  // Handle menu item click
  const handleItemClick = (path) => {
    navigate(path);
    if (onClose) onClose();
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
          { key: 'dashboard', text: 'Dashboard', icon: <DashboardIcon />, path: ROUTES.ADMIN_DASHBOARD },
          { key: 'users', text: 'Manage Users', icon: <PeopleIcon />, path: ROUTES.ADMIN_USERS },
          { key: 'chat', text: 'Messages', icon: <ChatIcon />, path: ROUTES.ADMIN_CHAT },
          { key: 'events', text: 'Events', icon: <EventIcon />, path: ROUTES.ADMIN_EVENTS },
          { key: 'analytics', text: 'Analytics', icon: <AnalyticsIcon />, path: ROUTES.ADMIN_ANALYTICS },
          { key: 'data-import', text: 'Data Import', icon: <DataImportIcon />, path: ROUTES.ADMIN_DATA_IMPORT },
          { key: 'funding', text: 'Funding', icon: <SchoolIcon />, path: ROUTES.ADMIN_FUNDING },
          { key: 'freelancing', text: 'Freelancing', icon: <WorkIcon />, path: ROUTES.ADMIN_FREELANCING },
          { key: 'testimonials', text: 'Testimonials', icon: <TestimonialIcon />, path: ROUTES.ADMIN_TESTIMONIALS },
        ];

      case USER_ROLES.ALUMNI:
        return [
          { key: 'dashboard', text: 'Dashboard', icon: <DashboardIcon />, path: ROUTES.ALUMNI_DASHBOARD },
          { key: 'profile', text: 'Profile', icon: <PeopleIcon />, path: ROUTES.ALUMNI_PROFILE },
          { key: 'pods', text: 'Pods', icon: <GroupIcon />, path: ROUTES.ALUMNI_PODS },
          { key: 'projects', text: 'Projects', icon: <AssignmentIcon />, path: ROUTES.ALUMNI_PROJECTS },
          { key: 'connect', text: 'Connect', icon: <ConnectIcon />, path: '/alumni/connect' },
          { key: 'credits', text: 'Credits', icon: <CreditCardIcon />, path: ROUTES.ALUMNI_CREDITS },
          { key: 'experiences', text: 'Experiences', icon: <ExperiencesIcon />, path: ROUTES.ALUMNI_EXPERIENCES },
          { key: 'funding', text: 'Funding', icon: <CreditCardIcon />, path: ROUTES.ALUMNI_FUNDING },
          { key: 'events', text: 'Events', icon: <EventIcon />, path: ROUTES.ALUMNI_EVENTS },
          { key: 'chat', text: 'Messages', icon: <ChatIcon />, path: ROUTES.ALUMNI_CHAT },
          { key: 'freelancing', text: 'Freelancing', icon: <WorkIcon />, path: ROUTES.ALUMNI_FREELANCING },
          { key: 'testimonials', text: 'Testimonials', icon: <TestimonialIcon />, path: ROUTES.ALUMNI_TESTIMONIALS },
        ];

      case USER_ROLES.STUDENT:
        return [
          { key: 'dashboard', text: 'Dashboard', icon: <DashboardIcon />, path: ROUTES.STUDENT_DASHBOARD },
          { key: 'profile', text: 'Profile', icon: <PeopleIcon />, path: ROUTES.STUDENT_PROFILE },
          { key: 'connect', text: 'Connect', icon: <ConnectIcon />, path: ROUTES.STUDENT_CONNECT },
          { key: 'chat', text: 'Messages', icon: <ChatIcon />, path: ROUTES.STUDENT_CHAT },
          { key: 'mentor-bot', text: 'MentorBot', icon: <MentorBotIcon />, path: ROUTES.STUDENT_MENTOR_BOT },
          { key: 'projects', text: 'Projects', icon: <AssignmentIcon />, path: ROUTES.STUDENT_PROJECTS },
          { key: 'events', text: 'Events', icon: <EventIcon />, path: ROUTES.STUDENT_EVENTS },
          // { key: 'scholarships', text: 'Scholarships', icon: <SchoolIcon />, path: ROUTES.STUDENT_SCHOLARSHIPS },
          { key: 'funding', text: 'Funding', icon: <CreditCardIcon />, path: ROUTES.STUDENT_FUNDING },
          { key: 'pods', text: 'Pods', icon: <GroupIcon />, path: ROUTES.STUDENT_PODS },
          { key: 'testimonials', text: 'Testimonials', icon: <TestimonialIcon />, path: ROUTES.STUDENT_TESTIMONIALS },
        ];

      default:
        return [];
    }
  };

  const menuItems = getMenuItems();
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';
  const enterProps = (index) => (animateEntrance
    ? { className: 'sidebar-item-enter', style: { animationDelay: `${120 + index * 45}ms` } }
    : {});

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open}
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
          borderRadius: 0,
          border: 'none',
          color: INK,
          backgroundColor: alpha('#FFFFFF', 0.88),
          backdropFilter: 'blur(20px) saturate(160%)',
          borderRight: `1px solid ${alpha(SKY, 0.1)}`,
          boxShadow: '4px 0 24px -12px rgba(15,23,42,0.12)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Brand */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2.5,
            display: 'grid',
            placeItems: 'center',
            background: BRAND_GRADIENT,
            boxShadow: '0 6px 16px -6px rgba(2,132,199,0.6)',
          }}
        >
          <BrandIcon sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.02rem', letterSpacing: '-0.01em', color: INK, lineHeight: 1.2 }}>
            AlumniConnect
          </Typography>
          <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: SKY }}>
            {ROLE_LABELS[userRole] || 'Portal'}
          </Typography>
        </Box>
      </Box>

      {/* Signed-in user */}
      {user && (
        <Box
          sx={{
            mx: 2,
            mb: 0.5,
            px: 1.5,
            py: 1.25,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            borderRadius: 3,
            bgcolor: SKY_TINT,
            border: `1px solid ${alpha(SKY, 0.1)}`,
          }}
        >
          <Avatar sx={{ width: 34, height: 34, fontSize: 13, background: 'linear-gradient(135deg, #38BDF8, #6366F1)' }}>
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 700, color: INK }}>
              {user.firstName} {user.lastName}
            </Typography>
            <Typography noWrap sx={{ fontSize: 12, color: MUTED }}>
              {user.email}
            </Typography>
          </Box>
        </Box>
      )}

      <Typography sx={{ px: 3, pt: 1.75, pb: 0.75, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.14em', color: '#94A3B8' }}>
        MENU
      </Typography>

      {/* Navigation Menu: fades at the edges instead of hard-clipping when it scrolls */}
      <List
        ref={listRef}
        sx={{
          px: 1.5,
          py: 0.5,
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          maskImage: 'linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 18px), transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 18px), transparent 100%)',
        }}
      >
        {menuItems.map((item, index) => {
          const active = isActive(item.path);
          return (
            <ListItem key={item.key} disablePadding sx={{ mb: 0.25 }} {...enterProps(index)}>
              <ListItemButton
                onClick={() => handleItemClick(item.path)}
                selected={active}
                data-active={active || undefined}
                sx={{
                  position: 'relative',
                  borderRadius: 2.5,
                  py: 0.8,
                  color: '#475569',
                  transition: 'transform .35s cubic-bezier(.22,1,.36,1), background-color .2s, color .2s',
                  '&:hover': {
                    bgcolor: alpha(SKY, 0.06),
                    color: INK,
                    transform: 'translateX(3px)',
                    '& .MuiListItemIcon-root': { color: SKY },
                  },
                  '&.Mui-selected, &.Mui-selected:hover': {
                    bgcolor: '#E0F2FE',
                    color: '#075985',
                    transform: 'none',
                  },
                  '&.Mui-selected::before': {
                    content: '""',
                    position: 'absolute',
                    left: -12,
                    top: '22%',
                    bottom: '22%',
                    width: 3,
                    borderRadius: 3,
                    bgcolor: SKY,
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 38,
                    color: active ? SKY : '#94A3B8',
                    transition: 'color .2s',
                    '& svg': { fontSize: 21 },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: active ? 700 : 500 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Logout Button */}
      <Box sx={{ px: 1.5, pt: 1, pb: 1.5, borderTop: `1px solid ${alpha('#0F172A', 0.06)}` }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2.5,
            py: 0.8,
            color: '#64748B',
            transition: 'background-color .2s, color .2s',
            '&:hover': { bgcolor: alpha('#EF4444', 0.08), color: '#DC2626' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 38, color: 'inherit', '& svg': { fontSize: 21 } }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }} />
        </ListItemButton>
        <Typography sx={{ mt: 0.75, fontSize: 11, textAlign: 'center', color: '#94A3B8' }}>
          Alumni Network Platform v1.0
        </Typography>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
