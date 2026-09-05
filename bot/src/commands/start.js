const { mainMenuKeyboard } = require('../keyboards/inline.keyboards');

const sessions = new Map();

const handleStart = (bot) => {
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    sessions.delete(chatId);

    bot.sendMessage(chatId,
      `👋 Welcome to *MediConnect Bot*!\n\nI can help you:\n` +
      `• 📅 View your appointments\n` +
      `• 🚨 Send SOS emergency requests\n` +
      `• 📋 See active SOS requests (doctors)\n` +
      `• 🔔 Receive notifications\n\n` +
      `To get started, please link your account:\n` +
      `Send: /link your@email.com yourpassword`,
      { parse_mode: 'Markdown', ...mainMenuKeyboard }
    );
  });

  bot.onText(/\/link (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const parts = match[1].trim().split(' ');
    if (parts.length < 2) {
      return bot.sendMessage(chatId, '❌ Usage: /link email@example.com yourpassword');
    }
    const [email, password] = parts;
    const { linkAccount } = require('../services/api.service');

    bot.sendMessage(chatId, '🔗 Linking your account...');

    const result = await linkAccount(chatId.toString(), email, password);
    if (result.success) {
      sessions.set(chatId, { token: result.accessToken, user: result.user });
      bot.sendMessage(chatId,
        `✅ Account linked successfully!\n\nWelcome, *${result.user.fullName}*! (${result.user.role})\n\nUse the menu below to get started.`,
        { parse_mode: 'Markdown', ...mainMenuKeyboard }
      );
    } else {
      bot.sendMessage(chatId, `❌ Link failed: ${result.message}\n\nTry again with /link email password`);
    }
  });

  return sessions;
};

module.exports = { handleStart };
