const jwt = require('jsonwebtoken');

const onlineUsers = new Map(); // userId -> socket.id

const initSocket = (io) => {
  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);
    onlineUsers.set(socket.userId, socket.id);

    // Join personal notification channel
    socket.join(`user:${socket.userId}`);

    // Join a room for live posts
    socket.on('room:join', ({ roomSlug }) => {
      if (roomSlug) {
        socket.join(`room:${roomSlug}`);
        console.log(`${socket.userId} joined room:${roomSlug}`);

        // Broadcast online count to room
        const roomSockets = io.sockets.adapter.rooms.get(`room:${roomSlug}`);
        const count = roomSockets ? roomSockets.size : 0;
        io.to(`room:${roomSlug}`).emit('room:stats', { roomSlug, onlineCount: count });
      }
    });

    // Leave a room
    socket.on('room:leave', ({ roomSlug }) => {
      if (roomSlug) {
        socket.leave(`room:${roomSlug}`);
        const roomSockets = io.sockets.adapter.rooms.get(`room:${roomSlug}`);
        const count = roomSockets ? roomSockets.size : 0;
        io.to(`room:${roomSlug}`).emit('room:stats', { roomSlug, onlineCount: count });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
      onlineUsers.delete(socket.userId);
    });
  });
};

module.exports = initSocket;
