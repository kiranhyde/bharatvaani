require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const initSocket = require('./socket/index');

const app = express();
const httpServer = http.createServer(app);

// Allow any origin in development (tunnel sharing) or restrict in production
const allowedOrigin = process.env.NODE_ENV === 'production'
  ? process.env.CLIENT_URL
  : true; // true = allow all origins in dev

const io = new Server(httpServer, {
  cors: { origin: allowedOrigin, methods: ['GET', 'POST'] },
});

// Make io accessible in routes
app.set('io', io);

// Trust one proxy hop (Vite proxy / tunnel)
app.set('trust proxy', 1);

// Middleware
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '10kb' })); // block oversized payloads

// Rate limits
const globalLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false });
const authLimit   = rateLimit({ windowMs: 15 * 60 * 1000, max: 20,  message: { message: 'Too many attempts, try again later' } });
const postLimit   = rateLimit({ windowMs:  1 * 60 * 1000, max: 15,  message: { message: 'Posting too fast, slow down' } });

app.use('/api', globalLimit);           // 200 req / 15 min across all routes
app.use('/api/auth', authLimit);        // 20 login/register attempts / 15 min
app.use('/api/posts', postLimit);       // 15 posts / minute

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/rooms', require('./routes/room.routes'));
app.use('/api/posts', require('./routes/post.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/feed', require('./routes/feed.routes'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'BharatVaani' }));

// Init Socket.io
initSocket(io);

// Connect DB and start server
connectDB().then(() => {
  const PORT = process.env.PORT || 5000;
  httpServer.listen(PORT, () => {
    console.log(`BharatVaani server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
  });
});
