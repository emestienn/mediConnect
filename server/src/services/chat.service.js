const Chat = require('../models/Chat.model');
const Message = require('../models/Message.model');

const getOrCreateChat = async (userId1, userId2, appointmentId = null) => {
  let chat = await Chat.findOne({ participants: { $all: [userId1, userId2] } });
  if (!chat) {
    chat = await Chat.create({
      participants: [userId1, userId2],
      appointmentId,
    });
  }
  return chat;
};

const getUserChats = async (userId) => {
  return Chat.find({ participants: userId })
    .populate('participants', 'fullName avatar role')
    .sort({ updatedAt: -1 });
};

const getChatMessages = async (chatId, userId, { page = 1, limit = 50 }) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId });
  if (!chat) throw { statusCode: 403, message: 'Access denied' };

  const skip = (page - 1) * limit;
  const [messages, total] = await Promise.all([
    Message.find({ chatId })
      .populate('senderId', 'fullName avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Message.countDocuments({ chatId }),
  ]);

  return { messages: messages.reverse(), total, chat };
};

const sendMessage = async (chatId, senderId, { content, type = 'text', fileUrl = '' }) => {
  const chat = await Chat.findOne({ _id: chatId, participants: senderId });
  if (!chat) throw { statusCode: 403, message: 'Access denied' };

  const message = await Message.create({ chatId, senderId, content, type, fileUrl });

  chat.lastMessage = { content, senderId, sentAt: new Date() };
  const otherParticipants = chat.participants.filter((p) => p.toString() !== senderId.toString());
  otherParticipants.forEach((p) => {
    const count = chat.unreadCount.get(p.toString()) || 0;
    chat.unreadCount.set(p.toString(), count + 1);
  });
  await chat.save();

  return Message.findById(message._id).populate('senderId', 'fullName avatar');
};

const markAsRead = async (chatId, userId) => {
  await Chat.findOneAndUpdate(
    { _id: chatId, participants: userId },
    { $set: { [`unreadCount.${userId}`]: 0 } }
  );
  await Message.updateMany(
    { chatId, senderId: { $ne: userId }, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

module.exports = { getOrCreateChat, getUserChats, getChatMessages, sendMessage, markAsRead };
