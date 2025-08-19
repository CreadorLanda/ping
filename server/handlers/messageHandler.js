const Message = require('../models/Message');
const Chat = require('../models/Chat');
const { getRandomVPN } = require('../utils/vpnRotator');

class MessageHandler {
  constructor(io) {
    this.io = io;
  }
  
  async handleSendMessage(socket, data) {
    try {
      const { chatId, content, messageType = 'text', replyTo, fileData } = data;
      
      // Verificar se usuário é participante do chat
      const chat = await Chat.findById(chatId);
      if (!chat || !chat.isParticipant(socket.userId)) {
        socket.emit('error', { message: 'Acesso negado ao chat' });
        return;
      }
      
      // Rotacionar VPN para segurança adicional
      await getRandomVPN();
      
      // Criar mensagem
      const message = new Message({
        chatId,
        senderId: socket.userId,
        content,
        messageType,
        replyTo
      });
      
      if (fileData) {
        message.fileData = fileData;
      }
      
      // Configurar auto-exclusão baseada nas configurações do chat
      if (chat.securitySettings.autoDeleteEnabled) {
        message.setAutoDelete(chat.securitySettings.deleteAfterHours);
      }
      
      await message.save();
      
      // Atualizar última mensagem do chat
      chat.lastMessage = {
        content: content.substring(0, 100), // Prévia de 100 caracteres
        senderId: socket.userId,
        timestamp: message.createdAt,
        messageType
      };
      chat.updatedAt = new Date();
      await chat.save();
      
      // Buscar dados do remetente
      const sender = await socket.user.populate('senderId', 'username displayName avatar');
      
      // Preparar dados da mensagem para envio
      const messageData = {
        id: message._id,
        content: message.getDecryptedContent(),
        senderId: {
          id: socket.userId,
          username: socket.user.username,
          displayName: socket.user.displayName,
          avatar: socket.user.avatar
        },
        messageType,
        status: 'sent',
        readBy: message.readBy,
        replyTo,
        fileData,
        createdAt: message.createdAt,
        autoDeleteAt: message.autoDeleteAt
      };
      
      // Enviar para todos os participantes do chat
      chat.participants.forEach(participant => {
        if (participant.isActive) {
          this.io.to(`user_${participant.userId}`).emit('new_message', messageData);
        }
      });
      
      // Confirmar envio para o remetente
      socket.emit('message_sent', {
        tempId: data.tempId, // Para sincronização no frontend
        messageId: message._id,
        status: 'sent'
      });
      
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      socket.emit('error', { message: 'Erro ao enviar mensagem' });
    }
  }
  
  async handleDeleteMessage(socket, data) {
    try {
      const { messageId } = data;
      
      const message = await Message.findById(messageId);
      if (!message) {
        socket.emit('error', { message: 'Mensagem não encontrada' });
        return;
      }
      
      // Verificar se usuário é o remetente
      if (message.senderId.toString() !== socket.userId.toString()) {
        socket.emit('error', { message: 'Apenas o remetente pode deletar a mensagem' });
        return;
      }
      
      // Verificar se usuário é participante do chat
      const chat = await Chat.findById(message.chatId);
      if (!chat || !chat.isParticipant(socket.userId)) {
        socket.emit('error', { message: 'Acesso negado' });
        return;
      }
      
      // Marcar como deletada
      message.isDeleted = true;
      message.deletedAt = new Date();
      message.deletedBy = socket.userId;
      message.status = 'deleted';
      
      await message.save();
      
      // Notificar todos os participantes sobre a exclusão
      chat.participants.forEach(participant => {
        if (participant.isActive) {
          this.io.to(`user_${participant.userId}`).emit('message_deleted', {
            messageId: message._id,
            chatId: message.chatId,
            deletedBy: socket.userId
          });
        }
      });
      
      // Atualizar última mensagem do chat se necessário
      if (chat.lastMessage && chat.lastMessage.timestamp && 
          message.createdAt >= chat.lastMessage.timestamp) {
        
        const previousMessage = await Message.findOne({
          chatId: message.chatId,
          isDeleted: false,
          _id: { $ne: messageId }
        }).sort({ createdAt: -1 });
        
        if (previousMessage) {
          chat.lastMessage = {
            content: previousMessage.getDecryptedContent().substring(0, 100),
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
        
        // Notificar sobre atualização do chat
        chat.participants.forEach(participant => {
          if (participant.isActive) {
            this.io.to(`user_${participant.userId}`).emit('chat_updated', {
              chatId: chat._id,
              lastMessage: chat.lastMessage
            });
          }
        });
      }
      
    } catch (error) {
      console.error('Erro ao deletar mensagem:', error);
      socket.emit('error', { message: 'Erro ao deletar mensagem' });
    }
  }
  
  async handleJoinChat(socket, data) {
    try {
      const { chatId } = data;
      
      // Verificar se usuário é participante do chat
      const chat = await Chat.findById(chatId);
      if (!chat || !chat.isParticipant(socket.userId)) {
        socket.emit('error', { message: 'Acesso negado ao chat' });
        return;
      }
      
      // Juntar ao room do chat
      socket.join(chatId);
      
      // Notificar outros participantes
      socket.to(chatId).emit('user_joined_chat', {
        userId: socket.userId,
        username: socket.user.username,
        displayName: socket.user.displayName
      });
      
      socket.emit('joined_chat', { chatId });
      
    } catch (error) {
      console.error('Erro ao entrar no chat:', error);
      socket.emit('error', { message: 'Erro ao entrar no chat' });
    }
  }
}

module.exports = MessageHandler;