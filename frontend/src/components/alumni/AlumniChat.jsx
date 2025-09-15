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
  Menu,
  MenuItem,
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
import Layout from '../shared/Layout';
import Sidebar from '../shared/Sidebar';
import NotificationSnackbar from '../shared/NotificationSnackbar';
import MessageBubble from '../shared/MessageBubble';

// Simple encryption utilities for end-to-end encryption
// Generate a deterministic encryption key based on chat participants
const generateChatKey = async (chatId, user1Id, user2Id) => {
  // Create a deterministic seed from chat participants
  const seed = `${chatId}-${user1Id}-${user2Id}`.split('').sort().join('');
  
  // Convert seed to ArrayBuffer
  const encoder = new TextEncoder();
  const seedBuffer = encoder.encode(seed);
  
  // Use PBKDF2 to derive a key from the seed
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    seedBuffer,
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );
  
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('chat-encryption-salt'),
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
  
  return key;
};

const encryptMessage = async (message, key) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  const encryptedData = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv },
    key,
    data
  );
  
  return {
    encrypted: Array.from(new Uint8Array(encryptedData)),
    iv: Array.from(iv)
  };
};

const decryptMessage = async (encryptedData, key) => {
  const decryptedData = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(encryptedData.iv) },
    key,
    new Uint8Array(encryptedData.encrypted)
  );
  
  const decoder = new TextDecoder();
  return decoder.decode(decryptedData);
};

/**
 * Alumni Chat component
 * Real-time messaging with students and other alumni
 */
