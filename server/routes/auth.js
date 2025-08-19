const express = require('express');
const jwt = require('jsonwebtoken');
const twilio = require('twilio');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const { getRandomVPN } = require('../utils/vpnRotator');

const router = express.Router();
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Armazenar códigos de verificação temporariamente (em produção, usar Redis)
const verificationCodes = new Map();

// Enviar código de verificação por SMS
router.post('/send-verification', async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Número de telefone é obrigatório' });
    }
    
    // Gerar código de 6 dígitos
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Armazenar código temporariamente (expire em 10 minutos)
    verificationCodes.set(phoneNumber, {
      code: verificationCode,
      expiresAt: Date.now() + 10 * 60 * 1000
    });
    
    // Enviar SMS via Twilio
    try {
      await twilioClient.messages.create({
        body: `🔥 Seu código de verificação do Ping: ${verificationCode}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });
      
      res.json({ 
        message: 'Código de verificação enviado!',
        phoneNumber: phoneNumber.replace(/(\d{2})(\d{5})(\d{4})/, '+$1 $2-$3') // Formato brasileiro
      });
    } catch (twilioError) {
      console.error('Erro Twilio:', twilioError);
      // Em desenvolvimento, simular envio
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔥 [DEV] Código para ${phoneNumber}: ${verificationCode}`);
        res.json({ 
          message: 'Código enviado (modo desenvolvimento)',
          phoneNumber: phoneNumber,
          devCode: verificationCode // Apenas para desenvolvimento
        });
      } else {
        res.status(500).json({ error: 'Erro ao enviar SMS' });
      }
    }
  } catch (error) {
    console.error('Erro ao enviar verificação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Verificar código e fazer login/registro
router.post('/verify-code', async (req, res) => {
  try {
    const { phoneNumber, code, username, displayName } = req.body;
    
    if (!phoneNumber || !code) {
      return res.status(400).json({ error: 'Telefone e código são obrigatórios' });
    }
    
    // Verificar código
    const storedData = verificationCodes.get(phoneNumber);
    if (!storedData || storedData.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'Código expirado ou inválido' });
    }
    
    if (storedData.code !== code) {
      return res.status(400).json({ error: 'Código incorreto' });
    }
    
    // Remover código usado
    verificationCodes.delete(phoneNumber);
    
    // Buscar ou criar usuário
    let user = await User.findOne({ phoneNumber });
    
    if (!user) {
      // Novo usuário - requer username e displayName
      if (!username || !displayName) {
        return res.status(400).json({ 
          error: 'Username e nome de exibição são obrigatórios para novos usuários',
          isNewUser: true 
        });
      }
      
      // Verificar se username já existe
      const existingUsername = await User.findOne({ username });
      if (existingUsername) {
        return res.status(400).json({ error: 'Username já está em uso' });
      }
      
      user = new User({
        phoneNumber,
        username,
        displayName,
        isPhoneVerified: true
      });
      
      await user.save();
    } else {
      // Usuário existente - atualizar verificação
      user.isPhoneVerified = true;
      await user.save();
    }
    
    // Gerar JWT
    const token = jwt.sign(
      { userId: user._id, phoneNumber: user.phoneNumber },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );
    
    // Atualizar status online
    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        phoneNumber: user.hidePhoneNumber ? null : user.phoneNumber,
        avatar: user.avatar,
        isOnline: user.isOnline
      }
    });
    
  } catch (error) {
    console.error('Erro na verificação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Logout
router.post('/logout', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (user) {
      user.isOnline = false;
      user.lastSeen = new Date();
      await user.save();
    }
    
    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error) {
    console.error('Erro no logout:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Verificar token
router.get('/verify-token', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-generatedPings -contacts');
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    res.json({
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        phoneNumber: user.hidePhoneNumber ? null : user.phoneNumber,
        avatar: user.avatar,
        isOnline: user.isOnline,
        securitySettings: user.securitySettings
      }
    });
  } catch (error) {
    console.error('Erro na verificação do token:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;