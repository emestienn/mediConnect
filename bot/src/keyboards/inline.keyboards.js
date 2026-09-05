const mainMenuKeyboard = {
  reply_markup: {
    keyboard: [
      [{ text: '📅 My Appointments' }, { text: '🚨 SOS Emergency' }],
      [{ text: '📋 SOS Requests' }, { text: '📅 Today\'s Schedule' }],
      [{ text: '❓ Help' }],
    ],
    resize_keyboard: true,
  },
};

const urgencyKeyboard = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '🟡 Moderate', callback_data: 'sos_moderate' }],
      [{ text: '🟠 Severe', callback_data: 'sos_severe' }],
      [{ text: '🔴 Critical', callback_data: 'sos_critical' }],
      [{ text: '❌ Cancel', callback_data: 'sos_cancel' }],
    ],
  },
};

const sosActionKeyboard = (sosId) => ({
  reply_markup: {
    inline_keyboard: [
      [{ text: '✅ Accept SOS', callback_data: `accept_sos_${sosId}` }],
      [{ text: '❌ Decline', callback_data: `decline_sos_${sosId}` }],
    ],
  },
});

module.exports = { mainMenuKeyboard, urgencyKeyboard, sosActionKeyboard };
