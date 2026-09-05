const chatService = require('../services/chat.service');
const { sendSuccess } = require('../utils/response.utils');
const { getFileUrl } = require('../utils/file.utils');

const getChats = async (req, res, next) => {
  try {
    const chats = await chatService.getUserChats(req.user._id);
    sendSuccess(res, chats);
  } catch (err) { next(err); }
};

const getMessages = async (req, res, next) => {
  try {
    const result = await chatService.getChatMessages(req.params.chatId, req.user._id, req.query);
    sendSuccess(res, result);
  } catch (err) { next(err); }
};

const sendMessage = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.fileUrl = getFileUrl(req.file);
      req.body.type = req.file.mimetype.startsWith('image/') ? 'image' : 'file';
      req.body.content = req.file.originalname;
    }
    const message = await chatService.sendMessage(req.params.chatId, req.user._id, req.body);
    sendSuccess(res, message, 'Message sent', 201);
  } catch (err) { next(err); }
};

const markRead = async (req, res, next) => {
  try {
    await chatService.markAsRead(req.params.chatId, req.user._id);
    sendSuccess(res, null, 'Marked as read');
  } catch (err) { next(err); }
};

const initChat = async (req, res, next) => {
  try {
    const chat = await chatService.getOrCreateChat(req.user._id, req.params.userId, req.body.appointmentId);
    sendSuccess(res, chat);
  } catch (err) { next(err); }
};

module.exports = { getChats, getMessages, sendMessage, markRead, initChat };
