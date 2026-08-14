import { useEffect, useRef, useCallback, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from '@nexus/shared-types';
import { useAuthStore } from '@/stores/authStore';

let sharedSocket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

export function useSocket() {
  const { accessToken } = useAuthStore();
  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!accessToken) return;

    if (!sharedSocket || !sharedSocket.connected) {
      sharedSocket = io('/', {
        auth: { token: accessToken },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }

    socketRef.current = sharedSocket;

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    sharedSocket.on('connect', onConnect);
    sharedSocket.on('disconnect', onDisconnect);
    setIsConnected(sharedSocket.connected);

    return () => {
      sharedSocket?.off('connect', onConnect);
      sharedSocket?.off('disconnect', onDisconnect);
    };
  }, [accessToken]);

  return { socket: socketRef.current, isConnected };
}
