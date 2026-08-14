import type { Server, Socket } from 'socket.io';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  WhiteboardDrawEvent,
} from '@nexus/shared-types';
import { Room } from '../models/Room';

// In-memory whiteboard state per room: roomId → draw events array
const whiteboardState = new Map<string, WhiteboardDrawEvent[]>();

export function handleWhiteboardEvents(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
): void {
  const userId = socket.data['userId'] as string;

  // Client requests joining whiteboard for a room & fetching stroke history
  socket.on('whiteboard:join', async ({ roomId }) => {
    if (!roomId) return;
    socket.join(roomId);
    socket.data['currentRoomId'] = roomId;

    if (!whiteboardState.has(roomId) || whiteboardState.get(roomId)!.length === 0) {
      try {
        const roomDoc = await Room.findById(roomId);
        if (roomDoc && Array.isArray(roomDoc.whiteboardData) && roomDoc.whiteboardData.length > 0) {
          whiteboardState.set(roomId, roomDoc.whiteboardData as WhiteboardDrawEvent[]);
        } else if (!whiteboardState.has(roomId)) {
          whiteboardState.set(roomId, []);
        }
      } catch {
        if (!whiteboardState.has(roomId)) {
          whiteboardState.set(roomId, []);
        }
      }
    }

    const history = whiteboardState.get(roomId)!;
    // Send full stroke history to joining client
    socket.emit('whiteboard:history', history);
  });

  socket.on('whiteboard:draw', (event) => {
    const roomId = socket.data['currentRoomId'] as string | undefined;
    if (!roomId) return;

    // Persist stroke in room state
    if (!whiteboardState.has(roomId)) {
      whiteboardState.set(roomId, []);
    }
    const strokes = whiteboardState.get(roomId)!;
    const existingIdx = strokes.findIndex((e) => e.id === event.id);
    if (existingIdx !== -1) {
      strokes[existingIdx] = event;
    } else {
      strokes.push(event);
    }
    if (strokes.length > 2000) strokes.shift(); // Keep last 2000 strokes

    // Broadcast to all other users in room
    socket.to(roomId).emit('whiteboard:draw', event);

    // Save to DB asynchronously
    Room.findByIdAndUpdate(roomId, { whiteboardData: strokes }).catch(() => {});
  });

  socket.on('whiteboard:cursor', (event) => {
    const roomId = socket.data['currentRoomId'] as string | undefined;
    if (!roomId) return;
    socket.to(roomId).emit('whiteboard:cursor', { ...event, userId });
  });

  socket.on('whiteboard:clear', () => {
    const roomId = socket.data['currentRoomId'] as string | undefined;
    if (!roomId) return;
    whiteboardState.set(roomId, []);
    io.to(roomId).emit('whiteboard:clear');
    Room.findByIdAndUpdate(roomId, { whiteboardData: [] }).catch(() => {});
  });

  socket.on('whiteboard:undo', () => {
    const roomId = socket.data['currentRoomId'] as string | undefined;
    if (!roomId) return;

    // Remove last stroke by this user
    const state = whiteboardState.get(roomId);
    if (state) {
      const idx = [...state].reverse().findIndex((e) => e.userId === userId);
      if (idx !== -1) {
        state.splice(state.length - 1 - idx, 1);
        Room.findByIdAndUpdate(roomId, { whiteboardData: state }).catch(() => {});
      }
    }

    io.to(roomId).emit('whiteboard:undo', userId);
  });
}
