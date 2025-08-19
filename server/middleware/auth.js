const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware para autenticação HTTP
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Token de acesso requerido' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'Token inválido' });
    }
    
    req.userId = user._id;
    req.user = user;
    next();
  } catch (error) {
    console.error('Erro na autenticação:', error);
    res.status(401).json({ error: 'Token inválido' });
  }
};

// Middleware para autenticação Socket.IO
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Token de acesso requerido'));
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return next(new Error('Token inválido'));
    }
    
    socket.userId = user._id;
    socket.user = user;
    
    // Atualizar status online
    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();
    
    next();
  } catch (error) {
    console.error('Erro na autenticação do socket:', error);
    next(new Error('Token inválido'));
  }
};

module.exports = { authenticate, authenticateSocket };