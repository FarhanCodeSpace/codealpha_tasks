// ============================================================
// Chat message types
// ============================================================

export type MessageType = 'text' | 'file' | 'system';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderUsername: string;
  senderAvatarUrl?: string;
  content: string;
  type: MessageType;
  timestamp: string; // ISO date string
  fileId?: string; // For file messages
  fileDetails?: import('./file').SharedFile;
}
