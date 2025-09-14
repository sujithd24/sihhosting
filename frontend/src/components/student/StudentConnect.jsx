import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  ConnectWithoutContact as ConnectIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  Work as WorkIcon,
  School as SchoolIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { usersAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Student Connect component
 * Allows students to search, filter, and connect with alumni
 */
const StudentConnect = () => {
  // State management
  const { user } = useAuth();
  const [alumni, setAlumni] = useState([]);
  const [filteredAlumni, setFilteredAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [connectionDialogOpen, setConnectionDialogOpen] = useState(false);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load alumni data on component mount
  useEffect(() => {
    loadAlumni();
  }, []);

  // Filter alumni when filters change
  useEffect(() => {
    filterAlumni();
  }, [alumni, searchTerm, companyFilter, batchFilter, skillFilter]);

  // Load alumni from API
  const loadAlumni = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers({ 
        role: 'alumni',
        status: 'active'
      });
      setAlumni(response.data.users || []);
    } catch (error) {
      console.error('Error loading alumni:', error);
      showNotification('Failed to load alumni', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Filter alumni based on search and filters
  const filterAlumni = () => {
    let filtered = alumni;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(alumni => 
        alumni.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumni.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumni.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumni.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumni.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Company filter
    if (companyFilter) {
      filtered = filtered.filter(alumni => 
        alumni.company?.toLowerCase().includes(companyFilter.toLowerCase())
      );
    }

    // Batch filter
    if (batchFilter) {
      filtered = filtered.filter(alumni => 
        alumni.batch === batchFilter
      );
    }

    // Skill filter
    if (skillFilter) {
      filtered = filtered.filter(alumni => 
        alumni.skills?.some(skill => skill.toLowerCase().includes(skillFilter.toLowerCase()))
      );
    }

    setFilteredAlumni(filtered);
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Handle search
  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  // Handle connect with alumni
  const handleConnect = (alumni) => {
    setSelectedAlumni(alumni);
    setConnectionMessage('');
    setConnectionDialogOpen(true);
  };

  // Handle send connection request
  const handleSendConnectionRequest = async () => {
    try {
      // In a real app, this would send a connection request
      showNotification(`Connection request sent to ${selectedAlumni.firstName} ${selectedAlumni.lastName}!`, 'success');
      setConnectionDialogOpen(false);
      setSelectedAlumni(null);
      setConnectionMessage('');
    } catch (error) {
      console.error('Error sending connection request:', error);
      showNotification('Failed to send connection request', 'error');
    }
  };

  // Handle connection dialog close
  const handleConnectionDialogClose = () => {
    setConnectionDialogOpen(false);
    setSelectedAlumni(null);
    setConnectionMessage('');
  };

  // Get unique companies for filter
  const getUniqueCompanies = () => {
    const companies = alumni.map(alumni => alumni.company).filter(Boolean);
    return [...new Set(companies)];
  };

  // Get unique batches for filter
  const getUniqueBatches = () => {
    const batches = alumni.map(alumni => alumni.batch).filter(Boolean);
    return [...new Set(batches)].sort();
  };

  // Get unique skills for filter
  const getUniqueSkills = () => {
    const skills = alumni.flatMap(alumni => alumni.skills || []);
    return [...new Set(skills)];
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Connect with Alumni
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {filteredAlumni.length} alumni found
          </Typography>
        </Box>

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Search Alumni"
                  value={searchTerm}
                  onChange={handleSearch}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                  placeholder="Search by name, company, position, or skills"
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Autocomplete
                  options={getUniqueCompanies()}
                  value={companyFilter}
                  onChange={(event, newValue) => setCompanyFilter(newValue || '')}
                  renderInput={(params) => (
                    <TextField {...params} label="Company" />
                  )}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Autocomplete
                  options={getUniqueBatches()}
                  value={batchFilter}
                  onChange={(event, newValue) => setBatchFilter(newValue || '')}
                  renderInput={(params) => (
                    <TextField {...params} label="Batch" />
                  )}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Autocomplete
                  options={getUniqueSkills()}
                  value={skillFilter}
                  onChange={(event, newValue) => setSkillFilter(newValue || '')}
                  renderInput={(params) => (
                    <TextField {...params} label="Skill" />
                  )}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSearchTerm('');
                    setCompanyFilter('');
                    setBatchFilter('');
                    setSkillFilter('');
                  }}
                  fullWidth
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Alumni Grid */}
        <Grid container spacing={3}>
          {filteredAlumni.map((alumni) => (
            <Grid item xs={12} sm={6} md={4} key={alumni.id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        mr: 2,
                        bgcolor: 'primary.main',
                        fontSize: '1.5rem',
                      }}
                    >
                      {alumni.firstName?.charAt(0)}{alumni.lastName?.charAt(0)}
                    </Avatar>
                    <Box flexGrow={1}>
                      <Typography variant="h6" component="div">
                        {alumni.firstName} {alumni.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {alumni.position} at {alumni.company}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Batch {alumni.batch}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Skills */}
                  {alumni.skills && alumni.skills.length > 0 && (
                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Skills:
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {alumni.skills.slice(0, 3).map((skill, index) => (
                          <Chip
                            key={index}
                            label={skill}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                        {alumni.skills.length > 3 && (
                          <Chip
                            label={`+${alumni.skills.length - 3} more`}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        )}
                      </Box>
                    </Box>
                  )}

                  {/* Social Links */}
                  <Box display="flex" gap={1} mb={2}>
                    {alumni.linkedin && (
                      <Tooltip title="LinkedIn">
                        <IconButton
                          size="small"
                          component="a"
                          href={alumni.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <LinkedInIcon color="primary" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {alumni.github && (
                      <Tooltip title="GitHub">
                        <IconButton
                          size="small"
                          component="a"
                          href={alumni.github}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <GitHubIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>

                  {/* Connect Button */}
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<ConnectIcon />}
                    onClick={() => handleConnect(alumni)}
                  >
                    Connect
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* No Results */}
        {filteredAlumni.length === 0 && !loading && (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" gutterBottom>
                No alumni found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting your search criteria or filters
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* Connection Request Dialog */}
        <Dialog
          open={connectionDialogOpen}
          onClose={handleConnectionDialogClose}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Send Connection Request
          </DialogTitle>
          <DialogContent>
            {selectedAlumni && (
              <Box>
                <Box display="flex" alignItems="center" mb={2}>
                  <Avatar
                    sx={{
                      width: 50,
                      height: 50,
                      mr: 2,
                      bgcolor: 'primary.main',
                    }}
                  >
                    {selectedAlumni.firstName?.charAt(0)}{selectedAlumni.lastName?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">
                      {selectedAlumni.firstName} {selectedAlumni.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedAlumni.position} at {selectedAlumni.company}
                    </Typography>
                  </Box>
                </Box>
                
                <TextField
                  fullWidth
                  label="Message (Optional)"
                  multiline
                  rows={3}
                  value={connectionMessage}
                  onChange={(e) => setConnectionMessage(e.target.value)}
                  placeholder="Hi! I'd like to connect with you to learn more about your experience..."
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleConnectionDialogClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSendConnectionRequest}
              variant="contained"
              startIcon={<SendIcon />}
            >
              Send Request
            </Button>
          </DialogActions>
        </Dialog>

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

export default StudentConnect;
