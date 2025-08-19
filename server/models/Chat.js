const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  participants: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    joinedAt: { type: Date, default: Date.now },
    leftAt: Date,
    isActive: { type: Boolean, default: true }
  }],
  chatType: {
    type: String,
    enum: ['private', 'group'],
    default: 'private'
  },
  name: {
    type: String,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  avatar: String,
  lastMessage: {
    content: String,
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: Date,
    messageType: { type: String, enum: ['text', 'image', 'file', 'system'], default: 'text' }
  },
  // Configurações de segurança do chat
  securitySettings: {
    autoDeleteEnabled: { type: Boolean, default: true },
    deleteAfterHours: { type: Number, default: 168 }, // 7 dias em horas
    endToEndEncrypted: { type: Boolean, default: true }
  },
  // Metadados de criação via ping
  createdViaPing: {
    pingCode: String,
    pingOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    pingUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index para busca rápida de chats por participantes
chatSchema.index({ 'participants.userId': 1, isActive: 1 });
chatSchema.index({ updatedAt: -1 });

// Método para adicionar participante
chatSchema.methods.addParticipant = function(userId) {
  const existingParticipant = this.participants.find(p => 
    p.userId.toString() === userId.toString() && p.isActive
  );
  
  if (!existingParticipant) {
    this.participants.push({ userId, isActive: true });
  } else if (!existingParticipant.isActive) {
    existingParticipant.isActive = true;
    existingParticipant.joinedAt = new Date();
    existingParticipant.leftAt = undefined;
  }
};

// Método para remover participante
chatSchema.methods.removeParticipant = function(userId) {
  const participant = this.participants.find(p => 
    p.userId.toString() === userId.toString() && p.isActive
  );
  
  if (participant) {
    participant.isActive = false;
    participant.leftAt = new Date();
  }
};

// Método para verificar se usuário é participante ativo
chatSchema.methods.isParticipant = function(userId) {
  return this.participants.some(p => 
    p.userId.toString() === userId.toString() && p.isActive
  );
};

module.exports = mongoose.model('Chat', chatSchema);