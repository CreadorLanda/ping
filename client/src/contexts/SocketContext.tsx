import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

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

interface Contact {
  id: string;
  username: string;
  displayName: string;
  phoneNumber?: string;
  avatar?: string;
  isOnline: boolean;
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  messages: { [chatId: string]: Message[] };
  chats: Chat[];
  onlineUsers: string[];
  sendMessage: (chatId: string, content: string, messageType?: string, replyTo?: string) => void;
  deleteMessage: (messageId: string) => void;
  joinChat: (chatId: string) => void;
  generatePing: () => void;
  usePing: (pingCode: string) => void;
  markMessagesAsRead: (messageIds: string[]) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<{ [chatId: string]: Message[] }>({});
  const [chats, setChats] = useState<Chat[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  
  useEffect(() => {
    if (isAuthenticated && user) {
      const token = localStorage.getItem('ping_token');
      const newSocket = io(process.env.REACT_APP_API_URL || 'http://localhost:3001', {
        auth: { token }
      });
      
      setSocket(newSocket);
      
      // Eventos de conexão
      newSocket.on('connect', () => {
        console.log('🔥 Conectado ao Ping!');
        setIsConnected(true);
      });
      
      newSocket.on('disconnect', () => {
        console.log('🔥 Desconectado do Ping');
        setIsConnected(false);
      });
      
      // Eventos de mensagens
      newSocket.on('new_message', (message: any) => {
        setMessages(prev => ({
          ...prev,
          [message.chatId]: [...(prev[message.chatId] || []), message]
        }));
        
        // Atualizar última mensagem do chat
        setChats(prev => prev.map(chat => 
          chat.id === message.chatId 
            ? {
                ...chat,
                lastMessage: {
                  content: message.content,
                  senderId: message.senderId.id,
                  timestamp: message.createdAt,
                  messageType: message.messageType
                },
                updatedAt: message.createdAt
              }
            : chat
        ));
      });
      
      newSocket.on('message_deleted', ({ messageId, chatId }) => {
        setMessages(prev => ({
          ...prev,
          [chatId]: prev[chatId]?.filter(msg => msg.id !== messageId) || []
        }));
      });
      
      // Eventos de ping
      newSocket.on('ping_generated', (data) => {
        console.log('🔥 Ping gerado:', data);
        // Mostrar notificação ou modal com o ping
      });
      
      newSocket.on('ping_used_success', (data) => {
        console.log('🔥 Ping usado com sucesso:', data);
        // Adicionar novo contato e chat
        setChats(prev => [...prev, data.chat]);
      });
      
      newSocket.on('ping_connection', (data) => {
        console.log('🔥 Alguém se conectou via seu ping:', data);
        // Notificar sobre nova conexão
      });
      
      newSocket.on('new_chat', (chat: Chat) => {
        setChats(prev => {
          const existingChat = prev.find(c => c.id === chat.id);
          if (existingChat) {
            return prev.map(c => c.id === chat.id ? chat : c);
          }
          return [...prev, chat];
        });
      });
      
      // Eventos de status
      newSocket.on('user_typing', ({ userId, isTyping }) => {
        // Implementar indicador de digitação
        console.log(`Usuário ${userId} está ${isTyping ? 'digitando' : 'parou de digitar'}`);
      });
      
      newSocket.on('error', (error) => {
        console.error('🔥 Erro do socket:', error);
      });
      
      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);
  
  const sendMessage = (chatId: string, content: string, messageType = 'text', replyTo?: string) => {
    if (socket && isConnected) {
      const tempId = Date.now().toString();
      socket.emit('send_message', {
        chatId,
        content,
        messageType,
        replyTo,
        tempId
      });
    }
  };
  
  const deleteMessage = (messageId: string) => {
    if (socket && isConnected) {
      socket.emit('delete_message', { messageId });
    }
  };
  
  const joinChat = (chatId: string) => {
    if (socket && isConnected) {
      socket.emit('join_chat', { chatId });
    }
  };
  
  const generatePing = () => {
    if (socket && isConnected) {
      socket.emit('generate_ping');
    }
  };
  
  const usePing = (pingCode: string) => {
    if (socket && isConnected) {
      socket.emit('use_ping', { pingCode });
    }
  };
  
  const markMessagesAsRead = (messageIds: string[]) => {
    if (socket && isConnected) {
      socket.emit('mark_messages_read', { messageIds });
    }
  };
  
  const value = {
    socket,
    isConnected,
    messages,
    chats,
    onlineUsers,
    sendMessage,
    deleteMessage,
    joinChat,
    generatePing,
    usePing,
    markMessagesAsRead
  };
  
  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket deve ser usado dentro de SocketProvider');
  }
  return context;
}