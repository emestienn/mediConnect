const { Server } = require('socket.io');
const { isOriginAllowed } = require('../config/cors');
const { verifyAccessToken } = require('../utils/jwt.utils');
const User = require('../models/User.model');
const Doctor = require('../models/Doctor.model');
const { setupChatSocket } = require('./chat.socket');
const { setupSOSSocket } = require('./sos.socket');
const { setupQueueSocket } = require('./queue.socket');

const userSocketMap = new Map();

const setupSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) return callback(null, true);
        callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    userSocketMap.set(userId, socket.id);
    socket.join(`user:${userId}`);

    if (socket.user.role === 'doctor') {
      await Doctor.findOneAndUpdate({ userId: socket.user._id }, { isOnline: true });
    }

    setupChatSocket(io, socket, userSocketMap);
    setupSOSSocket(io, socket, userSocketMap);
    setupQueueSocket(io, socket);

    socket.on('disconnect', async () => {
      userSocketMap.delete(userId);
      if (socket.user.role === 'doctor') {
        await Doctor.findOneAndUpdate({ userId: socket.user._id }, { isOnline: false });
      }
    });
  });

  return io;
};

const getIO = (() => {
  let io;
  return {
    init: (httpServer) => { io = setupSocket(httpServer); return io; },
    getIO: () => io,
    getUserSocketMap: () => userSocketMap,
  };
})();

module.exports = { setupSocket, getIO };
