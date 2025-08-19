import React from 'react';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Badge,
  Box,
  Chip
} from '@mui/material';
import { Shield, AutoDelete } from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '../contexts/AuthContext';

interface Chat {
  id: string;
  name?: string;
  avatar?: string;
  chatType: 'private' | 'group';
  lastMessage?: {
    content: string;
    senderId: string;
    timestamp: Date;
    messageType: string;
  };
  participants: Array<{
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
    isOnline: boolean;
    lastSeen?: Date;
  }>;
  updatedAt: Date;
  securitySettings: {
    autoDeleteEnabled: boolean;
    deleteAfterHours: number;
    endToEndEncrypted: boolean;
  };
}

interface ChatListProps {
  chats: Chat[];
  selectedChatId: string | null;
  onChatSelect: (chatId: string) => void;
}

export default function ChatList({ chats, selectedChatId, onChatSelect }: ChatListProps) {
  const { user } = useAuth();
  const sortedChats = [...chats].sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  
  return (
    <Box sx={{ flex: 1, overflow: 'hidden' }}>
      <List sx={{ p: 0, height: '100%', overflow: 'auto' }}>
        {sortedChats.map((chat) => {
          const isSelected = chat.id === selectedChatId;
          const otherParticipant = chat.participants.find(p => p.id !== user?.id);
          const chatName = chat.chatType === 'private' 
            ? otherParticipant?.displayName 
            : chat.name;
          const chatAvatar = chat.chatType === 'private' 
            ? otherParticipant?.avatar 
            : chat.avatar;
          const isOnline = chat.chatType === 'private' 
            ? otherParticipant?.isOnline 
            : false;
          
          return (
            <ListItem key={chat.id} disablePadding>
              <ListItemButton
                selected={isSelected}
                onClick={() => onChatSelect(chat.id)}
                sx={{
                  py: 2,
                  px: 2,
                  borderLeft: isSelected ? '4px solid #FF6B35' : '4px solid transparent',
                  bgcolor: isSelected ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                  '&:hover': {
                    bgcolor: 'rgba(255, 107, 53, 0.05)'
                  }
                }}
              >
                <ListItemAvatar>
                  <Badge
                    variant="dot"
                    color="success"
                    invisible={!isOnline}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                  >
                    <Avatar
                      src={chatAvatar}
                      sx={{
                        width: 48,
                        height: 48,
                        border: isSelected ? '2px solid #FF6B35' : 'none'
                      }}
                    >
                      {chatName?.charAt(0)}
                    </Avatar>
                  </Badge>
                </ListItemAvatar>
                
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {chatName}
                      </Typography>
                      {chat.securitySettings.endToEndEncrypted && (
                        <Shield sx={{ fontSize: 16, color: '#4CAF50' }} />
                      )}
                      {chat.securitySettings.autoDeleteEnabled && (
                        <AutoDelete sx={{ fontSize: 16, color: '#FF9800' }} />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          mb: 0.5
                        }}
                      >
                        {chat.lastMessage?.messageType === 'ping_notification' && '🔥 '}
                        {chat.lastMessage?.content || 'Chat iniciado'}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          {chat.lastMessage?.timestamp 
                            ? formatDistanceToNow(new Date(chat.lastMessage.timestamp), { 
                                addSuffix: true, 
                                locale: ptBR 
                              })
                            : 'Agora'
                          }
                        </Typography>
                        
                        {chat.securitySettings.autoDeleteEnabled && (
                          <Chip
                            label={`${chat.securitySettings.deleteAfterHours}h`}
                            size="small"
                            color="warning"
                            variant="outlined"
                            sx={{ fontSize: '0.7rem', height: 20 }}
                          />
                        )}
                      </Box>
                    </Box>
                  }
                />
              </ListItemButton>
            </ListItem>
          );
        })}
        
        {sortedChats.length === 0 && (
          <Box
            sx={{
              p: 4,
              textAlign: 'center',
              color: 'text.secondary'
            }}
          >
            <Typography variant="h6" sx={{ mb: 1 }}>
              🔥
            </Typography>
            <Typography variant="body2">
              Nenhum chat ainda
            </Typography>
            <Typography variant="caption">
              Gere um Ping para conectar!
            </Typography>
          </Box>
        )}
      </List>
    </Box>
  );
}