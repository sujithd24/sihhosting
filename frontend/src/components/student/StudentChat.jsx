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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Send as SendIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  VideoCall as VideoCallIcon,
  MoreVert as MoreVertIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { io } from 'socket.io-client';
import { chatAPI, usersAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { processMessages } from '../../utils/messageUtils';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import MessageBubble from '../shared/MessageBubble';

/**
 * Student Chat component
 * WhatsApp-like messaging interface for students
 */
const StudentChat = () => {
  const { user } = useAuth();
  
  // State management
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });
  const [createChatDialog, setCreateChatDialog] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [socket, setSocket] = useState(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (user) {
      const newSocket = io('http://localhost:5002');
      setSocket(newSocket);

      // Join user room
      newSocket.emit('join', user.id);

      // Listen for new messages
      newSocket.on('new_message', async (data) => {
        if (selectedChat && data.chatId === selectedChat.id) {
          // Decrypt if needed and add to current chat
          let content = data.message.content;
          if (data.message.isEncrypted) {
            try {
              const { decryptMessage } = await import('../../utils/messageUtils');
              content = await decryptMessage(
                data.message,
                'student',
                selectedChat.id,
                user.id,
                selectedChat.participant?.id
              );
            } catch (e) {
              console.error('StudentChat socket decrypt error:', e);
            }
          }
          const newMessage = {
            id: data.message._id,
            senderId: data.message.sender._id,
            senderName: `${data.message.sender.firstName} ${data.message.sender.lastName}`,
            senderEmail: data.message.sender.email,
            content,
            timestamp: new Date(data.message.timestamp),
            type: data.message.sender._id === user.id ? 'sent' : 'received',
            isEncrypted: data.message.isEncrypted || false
          };
          setMessages(prev => [...prev, newMessage]);
        }
      });

      // Listen for conversation updates
      newSocket.on('conversation_updated', (data) => {
        // Update chat list with new last message
        setChats(prev => prev.map(chat => 
          chat.id === data.chatId 
            ? { ...chat, lastMessage: data.lastMessage.content, lastMessageTime: new Date(data.lastMessage.timestamp) }
            : chat
        ));
      });

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user, selectedChat]);

  // Load chats data
  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user]);

  // Load messages when chat is selected
  useEffect(() => {
    if (selectedChat) {
      loadMessages(selectedChat.id);
    }
  }, [selectedChat]);

  const loadChats = async () => {
    try {
      setLoading(true);
      
      // Load chats from API
      const response = await chatAPI.getChats();
      console.log('Student Chats API Response:', response.data);
      
      const chatsData = response.data.chats || [];
      console.log('Student Chats Data:', chatsData);
      
      // Transform API data to match component expectations
      const transformedChats = chatsData.map(chat => {
        console.log('Processing student chat:', chat);
        
        // Find the other participant (not the current user)
        const otherParticipant = chat.participants?.find(p => p._id !== user.id) || chat.participants?.[0];
        
        if (!otherParticipant) {
          console.warn('No participant found for student chat:', chat._id);
          return null;
        }
        
        return {
          id: chat._id,
          participant: {
            id: otherParticipant._id,
            name: `${otherParticipant.firstName || ''} ${otherParticipant.lastName || ''}`.trim(),
            role: otherParticipant.role || 'unknown',
            email: otherParticipant.email || '',
            avatar: otherParticipant.avatar || null,
            status: otherParticipant.status || 'offline'
          },
          lastMessage: chat.lastMessage?.content || '',
          lastMessageTime: chat.lastMessage?.timestamp ? new Date(chat.lastMessage.timestamp) : null,
          unreadCount: chat.unreadCount || 0,
          type: otherParticipant.role || 'unknown'
        };
      }).filter(chat => chat !== null); // Remove null entries
      
      console.log('Transformed student chats:', transformedChats);
      setChats(transformedChats);
    } catch (error) {
      console.error('Error loading student chats:', error);
      showNotification('Failed to load chats', 'error');
    } finally {
      setLoading(false);
    }
  };

   const loadMessages = async (chatId) => {
     try {
       // Load messages from API
       const response = await chatAPI.getMessages(chatId);
       console.log('StudentChat - Raw API Response:', response.data);
       const messagesData = response.data.messages || [];
       console.log('StudentChat - Messages Data:', messagesData);
       
       // Transform API data to match component expectations
       const transformedMessages = messagesData.map(message => {
         console.log('StudentChat - Processing message:', message);
         
         // Handle populated sender data
         const senderData = message.sender;
         const senderName = senderData 
           ? `${senderData.firstName || ''} ${senderData.lastName || ''}`.trim()
           : 'Unknown User';
         
         return {
           id: message._id,
           senderId: senderData?._id || message.sender,
           senderName: senderName,
           senderEmail: senderData?.email || '',
           content: message.content || '',
           timestamp: message.timestamp ? new Date(message.timestamp) : new Date(),
           type: (senderData?._id || message.sender) === user.id ? 'sent' : 'received',
           isEncrypted: message.isEncrypted || false,
           sender: senderData // Keep full sender object for MessageBubble
         };
       });
       
       console.log('StudentChat - Transformed messages:', transformedMessages);
       
       // Process messages with decryption
      const processedMessages = await processMessages(transformedMessages, 'student', chatId, user.id, selectedChat?.participant?.id);

      console.log('StudentChat - Processed messages:', processedMessages);

      setMessages(processedMessages);
     } catch (error) {
       console.error('Error loading student messages:', error);
       showNotification('Failed to load messages', 'error');
     }
   };

  const showNotification = (message, type = 'info') => {
    setNotification({ open: true, message, type });
  };

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleCreateChat = async () => {
    try {
      setCreateChatDialog(true);
      await loadAvailableUsers();
    } catch (error) {
      console.error('Error opening create chat dialog:', error);
      showNotification('Failed to load users', 'error');
    }
  };

  const loadAvailableUsers = async () => {
    try {
      const response = await chatAPI.getAvailableUsers();
      setAvailableUsers(response.data.users || []);
    } catch (error) {
      console.error('Error loading available users:', error);
      showNotification('Failed to load users', 'error');
    }
  };

  const handleStartChat = async () => {
    if (!selectedParticipant) return;

    try {
      // Create chat via API
      const response = await chatAPI.createChat(selectedParticipant._id);
      const chatData = response.data.chat;
      
      // Transform the created chat data
      const otherParticipant = chatData.participants.find(p => p._id !== user.id);
      const transformedChat = {
        id: chatData._id,
        participant: {
          id: otherParticipant._id,
          name: `${otherParticipant.firstName} ${otherParticipant.lastName}`,
          role: otherParticipant.role,
          email: otherParticipant.email,
          avatar: otherParticipant.avatar || null,
          status: otherParticipant.status || 'offline'
        },
        lastMessage: '',
        lastMessageTime: null,
        unreadCount: 0,
        type: otherParticipant.role
      };
      
      setChats(prev => [transformedChat, ...prev]);
      setSelectedChat(transformedChat);
      setCreateChatDialog(false);
      showNotification('Chat created successfully', 'success');
    } catch (error) {
      console.error('Error creating chat:', error);
      showNotification('Failed to create chat', 'error');
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return;

    try {
      setSending(true);
      
      const message = {
        id: Date.now().toString(),
        senderId: user.id,
        senderName: 'You',
        senderEmail: user.email,
        content: newMessage.trim(),
        timestamp: new Date(),
        type: 'sent',
        isEncrypted: false
      };

      setNewMessage('');

      // Add message to local state immediately for better UX
      setMessages(prev => [...prev, message]);

      // Send message via API (student messages are not encrypted)
      await chatAPI.sendMessage(selectedChat.id, {
        content: newMessage.trim(),
        originalContent: newMessage.trim(),
        senderId: user.id,
        senderEmail: user.email,
        recipientId: selectedChat.participant.id,
        recipientEmail: selectedChat.participant.email,
        isEncrypted: false
      });

      showNotification('Message sent', 'success');
    } catch (error) {
      console.error('Error sending message:', error);
      showNotification('Failed to send message', 'error');
      
      // Remove message from local state if sending failed
      setMessages(prev => prev.slice(0, -1));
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

  const filteredChats = chats
    .filter(chat => 
      (chat.participant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       chat.participant.email.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      // Sort by last message time
      const aTime = a.lastMessageTime ? new Date(a.lastMessageTime) : new Date(0);
      const bTime = b.lastMessageTime ? new Date(b.lastMessageTime) : new Date(0);
      return bTime - aTime;
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'success';
      case 'away': return 'warning';
      case 'busy': return 'error';
      default: return 'default';
    }
  };

  const formatMessageTime = (messageTime) => {
    if (!messageTime) return '';
    
    const now = new Date();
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
      <Sidebar open={true} userRole="student" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Messages
          </Typography>
           <Box sx={{ display: 'flex', gap: 2 }}>
             <Button
               variant="contained"
               startIcon={<AddIcon />}
               onClick={handleCreateChat}
             >
               New Chat
             </Button>
             <Button
               variant="outlined"
               onClick={() => {
                 console.log('=== DEBUG: Current messages ===');
                 console.log('Messages state:', messages);
                 console.log('Selected chat:', selectedChat);
                 if (selectedChat) {
                   console.log('Selected chat ID:', selectedChat.id);
                 }
               }}
             >
               Debug Messages
             </Button>
           </Box>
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
                            <Typography component="div" variant="subtitle2">
                              {chat.participant.name}
                            </Typography>
                            <Typography component="div" variant="caption">
                              {formatMessageTime(chat.lastMessageTime)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography
                              component="div"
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
                                color={chat.type === 'alumni' ? 'primary' : 'secondary'}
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

          {/* Chat Area */}
          <Card sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                        {selectedChat.participant.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">
                          {selectedChat.participant.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {selectedChat.participant.email} • {selectedChat.participant.role}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" gap={1}>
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
                     <MessageBubble
                       key={message.id}
                       message={message}
                       isOwnMessage={message.type === 'sent'}
                       showAvatar={true}
                       showSenderName={false}
                     />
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
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                      color="primary"
                    >
                      <SendIcon />
                    </IconButton>
                  </Box>
                </Box>
              </>
            ) : (
              <Box sx={{ 
                flexGrow: 1, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 2
              }}>
                <ChatIcon sx={{ fontSize: 64, color: 'text.secondary' }} />
                <Typography variant="h6" color="text.secondary">
                  Select a conversation to start messaging
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Choose from your existing chats or start a new conversation
                </Typography>
              </Box>
            )}
          </Card>
        </Box>

        {/* Create Chat Dialog */}
        <Dialog open={createChatDialog} onClose={() => setCreateChatDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Start New Chat</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Select User</InputLabel>
              <Select
                value={selectedParticipant?._id || ''}
                onChange={(e) => {
                  const user = availableUsers.find(u => u._id === e.target.value);
                  setSelectedParticipant(user);
                }}
                label="Select User"
              >
                {availableUsers.map((user) => (
                  <MenuItem key={user._id} value={user._id}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Avatar sx={{ width: 24, height: 24 }}>
                        {user.firstName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2">
                          {user.firstName} {user.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.email} • {user.role}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateChatDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleStartChat} 
              variant="contained"
              disabled={!selectedParticipant}
            >
              Start Chat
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

export default StudentChat;
