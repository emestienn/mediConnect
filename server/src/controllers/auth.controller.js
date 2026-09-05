const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response.utils');

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 'Registration successful', 201);
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    sendSuccess(res, result, 'Login successful');
  } catch (err) { next(err); }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user._id);
    sendSuccess(res, null, 'Logged out successfully');
  } catch (err) { next(err); }
};

const getMe = async (req, res) => {
  sendSuccess(res, { user: req.user }, 'User retrieved');
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendError(res, 'Refresh token required', 400);
    const result = await authService.refreshAccessToken(refreshToken);
    sendSuccess(res, result, 'Token refreshed');
  } catch (err) { next(err); }
};

const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPassword(req.body.email);
    sendSuccess(res, null, 'Reset email sent if account exists');
  } catch (err) { next(err); }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    sendSuccess(res, null, 'Password reset successfully');
  } catch (err) { next(err); }
};

module.exports = { register, login, logout, getMe, refreshToken, forgotPassword, resetPassword };