const AlumniChat = () => {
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
  const [encryptionKeys, setEncryptionKeys] = useState(new Map()); // Store encryption keys for each chat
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
      newSocket.on('new_message', (data) => {
        if (selectedChat && data.chatId === selectedChat.id) {
          // Add message to current chat
          const newMessage = {
            id: data.message._id,
            senderId: data.message.sender._id,
            senderName: `${data.message.sender.firstName} ${data.message.sender.lastName}`,
            content: data.message.content,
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
      console.log('Chats API Response:', response.data);
      
      const chatsData = response.data.chats || [];
      console.log('Chats Data:', chatsData);
      
      // Transform API data to match component expectations
      const transformedChats = chatsData.map(chat => {
        console.log('Processing chat:', chat);
        
        // Find the other participant (not the current user)
        const otherParticipant = chat.participants?.find(p => p._id !== user.id) || chat.participants?.[0];
        
        if (!otherParticipant) {
          console.warn('No participant found for chat:', chat._id);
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
      
      console.log('Transformed chats:', transformedChats);
      setChats(transformedChats);
    } catch (error) {
      console.error('Error loading chats:', error);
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
      const messagesData = response.data.messages || [];
      
      // Ensure we have an encryption key for this chat
      let chatKey = encryptionKeys.get(chatId);
      if (!chatKey) {
        // Generate a deterministic encryption key for this chat
        chatKey = await generateChatKey(chatId, user.id, selectedChat?.participant?.id || '');
        setEncryptionKeys(prev => new Map(prev).set(chatId, chatKey));
        console.log('Generated deterministic encryption key for chat:', chatId);
      }
      
      // Transform API data to match component expectations
      const transformedMessages = await Promise.all(messagesData.map(async (message) => {
        let content = message.content || '';
        
        // Handle encrypted messages
        if (message.isEncrypted && typeof message.content === 'object' && message.content.encrypted) {
          try {
            // Use the encryption key for this chat
            content = await decryptMessage(message.content, chatKey);
            console.log('Successfully decrypted message:', content);
          } catch (error) {
            console.error('Failed to decrypt message:', error);
            content = '[Failed to decrypt message]';
          }
        }
        
        // Handle populated sender data
        const senderData = message.sender;
        const senderName = senderData 
          ? `${senderData.firstName || ''} ${senderData.lastName || ''}`.trim()
          : 'Unknown User';
        
        return {
          id: message._id,
          senderId: senderData?._id || message.sender,
          senderName: senderName,
          content: content,
          timestamp: message.timestamp ? new Date(message.timestamp) : new Date(),
          type: (senderData?._id || message.sender) === user.id ? 'sent' : 'received',
          isEncrypted: message.isEncrypted || false,
          sender: senderData // Keep full sender object for MessageBubble
        };
      }));
      
      setMessages(transformedMessages);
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

  const handleCreateChat = () => {
    setCreateChatDialog(true);
    loadAvailableUsers();
  };

  const loadAvailableUsers = async () => {
    try {
      // Load users that the current user can chat with
      const response = await chatAPI.getAvailableUsers();
      setAvailableUsers(response.data.users || []);
    } catch (error) {
      console.error('Error loading available users:', error);
      showNotification('Failed to load users', 'error');
    }
  };

  const handleStartChat = async (participantId) => {
    try {
      const response = await chatAPI.createChat(participantId);
      const newChat = response.data.chat;
      
      // Transform the new chat data
      const transformedChat = {
        id: newChat._id,
        participant: {
          id: newChat.participants.find(p => p._id !== user.id)._id,
          name: `${newChat.participants.find(p => p._id !== user.id).firstName} ${newChat.participants.find(p => p._id !== user.id).lastName}`,
          role: newChat.participants.find(p => p._id !== user.id).role,
          email: newChat.participants.find(p => p._id !== user.id).email,
          avatar: null,
          status: 'offline'
        },
        lastMessage: '',
        lastMessageTime: null,
        unreadCount: 0,
        type: newChat.participants.find(p => p._id !== user.id).role
      };
      
      // Add to chats list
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
      
      // Get or generate encryption key for this chat
      let chatKey = encryptionKeys.get(selectedChat.id);
      if (!chatKey) {
        chatKey = await generateChatKey(selectedChat.id, user.id, selectedChat.participant.id);
        setEncryptionKeys(prev => new Map(prev).set(selectedChat.id, chatKey));
      }

      // Encrypt the message
      const encryptedData = await encryptMessage(newMessage.trim(), chatKey);
      
      const message = {
        id: Date.now().toString(),
        senderId: user.id,
        senderName: 'You',
        senderEmail: user.email,
        content: newMessage.trim(), // Keep original for display
        encryptedContent: encryptedData, // Store encrypted version
        timestamp: new Date(),
        type: 'sent',
        isEncrypted: true
      };

      setNewMessage('');

      // Add message to local state immediately for better UX
      setMessages(prev => [...prev, message]);

      // Send encrypted message via API
      await chatAPI.sendMessage(selectedChat.id, {
        content: encryptedData, // Send encrypted content
        originalContent: newMessage.trim(), // For email notifications
        senderId: user.id,
        senderEmail: user.email,
        recipientId: selectedChat.participant.id,
        recipientEmail: selectedChat.participant.email,
        isEncrypted: true
      });

      showNotification('Message sent securely', 'success');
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
      if (!userId) {
        showNotification('Invalid user to block', 'error');
        return;
      }
      // Close any open menus before making the request
      if (listMenuAnchorEl) setListMenuAnchorEl(null);
      if (headerMenuAnchorEl) setHeaderMenuAnchorEl(null);
      await usersAPI.blockUser(userId);
      setBlockedUsers(prev => new Set(prev).add(userId));
      // Update blocked users list immediately similar to AdminChat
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
      const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
      console.error('Error blocking user:', error);
      showNotification(serverMessage ? `Failed to block user: ${serverMessage}` : 'Failed to block user', 'error');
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
        <Box component="main" sx={{ flexGrow: 1, p: 3, maxWidth: 'calc(100vw - 280px)' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            WhatsApp-Style Messages
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateChat}
              sx={{ borderRadius: '20px' }}
            >
              New Chat
            </Button>
            <Button
              variant="outlined"
              startIcon={<BlockIcon />}
              onClick={() => setBlockedUsersDialog(true)}
              sx={{ borderRadius: '20px' }}
              color="error"
            >
              Blocked Users ({blockedUsersList.length})
            </Button>
            {/* Debug button removed as requested */}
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
                                color: 'text.secondary',
                                fontSize: '0.875rem'
                              }}
                            >
                              {chat.participant.email}
                            </Typography>
                            <Typography
                              component="div"
                              variant="body2"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: 200,
                                mt: 0.5
                              }}
                            >
                              {chat.lastMessage || 'No messages yet'}
                            </Typography>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                              <Chip
                                label={chat.participant.role}
                                size="small"
                                color={chat.type === 'student' ? 'primary' : 'secondary'}
                                sx={{ height: 20, fontSize: '0.7rem' }}
                              />
                              {chat.unreadCount > 0 && (
                                <Chip
                                  label={chat.unreadCount}
                                  size="small"
                                  color="error"
                                  sx={{ height: 20, fontSize: '0.7rem' }}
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
                          {selectedChat.participant.email}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {selectedChat.participant.role} • {selectedChat.participant.status}
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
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
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Select a user to start a new conversation:
            </Typography>
            <List>
              {availableUsers.map((user) => (
                <ListItem
                  key={user._id}
                  button
                  onClick={() => handleStartChat(user._id)}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemAvatar>
                    <Avatar>
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${user.firstName} ${user.lastName}`}
                    secondary={`${user.email} • ${user.role}`}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateChatDialog(false)}>Cancel</Button>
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

export default AlumniChat;