import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { connectDB } from './db';
import { setupSocketIO } from './socket';
import { authRouter } from './routes/auth';
import { roomRouter } from './routes/rooms';
import { fileRouter } from './routes/files';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const httpServer = http.createServer(app);

// ── Security middleware ──────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false, // needed for WebRTC
}));
app.use(cors({
  origin: process.env['CLIENT_ORIGIN'] ?? 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(mongoSanitize());

// ── Body parsers ─────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/files', fileRouter);

// ── Health check ─────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Error handler (must be last) ─────────────────────────────
app.use(errorHandler);

// ── Socket.io ────────────────────────────────────────────────
const io = setupSocketIO(httpServer);
app.set('io', io);

// ── Start server ─────────────────────────────────────────────
const PORT = parseInt(process.env['PORT'] ?? '4000', 10);

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`🚀 Nexus server running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env['NODE_ENV'] ?? 'development'}`);
  });
});
