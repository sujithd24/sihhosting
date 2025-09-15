import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Badge,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Message as MessageIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { chatAPI } from '../../services/api';

/**
 * Chat List Component
 * Shows list of conversations for sidebar
 */
const ChatList = ({ onUserSelect, selectedUserId, refreshTrigger }) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load conversations
  useEffect(() => {
    loadConversations();
  }, []);

  // Refresh conversations when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger) {
      loadConversations();
    }
  }, [refreshTrigger]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await chatAPI.getConversations();
      console.log('ChatList - Conversations API Response:', response.data);
      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error('Error loading conversations:', error);
      // Fallback to getChats if getConversations fails
      try {
        const fallbackResponse = await chatAPI.getChats();
        console.log('ChatList - Fallback Chats API Response:', fallbackResponse.data);
        setConversations(fallbackResponse.data.chats || []);
      } catch (fallbackError) {
        console.error('Error loading chats fallback:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const getOtherParticipant = (participants, currentUserId) => {
    return participants.find(p => p._id !== currentUserId);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography>Loading conversations...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
          <MessageIcon sx={{ mr: 1 }} />
          Messages
        </Typography>
        <Tooltip title="Refresh conversations">
          <IconButton 
            onClick={loadConversations}
            disabled={loading}
            size="small"
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>
      
      <List sx={{ p: 0 }}>
        {conversations.length === 0 ? (
          <ListItem>
            <ListItemText 
              primary="No conversations yet"
              secondary="Start a conversation with someone!"
            />
          </ListItem>
        ) : (
          conversations.map((conversation) => {
            const otherUser = getOtherParticipant(conversation.participants, selectedUserId);
            const isSelected = selectedUserId === otherUser?._id;
            
            return (
              <ListItem
                key={conversation._id}
                button
                onClick={() => onUserSelect(otherUser)}
                selected={isSelected}
                sx={{
                  '&.Mui-selected': {
                    bgcolor: 'primary.light',
                    '&:hover': {
                      bgcolor: 'primary.light',
                    }
                  }
                }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'secondary.main' }}>
                    {otherUser?.firstName?.[0] || <PersonIcon />}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" noWrap>
                        {otherUser?.firstName} {otherUser?.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTime(conversation.lastMessage?.timestamp)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        noWrap
                        sx={{ 
                          maxWidth: '200px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {conversation.lastMessage?.content || 'No messages yet'}
                      </Typography>
                      <Chip 
                        label={otherUser?.role} 
                        size="small" 
                        color="primary" 
                        sx={{ mt: 0.5, height: 20, fontSize: '0.7rem' }}
                      />
                    </Box>
                  }
                />
              </ListItem>
            );
          })
        )}
      </List>
    </Box>
  );
};

export default ChatList;
