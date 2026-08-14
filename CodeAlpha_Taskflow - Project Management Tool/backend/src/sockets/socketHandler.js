export function setupSocketIO(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // User joins project room for live board updates
    socket.on('join-project', (projectId) => {
      socket.join(`project-${projectId}`);
      console.log(`Socket ${socket.id} joined project-${projectId}`);
    });

    // User leaves project room
    socket.on('leave-project', (projectId) => {
      socket.leave(`project-${projectId}`);
    });

    // Broadcast task update / move to all connected clients in the project
    socket.on('task-updated', ({ projectId, task }) => {
      socket.to(`project-${projectId}`).emit('task-updated', task);
    });

    socket.on('task-created', ({ projectId, task }) => {
      socket.to(`project-${projectId}`).emit('task-created', task);
    });

    socket.on('task-deleted', ({ projectId, taskId }) => {
      socket.to(`project-${projectId}`).emit('task-deleted', { taskId });
    });

    socket.on('comment-added', ({ projectId, comment }) => {
      socket.to(`project-${projectId}`).emit('comment-added', comment);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}
