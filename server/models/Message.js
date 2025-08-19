const mongoose = require('mongoose');
const crypto = require('crypto');

const messageSchema = new mongoose.Schema({
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'system', 'ping_notification'],
    default: 'text'
  },
  // Dados criptografados
  encryptedContent: String,
  encryptionKey: String,
  
  // Metadados do arquivo (se for imagem/arquivo)
  fileData: {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String
  },
  
  // Status da mensagem
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'deleted'],
    default: 'sent'
  },
  
  // Leitura por participantes
  readBy: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    readAt: { type: Date, default: Date.now }
  }],
  
  // Auto-exclusão
  autoDeleteAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Resposta a outra mensagem
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }
}, {
  timestamps: true
});

// Index para busca eficiente
messageSchema.index({ chatId: 1, createdAt: -1 });
messageSchema.index({ autoDeleteAt: 1 }, { expireAfterSeconds: 0 });

// Middleware para criptografar conteúdo antes de salvar
messageSchema.pre('save', function(next) {
  if (this.isModified('content') && this.content) {
    // Gerar chave de criptografia única para esta mensagem
    const key = crypto.randomBytes(32);
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipher('aes-256-cbc', key);
    let encrypted = cipher.update(this.content, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    this.encryptedContent = iv.toString('hex') + ':' + encrypted;
    this.encryptionKey = key.toString('hex');
    
    // Limpar conteúdo não criptografado da memória
    this.content = '[ENCRYPTED]';
  }
  next();
});

// Método para descriptografar conteúdo
messageSchema.methods.getDecryptedContent = function() {
  if (!this.encryptedContent || !this.encryptionKey) {
    return this.content;
  }
  
  try {
    const key = Buffer.from(this.encryptionKey, 'hex');
    const [ivHex, encryptedHex] = this.encryptedContent.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    
    const decipher = crypto.createDecipher('aes-256-cbc', key);
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Erro ao descriptografar mensagem:', error);
    return '[ERRO NA DESCRIPTOGRAFIA]';
  }
};

// Método para marcar como lida
messageSchema.methods.markAsRead = function(userId) {
  const alreadyRead = this.readBy.find(r => r.userId.toString() === userId.toString());
  if (!alreadyRead) {
    this.readBy.push({ userId });
  }
};

// Configurar auto-exclusão baseada nas configurações do chat
messageSchema.methods.setAutoDelete = function(hoursToDelete = 168) {
  this.autoDeleteAt = new Date(Date.now() + hoursToDelete * 60 * 60 * 1000);
};

module.exports = mongoose.model('Message', messageSchema);