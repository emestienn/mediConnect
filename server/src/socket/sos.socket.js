const SOSRequest = require('../models/SOSRequest.model');
const Doctor = require('../models/Doctor.model');
const User = require('../models/User.model');
const { notifyNewSOSRequest, notifySOSAccepted } = require('../services/notification.service');

const setupSOSSocket = (io, socket, userSocketMap) => {
  socket.on('sos_request', async ({ sosId }) => {
    try {
      const sos = await SOSRequest.findById(sosId).populate('patientId', 'fullName city country');
      if (!sos) return;

      const doctors = await Doctor.find({
        isAvailableForSOS: true,
        isVerifiedDoctor: true,
      }).populate('userId', '_id telegramChatId');

      doctors.forEach((doctor) => {
        const doctorSocketId = userSocketMap.get(doctor.userId._id.toString());
        if (doctorSocketId) {
          io.to(doctorSocketId).emit('sos_notify_doctor', {
            sosId: sos._id,
            patient: { name: sos.patientId.fullName, city: sos.patientId.city },
            symptoms: sos.symptoms,
            urgencyLevel: sos.urgencyLevel,
          });
        }
        if (doctor.userId.telegramChatId) {
          notifyNewSOSRequest(doctor.userId.telegramChatId, sos.symptoms, sos.urgencyLevel).catch(console.error);
        }
      });

      setTimeout(async () => {
        const current = await SOSRequest.findById(sosId);
        if (current?.status === 'pending') {
          await SOSRequest.findByIdAndUpdate(sosId, { status: 'expired' });
          const patientSocketId = userSocketMap.get(sos.patientId._id.toString());
          if (patientSocketId) {
            io.to(patientSocketId).emit('sos_expired', { sosId });
          }
        }
      }, 10 * 60 * 1000);
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  socket.on('sos_accept', async ({ sosId }) => {
    try {
      const sos = await SOSRequest.findById(sosId).populate('patientId', '_id telegramChatId fullName');
      if (!sos || sos.status !== 'pending') {
        return socket.emit('sos_declined', { sosId, reason: 'Already accepted' });
      }

      const patientSocketId = userSocketMap.get(sos.patientId._id.toString());
      if (patientSocketId) {
        io.to(patientSocketId).emit('sos_accepted', {
          sosId,
          doctorId: socket.user._id,
          doctorName: socket.user.fullName,
          videoRoomId: sos.videoRoomId,
        });
      }

      if (sos.patientId.telegramChatId) {
        notifySOSAccepted(sos.patientId.telegramChatId, socket.user.fullName).catch(console.error);
      }
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });
};

module.exports = { setupSOSSocket };
