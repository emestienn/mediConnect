const { sendMessage, markAsRead } = require('../services/chat.service');
const { notifyNewMessage } = require('../services/notification.service');
const User = require('../models/User.model');

const setupChatSocket = (io, socket, userSocketMap) => {
  socket.on('join_chat', (chatId) => {
    socket.join(`chat:${chatId}`);
  });

  socket.on('send_message', async ({ chatId, content, type = 'text', fileUrl = '' }) => {
    try {
      const message = await sendMessage(chatId, socket.user._id, { content, type, fileUrl });
      io.to(`chat:${chatId}`).emit('receive_message', message);

      const { Chat } = require('../models/Chat.model');
      const chat = await require('../models/Chat.model').findById(chatId);
      if (chat) {
        const recipients = chat.participants.filter((p) => p.toString() !== socket.user._id.toString());
        for (const recipientId of recipients) {
          const recipientSocketId = userSocketMap.get(recipientId.toString());
          if (recipientSocketId) {
            io.to(recipientSocketId).emit('receive_message', message);
          }
          const recipient = await User.findById(recipientId);
          if (recipient?.telegramChatId) {
            notifyNewMessage(recipient.telegramChatId, socket.user.fullName).catch(console.error);
          }
        }
      }
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  socket.on('typing', ({ chatId }) => {
    socket.to(`chat:${chatId}`).emit('typing', {
      chatId,
      userId: socket.user._id,
      userName: socket.user.fullName,
    });
  });

  socket.on('stop_typing', ({ chatId }) => {
    socket.to(`chat:${chatId}`).emit('stop_typing', { chatId, userId: socket.user._id });
  });

  socket.on('mark_read', async ({ chatId }) => {
    try {
      await markAsRead(chatId, socket.user._id);
      socket.to(`chat:${chatId}`).emit('messages_read', { chatId, userId: socket.user._id });
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  socket.on('webrtc_offer', ({ roomId, offer, targetUserId }) => {
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('webrtc_offer', { roomId, offer, fromUserId: socket.user._id });
    }
  });

  socket.on('webrtc_answer', ({ roomId, answer, targetUserId }) => {
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('webrtc_answer', { roomId, answer, fromUserId: socket.user._id });
    }
  });

  socket.on('webrtc_ice_candidate', ({ roomId, candidate, targetUserId }) => {
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('webrtc_ice_candidate', { roomId, candidate, fromUserId: socket.user._id });
    }
  });

  socket.on('call_ended', ({ roomId, targetUserId }) => {
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('call_ended', { roomId });
    }
  });
};

module.exports = { setupChatSocket };
