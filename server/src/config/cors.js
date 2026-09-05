const { CLIENT_URL, NODE_ENV } = require('./env');

const allowedOrigins = CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (NODE_ENV === 'development' && /^http:\/\/localhost:\d+$/.test(origin)) return true;
  return false;
};

module.exports = { isOriginAllowed };
