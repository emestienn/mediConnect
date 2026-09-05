require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const { handleStart } = require('./commands/start');
const { handleAppointments } = require('./commands/appointments');
const { handleSOS } = require('./commands/sos');
const { handleHelp } = require('./commands/help');

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error('TELEGRAM_BOT_TOKEN is required');
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });
console.log('MediConnect Telegram Bot started...');

const sessions = handleStart(bot);
handleAppointments(bot, sessions);
handleSOS(bot, sessions);
handleHelp(bot);

bot.on('polling_error', (err) => console.error('Polling error:', err.message));

bot.on('message', (msg) => {
  if (msg.text?.startsWith('/') && !['/start', '/link', '/appointments', '/sos', '/help'].some((cmd) => msg.text.startsWith(cmd))) {
    bot.sendMessage(msg.chat.id, 'Unknown command. Use /help for available commands.');
  }
});

process.on('SIGINT', () => {
  bot.stopPolling();
  console.log('Bot stopped.');
  process.exit(0);
});
