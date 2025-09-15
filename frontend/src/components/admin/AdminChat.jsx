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
  Menu,
  ListItemIcon,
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
  Block as BlockIcon,
  PushPin as PinIcon,
  PushPinOutlined as PinOutlinedIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { io } from 'socket.io-client';
import { chatAPI, usersAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { processMessages, decryptMessage } from '../../utils/messageUtils';
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import MessageBubble from '../shared/MessageBubble';

/**
 * Admin Chat component
 * WhatsApp-like messaging interface for administrators
 */
const AdminChat = () => {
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
  const [blockedUsers, setBlockedUsers] = useState(new Set()); // Store blocked user IDs
  const [pinnedChats, setPinnedChats] = useState(new Set()); // Store pinned chat IDs
  const [blockedUsersDialog, setBlockedUsersDialog] = useState(false);
  const [blockedUsersList, setBlockedUsersList] = useState([]); // Store blocked users with details
  const [listMenuAnchorEl, setListMenuAnchorEl] = useState(null);
  const [listMenuContext, setListMenuContext] = useState({ chatId: null, participantId: null });
  const [headerMenuAnchorEl, setHeaderMenuAnchorEl] = useState(null);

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
          // Process new message with decryption
          const decryptedContent = await decryptMessage(data.message, 'admin', selectedChat.id, user.id, selectedChat.participant?.id);
          const processedMessage = {
            id: data.message._id,
            senderId: data.message.sender._id,
            senderName: `${data.message.sender.firstName} ${data.message.sender.lastName}`,
            senderEmail: data.message.sender.email,
            content: decryptedContent,
            timestamp: new Date(data.message.timestamp),
            type: data.message.sender._id === user.id ? 'sent' : 'received',
            isEncrypted: data.message.isEncrypted || false
          };
          
          setMessages(prev => [...prev, processedMessage]);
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
      loadPinnedChats();
      loadBlockedUsers();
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
      console.log('Admin Chats API Response:', response.data);
      
      const chatsData = response.data.chats || [];
      console.log('Admin Chats Data:', chatsData);
      
      // Transform API data to match component expectations
      const transformedChats = chatsData.map(chat => {
        console.log('Processing admin chat:', chat);
        
        // Find the other participant (not the current user)
        const otherParticipant = chat.participants?.find(p => p._id !== user.id) || chat.participants?.[0];
        
        if (!otherParticipant) {
          console.warn('No participant found for admin chat:', chat._id);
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
      
      console.log('Transformed admin chats:', transformedChats);
      setChats(transformedChats);
    } catch (error) {
      console.error('Error loading admin chats:', error);
      showNotification('Failed to load chats', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadPinnedChats = async () => {
    try {
      const response = await chatAPI.getPinnedChats();
      const pinnedChatIds = response.data.pinnedChats.map(pin => pin.chatId);
      setPinnedChats(new Set(pinnedChatIds));
    } catch (error) {
      console.error('Error loading pinned chats:', error);
    }
  };

  const loadBlockedUsers = async () => {
    try {
      const response = await usersAPI.getBlockedUsers();
      const blockedUsersData = response.data.blockedUsers;
      const blockedUserIds = blockedUsersData.map(block => block.id);
      setBlockedUsers(new Set(blockedUserIds));
      setBlockedUsersList(blockedUsersData);
    } catch (error) {
      console.error('Error loading blocked users:', error);
    }
  };

  const loadMessages = async (chatId) => {
    try {
      // Load messages from API
      const response = await chatAPI.getMessages(chatId);
      console.log('AdminChat - Raw API Response:', response.data);
      const messagesData = response.data.messages || [];
      console.log('AdminChat - Messages Data:', messagesData);
      
      // Transform API data to match component expectations
      const transformedMessages = messagesData.map(message => {
        console.log('AdminChat - Processing message:', message);
        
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
      
      console.log('AdminChat - Transformed messages:', transformedMessages);
      
      // Process messages with decryption
      const processedMessages = await processMessages(transformedMessages, 'admin', chatId, user.id, selectedChat?.participant?.id);
      
      console.log('AdminChat - Processed messages:', processedMessages);
      
      setMessages(processedMessages);
    } catch (error) {
      console.error('Error loading admin messages:', error);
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

      // Send message via API (admin messages are not encrypted)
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

  const handleBlockUser = async (userId) => {
    try {
      await usersAPI.blockUser(userId);
      setBlockedUsers(prev => new Set(prev).add(userId));
      // Update blocked users list immediately without reload
      setBlockedUsersList(prev => {
        const alreadyExists = prev.some(u => (u.id || u._id) === userId);
        if (alreadyExists) return prev;
        const participant = chats.find(c => c.participant.id === userId)?.participant;
        const newEntry = {
          id: userId,
          name: participant?.name || 'Blocked User',
          email: participant?.email || '',
          blockedAt: new Date().toISOString(),
        };
        return [...prev, newEntry];
      });
      showNotification('User blocked successfully', 'success');
      
      // Close the chat if the blocked user is currently selected
      if (selectedChat && selectedChat.participant.id === userId) {
        setSelectedChat(null);
      }
    } catch (error) {
      console.error('Error blocking user:', error);
      showNotification('Failed to block user', 'error');
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await usersAPI.unblockUser(userId);
      setBlockedUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
      setBlockedUsersList(prev => prev.filter(user => (user.id || user._id) !== userId));
      showNotification('User unblocked successfully', 'success');
    } catch (error) {
      console.error('Error unblocking user:', error);
      showNotification('Failed to unblock user', 'error');
    }
  };

  const handlePinChat = async (chatId) => {
    try {
      await chatAPI.pinChat(chatId);
      setPinnedChats(prev => new Set(prev).add(chatId));
      showNotification('Chat pinned successfully', 'success');
    } catch (error) {
      console.error('Error pinning chat:', error);
      showNotification('Failed to pin chat', 'error');
    }
  };

  const handleUnpinChat = async (chatId) => {
    try {
      await chatAPI.unpinChat(chatId);
      setPinnedChats(prev => {
        const newSet = new Set(prev);
        newSet.delete(chatId);
        return newSet;
      });
      showNotification('Chat unpinned successfully', 'success');
    } catch (error) {
      console.error('Error unpinning chat:', error);
      showNotification('Failed to unpin chat', 'error');
    }
  };

  const filteredChats = chats
    .filter(chat => 
      !blockedUsers.has(chat.participant.id) && // Exclude blocked users
      (chat.participant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       chat.participant.email.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      // Sort pinned chats first, then by last message time
      const aPinned = pinnedChats.has(a.id);
      const bPinned = pinnedChats.has(b.id);
      
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      
      // If both pinned or both not pinned, sort by last message time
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
      <Sidebar open={true} userRole="admin" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Admin Messages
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
              startIcon={<BlockIcon />}
              onClick={() => setBlockedUsersDialog(true)}
              color="error"
            >
              Blocked Users ({blockedUsersList.length})
            </Button>
            {/* <Button
              variant="outlined"
              onClick={() => {
                console.log('=== ADMIN DEBUG: Current messages ===');
                console.log('Messages state:', messages);
                console.log('Selected chat:', selectedChat);
                if (selectedChat) {
                  console.log('Selected chat ID:', selectedChat.id);
                }
              }}
            >
              Debug Messages
            </Button> */}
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
                          bgcolor: 'grey.200',
                          color: 'inherit',
                          '&:hover': {
                            bgcolor: 'grey.300',
                          },
                        },
                        '&:hover': {
                          bgcolor: 'grey.100',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Box sx={{ position: 'relative' }}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {chat.participant.name.charAt(0)}
                          </Avatar>
                        </Box>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <Typography component="div" variant="subtitle2">
                                {chat.participant.name}
                              </Typography>
                              {pinnedChats.has(chat.id) && (
                                <PinIcon fontSize="small" sx={{ color: 'primary.main' }} />
                              )}
                            </Box>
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
                      <Box>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setListMenuAnchorEl(e.currentTarget);
                            setListMenuContext({ chatId: chat.id, participantId: chat.participant.id });
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Box>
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
                      <Tooltip title="More Options">
                        <IconButton onClick={(e) => setHeaderMenuAnchorEl(e.currentTarget)}>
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

        {/* List item More menu */}
        <Menu
          anchorEl={listMenuAnchorEl}
          open={Boolean(listMenuAnchorEl)}
          onClose={() => { setListMenuAnchorEl(null); setListMenuContext({ chatId: null, participantId: null }); }}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem onClick={() => {
            if (!listMenuContext.chatId) return;
            if (pinnedChats.has(listMenuContext.chatId)) {
              handleUnpinChat(listMenuContext.chatId);
            } else {
              handlePinChat(listMenuContext.chatId);
            }
            setListMenuAnchorEl(null);
          }}>
            <ListItemIcon>
              {pinnedChats.has(listMenuContext.chatId) ? <PinIcon fontSize="small" /> : <PinOutlinedIcon fontSize="small" />}
            </ListItemIcon>
            <ListItemText>
              {pinnedChats.has(listMenuContext.chatId) ? 'Unpin chat' : 'Pin chat'}
            </ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            if (listMenuContext.participantId) {
              handleBlockUser(listMenuContext.participantId);
            }
            setListMenuAnchorEl(null);
          }}>
            <ListItemIcon>
              <BlockIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Block user</ListItemText>
          </MenuItem>
        </Menu>

        {/* Header More menu */}
        <Menu
          anchorEl={headerMenuAnchorEl}
          open={Boolean(headerMenuAnchorEl)}
          onClose={() => setHeaderMenuAnchorEl(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {selectedChat && (
            <>
              <MenuItem onClick={() => {
                if (pinnedChats.has(selectedChat.id)) {
                  handleUnpinChat(selectedChat.id);
                } else {
                  handlePinChat(selectedChat.id);
                }
                setHeaderMenuAnchorEl(null);
              }}>
                <ListItemIcon>
                  {pinnedChats.has(selectedChat.id) ? <PinIcon fontSize="small" /> : <PinOutlinedIcon fontSize="small" />}
                </ListItemIcon>
                <ListItemText>
                  {pinnedChats.has(selectedChat.id) ? 'Unpin chat' : 'Pin chat'}
                </ListItemText>
              </MenuItem>
              <MenuItem onClick={() => {
                handleBlockUser(selectedChat.participant.id);
                setHeaderMenuAnchorEl(null);
              }}>
                <ListItemIcon>
                  <BlockIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Block user</ListItemText>
              </MenuItem>
            </>
          )}
        </Menu>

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

        {/* Blocked Users Dialog */}
        <Dialog 
          open={blockedUsersDialog} 
          onClose={() => setBlockedUsersDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">Blocked Users</Typography>
              <IconButton onClick={() => setBlockedUsersDialog(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {blockedUsersList.length === 0 ? (
              <Box textAlign="center" py={4}>
                <BlockIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No blocked users
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Users you block will appear here
                </Typography>
              </Box>
            ) : (
              <List>
                {blockedUsersList.map((blockedUser) => (
                  <ListItem key={blockedUser.id}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'error.main' }}>
                        {blockedUser.name.charAt(0)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={blockedUser.name}
                      secondary={
                        <Box>
                          <Typography component="div" variant="body2" color="text.secondary">
                            {blockedUser.email}
                          </Typography>
                          <Typography component="div" variant="caption" color="text.secondary">
                            Blocked on {new Date(blockedUser.blockedAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      onClick={() => handleUnblockUser(blockedUser.id)}
                      sx={{ ml: 2 }}
                    >
                      Unblock
                    </Button>
                  </ListItem>
                ))}
              </List>
            )}
          </DialogContent>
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

export default AdminChat;
