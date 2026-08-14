import { Server as SocketIOServer } from 'socket.io';
import http from 'http';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from '@nexus/shared-types';
import { verifyAccessToken } from './utils/jwt';
import { handleRoomEvents } from './socket/roomHandler';
import { handleSignalingEvents } from './socket/signalingHandler';
import { handleChatEvents } from './socket/chatHandler';
import { handleWhiteboardEvents } from './socket/whiteboardHandler';

export function setupSocketIO(httpServer: http.Server): SocketIOServer {
  const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(
    httpServer,
    {
      cors: {
        origin: process.env['CLIENT_ORIGIN'] ?? 'http://localhost:5173',
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    }
  );

  // ── Auth middleware ──────────────────────────────────────────
  io.use(async (socket, next) => {
    const token =
      socket.handshake.auth['token'] ??
      socket.handshake.headers['authorization']?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const payload = verifyAccessToken(token as string);
      socket.data['userId'] = payload.userId;
      socket.data['username'] = payload.username;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  // ── Connection handler ───────────────────────────────────────
  io.on('connection', (socket) => {
    const userId = socket.data['userId'] as string;
    const username = socket.data['username'] as string;

    console.log(`🔌 Connected: ${username} (${userId}) — socket ${socket.id}`);

    handleRoomEvents(io, socket);
    handleSignalingEvents(io, socket);
    handleChatEvents(io, socket);
    handleWhiteboardEvents(io, socket);

    socket.on('disconnect', (reason) => {
      console.log(`❌ Disconnected: ${username} — ${reason}`);
    });
  });

  return io;
}
