const { CLIENT_URL, NODE_ENV } = require('./env');

// Origins are always scheme://host[:port] with no trailing slash — strip one
// if a URL was pasted with it, so a stray "/" in CLIENT_URL doesn't silently
// break CORS.
const stripTrailingSlash = (url) => url.replace(/\/+$/, '');

const allowedOrigins = CLIENT_URL.split(',')
  .map((o) => stripTrailingSlash(o.trim()))
  .filter(Boolean);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(stripTrailingSlash(origin))) return true;
  if (NODE_ENV === 'development' && /^http:\/\/localhost:\d+$/.test(origin)) return true;
  return false;
};

module.exports = { isOriginAllowed };
