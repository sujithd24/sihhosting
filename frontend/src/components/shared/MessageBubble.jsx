import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
} from '@mui/material';
import {
  Lock as LockIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';

/**
 * Reusable MessageBubble component for consistent message display
 */
const MessageBubble = ({ 
  message, 
  isOwnMessage, 
  showAvatar = true, 
  showSenderName = false,
  maxWidth = '70%' 
}) => {
  const formatMessageTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getMessageStatus = (message) => {
    if (message.isEncrypted && message.content.includes('[Encrypted Message')) {
      return 'encrypted';
    }
    if (message.content.includes('[Decryption Failed]') || message.content.includes('[Decryption Error]')) {
      return 'error';
    }
    return 'normal';
  };

  const messageStatus = getMessageStatus(message);

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
        mb: 2,
        alignItems: 'flex-start',
        gap: 1,
      }}
    >
      {/* Avatar for received messages */}
      {!isOwnMessage && showAvatar && (
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: 'primary.main',
            fontSize: '0.875rem',
            flexShrink: 0,
          }}
        >
          {message.senderName?.[0] || message.sender?.firstName?.[0] || 'U'}
        </Avatar>
      )}

      {/* Message content */}
      <Box sx={{ maxWidth, minWidth: '120px' }}>
        {/* Sender name for group chats */}
        {showSenderName && !isOwnMessage && (
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              mb: 0.5,
              color: 'text.secondary',
              fontWeight: 500,
            }}
          >
            {message.senderName || `${message.sender?.firstName || ''} ${message.sender?.lastName || ''}`.trim()}
          </Typography>
        )}

        {/* Message bubble */}
        <Paper
          elevation={1}
          sx={{
            p: 2,
            bgcolor: isOwnMessage ? 'primary.main' : 'grey.50',
            color: isOwnMessage ? 'primary.contrastText' : 'text.primary',
            borderRadius: isOwnMessage ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            border: messageStatus === 'error' ? '1px solid' : 'none',
            borderColor: messageStatus === 'error' ? 'error.main' : 'transparent',
            position: 'relative',
            wordBreak: 'break-word',
          }}
        >
          {/* Message status indicator */}
          {messageStatus === 'encrypted' && (
            <Chip
              icon={<LockIcon />}
              label="Encrypted"
              size="small"
              sx={{
                position: 'absolute',
                top: -8,
                right: 8,
                bgcolor: 'info.main',
                color: 'white',
                fontSize: '0.7rem',
                height: 20,
              }}
            />
          )}

          {messageStatus === 'error' && (
            <Chip
              icon={<ErrorIcon />}
              label="Decryption Failed"
              size="small"
              sx={{
                position: 'absolute',
                top: -8,
                right: 8,
                bgcolor: 'error.main',
                color: 'white',
                fontSize: '0.7rem',
                height: 20,
              }}
            />
          )}

          {/* Message content */}
          <Typography
            variant="body1"
            sx={{
              lineHeight: 1.4,
              mb: messageStatus !== 'normal' ? 1 : 0,
            }}
          >
            {message.content}
          </Typography>

          {/* Timestamp */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
              alignItems: 'center',
              gap: 0.5,
              mt: 0.5,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                opacity: 0.7,
                fontSize: '0.75rem',
              }}
            >
              {formatMessageTime(message.timestamp)}
            </Typography>
            
            {/* Message status indicators */}
            {isOwnMessage && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {messageStatus === 'normal' && (
                  <CheckIcon sx={{ fontSize: 14, opacity: 0.7 }} />
                )}
                {messageStatus === 'error' && (
                  <ErrorIcon sx={{ fontSize: 14, color: 'error.main' }} />
                )}
              </Box>
            )}
          </Box>
        </Paper>
      </Box>

      {/* Avatar for sent messages */}
      {isOwnMessage && showAvatar && (
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: 'secondary.main',
            fontSize: '0.875rem',
            flexShrink: 0,
          }}
        >
          You
        </Avatar>
      )}
    </Box>
  );
};

export default MessageBubble;
