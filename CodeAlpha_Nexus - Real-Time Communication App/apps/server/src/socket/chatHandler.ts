import type { Server, Socket } from 'socket.io';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  ChatMessage,
} from '@nexus/shared-types';
import { nanoid } from 'nanoid';

// In-memory chat store (enhancement: persist to MongoDB)
// Note: messages are lost on server restart — documented in README
const roomMessages = new Map<string, ChatMessage[]>();

export function handleChatEvents(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
): void {
  const userId = socket.data['userId'] as string;
  const username = socket.data['username'] as string;

  socket.on('chat:send', ({ roomId, content }) => {
    if (!content.trim() || content.length > 2000) return;

    const message: ChatMessage = {
      id: nanoid(),
      roomId,
      senderId: userId,
      senderUsername: username,
      content: content.trim(),
      type: 'text',
      timestamp: new Date().toISOString(),
    };

    // Store in memory
    if (!roomMessages.has(roomId)) {
      roomMessages.set(roomId, []);
    }
    const msgs = roomMessages.get(roomId)!;
    msgs.push(message);
    // Keep last 200 messages per room
    if (msgs.length > 200) msgs.shift();

    // Broadcast to all in room (including sender)
    io.to(roomId).emit('chat:message', message);
  });
}
