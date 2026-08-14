import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

import { initDb } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import projectRoutes from './routes/project.routes.js';
import boardRoutes from './routes/board.routes.js';
import taskRoutes from './routes/task.routes.js';
import commentRoutes from './routes/comment.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import { setupSocketIO } from './sockets/socketHandler.js';

dotenv.config();

const app = express();
let PORT = process.env.PORT ? parseInt(process.env.PORT) : 5000;

// CORS configuration
app.use(cors({
  origin: '*',
  credentials: true
}));

app.use(express.json());

// HTTP Server & Socket.io setup
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  }
});

// Attach Socket.io instance to req for route usage if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', boardRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api', commentRoutes);
app.use('/api/notifications', notificationRoutes);

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Setup WebSockets
setupSocketIO(io);

// Initialize DB and start server with graceful port fallback
async function startServer() {
  try {
    await initDb();

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`⚠️ Port ${PORT} is already in use. Trying port ${PORT + 1}...`);
        PORT += 1;
        setTimeout(() => {
          server.listen(PORT);
        }, 500);
      } else {
        console.error('Server error:', err);
      }
    });

    server.listen(PORT, () => {
      console.log(`🚀 Taskflow Management Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
  }
}

startServer();
