import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Avatar,
  Grid,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  LinearProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  ConnectWithoutContact as ConnectIcon,
  Person as PersonIcon,
  Work as WorkIcon,
  School as SchoolIcon,
  LocationOn as LocationIcon,
  Email as EmailIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  Send as SendIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { usersAPI, mentorshipsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { useLocation } from 'react-router-dom';

/**
 * Student Connect component
 * Allows students to search and connect with alumni
 */
const StudentConnect = () => {
  const location = useLocation();
  
  // State management
  const [alumni, setAlumni] = useState([]);
  const [filteredAlumni, setFilteredAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [connectionDialogOpen, setConnectionDialogOpen] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load alumni data
  useEffect(() => {
    loadAlumni();
    
    // Handle pre-filled data from MentorBot
    if (location.state?.selectedAlumni) {
      setSelectedAlumni(location.state.selectedAlumni);
      setConnectionMessage(location.state.message || '');
      setConnectionDialogOpen(true);
    }
  }, [location.state]);

  // Apply filters when search terms change
  useEffect(() => {
    applyFilters();
  }, [alumni, searchTerm, batchFilter, companyFilter, skillFilter]);

  const loadAlumni = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers({ 
        role: 'alumni',
        limit: 50,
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

  const applyFilters = () => {
    let filtered = [...alumni];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(alumnus => 
        `${alumnus.firstName} ${alumnus.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumnus.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumnus.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alumnus.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Batch filter
    if (batchFilter) {
      filtered = filtered.filter(alumnus => alumnus.batch === batchFilter);
    }

    // Company filter
    if (companyFilter) {
      filtered = filtered.filter(alumnus => 
        alumnus.company?.toLowerCase().includes(companyFilter.toLowerCase())
      );
    }

    // Skill filter
    if (skillFilter) {
      filtered = filtered.filter(alumnus => 
        alumnus.skills?.some(skill => skill.toLowerCase().includes(skillFilter.toLowerCase()))
      );
    }

    setFilteredAlumni(filtered);
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleViewProfile = (alumnus) => {
    setSelectedAlumni(alumnus);
    setProfileDialogOpen(true);
  };

  const handleConnect = (alumnus) => {
    setSelectedAlumni(alumnus);
    setConnectionDialogOpen(true);
  };

  const handleRequestMentorship = async (alumnus) => {
    try {
      await mentorshipsAPI.requestMentorship(alumnus._id || alumnus.id, `Hi ${alumnus.firstName}, I would love to learn under your mentorship.`);
      showNotification('Mentorship request sent', 'success');
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to request mentorship';
      showNotification(msg, 'error');
    }
  };

  const handleSendConnectionRequest = async () => {
    try {
      setLoading(true);
      
      // Send connection request via API
      const targetId = selectedAlumni?._id || selectedAlumni?.id;
      if (!targetId) {
        showNotification('Cannot send request: missing alumni id', 'error');
        return;
      }
      await usersAPI.sendConnectionRequest(targetId, connectionMessage || '');
      
      showNotification('Connection request sent successfully!', 'success');
      setConnectionDialogOpen(false);
      setConnectionMessage('');
      
      // Reload alumni list to update connection status
      loadAlumni();
    } catch (error) {
      console.error('Error sending connection request:', error);
      const apiMsg = error?.response?.data?.message || 'Failed to send connection request';
      showNotification(apiMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getUniqueBatches = () => {
    const batches = [...new Set(alumni.map(alumnus => alumnus.batch).filter(Boolean))];
    return batches.sort((a, b) => b - a);
  };

  const getUniqueCompanies = () => {
    const companies = [...new Set(alumni.map(alumnus => alumnus.company).filter(Boolean))];
    return companies.sort();
  };

  const getUniqueSkills = () => {
    const allSkills = alumni.flatMap(alumnus => alumnus.skills || []);
    const uniqueSkills = [...new Set(allSkills)];
    return uniqueSkills.sort();
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Find Alumni
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {filteredAlumni.length} alumni found
          </Typography>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search by name, position, company, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Batch</InputLabel>
                  <Select
                    value={batchFilter}
                    onChange={(e) => setBatchFilter(e.target.value)}
                    label="Batch"
                  >
                    <MenuItem value="">All Batches</MenuItem>
                    {getUniqueBatches().map(batch => (
                      <MenuItem key={batch} value={batch}>{batch}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Company</InputLabel>
                  <Select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    label="Company"
                  >
                    <MenuItem value="">All Companies</MenuItem>
                    {getUniqueCompanies().map(company => (
                      <MenuItem key={company} value={company}>{company}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Skill</InputLabel>
                  <Select
                    value={skillFilter}
                    onChange={(e) => setSkillFilter(e.target.value)}
                    label="Skill"
                  >
                    <MenuItem value="">All Skills</MenuItem>
                    {getUniqueSkills().map(skill => (
                      <MenuItem key={skill} value={skill}>{skill}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSearchTerm('');
                    setBatchFilter('');
                    setCompanyFilter('');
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
          {filteredAlumni.map((alumnus) => (
            <Grid item xs={12} sm={6} md={4} key={alumnus._id || alumnus.id || alumnus.email}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 56, height: 56 }}>
                      {alumnus.firstName?.charAt(0)}{alumnus.lastName?.charAt(0)}
                    </Avatar>
                    <Box flexGrow={1}>
                      <Typography variant="h6" component="div">
                        {alumnus.firstName} {alumnus.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {alumnus.position} at {alumnus.company}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Batch {alumnus.batch}
                      </Typography>
                    </Box>
                  </Box>

                  {alumnus.skills && alumnus.skills.length > 0 && (
                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Skills:
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {alumnus.skills.slice(0, 3).map((skill) => (
                          <Chip key={skill} label={skill} size="small" />
                        ))}
                        {alumnus.skills.length > 3 && (
                          <Chip label={`+${alumnus.skills.length - 3} more`} size="small" variant="outlined" />
                        )}
                      </Box>
                    </Box>
                  )}

                  <Box display="flex" gap={1} mt={2}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<PersonIcon />}
                      onClick={() => handleViewProfile(alumnus)}
                      fullWidth
                    >
                      View Profile
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<ConnectIcon />}
                      onClick={() => handleConnect(alumnus)}
                      fullWidth
                    >
                      Connect
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleRequestMentorship(alumnus)}
                      fullWidth
                    >
                      Request Mentorship
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {filteredAlumni.length === 0 && !loading ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <PersonIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography component="div" variant="h6" color="text.secondary" gutterBottom>
                No alumni found
              </Typography>
              <Typography component="div" variant="body2" color="text.secondary">
                Try adjusting your search criteria or filters
              </Typography>
            </CardContent>
          </Card>
        ) : null}

        {/* Alumni Profile Dialog */}
        <Dialog
          open={profileDialogOpen}
          onClose={() => setProfileDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedAlumni?.firstName} {selectedAlumni?.lastName}
          </DialogTitle>
          <DialogContent>
            {selectedAlumni && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center">
                    <Avatar sx={{ width: 120, height: 120, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
                      {selectedAlumni.firstName?.charAt(0)}{selectedAlumni.lastName?.charAt(0)}
                    </Avatar>
                    <Typography variant="h6">{selectedAlumni.firstName} {selectedAlumni.lastName}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedAlumni.position} at {selectedAlumni.company}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Batch {selectedAlumni.batch}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={8}>
                  <List>
                    <ListItem>
                      <ListItemAvatar>
                        <WorkIcon color="primary" />
                      </ListItemAvatar>
                      <ListItemText
                        primary="Position"
                        secondary={selectedAlumni.position}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <WorkIcon color="primary" />
                      </ListItemAvatar>
                      <ListItemText
                        primary="Company"
                        secondary={selectedAlumni.company}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <SchoolIcon color="primary" />
                      </ListItemAvatar>
                      <ListItemText
                        primary="Batch"
                        secondary={selectedAlumni.batch}
                      />
                    </ListItem>
                    {selectedAlumni.skills && selectedAlumni.skills.length > 0 && (
                      <ListItem>
                        <ListItemAvatar>
                          <WorkIcon color="primary" />
                        </ListItemAvatar>
                        <ListItemText
                          primary="Skills"
                          secondary={
                            <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                              {selectedAlumni.skills.map((skill, index) => (
                                <Chip key={index} label={skill} size="small" />
                              ))}
                            </Box>
                          }
                        />
                      </ListItem>
                    )}
                    {selectedAlumni.linkedin && (
                      <ListItem>
                        <ListItemAvatar>
                          <LinkedInIcon color="primary" />
                        </ListItemAvatar>
                        <ListItemText
                          primary="LinkedIn"
                          secondary={
                            <Button
                              size="small"
                              href={selectedAlumni.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View Profile
                            </Button>
                          }
                        />
                      </ListItem>
                    )}
                    {selectedAlumni.github && (
                      <ListItem>
                        <ListItemAvatar>
                          <GitHubIcon color="primary" />
                        </ListItemAvatar>
                        <ListItemText
                          primary="GitHub"
                          secondary={
                            <Button
                              size="small"
                              href={selectedAlumni.github}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View Profile
                            </Button>
                          }
                        />
                      </ListItem>
                    )}
                  </List>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProfileDialogOpen(false)}>Close</Button>
            <Button
              variant="contained"
              startIcon={<ConnectIcon />}
              onClick={() => {
                setProfileDialogOpen(false);
                handleConnect(selectedAlumni);
              }}
            >
              Connect
            </Button>
          </DialogActions>
        </Dialog>

        {/* Connection Request Dialog */}
        <Dialog
          open={connectionDialogOpen}
          onClose={() => setConnectionDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Send Connection Request
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Send a connection request to {selectedAlumni?.firstName} {selectedAlumni?.lastName}
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Write a message to introduce yourself..."
              value={connectionMessage}
              onChange={(e) => setConnectionMessage(e.target.value)}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConnectionDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={handleSendConnectionRequest}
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