import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Avatar,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Group as GroupIcon,
  Event as EventIcon,
  Redeem as RedeemIcon,
  History as HistoryIcon,
  EmojiEvents as TrophyIcon,
  Diamond as DiamondIcon,
} from '@mui/icons-material';
import { creditsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Credits component
 * Displays credits, badges, and gamification features
 */
const AlumniCredits = () => {
  const { user } = useAuth();
  // State management
  const [credits, setCredits] = useState(0);
  const [badges, setBadges] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load credits data
  useEffect(() => {
    if (user) {
      loadCreditsData();
    }
  }, [user]);

  const loadCreditsData = async () => {
    try {
      setLoading(true);
      
      // Load credits from API
      const creditsResponse = await creditsAPI.getCredits();
      const creditsData = creditsResponse.data.credits || 0;
      
      // Load badges from API
      const badgesResponse = await creditsAPI.getBadges();
      const badgesData = badgesResponse.data.badges || [];
      
      // Transform badges data
      const transformedBadges = badgesData.map(badge => ({
        id: badge._id,
        name: badge.name || '',
        description: badge.description || '',
        icon: badge.icon || '',
        earned: badge.earned || false,
        earnedDate: badge.earnedDate ? new Date(badge.earnedDate) : null,
        rarity: badge.rarity || '',
        credits: badge.credits || 0
      }));
      
      // Load transactions from API
      const transactionsResponse = await creditsAPI.getTransactions();
      const transactionsData = transactionsResponse.data.transactions || [];
      
      // Transform transactions data
      const transformedTransactions = transactionsData.map(transaction => ({
        id: transaction._id,
        type: transaction.type || '',
        amount: transaction.amount || 0,
        description: transaction.description || '',
        date: transaction.createdAt ? new Date(transaction.createdAt) : null,
        category: transaction.category || ''
      }));

      setCredits(creditsData);
      setBadges(transformedBadges);
      setTransactions(transformedTransactions);
    } catch (error) {
      console.error('Error loading credits data:', error);
      showNotification('Failed to load credits data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const getBadgeIcon = (icon) => {
    switch (icon) {
      case 'mentor':
        return <SchoolIcon />;
      case 'project':
        return <WorkIcon />;
      case 'event':
        return <EventIcon />;
      case 'scholarship':
        return <CreditCardIcon />;
      case 'pod':
        return <GroupIcon />;
      case 'profile':
        return <StarIcon />;
      default:
        return <TrophyIcon />;
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common':
        return 'default';
      case 'uncommon':
        return 'primary';
      case 'rare':
        return 'secondary';
      case 'epic':
        return 'warning';
      case 'legendary':
        return 'error';
      default:
        return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'mentoring':
        return <SchoolIcon />;
      case 'project':
        return <WorkIcon />;
      case 'event':
        return <EventIcon />;
      case 'pod':
        return <GroupIcon />;
      case 'redemption':
        return <RedeemIcon />;
      default:
        return <CreditCardIcon />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'mentoring':
        return 'success';
      case 'project':
        return 'primary';
      case 'event':
        return 'secondary';
      case 'pod':
        return 'info';
      case 'redemption':
        return 'warning';
      default:
        return 'default';
    }
  };

  const earnedBadges = badges.filter(badge => badge.earned);
  const availableBadges = badges.filter(badge => !badge.earned);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Credits & Badges
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RedeemIcon />}
            disabled={credits < 100}
          >
            Redeem Credits
          </Button>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Credits Overview */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <CreditCardIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                  {credits.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Credits
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrophyIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
                <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                  {earnedBadges.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Badges Earned
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                  {Math.floor(credits / 100)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Level
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Earned Badges */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Earned Badges
                </Typography>
                <Grid container spacing={2}>
                  {earnedBadges.map((badge) => (
                    <Grid item xs={12} sm={6} key={badge.id}>
                      <Card variant="outlined">
                        <CardContent sx={{ textAlign: 'center', py: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.main', mx: 'auto', mb: 1 }}>
                            {getBadgeIcon(badge.icon)}
                          </Avatar>
                          <Typography variant="subtitle2" gutterBottom>
                            {badge.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {badge.description}
                          </Typography>
                          <Box display="flex" justifyContent="center" gap={1} mt={1}>
                            <Chip
                              label={badge.rarity}
                              size="small"
                              color={getRarityColor(badge.rarity)}
                            />
                            <Chip
                              label={`+${badge.credits}`}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Available Badges */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Available Badges
                </Typography>
                <Grid container spacing={2}>
                  {availableBadges.map((badge) => (
                    <Grid item xs={12} sm={6} key={badge.id}>
                      <Card variant="outlined" sx={{ opacity: 0.6 }}>
                        <CardContent sx={{ textAlign: 'center', py: 2 }}>
                          <Avatar sx={{ bgcolor: 'grey.300', mx: 'auto', mb: 1 }}>
                            {getBadgeIcon(badge.icon)}
                          </Avatar>
                          <Typography variant="subtitle2" gutterBottom>
                            {badge.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {badge.description}
                          </Typography>
                          <Box display="flex" justifyContent="center" gap={1} mt={1}>
                            <Chip
                              label={badge.rarity}
                              size="small"
                              color={getRarityColor(badge.rarity)}
                            />
                            <Chip
                              label={`+${badge.credits}`}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Credit History */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Credit History
                </Typography>
                <List>
                  {transactions.map((transaction, index) => (
                    <React.Fragment key={transaction.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: `${getCategoryColor(transaction.category)}.main` }}>
                            {getCategoryIcon(transaction.category)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={transaction.description}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {transaction.date.toLocaleDateString()}
                              </Typography>
                              <Chip
                                label={transaction.category}
                                size="small"
                                color={getCategoryColor(transaction.category)}
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          }
                        />
                        <Typography
                          variant="h6"
                          color={transaction.type === 'earned' ? 'success.main' : 'error.main'}
                        >
                          {transaction.type === 'earned' ? '+' : ''}{transaction.amount}
                        </Typography>
                      </ListItem>
                      {index < transactions.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* How to Earn Credits */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  How to Earn Credits
                </Typography>
                <Stepper orientation="vertical">
                  <Step>
                    <StepLabel>Mentoring Sessions</StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        Earn 50 credits for each mentoring session with students
                      </Typography>
                    </StepContent>
                  </Step>
                  <Step>
                    <StepLabel>Project Creation</StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        Earn 100 credits for creating projects that students can apply to
                      </Typography>
                    </StepContent>
                  </Step>
                  <Step>
                    <StepLabel>Event Participation</StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        Earn 25 credits for participating in alumni events
                      </Typography>
                    </StepContent>
                  </Step>
                  <Step>
                    <StepLabel>Pod Activities</StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        Earn 30 credits for active participation in skill exchange pods
                      </Typography>
                    </StepContent>
                  </Step>
                  <Step>
                    <StepLabel>Scholarship Contributions</StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        Earn 200 credits for contributing to student scholarships
                      </Typography>
                    </StepContent>
                  </Step>
                </Stepper>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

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

export default AlumniCredits;