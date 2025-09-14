import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Tooltip,
  Chip,
  Divider,
  Paper,
  CircularProgress,
} from '@mui/material';
import {
  SmartToy as MentorBotIcon,
  Send as SendIcon,
  Person as PersonIcon,
  Escalation as EscalationIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { mentorBotAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Student MentorBot component
 * AI-powered mentor bot that answers questions and can escalate to alumni
 */
const StudentMentorBot = () => {
  // State management
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const messagesEndRef = useRef(null);

  // Load initial data on component mount
  useEffect(() => {
    loadQuestionHistory();
    // Add welcome message
    setMessages([
      {
        id: 1,
        type: 'bot',
        message: `Hello ${user?.firstName}! I'm your AI MentorBot. I'm here to help answer your questions about career guidance, technical topics, and academic advice. Feel free to ask me anything!`,
        timestamp: new Date(),
      }
    ]);
  }, []);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load question history from API
  const loadQuestionHistory = async () => {
    try {
      const response = await mentorBotAPI.getQuestionHistory();
      setQuestionHistory(response.data.questions || []);
    } catch (error) {
      console.error('Error loading question history:', error);
    }
  };

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Handle send question
  const handleSendQuestion = async () => {
    if (!currentQuestion.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      message: currentQuestion,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentQuestion('');
    setLoading(true);

    try {
      // Send question to MentorBot API
      const response = await mentorBotAPI.askQuestion(currentQuestion);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: response.data.answer,
        timestamp: new Date(),
        canEscalate: response.data.canEscalate || false,
        questionId: response.data.questionId,
      };

      setMessages(prev => [...prev, botMessage]);
      
      // Refresh question history
      loadQuestionHistory();
      
    } catch (error) {
      console.error('Error asking question:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: 'Sorry, I encountered an error while processing your question. Please try again.',
        timestamp: new Date(),
        isError: true,
      };

      setMessages(prev => [...prev, errorMessage]);
      showNotification('Failed to get response from MentorBot', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle escalate to alumni
  const handleEscalateToAlumni = async (questionId) => {
    try {
      setEscalating(true);
      
      // In a real app, this would show a list of available alumni
      // For now, we'll simulate escalating to a random alumni
      await mentorBotAPI.escalateQuestion(questionId, 'alumni-id');
      
      const escalationMessage = {
        id: Date.now(),
        type: 'bot',
        message: 'Your question has been escalated to our alumni mentors. You will receive a response within 24 hours.',
        timestamp: new Date(),
        isEscalation: true,
      };

      setMessages(prev => [...prev, escalationMessage]);
      showNotification('Question escalated to alumni successfully', 'success');
      
    } catch (error) {
      console.error('Error escalating question:', error);
      showNotification('Failed to escalate question', 'error');
    } finally {
      setEscalating(false);
    }
  };

  // Handle key press in input
  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendQuestion();
    }
  };

  // Handle clear chat
  const handleClearChat = () => {
    setMessages([
      {
        id: 1,
        type: 'bot',
        message: `Hello ${user?.firstName}! I'm your AI MentorBot. I'm here to help answer your questions about career guidance, technical topics, and academic advice. Feel free to ask me anything!`,
        timestamp: new Date(),
      }
    ]);
  };

  // Get suggested questions
  const suggestedQuestions = [
    "What are the best programming languages to learn in 2024?",
    "How can I prepare for technical interviews?",
    "What should I include in my resume?",
    "How do I choose between different career paths?",
    "What are the key skills needed for software engineering?",
    "How can I improve my problem-solving skills?",
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: '280px' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <MentorBotIcon />
            </Avatar>
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                MentorBot
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your AI-powered mentor for career guidance and technical advice
              </Typography>
            </Box>
          </Box>
          <Box display="flex" gap={1}>
            <Tooltip title="Question History">
              <IconButton>
                <HistoryIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Clear Chat">
              <IconButton onClick={handleClearChat}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* Chat Interface */}
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {/* Messages */}
                <Box sx={{ flexGrow: 1, overflow: 'auto', mb: 2 }}>
                  {messages.map((message) => (
                    <Box key={message.id} mb={2}>
                      <Box display="flex" alignItems="flex-start" gap={2}>
                        <Avatar
                          sx={{
                            bgcolor: message.type === 'user' ? 'primary.main' : 'secondary.main',
                            width: 32,
                            height: 32,
                          }}
                        >
                          {message.type === 'user' ? (
                            <PersonIcon />
                          ) : (
                            <MentorBotIcon />
                          )}
                        </Avatar>
                        <Paper
                          sx={{
                            p: 2,
                            maxWidth: '70%',
                            bgcolor: message.type === 'user' ? 'primary.light' : 'grey.100',
                            color: message.type === 'user' ? 'primary.contrastText' : 'text.primary',
                          }}
                        >
                          <Typography variant="body1">
                            {message.message}
                          </Typography>
                          <Typography variant="caption" sx={{ opacity: 0.7, mt: 1, display: 'block' }}>
                            {message.timestamp.toLocaleTimeString()}
                          </Typography>
                          
                          {/* Escalation button */}
                          {message.canEscalate && !message.isEscalation && (
                            <Box mt={1}>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<EscalationIcon />}
                                onClick={() => handleEscalateToAlumni(message.questionId)}
                                disabled={escalating}
                              >
                                {escalating ? 'Escalating...' : 'Escalate to Alumni'}
                              </Button>
                            </Box>
                          )}
                        </Paper>
                      </Box>
                    </Box>
                  ))}
                  
                  {/* Loading indicator */}
                  {loading && (
                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                      <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
                        <MentorBotIcon />
                      </Avatar>
                      <Paper sx={{ p: 2, bgcolor: 'grey.100' }}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <CircularProgress size={16} />
                          <Typography variant="body2">MentorBot is thinking...</Typography>
                        </Box>
                      </Paper>
                    </Box>
                  )}
                  
                  <div ref={messagesEndRef} />
                </Box>

                {/* Input */}
                <Box display="flex" gap={1}>
                  <TextField
                    fullWidth
                    multiline
                    maxRows={3}
                    value={currentQuestion}
                    onChange={(e) => setCurrentQuestion(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask MentorBot anything about career guidance, technical topics, or academic advice..."
                    disabled={loading}
                  />
                  <Button
                    variant="contained"
                    onClick={handleSendQuestion}
                    disabled={!currentQuestion.trim() || loading}
                    startIcon={<SendIcon />}
                  >
                    Send
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Sidebar - Suggested Questions and History */}
          <Grid item xs={12} md={4}>
            {/* Suggested Questions */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Suggested Questions
                </Typography>
                <List dense>
                  {suggestedQuestions.map((question, index) => (
                    <ListItem key={index} disablePadding>
                      <Button
                        fullWidth
                        variant="text"
                        onClick={() => setCurrentQuestion(question)}
                        sx={{ 
                          textAlign: 'left', 
                          justifyContent: 'flex-start',
                          textTransform: 'none',
                          py: 1,
                        }}
                      >
                        <Typography variant="body2" noWrap>
                          {question}
                        </Typography>
                      </Button>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Question History */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Questions
                </Typography>
                {questionHistory.length > 0 ? (
                  <List dense>
                    {questionHistory.slice(0, 5).map((question, index) => (
                      <ListItem key={index} divider={index < 4}>
                        <ListItemText
                          primary={question.question}
                          secondary={new Date(question.timestamp).toLocaleDateString()}
                          primaryTypographyProps={{ variant: 'body2' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No previous questions
                  </Typography>
                )}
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

export default StudentMentorBot;
