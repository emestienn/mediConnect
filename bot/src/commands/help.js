const { mainMenuKeyboard } = require('../keyboards/inline.keyboards');

const handleHelp = (bot) => {
  const helpText = `🏥 *MediConnect Bot Help*\n\n` +
    `*Commands:*\n` +
    `/start - Start the bot\n` +
    `/link email password - Link your account\n` +
    `/appointments - View upcoming appointments\n` +
    `/sos - Send emergency SOS request\n` +
    `/help - Show this help\n\n` +
    `*For Doctors:*\n` +
    `📋 SOS Requests - View active emergencies\n` +
    `📅 Today's Schedule - View your schedule\n\n` +
    `*Automatic Notifications:*\n` +
    `✅ Appointment confirmed\n` +
    `⏰ 1-hour appointment reminder\n` +
    `🚨 New SOS in your area (doctors)\n` +
    `💬 New messages\n` +
    `📋 Prescription ready\n\n` +
    `Need help? Visit mediconnect.app`;

  bot.onText(/\/help/, (msg) => {
    bot.sendMessage(msg.chat.id, helpText, { parse_mode: 'Markdown', ...mainMenuKeyboard });
  });

  bot.on('message', (msg) => {
    if (msg.text === '❓ Help') {
      bot.sendMessage(msg.chat.id, helpText, { parse_mode: 'Markdown', ...mainMenuKeyboard });
    }
  });
};

module.exports = { handleHelp };
