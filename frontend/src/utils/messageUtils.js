/**
 * Message utility functions for handling encryption/decryption
 */

// Generate a deterministic encryption key based on chat participants
const generateChatKey = async (chatId, user1Id, user2Id) => {
  try {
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
  } catch (error) {
    console.error('Error generating chat key:', error);
    return null;
  }
};

// AES-GCM decryption function using Web Crypto API
const decryptAESGCM = async (encryptedData, iv, chatId, user1Id, user2Id) => {
  try {
    console.log('Attempting AES-GCM decryption...');
    console.log('Encrypted data:', encryptedData);
    console.log('IV:', iv);
    console.log('Chat ID:', chatId);
    console.log('User IDs:', user1Id, user2Id);
    
    // Generate the same key that was used for encryption
    const key = await generateChatKey(chatId, user1Id, user2Id);
    if (!key) {
      console.log('Failed to generate decryption key');
      return '[Decryption Failed - No Key]';
    }
    
    // Convert arrays to Uint8Array
    const encrypted = new Uint8Array(encryptedData);
    const ivArray = new Uint8Array(iv);
    
    // Decrypt using AES-GCM
    const decryptedData = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivArray },
      key,
      encrypted
    );
    
    const decoder = new TextDecoder();
    const decryptedText = decoder.decode(decryptedData);
    
    console.log('Decryption successful:', decryptedText);
    return decryptedText;
  } catch (error) {
    console.error('AES-GCM Decryption error:', error);
    return '[Decryption Failed - Error]';
  }
};

/**
 * Decrypts a message content for display
 * @param {Object} message - The message object
 * @param {string} userRole - The role of the current user (admin, student, alumni)
 * @param {string} chatId - The chat ID for key generation
 * @param {string} user1Id - First user ID for key generation
 * @param {string} user2Id - Second user ID for key generation
 * @returns {Promise<string>} - The decrypted or processed message content
 */
export const decryptMessage = async (message, userRole = 'student', chatId = null, user1Id = null, user2Id = null) => {
  if (!message) {
    return '';
  }

  console.log('=== DECRYPTION DEBUG START ===');
  console.log('Full message object:', JSON.stringify(message, null, 2));
  console.log('User role:', userRole);

  let content = message.content;
  console.log('Raw content:', content);
  console.log('Content type:', typeof content);

  // Handle different message content structures
  if (typeof content === 'string') {
    console.log('Content is already string:', content);
    console.log('=== DECRYPTION DEBUG END ===');
    return content;
  }

  if (typeof content === 'object' && content !== null) {
    console.log('Content is object:', JSON.stringify(content, null, 2));
    console.log('Message isEncrypted:', message.isEncrypted);
    console.log('Object keys:', Object.keys(content));
    
    // Handle encrypted messages
    if (message.isEncrypted) {
      console.log('Processing encrypted message...');
      
      try {
        // Check for decrypted content in various possible locations
        if (content.decrypted) {
          console.log('Found decrypted content:', content.decrypted);
          content = content.decrypted;
        } else if (content.original) {
          console.log('Found original content:', content.original);
          content = content.original;
        } else if (content.text) {
          console.log('Found text content:', content.text);
          content = content.text;
        } else if (content.message) {
          console.log('Found message content:', content.message);
          content = content.message;
        } else if (content.plaintext) {
          console.log('Found plaintext content:', content.plaintext);
          content = content.plaintext;
        } else if (content.decryptedContent) {
          console.log('Found decryptedContent:', content.decryptedContent);
          content = content.decryptedContent;
        } else if (content.content) {
          console.log('Found nested content:', content.content);
          content = content.content;
        } else {
          console.log('No decrypted content found, checking for encrypted data...');
          
          // Check if this is an encrypted message with encrypted and iv arrays
          if (content.encrypted && Array.isArray(content.encrypted) && content.iv && Array.isArray(content.iv)) {
            console.log('Found encrypted data with IV, attempting decryption...');
            console.log('Encrypted data length:', content.encrypted.length);
            console.log('IV length:', content.iv.length);
            
            // Attempt AES-GCM decryption if we have the required parameters
            if (chatId && user1Id && user2Id) {
              const decryptedText = await decryptAESGCM(content.encrypted, content.iv, chatId, user1Id, user2Id);
              content = decryptedText;
            } else {
              console.log('Missing chat parameters for decryption');
              content = '[Encrypted Message - Missing Chat Info]';
            }
          } else if (content.encrypted) {
            console.log('Found encrypted data, showing partial key');
            content = `[Encrypted Message - Key: ${content.encrypted.substring(0, 20)}...]`;
          } else {
            // TEMPORARY: If no decryption key, try to show the raw content
            // This is for debugging purposes
            console.log('No decryption key found, showing raw content:', content);
            if (typeof content === 'object') {
              // Try to find any string value in the object
              const stringValues = Object.values(content).filter(val => typeof val === 'string');
              if (stringValues.length > 0) {
                console.log('Found string values in object:', stringValues);
                content = stringValues[0];
              } else {
                console.log('No string values found in object');
                // TEMPORARY: Show the full object structure for debugging
                content = `[DEBUG: Raw encrypted object - ${JSON.stringify(content)}]`;
              }
            } else {
              content = '[Encrypted Message - No decryption key available]';
            }
          }
        }
      } catch (error) {
        console.error('Error decrypting message:', error);
        console.error('Error stack:', error.stack);
        // TEMPORARY: Show the raw content for debugging
        content = `[DEBUG: Decryption error - ${JSON.stringify(content)}]`;
      }
    } else {
      console.log('Processing non-encrypted message...');
      // Handle non-encrypted object content
      if (content.text) {
        content = content.text;
      } else if (content.message) {
        content = content.message;
      } else if (content.content) {
        content = content.content;
      } else if (content.body) {
        content = content.body;
      } else {
        // If we can't find the content, stringify the object
        content = JSON.stringify(content);
      }
    }
  }

  console.log('Final decrypted content:', content);
  console.log('=== DECRYPTION DEBUG END ===');
  // Ensure we return a string
  return String(content || '');
};

/**
 * Processes a list of messages with decryption
 * @param {Array} messages - Array of message objects
 * @param {string} userRole - The role of the current user
 * @param {string} chatId - The chat ID for key generation
 * @param {string} user1Id - First user ID for key generation
 * @param {string} user2Id - Second user ID for key generation
 * @returns {Promise<Array>} - Array of processed messages with decrypted content
 */
export const processMessages = async (messages, userRole = 'student', chatId = null, user1Id = null, user2Id = null) => {
  if (!Array.isArray(messages)) {
    return [];
  }

  const processedMessages = await Promise.all(
    messages.map(async message => ({
      ...message,
      content: await decryptMessage(message, userRole, chatId, user1Id, user2Id)
    }))
  );
  return processedMessages;
};

/**
 * Checks if a message is encrypted
 * @param {Object} message - The message object
 * @returns {boolean} - True if the message is encrypted
 */
export const isEncrypted = (message) => {
  return message && message.isEncrypted && typeof message.content === 'object' && message.content.encrypted;
};

/**
 * Gets the display content for a message
 * @param {Object} message - The message object
 * @param {string} userRole - The role of the current user
 * @returns {string} - The display content
 */
export const getMessageDisplayContent = (message, userRole = 'student') => {
  return decryptMessage(message, userRole);
};

export default {
  decryptMessage,
  processMessages,
  isEncrypted,
  getMessageDisplayContent
};
