import React, { useState, useEffect } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Badge,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Menu as MenuIcon,
  Add as AddIcon,
  Security,
  ExitToApp
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import PingModal from '../components/PingModal';
import axios from 'axios';

const DRAWER_WIDTH = 320;

export default function ChatPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useAuth();
  const { chats, isConnected } = useSocket();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [pingModalOpen, setPingModalOpen] = useState(false);
  const [chatList, setChatList] = useState<any[]>([]);
  
  // Carregar chats ao montar o componente
  useEffect(() => {
    loadChats();
  }, []);
  
  // Atualizar lista de chats quando chats do socket mudarem
  useEffect(() => {
    setChatList(chats);
  }, [chats]);
  
  const loadChats = async () => {
    try {
      const response = await axios.get('/api/messages/chats');
      setChatList(response.data.chats);
    } catch (error) {
      console.error('Erro ao carregar chats:', error);
    }
  };
  
  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };
  
  const handleChatSelect = (chatId: string) => {
    setSelectedChatId(chatId);
    if (isMobile) {
      setMobileOpen(false);
    }
  };
  
  const selectedChat = chatList.find(chat => chat.id === selectedChatId);
  
  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header do Drawer */}
      <Box
        sx={{
          p: 2,
          background: 'linear-gradient(135deg, #FF6B35, #FF8A65)',
          color: 'white'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            src={user?.avatar}
            sx={{ width: 48, height: 48, mr: 2, border: '2px solid white' }}
          >
            {user?.displayName?.charAt(0)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {user?.displayName}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              @{user?.username}
            </Typography>
          </Box>
          <Badge
            variant="dot"
            color={isConnected ? 'success' : 'error'}
            sx={{
              '& .MuiBadge-dot': {
                width: 12,
                height: 12,
                borderRadius: '50%'
              }
            }}
          />
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            onClick={() => setPingModalOpen(true)}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
            }}
          >
            <AddIcon />
          </IconButton>
          <IconButton
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
            }}
          >
            <Security />
          </IconButton>
          <IconButton
            onClick={logout}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
            }}
          >
            <ExitToApp />
          </IconButton>
        </Box>
      </Box>
      
      {/* Lista de Chats */}
      <ChatList
        chats={chatList}
        selectedChatId={selectedChatId}
        onChatSelect={handleChatSelect}
      />
    </Box>
  );
  
  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* AppBar para mobile */}
      {isMobile && (
        <AppBar
          position="fixed"
          sx={{
            background: 'linear-gradient(135deg, #FF6B35, #FF8A65)',
            zIndex: theme.zIndex.drawer + 1
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
              {selectedChat ? (
                selectedChat.chatType === 'private' 
                  ? selectedChat.participants.find(p => p.id !== user?.id)?.displayName
                  : selectedChat.name
              ) : '🔥 Ping'}
            </Typography>
            {selectedChat && (
              <Badge
                variant="dot"
                color="success"
                invisible={!selectedChat.participants.some(p => p.id !== user?.id && p.isOnline)}
              >
                <Avatar
                  src={selectedChat.chatType === 'private' 
                    ? selectedChat.participants.find(p => p.id !== user?.id)?.avatar
                    : selectedChat.avatar
                  }
                  sx={{ width: 32, height: 32 }}
                >
                  {selectedChat.chatType === 'private' 
                    ? selectedChat.participants.find(p => p.id !== user?.id)?.displayName?.charAt(0)
                    : selectedChat.name?.charAt(0)
                  }
                </Avatar>
              </Badge>
            )}
          </Toolbar>
        </AppBar>
      )}
      
      {/* Drawer */}
      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileOpen : true}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Melhor performance em mobile
          }}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              border: 'none',
              background: theme.palette.background.paper
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>
      
      {/* Área principal */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          mt: isMobile ? '64px' : 0
        }}
      >
        {selectedChat ? (
          <ChatWindow
            chat={selectedChat}
            currentUserId={user?.id || ''}
          />
        ) : (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              color: 'text.secondary'
            }}
          >
            <Typography variant="h4" sx={{ mb: 2, opacity: 0.7 }}>
              🔥
            </Typography>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Bem-vindo ao Ping!
            </Typography>
            <Typography variant="body2" sx={{ textAlign: 'center', maxWidth: 300 }}>
              Selecione um chat ou gere um Ping para conectar com alguém de forma segura.
            </Typography>
          </Box>
        )}
      </Box>
      
      {/* Modal de Ping */}
      <PingModal
        open={pingModalOpen}
        onClose={() => setPingModalOpen(false)}
      />
    </Box>
  );
}