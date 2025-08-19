const express = require('express');
const User = require('../models/User');
const Chat = require('../models/Chat');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Gerar novo ping
router.post('/generate', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    const pingCode = user.generatePing();
    await user.save();
    
    res.json({
      pingCode,
      message: '🔥 Ping gerado! Compartilhe com segurança.',
      expiresIn: '24 horas',
      warning: 'Este ping só pode ser usado UMA vez!'
    });
    
  } catch (error) {
    console.error('Erro ao gerar ping:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Usar ping para adicionar contato
router.post('/use', authenticate, async (req, res) => {
  try {
    const { pingCode } = req.body;
    const currentUserId = req.userId;
    
    if (!pingCode) {
      return res.status(400).json({ error: 'Código ping é obrigatório' });
    }
    
    // Buscar usuário que gerou o ping
    const pingOwner = await User.findOne({
      'generatedPings.pingCode': pingCode,
      'generatedPings.isUsed': false,
      'generatedPings.expiresAt': { $gt: new Date() }
    });
    
    if (!pingOwner) {
      return res.status(404).json({ 
        error: 'Ping inválido, expirado ou já utilizado' 
      });
    }
    
    // Verificar se não é o próprio usuário
    if (pingOwner._id.toString() === currentUserId) {
      return res.status(400).json({ 
        error: 'Você não pode usar seu próprio ping' 
      });
    }
    
    // Verificar se já são contatos
    const alreadyContact = pingOwner.contacts.find(c => 
      c.userId.toString() === currentUserId
    );
    
    if (alreadyContact) {
      return res.status(400).json({ 
        error: 'Vocês já são contatos' 
      });
    }
    
    // Usar o ping (marca como usado)
    const pingUsed = pingOwner.usePing(pingCode, currentUserId);
    if (!pingUsed) {
      return res.status(400).json({ 
        error: 'Erro ao processar ping' 
      });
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
    
    res.json({
      message: `🔥 Conectado com ${pingOwner.displayName}!`,
      contact: {
        id: pingOwner._id,
        username: pingOwner.username,
        displayName: pingOwner.displayName,
        phoneNumber: null, // Número sempre oculto
        avatar: pingOwner.avatar,
        isOnline: pingOwner.isOnline
      },
      chatId: chat._id
    });
    
  } catch (error) {
    console.error('Erro ao usar ping:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Listar pings ativos do usuário
router.get('/my-pings', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    // Filtrar apenas pings válidos e não usados
    const activePings = user.generatedPings.filter(ping => 
      !ping.isUsed && ping.expiresAt > new Date()
    );
    
    res.json({
      activePings: activePings.map(ping => ({
        code: ping.pingCode,
        createdAt: ping.createdAt,
        expiresAt: ping.expiresAt,
        remainingHours: Math.ceil((ping.expiresAt - new Date()) / (1000 * 60 * 60))
      }))
    });
    
  } catch (error) {
    console.error('Erro ao listar pings:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Revogar ping (tornar inválido)
router.delete('/revoke/:pingCode', authenticate, async (req, res) => {
  try {
    const { pingCode } = req.params;
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    const ping = user.generatedPings.find(p => p.pingCode === pingCode);
    
    if (!ping) {
      return res.status(404).json({ error: 'Ping não encontrado' });
    }
    
    if (ping.isUsed) {
      return res.status(400).json({ error: 'Ping já foi utilizado' });
    }
    
    // Marcar como usado para invalidar
    ping.isUsed = true;
    ping.usedBy = req.userId; // Auto-revogado
    
    await user.save();
    
    res.json({ message: 'Ping revogado com sucesso' });
    
  } catch (error) {
    console.error('Erro ao revogar ping:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;