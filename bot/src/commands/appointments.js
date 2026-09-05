const { getAppointments } = require('../services/api.service');

const handleAppointments = (bot, sessions) => {
  const showAppointments = async (chatId) => {
    const session = sessions.get(chatId);
    if (!session) {
      return bot.sendMessage(chatId, '❌ Please link your account first using /link email password');
    }

    bot.sendMessage(chatId, '⏳ Loading your appointments...');

    const appointments = await getAppointments(session.token);
    const upcoming = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));

    if (upcoming.length === 0) {
      return bot.sendMessage(chatId, '📅 You have no upcoming appointments.\n\nBook one at mediconnect.app');
    }

    let message = '📅 *Your Upcoming Appointments:*\n\n';
    upcoming.forEach((apt, i) => {
      const date = new Date(apt.date);
      message += `${i + 1}. Dr. ${apt.doctorId?.fullName}\n`;
      message += `   📅 ${date.toLocaleDateString()}\n`;
      message += `   ⏰ ${apt.timeSlot?.startTime}\n`;
      message += `   📍 ${apt.type === 'video' ? 'Video Call' : 'In-Person'}\n`;
      message += `   Status: ${apt.status.toUpperCase()}\n\n`;
    });

    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  };

  bot.onText(/\/appointments/, (msg) => showAppointments(msg.chat.id));
  bot.on('message', (msg) => {
    if (msg.text === '📅 My Appointments') showAppointments(msg.chat.id);
  });
};

module.exports = { handleAppointments };
