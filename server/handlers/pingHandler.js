const User = require('../models/User');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const { getRandomVPN } = require('../utils/vpnRotator');

class PingHandler {
  constructor(io) {
    this.io = io;
  }
  
  async handleGeneratePing(socket, data) {
    try {
      const user = await User.findById(socket.userId);
      
      if (!user) {
        socket.emit('error', { message: 'Usuário não encontrado' });
        return;
      }
      
      const pingCode = user.generatePing();
      await user.save();
      
      socket.emit('ping_generated', {
        pingCode,
        message: '🔥 Ping gerado! Compartilhe com segurança.',
        expiresIn: '24 horas',
        warning: 'Este ping só pode ser usado UMA vez!'
      });
      
    } catch (error) {
      console.error('Erro ao gerar ping:', error);
      socket.emit('error', { message: 'Erro ao gerar ping' });
    }
  }
  
  async handleUsePing(socket, data) {
    try {
      const { pingCode } = data;
      const currentUserId = socket.userId;
      
      if (!pingCode) {
        socket.emit('error', { message: 'Código ping é obrigatório' });
        return;
      }
      
      // Rotacionar VPN para segurança
      await getRandomVPN();
      
      // Buscar usuário que gerou o ping
      const pingOwner = await User.findOne({
        'generatedPings.pingCode': pingCode,
        'generatedPings.isUsed': false,
        'generatedPings.expiresAt': { $gt: new Date() }
      });
      
      if (!pingOwner) {
        socket.emit('error', { 
          message: 'Ping inválido, expirado ou já utilizado' 
        });
        return;
      }
      
      // Verificar se não é o próprio usuário
      if (pingOwner._id.toString() === currentUserId.toString()) {
        socket.emit('error', { 
          message: 'Você não pode usar seu próprio ping' 
        });
        return;
      }
      
      // Verificar se já são contatos
      const alreadyContact = pingOwner.contacts.find(c => 
        c.userId.toString() === currentUserId.toString()
      );
      
      if (alreadyContact) {
        socket.emit('error', { 
          message: 'Vocês já são contatos' 
        });
        return;
      }
      
      // Usar o ping (marca como usado)
      const pingUsed = pingOwner.usePing(pingCode, currentUserId);
      if (!pingUsed) {
        socket.emit('error', { 
          message: 'Erro ao processar ping' 
        });
        return;
      }
      
      const currentUser = await User.findById(currentUserId);
      
      // Adicionar contatos mutuamente
      pingOwner.contacts.push({
        userId: currentUserId,
        addedViaPing: pingCode,
        nickname: currentUser.displayName
      });
      
      currentUser.contacts.push({
        userId: pingOwner._id,
        addedViaPing: pingCode,
        nickname: pingOwner.displayName
      });
      
      await pingOwner.save();
      await currentUser.save();
      
      // Criar chat privado entre os usuários
      const chat = new Chat({
        participants: [
          { userId: pingOwner._id },
          { userId: currentUserId }
        ],
        chatType: 'private',
        createdViaPing: {
          pingCode,
          pingOwner: pingOwner._id,
          pingUser: currentUserId
        },
        securitySettings: {
          autoDeleteEnabled: true,
          deleteAfterHours: 168, // 7 dias
          endToEndEncrypted: true
        }
      });
      
      await chat.save();
      
      // Criar mensagem de sistema no chat
      const systemMessage = new Message({
        chatId: chat._id,
        senderId: currentUserId,
        content: `🔥 ${currentUser.displayName} se conectou via Ping!`,
        messageType: 'ping_notification'
      });
      
      await systemMessage.save();
      
      // Atualizar última mensagem do chat
      chat.lastMessage = {
        content: systemMessage.content,
        senderId: currentUserId,
        timestamp: systemMessage.createdAt,
        messageType: 'ping_notification'
      };
      await chat.save();
      
      // Notificar ambos os usuários sobre a nova conexão
      const contactData = {
        id: pingOwner._id,
        username: pingOwner.username,
        displayName: pingOwner.displayName,
        phoneNumber: null, // Número sempre oculto
        avatar: pingOwner.avatar,
        isOnline: pingOwner.isOnline
      };
      
      const currentUserData = {
        id: currentUserId,
        username: currentUser.username,
        displayName: currentUser.displayName,
        phoneNumber: null, // Número sempre oculto
        avatar: currentUser.avatar,
        isOnline: currentUser.isOnline
      };
      
      // Notificar usuário atual
      socket.emit('ping_used_success', {
        message: `🔥 Conectado com ${pingOwner.displayName}!`,
        contact: contactData,
        chatId: chat._id
      });
      
      // Notificar dono do ping
      this.io.to(`user_${pingOwner._id}`).emit('ping_connection', {
        message: `🔥 ${currentUser.displayName} se conectou usando seu Ping!`,
        contact: currentUserData,
        chatId: chat._id,
        pingCode // Para referência
      });
      
      // Notificar sobre novo chat para ambos
      const chatData = {
        id: chat._id,
        name: null, // Será definido pelo frontend baseado no tipo
        chatType: 'private',
        lastMessage: chat.lastMessage,
        participants: [
          {
            id: pingOwner._id,
            username: pingOwner.username,
            displayName: pingOwner.displayName,
            avatar: pingOwner.avatar,
            isOnline: pingOwner.isOnline
          },
          {
            id: currentUserId,
            username: currentUser.username,
            displayName: currentUser.displayName,
            avatar: currentUser.avatar,
            isOnline: currentUser.isOnline
          }
        ],
        securitySettings: chat.securitySettings,
        createdAt: chat.createdAt
      };
      
      socket.emit('new_chat', chatData);
      this.io.to(`user_${pingOwner._id}`).emit('new_chat', chatData);
      
    } catch (error) {
      console.error('Erro ao usar ping:', error);
      socket.emit('error', { message: 'Erro ao processar ping' });
    }
  }
}

module.exports = PingHandler;