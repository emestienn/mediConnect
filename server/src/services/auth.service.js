const crypto = require('crypto');
const User = require('../models/User.model');
const Doctor = require('../models/Doctor.model');
const Patient = require('../models/Patient.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.utils');
const { sendEmail, passwordResetEmail } = require('../utils/email.utils');
const { CLIENT_URL } = require('../config/env');

const register = async ({ email, password, fullName, role, phone, specialty }) => {
  const existing = await User.findOne({ email });
  if (existing) throw { statusCode: 409, message: 'Email already registered' };

  const user = await User.create({ email, password, fullName, role, phone: phone || '' });

  if (role === 'doctor') {
    if (!specialty) throw { statusCode: 400, message: 'Specialty required for doctor registration' };
    await Doctor.create({ userId: user._id, specialty, isVerifiedDoctor: true });
  } else if (role === 'patient') {
    await Patient.create({ userId: user._id });
  }

  const accessToken = generateAccessToken({ id: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id });
  user.refreshToken = refreshToken;
  await user.save();

  return { user, accessToken, refreshToken };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) throw { statusCode: 401, message: 'Invalid credentials' };

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw { statusCode: 401, message: 'Invalid credentials' };

  const accessToken = generateAccessToken({ id: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id });
  user.refreshToken = refreshToken;
  await user.save();

  return { user, accessToken, refreshToken };
};

const refreshAccessToken = async (token) => {
  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.id);
  if (!user || user.refreshToken !== token) throw { statusCode: 401, message: 'Invalid refresh token' };

  const accessToken = generateAccessToken({ id: user._id, role: user.role });
  const newRefreshToken = generateRefreshToken({ id: user._id });
  user.refreshToken = newRefreshToken;
  await user.save();

  return { accessToken, refreshToken: newRefreshToken };
};

const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) throw { statusCode: 404, message: 'No account with that email' };

  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = token;
  user.resetPasswordExpires = Date.now() + 3600000;
  await user.save();

  const resetUrl = `${CLIENT_URL}/reset-password?token=${token}`;
  const emailContent = passwordResetEmail(user.fullName, resetUrl);
  await sendEmail({ to: user.email, ...emailContent });
};

const resetPassword = async (token, newPassword) => {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  });
  if (!user) throw { statusCode: 400, message: 'Invalid or expired reset token' };

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
};

module.exports = { register, login, refreshAccessToken, logout, forgotPassword, resetPassword };
