const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const pingRoutes = require('./routes/ping');
const messageRoutes = require('./routes/messages');
const { connectDB } = require('./config/database');
const { authenticateSocket } = require('./middleware/auth');
const MessageHandler = require('./handlers/messageHandler');
const PingHandler = require('./handlers/pingHandler');

// Iniciar limpeza automática
require('./cron/autoCleanup');

const app = express();
const server = http.createServer(app);

// Configuração CORS para permitir cliente React
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware de segurança
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: 'Muitas tentativas. Tente novamente em 15 minutos.'
});
app.use(limiter);

app.use(express.json());

// Conectar ao banco de dados
connectDB();

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/ping', pingRoutes);
app.use('/api/messages', messageRoutes);

// Middleware de autenticação para Socket.IO
io.use(authenticateSocket);

// Handlers para eventos do Socket.IO
const messageHandler = new MessageHandler(io);
const pingHandler = new PingHandler(io);

io.on('connection', (socket) => {
  console.log(`🔥 Usuário conectado: ${socket.userId}`);
  
  // Juntar o usuário ao seu room pessoal
  socket.join(`user_${socket.userId}`);
  
  // Eventos de mensagens
  socket.on('send_message', (data) => messageHandler.handleSendMessage(socket, data));
  socket.on('delete_message', (data) => messageHandler.handleDeleteMessage(socket, data));
  socket.on('join_chat', (data) => messageHandler.handleJoinChat(socket, data));
  
  // Eventos de ping
  socket.on('generate_ping', (data) => pingHandler.handleGeneratePing(socket, data));
  socket.on('use_ping', (data) => pingHandler.handleUsePing(socket, data));
  
  // Eventos de status
  socket.on('user_typing', (data) => {
    socket.to(data.chatId).emit('user_typing', {
      userId: socket.userId,
      isTyping: data.isTyping
    });
  });
  
  socket.on('disconnect', () => {
    console.log(`🔥 Usuário desconectado: ${socket.userId}`);
  });
});

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Ping 🔥 Messenger' });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🔥 Servidor Ping rodando na porta ${PORT}`);
});