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
  Avatar,
  Paper,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Join as JoinIcon,
  ExitToApp as LeaveIcon,
  Schedule as ScheduleIcon,
  VideoCall as VideoCallIcon,
  Chat as ChatIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { podsAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Pods component
 * AI-matched skill exchange pods for alumni and students
 */
const AlumniPods = () => {
  // State management
  const [pods, setPods] = useState([]);
  const [myPods, setMyPods] = useState([]);
  const [filteredPods, setFilteredPods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedPod, setSelectedPod] = useState(null);
  const [podDialogOpen, setPodDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newPodData, setNewPodData] = useState({
    name: '',
    description: '',
    skills: [],
    maxMembers: 6,
    meetingFrequency: 'weekly',
  });
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load pods data
  useEffect(() => {
    loadPods();
    loadMyPods();
  }, []);

  // Apply filters when search terms change
  useEffect(() => {
    applyFilters();
  }, [pods, searchTerm, skillFilter]);

  const loadPods = async () => {
    try {
      setLoading(true);
      // Mock data for pods
      const mockPods = [
        {
          id: '1',
          name: 'React & Node.js Masters',
          description: 'Advanced full-stack development with React and Node.js. Perfect for building scalable web applications.',
          skills: ['React', 'Node.js', 'JavaScript', 'MongoDB'],
          members: 4,
          maxMembers: 6,
          meetingFrequency: 'weekly',
          nextMeeting: new Date('2024-02-15T18:00:00'),
          createdBy: 'Sarah Wilson',
          status: 'active',
          difficulty: 'Advanced',
          category: 'Web Development'
        },
        {
          id: '2',
          name: 'Data Science & ML Enthusiasts',
          description: 'Exploring machine learning algorithms and data analysis techniques. Great for both beginners and experts.',
          skills: ['Python', 'Machine Learning', 'Data Analysis', 'TensorFlow'],
          members: 5,
          maxMembers: 8,
          meetingFrequency: 'bi-weekly',
          nextMeeting: new Date('2024-02-18T16:00:00'),
          createdBy: 'David Brown',
          status: 'active',
          difficulty: 'Intermediate',
          category: 'Data Science'
        },
        {
          id: '3',
          name: 'UI/UX Design Collective',
          description: 'Design thinking, user research, and modern design tools. Creating beautiful and functional interfaces.',
          skills: ['Figma', 'UI/UX Design', 'User Research', 'Adobe Creative Suite'],
          members: 3,
          maxMembers: 5,
          meetingFrequency: 'weekly',
          nextMeeting: new Date('2024-02-16T17:00:00'),
          createdBy: 'Lisa Davis',
          status: 'active',
          difficulty: 'Beginner',
          category: 'Design'
        },
        {
          id: '4',
          name: 'Mobile App Development',
          description: 'iOS and Android app development using modern frameworks and best practices.',
          skills: ['React Native', 'Flutter', 'Swift', 'Kotlin'],
          members: 6,
          maxMembers: 6,
          meetingFrequency: 'weekly',
          nextMeeting: new Date('2024-02-17T19:00:00'),
          createdBy: 'Mike Johnson',
          status: 'active',
          difficulty: 'Intermediate',
          category: 'Mobile Development'
        }
      ];
      setPods(mockPods);
    } catch (error) {
      console.error('Error loading pods:', error);
      showNotification('Failed to load pods', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyPods = async () => {
    try {
      // Mock data for my pods
      const mockMyPods = [
        {
          id: '1',
          name: 'React & Node.js Masters',
          role: 'mentor',
          joinedDate: new Date('2024-01-15'),
          meetingsAttended: 4,
          nextMeeting: new Date('2024-02-15T18:00:00'),
        },
        {
          id: '2',
          name: 'Data Science & ML Enthusiasts',
          role: 'member',
          joinedDate: new Date('2024-01-20'),
          meetingsAttended: 2,
          nextMeeting: new Date('2024-02-18T16:00:00'),
        }
      ];
      setMyPods(mockMyPods);
    } catch (error) {
      console.error('Error loading my pods:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...pods];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(pod => 
        pod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pod.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pod.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Skill filter
    if (skillFilter) {
      filtered = filtered.filter(pod => 
        pod.skills.some(skill => skill.toLowerCase().includes(skillFilter.toLowerCase()))
      );
    }

    setFilteredPods(filtered);
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleViewPod = (pod) => {
    setSelectedPod(pod);
    setPodDialogOpen(true);
  };

  const handleJoinPod = async (pod) => {
    try {
      // In a real app, this would join the pod
      showNotification(`Successfully joined ${pod.name}!`, 'success');
      loadMyPods();
    } catch (error) {
      console.error('Error joining pod:', error);
      showNotification('Failed to join pod', 'error');
    }
  };

  const handleLeavePod = async (pod) => {
    try {
      // In a real app, this would leave the pod
      showNotification(`Left ${pod.name}`, 'info');
      loadMyPods();
    } catch (error) {
      console.error('Error leaving pod:', error);
      showNotification('Failed to leave pod', 'error');
    }
  };

  const handleCreatePod = () => {
    setNewPodData({
      name: '',
      description: '',
      skills: [],
      maxMembers: 6,
      meetingFrequency: 'weekly',
    });
    setCreateDialogOpen(true);
  };

  const handleSavePod = async () => {
    try {
      // In a real app, this would create the pod
      showNotification('Pod created successfully!', 'success');
      setCreateDialogOpen(false);
      loadPods();
    } catch (error) {
      console.error('Error creating pod:', error);
      showNotification('Failed to create pod', 'error');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner':
        return 'success';
      case 'Intermediate':
        return 'warning';
      case 'Advanced':
        return 'error';
      default:
        return 'default';
    }
  };

  const getUniqueSkills = () => {
    const allSkills = pods.flatMap(pod => pod.skills);
    const uniqueSkills = [...new Set(allSkills)];
    return uniqueSkills.sort();
  };

  const isJoined = (podId) => {
    return myPods.some(pod => pod.id === podId);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px', maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Skill Exchange Pods
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreatePod}
          >
            Create Pod
          </Button>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search pods by name, description, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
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

        <Grid container spacing={3}>
          {/* Available Pods */}
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Available Pods
            </Typography>
            <Grid container spacing={2}>
              {filteredPods.map((pod) => (
                <Grid item xs={12} key={pod.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box flexGrow={1}>
                          <Typography variant="h6" gutterBottom>
                            {pod.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {pod.description}
                          </Typography>
                          
                          <Box display="flex" gap={1} mb={2}>
                            <Chip label={pod.category} size="small" />
                            <Chip 
                              label={pod.difficulty} 
                              size="small" 
                              color={getDifficultyColor(pod.difficulty)}
                            />
                            <Chip label={`${pod.members}/${pod.maxMembers} members`} size="small" variant="outlined" />
                            <Chip label={pod.meetingFrequency} size="small" variant="outlined" />
                          </Box>

                          <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                            {pod.skills.map((skill, index) => (
                              <Chip key={index} label={skill} size="small" />
                            ))}
                          </Box>

                          <Box display="flex" alignItems="center" gap={2}>
                            <Box display="flex" alignItems="center" gap={1}>
                              <PersonIcon color="primary" fontSize="small" />
                              <Typography variant="body2">
                                Created by {pod.createdBy}
                              </Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={1}>
                              <ScheduleIcon color="primary" fontSize="small" />
                              <Typography variant="body2">
                                Next: {pod.nextMeeting.toLocaleDateString()}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton onClick={() => handleViewPod(pod)}>
                              <GroupIcon />
                            </IconButton>
                          </Tooltip>
                          {isJoined(pod.id) ? (
                            <Button
                              variant="outlined"
                              startIcon={<LeaveIcon />}
                              onClick={() => handleLeavePod(pod)}
                              color="error"
                            >
                              Leave
                            </Button>
                          ) : (
                            <Button
                              variant="contained"
                              startIcon={<JoinIcon />}
                              onClick={() => handleJoinPod(pod)}
                              disabled={pod.members >= pod.maxMembers}
                            >
                              Join
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {filteredPods.length === 0 && !loading && (
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <GroupIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No pods found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try adjusting your search criteria or create a new pod
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Grid>

          {/* My Pods */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  My Pods
                </Typography>
                <List>
                  {myPods.map((pod, index) => (
                    <React.Fragment key={pod.id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <GroupIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={pod.name}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Role: {pod.role} • Joined: {pod.joinedDate.toLocaleDateString()}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Meetings attended: {pod.meetingsAttended}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < myPods.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
                {myPods.length === 0 && (
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    No pods joined yet
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Pod Details Dialog */}
        <Dialog
          open={podDialogOpen}
          onClose={() => setPodDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedPod?.name}
          </DialogTitle>
          <DialogContent>
            {selectedPod && (
              <Box>
                <Typography variant="body1" paragraph>
                  {selectedPod.description}
                </Typography>
                
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Category
                    </Typography>
                    <Typography variant="body2">{selectedPod.category}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Difficulty
                    </Typography>
                    <Chip 
                      label={selectedPod.difficulty} 
                      size="small" 
                      color={getDifficultyColor(selectedPod.difficulty)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Members
                    </Typography>
                    <Typography variant="body2">
                      {selectedPod.members}/{selectedPod.maxMembers}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Meeting Frequency
                    </Typography>
                    <Typography variant="body2">{selectedPod.meetingFrequency}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Next Meeting
                    </Typography>
                    <Typography variant="body2">
                      {selectedPod.nextMeeting.toLocaleDateString()} at {selectedPod.nextMeeting.toLocaleTimeString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Created By
                    </Typography>
                    <Typography variant="body2">{selectedPod.createdBy}</Typography>
                  </Grid>
                </Grid>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Skills Covered
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5}>
                    {selectedPod.skills.map((skill, index) => (
                      <Chip key={index} label={skill} size="small" />
                    ))}
                  </Box>
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPodDialogOpen(false)}>Close</Button>
            {selectedPod && (
              isJoined(selectedPod.id) ? (
                <Button
                  variant="outlined"
                  startIcon={<LeaveIcon />}
                  onClick={() => {
                    setPodDialogOpen(false);
                    handleLeavePod(selectedPod);
                  }}
                  color="error"
                >
                  Leave Pod
                </Button>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<JoinIcon />}
                  onClick={() => {
                    setPodDialogOpen(false);
                    handleJoinPod(selectedPod);
                  }}
                  disabled={selectedPod.members >= selectedPod.maxMembers}
                >
                  Join Pod
                </Button>
              )
            )}
          </DialogActions>
        </Dialog>

        {/* Create Pod Dialog */}
        <Dialog
          open={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Create New Pod
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Pod Name"
              value={newPodData.name}
              onChange={(e) => setNewPodData(prev => ({ ...prev, name: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={newPodData.description}
              onChange={(e) => setNewPodData(prev => ({ ...prev, description: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Skills (comma-separated)"
              value={newPodData.skills.join(', ')}
              onChange={(e) => {
                const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
                setNewPodData(prev => ({ ...prev, skills }));
              }}
              placeholder="React, Node.js, JavaScript"
              sx={{ mb: 2 }}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Max Members"
                  type="number"
                  value={newPodData.maxMembers}
                  onChange={(e) => setNewPodData(prev => ({ ...prev, maxMembers: parseInt(e.target.value) }))}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Meeting Frequency</InputLabel>
                  <Select
                    value={newPodData.meetingFrequency}
                    onChange={(e) => setNewPodData(prev => ({ ...prev, meetingFrequency: e.target.value }))}
                    label="Meeting Frequency"
                  >
                    <MenuItem value="weekly">Weekly</MenuItem>
                    <MenuItem value="bi-weekly">Bi-weekly</MenuItem>
                    <MenuItem value="monthly">Monthly</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleSavePod}
            >
              Create Pod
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

export default AlumniPods;