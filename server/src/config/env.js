const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

module.exports = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect',
  JWT_SECRET: process.env.JWT_SECRET || 'mediconnect_jwt_secret_change_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'mediconnect_refresh_secret',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: process.env.SMTP_PORT || 587,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  CLICK_MERCHANT_ID: process.env.CLICK_MERCHANT_ID,
  CLICK_SECRET_KEY: process.env.CLICK_SECRET_KEY,
  PAYME_MERCHANT_ID: process.env.PAYME_MERCHANT_ID,
  PAYME_SECRET_KEY: process.env.PAYME_SECRET_KEY,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  // RENDER_EXTERNAL_URL is auto-injected by Render on every web service —
  // no manual config needed there. SERVER_URL is only for overriding on
  // other hosts.
  SERVER_URL: process.env.SERVER_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 5000}`,
  NODE_ENV: process.env.NODE_ENV || 'development',
};
