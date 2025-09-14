import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Avatar,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Chip,
  Paper,
} from '@mui/material';
import {
  Send as SendIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  VideoCall as VideoCallIcon,
  MoreVert as MoreVertIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Archive as ArchiveIcon,
} from '@mui/icons-material';
import { chatAPI } from '../../services/api';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';

/**
 * Alumni Chat component
 * Real-time messaging with students and other alumni
 */
const AlumniChat = () => {
  // State management
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // Load chats data
  useEffect(() => {
    loadChats();
  }, []);

  // Load messages when chat is selected
  useEffect(() => {
    if (selectedChat) {
      loadMessages(selectedChat.id);
    }
  }, [selectedChat]);

  const loadChats = async () => {
    try {
      setLoading(true);
      // Mock data for chats
      const mockChats = [
        {
          id: '1',
          participant: {
            id: '1',
            name: 'John Doe',
            role: 'student',
            avatar: null,
            status: 'online'
          },
          lastMessage: 'Thank you for the guidance on the React project!',
          lastMessageTime: new Date('2024-02-10T14:30:00'),
          unreadCount: 2,
          type: 'student'
        },
        {
          id: '2',
          participant: {
            id: '2',
            name: 'Sarah Wilson',
            role: 'alumni',
            avatar: null,
            status: 'offline'
          },
          lastMessage: 'Let\'s discuss the upcoming tech meetup',
          lastMessageTime: new Date('2024-02-09T16:45:00'),
          unreadCount: 0,
          type: 'alumni'
        },
        {
          id: '3',
          participant: {
            id: '3',
            name: 'Mike Johnson',
            role: 'student',
            avatar: null,
            status: 'online'
          },
          lastMessage: 'I have a question about the data science project',
          lastMessageTime: new Date('2024-02-08T10:15:00'),
          unreadCount: 1,
          type: 'student'
        },
        {
          id: '4',
          participant: {
            id: '4',
            name: 'Lisa Davis',
            role: 'alumni',
            avatar: null,
            status: 'online'
          },
          lastMessage: 'Great work on the UI design!',
          lastMessageTime: new Date('2024-02-07T09:20:00'),
          unreadCount: 0,
          type: 'alumni'
        }
      ];
      setChats(mockChats);
    } catch (error) {
      console.error('Error loading chats:', error);
      showNotification('Failed to load chats', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (chatId) => {
    try {
      // Mock data for messages
      const mockMessages = [
        {
          id: '1',
          senderId: '1',
          senderName: 'John Doe',
          content: 'Hi! I\'m working on the React project you suggested. Could you help me with state management?',
          timestamp: new Date('2024-02-10T14:00:00'),
          type: 'received'
        },
        {
          id: '2',
          senderId: 'me',
          senderName: 'You',
          content: 'Of course! What specific part of state management are you struggling with?',
          timestamp: new Date('2024-02-10T14:05:00'),
          type: 'sent'
        },
        {
          id: '3',
          senderId: '1',
          senderName: 'John Doe',
          content: 'I\'m having trouble with managing complex state in a component with multiple forms.',
          timestamp: new Date('2024-02-10T14:10:00'),
          type: 'received'
        },
        {
          id: '4',
          senderId: 'me',
          senderName: 'You',
          content: 'I recommend using useReducer for complex state. Would you like me to show you an example?',
          timestamp: new Date('2024-02-10T14:15:00'),
          type: 'sent'
        },
        {
          id: '5',
          senderId: '1',
          senderName: 'John Doe',
          content: 'Yes, that would be very helpful! Thank you for the guidance on the React project!',
          timestamp: new Date('2024-02-10T14:30:00'),
          type: 'received'
        }
      ];
      setMessages(mockMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
      showNotification('Failed to load messages', 'error');
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;

    const message = {
      id: Date.now().toString(),
      senderId: 'me',
      senderName: 'You',
      content: newMessage,
      timestamp: new Date(),
      type: 'sent'
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
    setSending(true);

    try {
      // In a real app, this would send the message via API
      await new Promise(resolve => setTimeout(resolve, 1000));
      showNotification('Message sent', 'success');
    } catch (error) {
      console.error('Error sending message:', error);
      showNotification('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const filteredChats = chats.filter(chat =>
    chat.participant.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
        return 'success';
      case 'offline':
        return 'default';
      case 'away':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatMessageTime = (timestamp) => {
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffInHours = (now - messageTime) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return messageTime.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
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
            Messages
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
          >
            New Chat
          </Button>
        </Box>

        {loading && <LinearProgress sx={{ mb: 2 }} />}

        <Box sx={{ display: 'flex', height: '70vh', gap: 2 }}>
          {/* Chat List */}
          <Card sx={{ width: 300, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ pb: 1 }}>
              <TextField
                fullWidth
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </CardContent>
            <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
              <List sx={{ p: 0 }}>
                {filteredChats.map((chat, index) => (
                  <React.Fragment key={chat.id}>
                    <ListItem
                      button
                      selected={selectedChat?.id === chat.id}
                      onClick={() => setSelectedChat(chat)}
                      sx={{
                        '&.Mui-selected': {
                          bgcolor: 'primary.main',
                          color: 'primary.contrastText',
                          '&:hover': {
                            bgcolor: 'primary.dark',
                          },
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Box sx={{ position: 'relative' }}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {chat.participant.name.charAt(0)}
                          </Avatar>
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 0,
                              right: 0,
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              bgcolor: getStatusColor(chat.participant.status) + '.main',
                              border: '2px solid white',
                            }}
                          />
                        </Box>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="subtitle2">
                              {chat.participant.name}
                            </Typography>
                            <Typography variant="caption">
                              {formatMessageTime(chat.lastMessageTime)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: 200,
                              }}
                            >
                              {chat.lastMessage}
                            </Typography>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                              <Chip
                                label={chat.participant.role}
                                size="small"
                                color={chat.type === 'student' ? 'primary' : 'secondary'}
                              />
                              {chat.unreadCount > 0 && (
                                <Chip
                                  label={chat.unreadCount}
                                  size="small"
                                  color="error"
                                />
                              )}
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < filteredChats.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Box>
          </Card>

          {/* Chat Messages */}
          <Card sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {selectedChat.participant.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">
                          {selectedChat.participant.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {selectedChat.participant.role} • {selectedChat.participant.status}
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
                      <Tooltip title="Video Call">
                        <IconButton>
                          <VideoCallIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="More Options">
                        <IconButton>
                          <MoreVertIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>

                {/* Messages */}
                <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
                  {messages.map((message, index) => (
                    <Box
                      key={message.id}
                      sx={{
                        display: 'flex',
                        justifyContent: message.type === 'sent' ? 'flex-end' : 'flex-start',
                        mb: 2,
                      }}
                    >
                      <Paper
                        sx={{
                          p: 2,
                          maxWidth: '70%',
                          bgcolor: message.type === 'sent' ? 'primary.main' : 'grey.100',
                          color: message.type === 'sent' ? 'primary.contrastText' : 'text.primary',
                        }}
                      >
                        <Typography variant="body1">
                          {message.content}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            mt: 1,
                            opacity: 0.7,
                          }}
                        >
                          {formatMessageTime(message.timestamp)}
                        </Typography>
                      </Paper>
                    </Box>
                  ))}
                </Box>

                {/* Message Input */}
                <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Box display="flex" gap={1}>
                    <TextField
                      fullWidth
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      disabled={sending}
                      multiline
                      maxRows={3}
                    />
                    <IconButton
                      color="primary"
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                    >
                      <SendIcon />
                    </IconButton>
                  </Box>
                </Box>
              </>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  p: 4,
                }}
              >
                <ChatIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Select a conversation
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Choose a chat from the list to start messaging
                </Typography>
              </Box>
            )}
          </Card>
        </Box>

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

export default AlumniChat;