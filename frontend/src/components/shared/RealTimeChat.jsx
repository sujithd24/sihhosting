import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Avatar,
  IconButton,
  Divider,
  Paper,
  InputAdornment,
  Chip,
} from '@mui/material';
import {
  Send as SendIcon,
  Close as CloseIcon,
  Message as MessageIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { io } from 'socket.io-client';
import { chatAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Real-time Chat Component
 * Provides real-time messaging functionality
 */
const RealTimeChat = ({ open, onClose, selectedUser }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatId, setChatId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    if (open && user) {
      const newSocket = io('http://localhost:5002');
      setSocket(newSocket);

      // Join user room
      newSocket.emit('join', user.id);

      // Listen for new messages
      newSocket.on('new_message', (data) => {
        if (data.chatId === chatId) {
          setMessages(prev => [...prev, data.message]);
        }
      });

      // Listen for typing indicators
      newSocket.on('user_typing', (data) => {
        if (data.userId === selectedUser?._id) {
          setIsTyping(data.isTyping);
        }
      });

      return () => {
        newSocket.disconnect();
      };
    }
  }, [open, user, chatId, selectedUser]);

  // Load or create chat when user is selected
  useEffect(() => {
    if (open && selectedUser && user) {
      loadOrCreateChat();
    }
  }, [open, selectedUser, user]);

  // Load or create chat
  const loadOrCreateChat = async () => {
    try {
      setLoading(true);
      const response = await chatAPI.createChat(selectedUser._id);
      setChatId(response.data.chat._id);
      
      // Load messages
      const messagesResponse = await chatAPI.getMessages(response.data.chat._id);
      setMessages(messagesResponse.data.messages || []);
    } catch (error) {
      console.error('Error loading chat:', error);
    } finally {
      setLoading(false);
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !socket || !chatId) return;

    const messageData = {
      chatId,
      senderId: user.id,
      content: newMessage.trim(),
      recipientId: selectedUser._id
    };

    socket.emit('send_message', messageData);
    setNewMessage('');
  };

  // Handle typing
  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (socket && chatId) {
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Send typing indicator
      socket.emit('typing', {
        chatId,
        userId: user.id,
        isTyping: true
      });

      // Stop typing after 3 seconds
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing', {
          chatId,
          userId: user.id,
          isTyping: false
        });
      }, 3000);
    }
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!open) return null;

  return (
    <Card sx={{ 
      position: 'fixed', 
      bottom: 20, 
      right: 20, 
      width: 400, 
      height: 500, 
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <Box sx={{ 
        p: 2, 
        bgcolor: 'primary.main', 
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar sx={{ mr: 1, bgcolor: 'secondary.main' }}>
            <PersonIcon />
          </Avatar>
          <Box>
            <Typography variant="h6">
              {selectedUser?.firstName} {selectedUser?.lastName}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              {selectedUser?.role}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Messages */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto', 
        p: 1,
        bgcolor: 'background.default'
      }}>
        {loading ? (
          <Box sx={{ textAlign: 'center', p: 2 }}>
            <Typography>Loading messages...</Typography>
          </Box>
        ) : (
          <List>
            {messages.map((message, index) => (
              <ListItem key={index} sx={{ 
                flexDirection: message.sender._id === user.id ? 'row-reverse' : 'row',
                alignItems: 'flex-start'
              }}>
                <Avatar sx={{ 
                  mr: message.sender._id === user.id ? 0 : 1,
                  ml: message.sender._id === user.id ? 1 : 0,
                  width: 32,
                  height: 32
                }}>
                  {message.sender.firstName?.[0]}
                </Avatar>
                <Paper sx={{
                  p: 1.5,
                  maxWidth: '70%',
                  bgcolor: message.sender._id === user.id ? 'primary.main' : 'grey.100',
                  color: message.sender._id === user.id ? 'white' : 'text.primary',
                  borderRadius: 2
                }}>
                  <Typography variant="body2">
                    {message.content}
                  </Typography>
                  <Typography variant="caption" sx={{ 
                    opacity: 0.7,
                    display: 'block',
                    mt: 0.5
                  }}>
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </Typography>
                </Paper>
              </ListItem>
            ))}
            {isTyping && (
              <ListItem>
                <Avatar sx={{ mr: 1, width: 32, height: 32 }}>
                  {selectedUser?.firstName?.[0]}
                </Avatar>
                <Chip label="typing..." size="small" />
              </ListItem>
            )}
            <div ref={messagesEndRef} />
          </List>
        )}
      </Box>

      {/* Message Input */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <TextField
          fullWidth
          placeholder="Type a message..."
          value={newMessage}
          onChange={handleTyping}
          onKeyPress={handleKeyPress}
          disabled={loading}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || loading}
                  color="primary"
                >
                  <SendIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Box>
    </Card>
  );
};

export default RealTimeChat;
