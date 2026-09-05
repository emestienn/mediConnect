const { NODE_ENV } = require('../config/env');

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(status).json({
    success: false,
    data: null,
    message,
    error: NODE_ENV === 'development' ? err.stack : undefined,
  });
};

const notFound = (req, res) => {
  res.status(404).json({ success: false, data: null, message: `Route ${req.originalUrl} not found` });
};

module.exports = { errorHandler, notFound };
