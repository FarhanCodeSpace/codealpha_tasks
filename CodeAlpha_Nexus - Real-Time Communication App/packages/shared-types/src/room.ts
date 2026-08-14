// ============================================================
// Room types
// ============================================================

export type RoomStatus = 'waiting' | 'active' | 'ended';

export interface RoomParticipant {
  userId: string;
  username: string;
  avatarUrl?: string;
  joinedAt: string;
  isAudioMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  isSpeaking: boolean;
}

export interface Room {
  id: string;
  name: string;
  code: string; // 6-char join code
  createdBy: string; // userId
  participants: RoomParticipant[];
  status: RoomStatus;
  createdAt: string;
}

export interface CreateRoomRequest {
  name: string;
}

export interface CreateRoomResponse {
  room: Room;
}

export interface JoinRoomRequest {
  code: string;
}
