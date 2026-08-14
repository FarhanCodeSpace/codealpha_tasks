// ============================================================
// WebRTC types
// ============================================================

export interface IceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export interface PeerConnection {
  userId: string;
  username: string;
  connection: RTCPeerConnection;
  stream?: MediaStream;
  audioLevel: number; // 0–100, updated by audio level detection
}

export type MediaTrackKind = 'audio' | 'video' | 'screen';

export interface MediaState {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  selectedAudioDeviceId?: string;
  selectedVideoDeviceId?: string;
  selectedAudioOutputDeviceId?: string;
}
