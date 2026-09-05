const sendSuccess = (res, data = null, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, data, message });

const sendError = (res, message = 'Server error', statusCode = 500, error = null) =>
  res.status(statusCode).json({ success: false, data: null, message, error });

const sendPaginated = (res, data, total, page, limit, message = 'Success') =>
  res.status(200).json({
    success: true,
    data,
    message,
    pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
  });

module.exports = { sendSuccess, sendError, sendPaginated };
