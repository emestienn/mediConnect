const { createSOS, getSOSRequests } = require('../services/api.service');
const { urgencyKeyboard } = require('../keyboards/inline.keyboards');

const pendingSOS = new Map();

const handleSOS = (bot, sessions) => {
  const initSOS = (chatId) => {
    const session = sessions.get(chatId);
    if (!session) {
      return bot.sendMessage(chatId, '❌ Please link your account first using /link email password');
    }

    bot.sendMessage(chatId, '🚨 *SOS Emergency*\n\nPlease describe your emergency in a few words:',
      { parse_mode: 'Markdown' });
    pendingSOS.set(chatId, { step: 'symptoms' });
  };

  const initSOSRequests = async (chatId) => {
    const session = sessions.get(chatId);
    if (!session) return bot.sendMessage(chatId, '❌ Please link your account first');

    const requests = await getSOSRequests(session.token);
    if (requests.length === 0) {
      return bot.sendMessage(chatId, '✅ No active SOS requests in your area.');
    }

    requests.forEach((req) => {
      bot.sendMessage(chatId,
        `🚨 *Active SOS Request*\n\n` +
        `Urgency: *${req.urgencyLevel?.toUpperCase()}*\n` +
        `Symptoms: ${req.symptoms}\n` +
        `Patient: ${req.patientId?.fullName}`,
        { parse_mode: 'Markdown' }
      );
    });
  };

  bot.onText(/\/sos/, (msg) => initSOS(msg.chat.id));
  bot.on('message', (msg) => {
    if (msg.text === '🚨 SOS Emergency') initSOS(msg.chat.id);
    if (msg.text === '📋 SOS Requests') initSOSRequests(msg.chat.id);

    const state = pendingSOS.get(msg.chat.id);
    if (state?.step === 'symptoms' && msg.text && !msg.text.startsWith('/')) {
      pendingSOS.set(msg.chat.id, { ...state, symptoms: msg.text, step: 'urgency' });
      bot.sendMessage(msg.chat.id, '🚨 Select urgency level:', urgencyKeyboard);
    }
  });

  bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;

    bot.answerCallbackQuery(query.id);

    if (data.startsWith('sos_') && data !== 'sos_cancel') {
      const urgency = data.replace('sos_', '');
      const state = pendingSOS.get(chatId);
      const session = sessions.get(chatId);

      if (!state?.symptoms || !session) {
        return bot.sendMessage(chatId, '❌ Session expired. Please try /sos again.');
      }

      bot.sendMessage(chatId, '⏳ Sending SOS request...');
      const result = await createSOS(session.token, state.symptoms, urgency);
      pendingSOS.delete(chatId);

      if (result.success) {
        bot.sendMessage(chatId,
          `✅ *SOS Request Sent!*\n\nSymptoms: ${state.symptoms}\nUrgency: ${urgency.toUpperCase()}\n\n` +
          `We are notifying available doctors. You will be alerted when a doctor accepts.`,
          { parse_mode: 'Markdown' }
        );
      } else {
        bot.sendMessage(chatId, `❌ Failed: ${result.message}`);
      }
    }

    if (data === 'sos_cancel') {
      pendingSOS.delete(chatId);
      bot.sendMessage(chatId, 'SOS request cancelled.');
    }
  });
};

module.exports = { handleSOS };
