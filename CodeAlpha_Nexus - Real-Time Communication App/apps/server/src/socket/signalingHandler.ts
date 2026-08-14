import type { Server, Socket } from 'socket.io';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from '@nexus/shared-types';

// Server is a pure relay for WebRTC signaling — no SFU logic here
export function handleSignalingEvents(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
): void {
  socket.on('signal:offer', (payload) => {
    // Forward offer to target peer
    const targetSocket = findSocketByUserId(io, payload.toUserId);
    if (targetSocket) {
      targetSocket.emit('signal:offer', payload);
    }
  });

  socket.on('signal:answer', (payload) => {
    const targetSocket = findSocketByUserId(io, payload.toUserId);
    if (targetSocket) {
      targetSocket.emit('signal:answer', payload);
    }
  });

  socket.on('signal:ice-candidate', (payload) => {
    const targetSocket = findSocketByUserId(io, payload.toUserId);
    if (targetSocket) {
      targetSocket.emit('signal:ice-candidate', payload);
    }
  });
}

// Helper: find a socket by user ID stored in socket.data
function findSocketByUserId(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  userId: string
): Socket<ClientToServerEvents, ServerToClientEvents> | undefined {
  for (const [, socket] of io.sockets.sockets) {
    if (socket.data['userId'] === userId) {
      return socket as Socket<ClientToServerEvents, ServerToClientEvents>;
    }
  }
  return undefined;
}
