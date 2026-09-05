const queues = new Map();

const setupQueueSocket = (io, socket) => {
  socket.on('join_queue', ({ doctorId }) => {
    const roomId = `queue:${doctorId}`;
    if (!queues.has(doctorId)) queues.set(doctorId, []);
    const queue = queues.get(doctorId);
    const userId = socket.user._id.toString();

    if (!queue.includes(userId)) {
      queue.push(userId);
      socket.join(roomId);
    }

    const position = queue.indexOf(userId) + 1;
    socket.emit('queue_update', { position, total: queue.length });
    io.to(roomId).emit('queue_update_all', { total: queue.length });
  });

  socket.on('leave_queue', ({ doctorId }) => {
    const queue = queues.get(doctorId);
    if (!queue) return;
    const userId = socket.user._id.toString();
    const idx = queue.indexOf(userId);
    if (idx > -1) {
      queue.splice(idx, 1);
      socket.leave(`queue:${doctorId}`);
    }
    io.to(`queue:${doctorId}`).emit('queue_update_all', { total: queue.length });
  });

  socket.on('call_next', ({ doctorId }) => {
    if (socket.user.role !== 'doctor') return;
    const queue = queues.get(doctorId);
    if (!queue || queue.length === 0) return;
    const nextPatientId = queue.shift();
    io.to(`user:${nextPatientId}`).emit('called_in', { doctorId, message: "It's your turn!" });
    io.to(`queue:${doctorId}`).emit('queue_update_all', { total: queue.length });
    queue.forEach((patientId, idx) => {
      io.to(`user:${patientId}`).emit('queue_update', { position: idx + 1, total: queue.length });
    });
  });
};

module.exports = { setupQueueSocket };
