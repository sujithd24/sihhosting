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
  ExitToApp as LeaveIcon,
  Schedule as ScheduleIcon,
  VideoCall as VideoCallIcon,
  Chat as ChatIcon,
  TrendingUp as TrendingUpIcon,
  PersonAdd as JoinIcon,
} from '@mui/icons-material';
import { podsAPI, mentorshipsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import RealTimeChat from '../shared/RealTimeChat';

/**
 * Alumni Pods component
 * AI-matched skill exchange pods for alumni and students
 */
const AlumniPods = () => {
  // Get user from auth context
  const { user } = useAuth();
  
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
  const [addingMentee, setAddingMentee] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatTarget, setChatTarget] = useState(null);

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
      
      // Load all pods from API
      const response = await podsAPI.getPods({ limit: 20 });
      const podsData = response.data.pods || [];
      
      // Filter pods to show only:
      // 1. Pods created by the current user
      // 2. Pods the current user is a member of
      const userPods = podsData.filter(pod => 
        (pod.createdBy && pod.createdBy._id === user?.id) || 
        (pod.members && pod.members.some(member => member._id === user?.id))
      );
      
      // Transform API data to match component expectations
      const transformedPods = userPods.map(pod => ({
        id: pod._id,
        name: pod.name,
        description: pod.description || 'No description available',
        skills: pod.skills || [],
        members: pod.members ? pod.members.length : 0,
        maxMembers: pod.maxMembers || 10,
        meetingFrequency: pod.meetingFrequency || 'weekly',
        nextMeeting: pod.nextMeeting ? new Date(pod.nextMeeting) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to next week
        createdBy: pod.createdBy ? `${pod.createdBy.firstName} ${pod.createdBy.lastName}` : 'Unknown',
        status: pod.status || 'active',
        difficulty: pod.difficulty || 'Intermediate',
        category: pod.category || 'General'
      }));
      
      setPods(transformedPods);
    } catch (error) {
      console.error('Error loading pods:', error);
      showNotification('Failed to load pods', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyPods = async () => {
    try {
      // Load user's pods from API
      const response = await podsAPI.getUserPods();
      const myPodsData = response.data.pods || [];
      
      // Transform API data to match component expectations
      const transformedMyPods = myPodsData.map(pod => ({
        id: pod._id,
        name: pod.name,
        role: pod.createdBy && pod.createdBy._id === user?.id ? 'Creator' : 'Member',
        joinedDate: pod.createdAt ? new Date(pod.createdAt) : new Date(),
        meetingsAttended: 0, // This would come from a separate meetings collection
        nextMeeting: pod.nextMeeting ? new Date(pod.nextMeeting) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }));
      
      setMyPods(transformedMyPods);
    } catch (error) {
      console.error('Error loading my pods:', error);
      showNotification('Failed to load your pods', 'error');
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

  const handleAddMenteeFromPod = async (studentId) => {
    try {
      setAddingMentee(true);
      await mentorshipsAPI.addMentee({ studentId, podId: selectedPod?.id });
      showNotification('Added to your study list', 'success');
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to add mentee';
      showNotification(msg, 'error');
    } finally {
      setAddingMentee(false);
    }
  };

  const handleViewPod = (pod) => {
    setSelectedPod(pod);
    setPodDialogOpen(true);
  };

  const openGroupChat = async (pod) => {
    try {
      const res = await podsAPI.getPodChat(pod.id);
      setChatTarget({ _id: res.data.chat._id, firstName: pod.name, lastName: '(Pod)', role: 'pod_group', isGroup: true });
      setChatOpen(true);
    } catch (e) {
      console.error('Open pod chat error:', e);
      showNotification('Failed to open pod chat', 'error');
    }
  };

  const handleJoinPod = async (pod) => {
    try {
      console.log('Joining pod:', pod.id);
      await podsAPI.joinPod(pod.id);
      showNotification(`Successfully joined ${pod.name}!`, 'success');
      loadMyPods();
      loadPods(); // Refresh pods list to update member count
    } catch (error) {
      console.error('Error joining pod:', error);
      showNotification('Failed to join pod', 'error');
    }
  };

  const handleLeavePod = async (pod) => {
    try {
      console.log('Leaving pod:', pod.id);
      await podsAPI.leavePod(pod.id);
      showNotification(`Left ${pod.name}`, 'info');
      loadMyPods();
      loadPods(); // Refresh pods list to update member count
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
      // Validate required fields
      if (!newPodData.name.trim()) {
        showNotification('Pod name is required', 'error');
        return;
      }
      if (!newPodData.description.trim()) {
        showNotification('Pod description is required', 'error');
        return;
      }
      if (newPodData.skills.length === 0) {
        showNotification('At least one skill is required', 'error');
        return;
      }

      // Create pod via API
      const podData = {
        name: newPodData.name.trim(),
        description: newPodData.description.trim(),
        skills: newPodData.skills,
        maxMembers: newPodData.maxMembers,
        meetingFrequency: newPodData.meetingFrequency,
        status: 'active',
        category: 'General',
        difficulty: 'Intermediate'
      };

      console.log('Creating pod with data:', podData);
      await podsAPI.createPod(podData);
      
      showNotification('Pod created successfully!', 'success');
      setCreateDialogOpen(false);
      loadPods();
      loadMyPods(); // Refresh my pods as well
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
    <>
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="alumni" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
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
          {/* My Pods */}
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              My Pods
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
                          {isJoined(pod.id) && (
                            <Button variant="contained" startIcon={<ChatIcon />} onClick={() => openGroupChat(pod)}>Group Chat</Button>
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
                    You haven't created or joined any pods yet. Create a new pod to get started!
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Grid>

          {/* Pod Details */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Pod Details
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

                {/* Quick add: add first available student in this pod to study list (placeholder if member list is available in future) */}
                <Box sx={{ mt: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Mentorship
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                    Add a student from this pod to your study list from their profile or search on the dashboard. If you know the student ID, you can quickly add below.
                  </Typography>
                  <QuickAddMentee onAdd={(id) => handleAddMenteeFromPod(id)} loading={addingMentee} />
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
    {chatOpen && (
      <RealTimeChat open={chatOpen} onClose={() => setChatOpen(false)} selectedUser={chatTarget} />
    )}
    </>
  );
};

export default AlumniPods;

// Lightweight inline component to input a student ID and add as mentee
const QuickAddMentee = ({ onAdd, loading }) => {
  const [value, setValue] = React.useState('');
  return (
    <Box display="flex" gap={1}>
      <TextField size="small" label="Student ID" value={value} onChange={(e)=>setValue(e.target.value)} sx={{ maxWidth: 260 }} />
      <Button size="small" variant="contained" disabled={!value || loading} onClick={()=>onAdd(value)}>Add</Button>
    </Box>
  );
};