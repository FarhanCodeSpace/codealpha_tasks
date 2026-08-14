import type { Server, Socket } from 'socket.io';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  RoomParticipant,
} from '@nexus/shared-types';

// In-memory room presence map: roomId → Map<userId, RoomParticipant>
const roomPresence = new Map<string, Map<string, RoomParticipant>>();

export function handleRoomEvents(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
): void {
  const userId = socket.data['userId'] as string;
  const username = socket.data['username'] as string;

  socket.on('room:join', ({ roomId }) => {
    socket.join(roomId);
    socket.data['currentRoomId'] = roomId;

    // Build participant entry
    const participant: RoomParticipant = {
      userId,
      username,
      joinedAt: new Date().toISOString(),
      isAudioMuted: false,
      isVideoOff: false,
      isScreenSharing: false,
      isSpeaking: false,
    };

    // Update presence map
    if (!roomPresence.has(roomId)) {
      roomPresence.set(roomId, new Map());
    }
    roomPresence.get(roomId)!.set(userId, participant);

    // Send full presence list to joining user
    socket.emit('room:participants', [
      ...roomPresence.get(roomId)!.values(),
    ]);

    // Announce to others in room
    socket.to(roomId).emit('room:user-joined', participant);

    console.log(`👥 ${username} joined room ${roomId}`);
  });

  socket.on('room:leave', () => {
    leaveRoom(io, socket);
  });

  socket.on('room:state-update', (update) => {
    const roomId = socket.data['currentRoomId'] as string | undefined;
    if (!roomId) return;

    const presence = roomPresence.get(roomId)?.get(userId);
    if (presence) {
      Object.assign(presence, update);
    }

    socket.to(roomId).emit('room:state-update', { ...update, userId });
  });

  socket.on('disconnect', () => {
    leaveRoom(io, socket);
  });
}

function leaveRoom(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
): void {
  const userId = socket.data['userId'] as string;
  const username = socket.data['username'] as string;
  const roomId = socket.data['currentRoomId'] as string | undefined;
  if (!roomId) return;

  socket.leave(roomId);
  roomPresence.get(roomId)?.delete(userId);

  // Clean up empty rooms
  if (roomPresence.get(roomId)?.size === 0) {
    roomPresence.delete(roomId);
  }

  socket.to(roomId).emit('room:user-left', userId);
  socket.data['currentRoomId'] = undefined;
  console.log(`👋 ${username} left room ${roomId}`);
}
