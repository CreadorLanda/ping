const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 20
  },
  displayName: {
    type: String,
    required: true,
    maxlength: 50
  },
  avatar: {
    type: String,
    default: null
  },
  hidePhoneNumber: {
    type: Boolean,
    default: true // Por padrão, números ficam ocultos
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  // Pings gerados pelo usuário
  generatedPings: [{
    pingCode: String,
    isUsed: { type: Boolean, default: false },
    usedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    expiresAt: Date,
    createdAt: { type: Date, default: Date.now }
  }],
  // Contatos adicionados via ping
  contacts: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now },
    addedViaPing: String,
    nickname: String
  }],
  // Configurações de segurança
  securitySettings: {
    autoDeleteMessages: {
      type: Boolean,
      default: true
    },
    messageRetentionDays: {
      type: Number,
      default: 7 // Mensagens são deletadas após 7 dias
    },
    requirePingForContact: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

// Middleware para hash da senha (se implementarmos senha adicional)
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Método para verificar senha
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para gerar ping único
userSchema.methods.generatePing = function() {
  const crypto = require('crypto');
  const pingCode = crypto.randomBytes(16).toString('hex');
  
  // Remove pings expirados
  this.generatedPings = this.generatedPings.filter(ping => 
    ping.expiresAt > new Date() && !ping.isUsed
  );
  
  // Adiciona novo ping (válido por 24 horas)
  this.generatedPings.push({
    pingCode,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 horas
  });
  
  return pingCode;
};

// Método para usar ping
userSchema.methods.usePing = function(pingCode, byUserId) {
  const ping = this.generatedPings.find(p => 
    p.pingCode === pingCode && 
    !p.isUsed && 
    p.expiresAt > new Date()
  );
  
  if (!ping) return false;
  
  // Marcar ping como usado
  ping.isUsed = true;
  ping.usedBy = byUserId;
  
  return true;
};

module.exports = mongoose.model('User', userSchema);