import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  Badge,
  List,
  ListItem,
  Chip,
  Menu,
  MenuItem,
  Alert
} from '@mui/material';
import {
  Send,
  AttachFile,
  MoreVert,
  Delete,
  Shield,
  AutoDelete,
  Schedule
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Message {
  id: string;
  content: string;
  senderId: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  messageType: 'text' | 'image' | 'file' | 'system' | 'ping_notification';
  status: 'sent' | 'delivered' | 'read' | 'deleted';
  readBy: Array<{
    userId: string;
    readAt: Date;
  }>;
  replyTo?: string;
  fileData?: any;
  createdAt: Date;
  autoDeleteAt?: Date;
}

interface Chat {
  id: string;
  name?: string;
  avatar?: string;
  chatType: 'private' | 'group';
  participants: Array<{
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
    isOnline: boolean;
    lastSeen?: Date;
  }>;
  securitySettings: {
    autoDeleteEnabled: boolean;
    deleteAfterHours: number;
    endToEndEncrypted: boolean;
  };
}

interface ChatWindowProps {
  chat: Chat;
  currentUserId: string;
}

export default function ChatWindow({ chat, currentUserId }: ChatWindowProps) {
  const { messages, sendMessage, deleteMessage, joinChat } = useSocket();
  const [messageInput, setMessageInput] = useState('');
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const chatMessages = messages[chat.id] || [];
  const otherParticipant = chat.participants.find(p => p.id !== currentUserId);
  
  useEffect(() => {
    // Entrar no chat quando selecionado
    joinChat(chat.id);
  }, [chat.id, joinChat]);
  
  useEffect(() => {
    // Scroll para a última mensagem
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);
  
  const handleSendMessage = () => {
    if (messageInput.trim()) {
      sendMessage(chat.id, messageInput.trim());
      setMessageInput('');
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const handleMessageMenu = (event: React.MouseEvent<HTMLElement>, message: Message) => {
    setMenuAnchor(event.currentTarget);
    setSelectedMessage(message);
  };
  
  const handleDeleteMessage = () => {
    if (selectedMessage) {
      deleteMessage(selectedMessage.id);
    }
    setMenuAnchor(null);
    setSelectedMessage(null);
  };
  
  const formatMessageTime = (date: Date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
  };
  
  const getAutoDeleteTime = (autoDeleteAt?: Date) => {
    if (!autoDeleteAt) return null;
    const now = new Date();
    const deleteTime = new Date(autoDeleteAt);
    const hoursLeft = Math.ceil((deleteTime.getTime() - now.getTime()) / (1000 * 60 * 60));
    return hoursLeft > 0 ? hoursLeft : 0;
  };
  
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header do Chat */}
      <Paper
        elevation={1}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          borderRadius: 0,
          background: 'rgba(26, 26, 26, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 107, 53, 0.1)'
        }}
      >
        <Badge
          variant="dot"
          color="success"
          invisible={!otherParticipant?.isOnline}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
        >
          <Avatar
            src={otherParticipant?.avatar}
            sx={{ width: 40, height: 40, mr: 2 }}
          >
            {otherParticipant?.displayName?.charAt(0)}
          </Avatar>
        </Badge>
        
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {chat.chatType === 'private' ? otherParticipant?.displayName : chat.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {otherParticipant?.isOnline 
                ? 'Online' 
                : otherParticipant?.lastSeen 
                  ? `Visto ${formatMessageTime(otherParticipant.lastSeen)}`
                  : 'Offline'
              }
            </Typography>
            {chat.securitySettings.endToEndEncrypted && (
              <Shield sx={{ fontSize: 14, color: '#4CAF50' }} />
            )}
            {chat.securitySettings.autoDeleteEnabled && (
              <AutoDelete sx={{ fontSize: 14, color: '#FF9800' }} />
            )}
          </Box>
        </Box>
      </Paper>
      
      {/* Aviso de Segurança */}
      {chat.securitySettings.autoDeleteEnabled && (
        <Alert
          severity="info"
          icon={<AutoDelete />}
          sx={{
            borderRadius: 0,
            bgcolor: 'rgba(33, 150, 243, 0.1)',
            color: 'info.main',
            '& .MuiAlert-icon': { color: 'info.main' }
          }}
        >
          <Typography variant="caption">
            🔒 Mensagens são automaticamente excluídas após {chat.securitySettings.deleteAfterHours} horas
          </Typography>
        </Alert>
      )}
      
      {/* Área de Mensagens */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          background: 'linear-gradient(180deg, rgba(10, 10, 10, 0.5) 0%, rgba(26, 26, 26, 0.5) 100%)',
        }}
      >
        <List sx={{ p: 1 }}>
          {chatMessages.map((message, index) => {
            const isOwn = message.senderId.id === currentUserId;
            const showAvatar = !isOwn && (
              index === 0 || 
              chatMessages[index - 1].senderId.id !== message.senderId.id
            );
            const autoDeleteHours = getAutoDeleteTime(message.autoDeleteAt);
            
            return (
              <ListItem
                key={message.id}
                sx={{
                  display: 'flex',
                  justifyContent: isOwn ? 'flex-end' : 'flex-start',
                  alignItems: 'flex-end',
                  py: 0.5,
                  px: 1
                }}
              >
                {!isOwn && showAvatar && (
                  <Avatar
                    src={message.senderId.avatar}
                    sx={{ width: 32, height: 32, mr: 1 }}
                  >
                    {message.senderId.displayName.charAt(0)}
                  </Avatar>
                )}
                
                {!isOwn && !showAvatar && (
                  <Box sx={{ width: 32, mr: 1 }} />
                )}
                
                <Paper
                  elevation={2}
                  sx={{
                    p: 2,
                    maxWidth: '70%',
                    bgcolor: isOwn 
                      ? 'linear-gradient(135deg, #FF6B35, #FF8A65)'
                      : 'background.paper',
                    color: isOwn ? 'white' : 'text.primary',
                    borderRadius: 2,
                    borderBottomLeftRadius: !isOwn && showAvatar ? 4 : 16,
                    borderBottomRightRadius: isOwn ? 4 : 16,
                    position: 'relative'
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (isOwn) {
                      handleMessageMenu(e, message);
                    }
                  }}
                >
                  {message.messageType === 'ping_notification' && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        🔥 Conexão via Ping
                      </Typography>
                    </Box>
                  )}
                  
                  {!isOwn && showAvatar && (
                    <Typography variant="caption" color="primary" sx={{ fontWeight: 600 }}>
                      {message.senderId.displayName}
                    </Typography>
                  )}
                  
                  <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                    {message.content}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                    <Typography
                      variant="caption"
                      sx={{ 
                        opacity: 0.7,
                        color: isOwn ? 'rgba(255, 255, 255, 0.7)' : 'text.secondary'
                      }}
                    >
                      {formatMessageTime(message.createdAt)}
                    </Typography>
                    
                    {autoDeleteHours !== null && autoDeleteHours > 0 && (
                      <Chip
                        label={`${autoDeleteHours}h`}
                        size="small"
                        icon={<Schedule />}
                        sx={{
                          height: 20,
                          fontSize: '0.6rem',
                          bgcolor: 'rgba(255, 152, 0, 0.2)',
                          color: '#FF9800'
                        }}
                      />
                    )}
                  </Box>
                </Paper>
              </ListItem>
            );
          })}
        </List>
        <div ref={messagesEndRef} />
      </Box>
      
      {/* Input de Mensagem */}
      <Paper
        elevation={8}
        sx={{
          p: 2,
          borderRadius: 0,
          background: 'background.paper',
          borderTop: '1px solid rgba(255, 107, 53, 0.1)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
          <IconButton color="primary">
            <AttachFile />
          </IconButton>
          
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Digite sua mensagem..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={handleKeyPress}
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                bgcolor: 'rgba(255, 107, 53, 0.05)',
                '&:hover': {
                  bgcolor: 'rgba(255, 107, 53, 0.1)',
                },
                '&.Mui-focused': {
                  bgcolor: 'rgba(255, 107, 53, 0.1)',
                }
              }
            }}
          />
          
          <IconButton
            color="primary"
            onClick={handleSendMessage}
            disabled={!messageInput.trim()}
            sx={{
              bgcolor: messageInput.trim() ? 'primary.main' : 'transparent',
              color: messageInput.trim() ? 'white' : 'primary.main',
              '&:hover': {
                bgcolor: messageInput.trim() ? 'primary.dark' : 'rgba(255, 107, 53, 0.1)',
              }
            }}
          >
            <Send />
          </IconButton>
        </Box>
        
        {chat.securitySettings.endToEndEncrypted && (
          <Typography
            variant="caption"
            color="success.main"
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}
          >
            <Shield sx={{ fontSize: 12 }} />
            Criptografia ponta-a-ponta ativa
          </Typography>
        )}
      </Paper>
      
      {/* Menu de Contexto */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem onClick={handleDeleteMessage}>
          <Delete sx={{ mr: 1 }} />
          Deletar para todos
        </MenuItem>
      </Menu>
    </Box>
  );
}