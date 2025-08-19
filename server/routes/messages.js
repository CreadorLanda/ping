const express = require('express');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Buscar mensagens de um chat
router.get('/chat/:chatId', authenticate, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    // Verificar se usuário é participante do chat
    const chat = await Chat.findById(chatId);
    if (!chat || !chat.isParticipant(req.userId)) {
      return res.status(403).json({ error: 'Acesso negado ao chat' });
    }
    
    // Buscar mensagens com paginação
    const messages = await Message.find({
      chatId,
      isDeleted: false
    })
    .populate('senderId', 'username displayName avatar')
    .populate('replyTo')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
    
    // Descriptografar conteúdo das mensagens
    const decryptedMessages = messages.map(msg => ({
      id: msg._id,
      content: msg.getDecryptedContent(),
      senderId: msg.senderId,
      messageType: msg.messageType,
      status: msg.status,
      readBy: msg.readBy,
      replyTo: msg.replyTo,
      fileData: msg.fileData,
      createdAt: msg.createdAt,
      autoDeleteAt: msg.autoDeleteAt
    }));
    
    res.json({
      messages: decryptedMessages.reverse(), // Mais antigas primeiro
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: messages.length === parseInt(limit)
      }
    });
    
  } catch (error) {
    console.error('Erro ao buscar mensagens:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Deletar mensagem (para todos)
router.delete('/:messageId', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: 'Mensagem não encontrada' });
    }
    
    // Verificar se usuário é o remetente
    if (message.senderId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Apenas o remetente pode deletar a mensagem' });
    }
    
    // Marcar como deletada
    message.isDeleted = true;
    message.deletedAt = new Date();
    message.deletedBy = req.userId;
    message.status = 'deleted';
    
    await message.save();
    
    // Atualizar última mensagem do chat se necessário
    const chat = await Chat.findById(message.chatId);
    if (chat && chat.lastMessage && chat.lastMessage.timestamp && 
        message.createdAt >= chat.lastMessage.timestamp) {
      
      // Buscar mensagem anterior não deletada
      const previousMessage = await Message.findOne({
        chatId: message.chatId,
        isDeleted: false,
        _id: { $ne: messageId }
      }).sort({ createdAt: -1 });
      
      if (previousMessage) {
        chat.lastMessage = {
          content: previousMessage.getDecryptedContent(),
          senderId: previousMessage.senderId,
          timestamp: previousMessage.createdAt,
          messageType: previousMessage.messageType
        };
      } else {
        chat.lastMessage = {
          content: 'Chat iniciado',
          timestamp: chat.createdAt,
          messageType: 'system'
        };
      }
      
      await chat.save();
    }
    
    res.json({ message: 'Mensagem deletada com sucesso' });
    
  } catch (error) {
    console.error('Erro ao deletar mensagem:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Marcar mensagens como lidas
router.post('/mark-read', authenticate, async (req, res) => {
  try {
    const { messageIds } = req.body;
    
    if (!Array.isArray(messageIds)) {
      return res.status(400).json({ error: 'messageIds deve ser um array' });
    }
    
    await Message.updateMany(
      { 
        _id: { $in: messageIds },
        'readBy.userId': { $ne: req.userId }
      },
      { 
        $push: { 
          readBy: { userId: req.userId, readAt: new Date() } 
        }
      }
    );
    
    res.json({ message: 'Mensagens marcadas como lidas' });
    
  } catch (error) {
    console.error('Erro ao marcar mensagens como lidas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar chats do usuário
router.get('/chats', authenticate, async (req, res) => {
  try {
    const chats = await Chat.find({
      'participants.userId': req.userId,
      'participants.isActive': true,
      isActive: true
    })
    .populate('participants.userId', 'username displayName avatar isOnline lastSeen')
    .sort({ updatedAt: -1 });
    
    const formattedChats = chats.map(chat => {
      // Para chats privados, mostrar info do outro participante
      const otherParticipant = chat.participants.find(p => 
        p.userId._id.toString() !== req.userId && p.isActive
      );
      
      return {
        id: chat._id,
        name: chat.chatType === 'private' 
          ? otherParticipant?.userId.displayName 
          : chat.name,
        avatar: chat.chatType === 'private' 
          ? otherParticipant?.userId.avatar 
          : chat.avatar,
        chatType: chat.chatType,
        lastMessage: chat.lastMessage,
        participants: chat.participants.filter(p => p.isActive).map(p => ({
          id: p.userId._id,
          username: p.userId.username,
          displayName: p.userId.displayName,
          avatar: p.userId.avatar,
          isOnline: p.userId.isOnline,
          lastSeen: p.userId.lastSeen
        })),
        updatedAt: chat.updatedAt,
        securitySettings: chat.securitySettings
      };
    });
    
    res.json({ chats: formattedChats });
    
  } catch (error) {
    console.error('Erro ao buscar chats:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;