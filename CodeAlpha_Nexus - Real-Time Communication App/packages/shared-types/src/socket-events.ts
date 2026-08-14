// ============================================================
// Socket.io event type definitions
// ============================================================
// Usage: Both server and client import these for type-safe socket events

// ---- Server → Client events ----
export interface ServerToClientEvents {
  // Presence
  'room:user-joined': (participant: import('./room').RoomParticipant) => void;
  'room:user-left': (userId: string) => void;
  'room:participants': (participants: import('./room').RoomParticipant[]) => void;
  'room:state-update': (update: ParticipantStateUpdate) => void;

  // WebRTC signaling
  'signal:offer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
  'signal:answer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
  'signal:ice-candidate': (payload: SignalPayload<RTCIceCandidateInit>) => void;

  // Chat
  'chat:message': (message: import('./message').ChatMessage) => void;

  // Files
  'file:shared': (file: import('./file').SharedFile) => void;

  // Whiteboard
  'whiteboard:draw': (event: WhiteboardDrawEvent) => void;
  'whiteboard:cursor': (event: WhiteboardCursorEvent) => void;
  'whiteboard:clear': () => void;
  'whiteboard:undo': (userId: string) => void;
  'whiteboard:history': (events: WhiteboardDrawEvent[]) => void;

  // System
  'error': (error: { code: string; message: string }) => void;
}

// ---- Client → Server events ----
export interface ClientToServerEvents {
  // Room
  'room:join': (payload: { roomId: string; accessToken: string }) => void;
  'room:leave': () => void;
  'room:state-update': (update: ParticipantStateUpdate) => void;

  // WebRTC signaling
  'signal:offer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
  'signal:answer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
  'signal:ice-candidate': (payload: SignalPayload<RTCIceCandidateInit>) => void;

  // Chat
  'chat:send': (payload: { roomId: string; content: string }) => void;

  // Whiteboard
  'whiteboard:join': (payload: { roomId: string; accessToken?: string }) => void;
  'whiteboard:draw': (event: WhiteboardDrawEvent) => void;
  'whiteboard:cursor': (event: WhiteboardCursorEvent) => void;
  'whiteboard:clear': () => void;
  'whiteboard:undo': () => void;
}

// ---- Shared payloads ----
export interface SignalPayload<T> {
  fromUserId: string;
  toUserId: string;
  data: T;
}

export interface ParticipantStateUpdate {
  userId: string;
  isAudioMuted?: boolean;
  isVideoOff?: boolean;
  isScreenSharing?: boolean;
  isSpeaking?: boolean;
}

export interface WhiteboardDrawEvent {
  userId: string;
  tool: 'freehand' | 'rectangle' | 'circle' | 'text' | 'eraser';
  points: number[];
  color: string;
  strokeWidth: number;
  id: string; // unique stroke ID for undo
}

export interface WhiteboardCursorEvent {
  userId: string;
  username: string;
  x: number;
  y: number;
  color: string;
}
