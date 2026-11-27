const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/token.service');
const { findUserById, toPublicUser } = require('../models/user.model');
const { isValidRoomName } = require('../utils/validators');
const eventBus = require('../events/eventBus');

function attachChatSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: false },
    connectionStateRecovery: { maxDisconnectionDuration: 120000 }
  });

  // Socket connections must authenticate with the same JWT as protected APIs.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication token required.'));

      const decoded = verifyAccessToken(token);
      const user = await findUserById(decoded.sub);
      if (!user) return next(new Error('User account not found.'));

      socket.user = toPublicUser(user);
      next();
    } catch (error) {
      next(new Error(error.name === 'TokenExpiredError' ? 'Access token expired.' : 'Invalid authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`[socket] ${socket.user.username} connected (${socket.id})`);
    socket.emit('chat:connected', { message: 'Connected securely. Join a room to start chatting.', user: { id: socket.user.id, username: socket.user.username } });

    socket.on('chat:join', (payload = {}, acknowledge = () => {}) => {
      const room = typeof payload.room === 'string' ? payload.room.trim() : '';
      if (!isValidRoomName(room)) {
        return acknowledge({ success: false, message: 'Room must be 1–40 characters: letters, numbers, _ or -.' });
      }

      if (socket.data.room) {
        socket.leave(socket.data.room);
        socket.to(socket.data.room).emit('chat:user-left', { username: socket.user.username });
      }

      socket.join(room);
      socket.data.room = room;
      socket.to(room).emit('chat:user-joined', { username: socket.user.username, room });
      acknowledge({ success: true, message: `Joined room: ${room}`, room });
      console.log(`[socket] ${socket.user.username} joined room: ${room}`);
    });

    socket.on('chat:send', (payload = {}, acknowledge = () => {}) => {
      const room = socket.data.room;
      const message = typeof payload.message === 'string' ? payload.message.trim() : '';

      if (!room) return acknowledge({ success: false, message: 'Join a chat room before sending messages.' });
      if (!message || message.length > 1000) {
        return acknowledge({ success: false, message: 'Message must contain 1–1000 characters.' });
      }

      const chatMessage = {
        id: `${Date.now()}-${socket.id}`,
        room,
        message,
        sender: { id: socket.user.id, username: socket.user.username },
        sentAt: new Date().toISOString()
      };
      io.to(room).emit('chat:message', chatMessage);
      eventBus.emit('chat:message', { room, sender: socket.user.username, messageLength: message.length });
      acknowledge({ success: true, message: 'Message delivered.' });
    });

    socket.on('disconnect', (reason) => {
      if (socket.data.room) socket.to(socket.data.room).emit('chat:user-left', { username: socket.user.username });
      console.log(`[socket] ${socket.user.username} disconnected: ${reason}`);
    });
  });

  return io;
}

module.exports = { attachChatSocket };
