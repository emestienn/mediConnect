const TelegramBot = require('node-telegram-bot-api');
const { TELEGRAM_BOT_TOKEN } = require('../config/env');

let bot = null;

const getBot = () => {
  if (!bot && TELEGRAM_BOT_TOKEN) {
    bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false });
  }
  return bot;
};

const sendTelegramMessage = async (chatId, message) => {
  const b = getBot();
  if (!b || !chatId) return;
  try {
    await b.sendMessage(chatId, message, { parse_mode: 'HTML' });
  } catch (err) {
    console.error('Telegram notification error:', err.message);
  }
};

const notifyAppointmentBooked = (telegramChatId, doctorName, date, time) =>
  sendTelegramMessage(
    telegramChatId,
    `✅ <b>Appointment Confirmed</b>\n\nDr. ${doctorName}\n📅 ${new Date(date).toLocaleDateString()}\n⏰ ${time}`
  );

const notifyAppointmentReminder = (telegramChatId, doctorName, time) =>
  sendTelegramMessage(
    telegramChatId,
    `⏰ <b>Appointment Reminder</b>\n\nYour appointment with Dr. ${doctorName} is in 1 hour at ${time}`
  );

const notifyNewSOSRequest = (telegramChatId, symptoms, urgencyLevel) =>
  sendTelegramMessage(
    telegramChatId,
    `🚨 <b>New SOS Request</b>\n\nUrgency: ${urgencyLevel.toUpperCase()}\nSymptoms: ${symptoms}\n\nOpen MediConnect to respond.`
  );

const notifySOSAccepted = (telegramChatId, doctorName) =>
  sendTelegramMessage(
    telegramChatId,
    `✅ <b>SOS Request Accepted</b>\n\nDr. ${doctorName} has accepted your emergency request. Please open the app to join the video call.`
  );

const notifyNewMessage = (telegramChatId, senderName) =>
  sendTelegramMessage(
    telegramChatId,
    `💬 <b>New Message</b>\n\n${senderName} sent you a message. Open MediConnect to reply.`
  );

const notifyPrescriptionReady = (telegramChatId, doctorName) =>
  sendTelegramMessage(
    telegramChatId,
    `📋 <b>Prescription Ready</b>\n\nDr. ${doctorName} has issued a prescription for you. View it in MediConnect.`
  );

module.exports = {
  sendTelegramMessage,
  notifyAppointmentBooked,
  notifyAppointmentReminder,
  notifyNewSOSRequest,
  notifySOSAccepted,
  notifyNewMessage,
  notifyPrescriptionReady,
};
