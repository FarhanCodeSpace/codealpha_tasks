export type MessageType = 'text' | 'file' | 'system';
export interface ChatMessage {
    id: string;
    roomId: string;
    senderId: string;
    senderUsername: string;
    senderAvatarUrl?: string;
    content: string;
    type: MessageType;
    timestamp: string;
    fileId?: string;
}
//# sourceMappingURL=message.d.ts.map