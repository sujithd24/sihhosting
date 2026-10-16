import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  People as PeopleIcon,
  Work as WorkIcon,
  School as SchoolIcon,
  Event as EventIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { analyticsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Admin Analytics component
 * Displays comprehensive analytics and insights
 */
const AdminAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAlumni: 0,
    totalStudents: 0,
    totalEvents: 0,
    activeProjects: 0,
    placementRate: 0,
  });
  const [timeRange, setTimeRange] = useState('6months');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  
  // Chart data states
  const [placementTrendData, setPlacementTrendData] = useState([]);
  const [monthlyActivityData, setMonthlyActivityData] = useState([]);
  const [companyDistributionData, setCompanyDistributionData] = useState([]);

  // Load analytics data
  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Load basic stats
      const statsResponse = await analyticsAPI.getPlatformStats();
      setStats(statsResponse.data);
      
      // Load chart data
      await Promise.all([
        loadPlacementTrendData(),
        loadMonthlyActivityData(),
        loadCompanyDistributionData()
      ]);
      
    } catch (error) {
      console.error('Error loading analytics:', error);
      showNotification('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Load placement trend data
  const loadPlacementTrendData = async () => {
    try {
      // First try to get stored data
      const storedResponse = await analyticsAPI.getPlacementTrendStored();
      console.log('Stored placement trend response:', storedResponse.data);
      const storedData = storedResponse.data.trendData || [];
      
      if (storedData.length > 0) {
        setPlacementTrendData(storedData);
      } else {
        // If no stored data, generate and store new data
        const response = await analyticsAPI.getPlacementTrend();
        console.log('Generated placement trend response:', response.data);
        setPlacementTrendData(response.data.trendData || []);
      }
    } catch (error) {
      console.error('Error loading placement trend:', error);
      // Set empty array as fallback
      setPlacementTrendData([]);
    }
  };

  // Load monthly activity data
  const loadMonthlyActivityData = async () => {
    try {
      // First try to get stored data
      const storedResponse = await analyticsAPI.getMonthlyActivityStored();
      console.log('Stored monthly activity response:', storedResponse.data);
      const storedData = storedResponse.data.activityData || [];
      
      if (storedData.length > 0) {
        setMonthlyActivityData(storedData);
      } else {
        // If no stored data, generate and store new data
        const response = await analyticsAPI.getMonthlyActivity();
        console.log('Generated monthly activity response:', response.data);
        setMonthlyActivityData(response.data.activityData || []);
      }
    } catch (error) {
      console.error('Error loading monthly activity:', error);
      // Set empty array as fallback
      setMonthlyActivityData([]);
    }
  };

  // Load company distribution data
  const loadCompanyDistributionData = async () => {
    try {
      const response = await analyticsAPI.getCompanyDistribution();
      setCompanyDistributionData(response.data.companyData || []);
    } catch (error) {
      console.error('Error loading company distribution:', error);
      // Set empty array as fallback
      setCompanyDistributionData([]);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Dynamic data for charts
  const userDistributionData = [
    { name: 'Alumni', value: stats.totalAlumni, color: '#0284c7' },
    { name: 'Students', value: stats.totalStudents, color: '#0D9488' },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="admin" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Analytics Dashboard
          </Typography>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Time Range"
            >
              <MenuItem value="1month">Last Month</MenuItem>
              <MenuItem value="3months">Last 3 Months</MenuItem>
              <MenuItem value="6months">Last 6 Months</MenuItem>
              <MenuItem value="1year">Last Year</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Key Metrics Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Users
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.totalUsers}
                    </Typography>
                  </Box>
                  <PeopleIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Alumni
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.totalAlumni}
                    </Typography>
                  </Box>
                  <WorkIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Students
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.totalStudents}
                    </Typography>
                  </Box>
                  <SchoolIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Events
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.totalEvents}
                    </Typography>
                  </Box>
                  <EventIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Active Projects
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.activeProjects}
                    </Typography>
                  </Box>
                  <AssessmentIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Placement Rate
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stats.placementRate}%
                    </Typography>
                  </Box>
                  <TrendingUpIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts Section */}
        <Grid container spacing={3}>
          {/* User Distribution Pie Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  User Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={userDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {userDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Placement Trend Line Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Placement Rate Trend
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={placementTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis />
                    <RechartsTooltip />
                    <Line type="monotone" dataKey="rate" stroke="#0284c7" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Monthly Activity Bar Chart */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Monthly Activity
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyActivityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="events" fill="#0284c7" name="Events" />
                    <Bar dataKey="projects" fill="#0D9488" name="Projects" />
                    <Bar dataKey="connections" fill="#F59E0B" name="Connections" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Company Distribution */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Alumni by Company
                </Typography>
                <Box>
                  {companyDistributionData.map((company, index) => (
                    <Box key={index} display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="body2">{company.name}</Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2" color="text.secondary">
                          {company.count}
                        </Typography>
                        <Chip label={`${company.percentage}%`} size="small" color="primary" />
                      </Box>
                    </Box>
                  ))}
                </Box>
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

export default AdminAnalytics;
