import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Grid,
  MenuItem,
} from '@mui/material';
import {
  SmartToy as BotIcon,
  Send as SendIcon,
  Person as PersonIcon,
  Escalator as EscalateIcon,
  History as HistoryIcon,
  Help as HelpIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { mentorBotAPI, usersAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants';

/**
 * Student MentorBot component
 * AI-powered mentoring assistant for students
 */
const StudentMentorBot = () => {
  const navigate = useNavigate();
  
  // State management
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [escalateDialogOpen, setEscalateDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [alumni, setAlumni] = useState([]);
  const [selectedAlumni, setSelectedAlumni] = useState('');
  const [mostAskedQuestions, setMostAskedQuestions] = useState([]);
  const [activeAlumni, setActiveAlumni] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestedAlumni, setSuggestedAlumni] = useState([]);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load initial data
  useEffect(() => {
    loadChatHistory();
    loadAlumni();
    loadMostAskedQuestions();
    loadActiveAlumni();
  }, []);

  const loadChatHistory = async () => {
    try {
      const response = await mentorBotAPI.getQuestionHistory({ limit: 20 });
      setMessages(response.data.questions || []);
    } catch (error) {
      console.error('Error loading chat history:', error);
      // Initialize with welcome message if no history
      setMessages([{
        id: 'welcome',
        type: 'bot',
        message: 'Hello! I\'m your AI mentor. I can help you with career guidance, technical questions, and connect you with alumni when needed. How can I assist you today?',
        timestamp: new Date(),
        status: 'completed'
      }]);
    }
  };

  const loadAlumni = async () => {
    try {
      const response = await usersAPI.getUsers({ 
        role: 'alumni',
        limit: 10,
        status: 'active'
      });
      setAlumni(response.data.users || []);
    } catch (error) {
      console.error('Error loading alumni:', error);
    }
  };

  const loadMostAskedQuestions = async () => {
    try {
      const response = await mentorBotAPI.getMostAskedQuestions();
      setMostAskedQuestions(response.data.questions || []);
    } catch (error) {
      console.error('Error loading most asked questions:', error);
    }
  };

  const loadActiveAlumni = async () => {
    try {
      const response = await mentorBotAPI.getActiveAlumni({ limit: 5 });
      setActiveAlumni(response.data.alumni || []);
    } catch (error) {
      console.error('Error loading active alumni:', error);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleQuestionClick = (question) => {
    setInputMessage(question);
    setShowSuggestions(false);
  };

  const handleAlumniClick = (alumnus) => {
    // Navigate to connect page with the selected alumni
    navigate(ROUTES.STUDENT_CONNECT, { 
      state: { 
        selectedAlumni: alumnus,
        message: `Hi ${alumnus.name}, I saw your profile through MentorBot and would like to connect regarding: ${inputMessage || 'general guidance'}`
      } 
    });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: inputMessage,
      timestamp: new Date(),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);
    setSuggestedAlumni([]); // Clear previous suggestions

    try {
      const response = await mentorBotAPI.askQuestion(inputMessage);
      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: response.data.answer || 'I apologize, but I couldn\'t process your question. Please try rephrasing it.',
        timestamp: new Date(),
        status: 'completed',
        confidence: response.data.confidence || 'medium',
        needsEscalation: response.data.needsEscalation || false,
        suggestedAlumni: response.data.suggestedAlumni || []
      };

      setMessages(prev => [...prev, botMessage]);
      
      // Update suggested alumni for the current response
      if (response.data.suggestedAlumni && response.data.suggestedAlumni.length > 0) {
        setSuggestedAlumni(response.data.suggestedAlumni);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        message: 'I apologize, but I encountered an error. Please try again or escalate to a human mentor.',
        timestamp: new Date(),
        status: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
      showNotification('Failed to get response from MentorBot', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEscalate = (message) => {
    setSelectedMessage(message);
    setEscalateDialogOpen(true);
  };

  const handleConfirmEscalation = async () => {
    if (!selectedAlumni || !selectedMessage) return;

    try {
      await mentorBotAPI.escalateQuestion(selectedMessage.id, selectedAlumni);
      showNotification('Question escalated to alumni successfully!', 'success');
      setEscalateDialogOpen(false);
      setSelectedAlumni('');
      setSelectedMessage(null);
    } catch (error) {
      console.error('Error escalating question:', error);
      showNotification('Failed to escalate question', 'error');
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageIcon = (type) => {
    switch (type) {
      case 'bot':
        return <BotIcon color="primary" />;
      case 'user':
        return <PersonIcon color="primary" />;
      default:
        return <HelpIcon color="primary" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'error':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatMessageTime = (msg) => {
    try {
      const raw = msg?.timestamp || msg?.createdAt;
      if (!raw) return '';
      const date = raw instanceof Date ? raw : new Date(raw);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleTimeString();
    } catch {
      return '';
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              MentorBot
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your AI-powered mentoring assistant
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            onClick={loadChatHistory}
          >
            Refresh History
          </Button>
        </Box>

        {/* Chat Interface */}
        <Grid container spacing={3}>
          {/* Chat Messages */}
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1, overflow: 'auto', p: 0 }}>
                <List sx={{ p: 2 }}>
                  {messages.map((message, index) => (
                    <React.Fragment key={message.id}>
                      <ListItem alignItems="flex-start" sx={{ mb: 1 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: message.type === 'bot' ? 'primary.main' : 'secondary.main' }}>
                            {getMessageIcon(message.type)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Typography variant="subtitle2">
                                {message.type === 'bot' ? 'MentorBot' : 'You'}
                              </Typography>
                              <Chip
                                label={message.status}
                                size="small"
                                color={getStatusColor(message.status)}
                              />
                              {message.confidence && (
                                <Chip
                                  label={`${Math.round(message.confidence * 100)}% confidence`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body1" sx={{ mb: 1 }}>
                                {message.message}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatMessageTime(message)}
                              </Typography>
                              {message.needsEscalation && message.type === 'bot' && (
                                <Box mt={1}>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<EscalateIcon />}
                                    onClick={() => handleEscalate(message)}
                                  >
                                    Escalate to Alumni
                                  </Button>
                                </Box>
                              )}
                              {message.suggestedAlumni && message.suggestedAlumni.length > 0 && (
                                <Box mt={1}>
                                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                                    Suggested alumni for this topic:
                                  </Typography>
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {message.suggestedAlumni.slice(0, 3).map((alumnus) => (
                                      <Chip
                                        key={alumnus.id}
                                        label={`${alumnus.name} (${alumnus.company})`}
                                        size="small"
                                        color="info"
                                        variant="outlined"
                                        onClick={() => handleAlumniClick(alumnus)}
                                        sx={{ cursor: 'pointer' }}
                                      />
                                    ))}
                                  </Box>
                                </Box>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < messages.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                  {loading && (
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <BotIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="MentorBot"
                        secondary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <LinearProgress sx={{ width: 100 }} />
                            <Typography variant="caption">Thinking...</Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  )}
                </List>
              </CardContent>
              
              {/* Message Input */}
              <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Box display="flex" gap={1}>
                  <TextField
                    fullWidth
                    placeholder="Ask me anything about your career, studies, or connect with alumni..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={loading}
                    multiline
                    maxRows={3}
                  />
                  <IconButton
                    color="primary"
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || loading}
                  >
                    <SendIcon />
                  </IconButton>
                </Box>
              </Box>
            </Card>
          </Grid>

          {/* Quick Help & Tips */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Help
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Career Guidance"
                      secondary="Ask about career paths, job search, interviews"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Technical Questions"
                      secondary="Get help with programming, projects, technologies"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Study Tips"
                      secondary="Learn about effective study methods and resources"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Alumni Connection"
                      secondary="Connect with alumni for personalized guidance"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Alumni
                </Typography>
                <List dense>
                  {alumni.slice(0, 3).map((alumnus) => (
                    <ListItem key={alumnus.id}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                          {alumnus.firstName?.charAt(0)}{alumnus.lastName?.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${alumnus.firstName} ${alumnus.lastName}`}
                        secondary={`${alumnus.position} at ${alumnus.company}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Most Asked Questions */}
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Most Asked Questions
                </Typography>
                <List dense>
                  {mostAskedQuestions.slice(0, 5).map((question, index) => (
                    <ListItem 
                      key={index}
                      button
                      onClick={() => handleQuestionClick(question.text)}
                      sx={{ 
                        borderRadius: 1,
                        mb: 0.5,
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      <ListItemText
                        primary={question.text}
                        secondary={`Asked ${question.count} times`}
                        primaryTypographyProps={{ variant: 'body2' }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItem>
                  ))}
                </List>
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  onClick={() => setShowSuggestions(!showSuggestions)}
                  sx={{ mt: 1 }}
                >
                  {showSuggestions ? 'Hide' : 'Show'} All Questions
                </Button>
              </CardContent>
            </Card>

            {/* Suggested Alumni from Current Response */}
            {suggestedAlumni.length > 0 && (
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Suggested Alumni
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Based on your current question
                  </Typography>
                  <List dense>
                    {suggestedAlumni.map((alumnus, index) => (
                      <ListItem 
                        key={alumnus.id}
                        button
                        onClick={() => handleAlumniClick(alumnus)}
                        sx={{ 
                          borderRadius: 1, 
                          mb: 0.5,
                          '&:hover': { bgcolor: 'action.hover' }
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'success.main' }}>
                            {alumnus.name?.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={alumnus.name}
                          secondary={
                            <Box>
                              <Typography variant="caption" display="block">
                                {alumnus.position} at {alumnus.company}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                                <Chip 
                                  label={`${alumnus.credits || 0} credits`} 
                                  size="small" 
                                  color="primary" 
                                  variant="outlined"
                                />
                                <Chip 
                                  label={`Level ${alumnus.level || 1}`} 
                                  size="small" 
                                  color="secondary" 
                                  variant="outlined"
                                />
                                {alumnus.skills && alumnus.skills.length > 0 && (
                                  <Chip 
                                    label={`${alumnus.skills.slice(0, 2).join(', ')}`} 
                                    size="small" 
                                    color="info" 
                                    variant="outlined"
                                  />
                                )}
                              </Box>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            )}

            {/* Active Alumni Suggestions */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Most Active Alumni
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Based on credit points and activity level
                </Typography>
                <List dense>
                  {activeAlumni.map((alumnus, index) => (
                    <ListItem key={alumnus.id}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {alumnus.firstName?.charAt(0)}{alumnus.lastName?.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${alumnus.firstName} ${alumnus.lastName}`}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {alumnus.position} at {alumnus.company}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                              <Chip 
                                label={`${alumnus.credits || 0} credits`} 
                                size="small" 
                                color="primary" 
                                variant="outlined"
                              />
                              <Chip 
                                label={`Level ${alumnus.level || 1}`} 
                                size="small" 
                                color="secondary" 
                                variant="outlined"
                              />
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Escalation Dialog */}
        <Dialog
          open={escalateDialogOpen}
          onClose={() => setEscalateDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Escalate Question to Alumni
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Select an alumni mentor to escalate your question:
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Your question: "{selectedMessage?.message}"
              </Typography>
              <TextField
                fullWidth
                select
                label="Select Alumni"
                value={selectedAlumni}
                onChange={(e) => setSelectedAlumni(e.target.value)}
                sx={{ mt: 2 }}
              >
                {alumni.map((alumnus) => (
                  <MenuItem key={alumnus.id} value={alumnus.id}>
                    {alumnus.firstName} {alumnus.lastName} - {alumnus.position} at {alumnus.company}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEscalateDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              startIcon={<EscalateIcon />}
              onClick={handleConfirmEscalation}
              disabled={!selectedAlumni}
            >
              Escalate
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

export default StudentMentorBot;