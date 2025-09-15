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
import { processMessages, decryptMessage } from '../../utils/messageUtils';
import MessageBubble from './MessageBubble';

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
      newSocket.on('new_message', async (data) => {
        if (data.chatId === chatId) {
          // Process new message with decryption
          const decryptedContent = await decryptMessage(data.message, 'student', chatId, user.id, selectedUser?.id);
          const processedMessage = {
            ...data.message,
            content: decryptedContent
          };
          
          setMessages(prev => [...prev, processedMessage]);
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
      // If this is a group chat (pod), selectedUser._id is chatId already
      if (selectedUser?.isGroup) {
        setChatId(selectedUser._id);
      } else {
        const response = await chatAPI.createChat(selectedUser._id);
        setChatId(response.data.chat._id);
      }
      
      // Load messages
      const targetChatId = selectedUser?.isGroup ? selectedUser._id : (chatId || undefined);
      const effectiveChatId = targetChatId || (await (async () => {
        const res = await chatAPI.createChat(selectedUser._id);
        return res.data.chat._id;
      })());
      const messagesResponse = await chatAPI.getMessages(effectiveChatId);
      console.log('RealTimeChat - Messages API Response:', messagesResponse.data);
      
      // Transform API data to match component expectations
      const transformedMessages = (messagesResponse.data.messages || []).map(message => {
        // Handle populated sender data
        const senderData = message.sender;
        const senderName = senderData 
          ? `${senderData.firstName || ''} ${senderData.lastName || ''}`.trim()
          : 'Unknown User';
        
        return {
          id: message._id,
          senderId: senderData?._id || message.sender,
          senderName: senderName,
          content: message.content || '',
          timestamp: message.timestamp ? new Date(message.timestamp) : new Date(),
          type: (senderData?._id || message.sender) === user.id ? 'sent' : 'received',
          isEncrypted: message.isEncrypted || false,
          sender: senderData // Keep full sender object for MessageBubble
        };
      });
      
      // Process messages with decryption
      const processedMessages = await processMessages(transformedMessages, 'student', effectiveChatId, user.id, selectedUser?.id);
      
      setMessages(processedMessages);
    } catch (error) {
      console.error('Error loading chat:', error);
      // Try to load existing messages even if chat creation fails
      try {
        const messagesResponse = await chatAPI.getMessages(selectedUser._id);
        console.log('RealTimeChat - Direct Messages API Response:', messagesResponse.data);
        
        // Transform API data to match component expectations
        const transformedMessages = (messagesResponse.data.messages || []).map(message => {
          // Handle populated sender data
          const senderData = message.sender;
          const senderName = senderData 
            ? `${senderData.firstName || ''} ${senderData.lastName || ''}`.trim()
            : 'Unknown User';
          
          return {
            id: message._id,
            senderId: senderData?._id || message.sender,
            senderName: senderName,
            content: message.content || '',
            timestamp: message.timestamp ? new Date(message.timestamp) : new Date(),
            type: (senderData?._id || message.sender) === user.id ? 'sent' : 'received',
            isEncrypted: message.isEncrypted || false,
            sender: senderData // Keep full sender object for MessageBubble
          };
        });
        
        // Process messages with decryption
        const processedMessages = await processMessages(transformedMessages, 'student', chatId, user.id, selectedUser?.id);
        
        setMessages(processedMessages);
      } catch (messageError) {
        console.error('Error loading messages directly:', messageError);
      }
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
          <Box sx={{ p: 1 }}>
            {messages.map((message, index) => (
              <MessageBubble
                key={index}
                message={{
                  ...message,
                  content: decryptMessage(message, 'student'),
                  type: message.sender._id === user.id ? 'sent' : 'received',
                  senderName: `${message.sender.firstName} ${message.sender.lastName}`,
                }}
                isOwnMessage={message.sender._id === user.id}
                showAvatar={true}
                showSenderName={false}
              />
            ))}
            {isTyping && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1 }}>
                <Avatar sx={{ width: 32, height: 32 }}>
                  {selectedUser?.firstName?.[0]}
                </Avatar>
                <Chip label="typing..." size="small" />
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>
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
