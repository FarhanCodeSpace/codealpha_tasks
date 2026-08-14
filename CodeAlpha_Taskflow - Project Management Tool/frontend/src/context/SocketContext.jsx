import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (user) {
      const socketUrl = window.location.hostname === 'localhost' 
        ? 'http://localhost:5000'
        : window.location.origin;

      const socketInstance = io(socketUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
      });

      socketInstance.on('connect', () => {
        setIsConnected(true);
      });

      socketInstance.on('disconnect', () => {
        setIsConnected(false);
      });

      setSocket(socketInstance);

      return () => {
        socketInstance.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]);

  const joinProject = (projectId) => {
    if (socket && projectId) {
      socket.emit('join-project', projectId);
    }
  };

  const leaveProject = (projectId) => {
    if (socket && projectId) {
      socket.emit('leave-project', projectId);
    }
  };

  const emitTaskUpdated = (projectId, task) => {
    if (socket) socket.emit('task-updated', { projectId, task });
  };

  const emitTaskCreated = (projectId, task) => {
    if (socket) socket.emit('task-created', { projectId, task });
  };

  const emitTaskDeleted = (projectId, taskId) => {
    if (socket) socket.emit('task-deleted', { projectId, taskId });
  };

  const emitCommentAdded = (projectId, comment) => {
    if (socket) socket.emit('comment-added', { projectId, comment });
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        joinProject,
        leaveProject,
        emitTaskUpdated,
        emitTaskCreated,
        emitTaskDeleted,
        emitCommentAdded,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
