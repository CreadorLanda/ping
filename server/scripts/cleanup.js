const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
require('dotenv').config();

// Script para limpeza automática de dados expirados
async function cleanup() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ping_messenger');
    console.log('🔥 Conectado ao MongoDB para limpeza');
    
    const now = new Date();
    
    // 1. Remover mensagens que devem ser auto-excluídas
    const deletedMessages = await Message.updateMany(
      { 
        autoDeleteAt: { $lte: now },
        isDeleted: false 
      },
      { 
        isDeleted: true,
        deletedAt: now,
        content: '[MENSAGEM AUTO-EXCLUÍDA]',
        encryptedContent: null,
        encryptionKey: null
      }
    );
    
    console.log(`🗑️  ${deletedMessages.modifiedCount} mensagens auto-excluídas`);
    
    // 2. Limpar pings expirados
    let totalExpiredPings = 0;
    const users = await User.find({});
    
    for (const user of users) {
      const initialPingCount = user.generatedPings.length;
      user.generatedPings = user.generatedPings.filter(ping => 
        ping.expiresAt > now && !ping.isUsed
      );
      
      if (user.generatedPings.length !== initialPingCount) {
        totalExpiredPings += initialPingCount - user.generatedPings.length;
        await user.save();
      }
    }
    
    console.log(`🔥 ${totalExpiredPings} pings expirados removidos`);
    
    // 3. Atualizar status offline para usuários inativos (mais de 5 minutos)
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const offlineUsers = await User.updateMany(
      { 
        isOnline: true,
        lastSeen: { $lt: fiveMinutesAgo }
      },
      { isOnline: false }
    );
    
    console.log(`👥 ${offlineUsers.modifiedCount} usuários marcados como offline`);
    
    console.log('✅ Limpeza concluída com sucesso');
    
  } catch (error) {
    console.error('❌ Erro na limpeza:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Executar limpeza
if (require.main === module) {
  cleanup();
}

module.exports = cleanup;