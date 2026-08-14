import { useEffect, useRef, useState, useCallback } from 'react';
import type { Socket } from 'socket.io-client';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  MediaState,
} from '@nexus/shared-types';
import { useAuthStore } from '@/stores/authStore';

const ICE_SERVERS = [
  { urls: import.meta.env['VITE_STUN_URL'] ?? 'stun:stun.l.google.com:19302' },
  ...(import.meta.env['VITE_TURN_URL']
    ? [
        {
          urls: import.meta.env['VITE_TURN_URL'] as string,
          username: import.meta.env['VITE_TURN_USERNAME'] as string,
          credential: import.meta.env['VITE_TURN_CREDENTIAL'] as string,
        },
      ]
    : []),
];

export interface PeerState {
  userId: string;
  username: string;
  stream: MediaStream | null;
  audioLevel: number;
}

export function useWebRTC(
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null,
  roomId: string | undefined
) {
  const { user } = useAuthStore();
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const audioLevelTimers = useRef<Map<string, number>>(new Map());

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [peers, setPeers] = useState<Map<string, PeerState>>(new Map());
  const [mediaState, setMediaState] = useState<MediaState>({
    isAudioEnabled: true,
    isVideoEnabled: true,
    isScreenSharing: false,
  });
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);

  // ── Get local media ──────────────────────────────────────────
  const initLocalMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      localStreamRef.current = stream;
      setLocalStream(stream);

      const devices = await navigator.mediaDevices.enumerateDevices();
      setAvailableDevices(devices);

      return stream;
    } catch (err) {
      console.error('Failed to get local media:', err);
      return null;
    }
  }, []);

  // ── Create peer connection ───────────────────────────────────
  const createPeer = useCallback(
    (targetUserId: string, targetUsername: string, isInitiator: boolean) => {
      if (!socket || !user) return null;

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      // Add local tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      // ICE candidate handler
      pc.onicecandidate = ({ candidate }) => {
        if (candidate) {
          socket.emit('signal:ice-candidate', {
            fromUserId: user.id,
            toUserId: targetUserId,
            data: candidate.toJSON(),
          });
        }
      };

      // Remote track handler
      pc.ontrack = ({ streams: [stream] }) => {
        setPeers((prev) => {
          const next = new Map(prev);
          const existing = next.get(targetUserId);
          next.set(targetUserId, {
            userId: targetUserId,
            username: existing?.username ?? targetUsername,
            stream: stream ?? null,
            audioLevel: existing?.audioLevel ?? 0,
          });
          return next;
        });
      };

      peersRef.current.set(targetUserId, pc);

      // Initiator creates and sends offer
      if (isInitiator) {
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            if (pc.localDescription) {
              socket.emit('signal:offer', {
                fromUserId: user.id,
                toUserId: targetUserId,
                data: pc.localDescription,
              });
            }
          });
      }

      return pc;
    },
    [socket, user]
  );

  // ── Toggle audio ─────────────────────────────────────────────
  const toggleAudio = useCallback(() => {
    if (!localStreamRef.current) return;
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      const enabled = audioTrack.enabled;
      setMediaState((prev) => ({ ...prev, isAudioEnabled: enabled }));
      socket?.emit('room:state-update', { userId: user!.id, isAudioMuted: !enabled });
    }
  }, [socket, user]);

  // ── Toggle video ─────────────────────────────────────────────
  const toggleVideo = useCallback(() => {
    if (!localStreamRef.current) return;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      const enabled = videoTrack.enabled;
      setMediaState((prev) => ({ ...prev, isVideoEnabled: enabled }));
      socket?.emit('room:state-update', { userId: user!.id, isVideoOff: !enabled });
    }
  }, [socket, user]);

  // ── Screen share ─────────────────────────────────────────────
  const startScreenShare = useCallback(async () => {
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: true,
      });
      screenStreamRef.current = screen;

      const screenTrack = screen.getVideoTracks()[0];
      if (!screenTrack) return;

      // Replace video track on all peer connections
      peersRef.current.forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) sender.replaceTrack(screenTrack);
      });

      // Also replace on local preview
      if (localStreamRef.current) {
        const oldTrack = localStreamRef.current.getVideoTracks()[0];
        if (oldTrack) localStreamRef.current.removeTrack(oldTrack);
        localStreamRef.current.addTrack(screenTrack);
        setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
      }

      setMediaState((prev) => ({ ...prev, isScreenSharing: true }));
      socket?.emit('room:state-update', { userId: user!.id, isScreenSharing: true });

      screenTrack.addEventListener('ended', () => stopScreenShare());
    } catch (err) {
      console.error('Screen share failed:', err);
    }
  }, [socket, user]);

  const stopScreenShare = useCallback(async () => {
    if (!screenStreamRef.current) return;
    screenStreamRef.current.getTracks().forEach((t) => t.stop());

    // Restore camera track
    const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
    const cameraTrack = cameraStream.getVideoTracks()[0];
    if (cameraTrack) {
      peersRef.current.forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) sender.replaceTrack(cameraTrack);
      });
      if (localStreamRef.current) {
        const oldTrack = localStreamRef.current.getVideoTracks()[0];
        if (oldTrack) localStreamRef.current.removeTrack(oldTrack);
        localStreamRef.current.addTrack(cameraTrack);
        setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
      }
    }

    screenStreamRef.current = null;
    setMediaState((prev) => ({ ...prev, isScreenSharing: false }));
    socket?.emit('room:state-update', { userId: user!.id, isScreenSharing: false });
  }, [socket, user]);

  // ── Audio level detection ────────────────────────────────────
  const startAudioMonitoring = useCallback((stream: MediaStream, userId: string) => {
    const audioCtx = new AudioContext();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    const source = audioCtx.createMediaStreamSource(stream);
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    const interval = window.setInterval(() => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      const level = Math.min(100, avg * 2);
      setPeers((prev) => {
        const next = new Map(prev);
        const peer = next.get(userId);
        if (peer) next.set(userId, { ...peer, audioLevel: level });
        return next;
      });
    }, 100);

    audioLevelTimers.current.set(userId, interval);
    return () => {
      clearInterval(interval);
      audioCtx.close();
    };
  }, []);

  // ── Socket event listeners ───────────────────────────────────
  useEffect(() => {
    if (!socket || !user || !roomId) return;

    // Join room
    socket.emit('room:join', { roomId, accessToken: '' });

    // New user joined — we initiate as the new user
    const onUserJoined = (participant: { userId: string; username: string }) => {
      if (participant.userId === user.id) return;
      setPeers((prev) => {
        const next = new Map(prev);
        if (!next.has(participant.userId)) {
          next.set(participant.userId, {
            userId: participant.userId,
            username: participant.username,
            stream: null,
            audioLevel: 0,
          });
        }
        return next;
      });
      createPeer(participant.userId, participant.username, true);
    };

    // User left
    const onUserLeft = (userId: string) => {
      peersRef.current.get(userId)?.close();
      peersRef.current.delete(userId);
      clearInterval(audioLevelTimers.current.get(userId));
      audioLevelTimers.current.delete(userId);
      setPeers((prev) => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
    };

    // Receive offer
    const onOffer = async (payload: { fromUserId: string; data: RTCSessionDescriptionInit }) => {
      const fromParticipant = { userId: payload.fromUserId, username: 'Unknown' };
      let pc = peersRef.current.get(payload.fromUserId);
      if (!pc) {
        pc = createPeer(payload.fromUserId, fromParticipant.username, false)!;
      }
      await pc.setRemoteDescription(payload.data);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('signal:answer', {
        fromUserId: user.id,
        toUserId: payload.fromUserId,
        data: answer,
      });
    };

    // Receive answer
    const onAnswer = async (payload: { fromUserId: string; data: RTCSessionDescriptionInit }) => {
      const pc = peersRef.current.get(payload.fromUserId);
      if (pc) await pc.setRemoteDescription(payload.data);
    };

    // Receive ICE candidate
    const onIceCandidate = async (payload: {
      fromUserId: string;
      data: RTCIceCandidateInit;
    }) => {
      const pc = peersRef.current.get(payload.fromUserId);
      if (pc) await pc.addIceCandidate(new RTCIceCandidate(payload.data));
    };

    socket.on('room:user-joined', onUserJoined);
    socket.on('room:user-left', onUserLeft);
    socket.on('signal:offer', onOffer);
    socket.on('signal:answer', onAnswer);
    socket.on('signal:ice-candidate', onIceCandidate);

    return () => {
      socket.emit('room:leave');
      socket.off('room:user-joined', onUserJoined);
      socket.off('room:user-left', onUserLeft);
      socket.off('signal:offer', onOffer);
      socket.off('signal:answer', onAnswer);
      socket.off('signal:ice-candidate', onIceCandidate);

      // Cleanup all peer connections
      peersRef.current.forEach((pc) => pc.close());
      peersRef.current.clear();
      audioLevelTimers.current.forEach((t) => clearInterval(t));
      audioLevelTimers.current.clear();
      setPeers(new Map());
    };
  }, [socket, user, roomId, createPeer]);

  // ── Cleanup on unmount ───────────────────────────────────────
  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return {
    localStream,
    peers,
    mediaState,
    availableDevices,
    initLocalMedia,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    startAudioMonitoring,
  };
}
