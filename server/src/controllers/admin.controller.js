const adminService = require('../services/admin.service');
const { sendSuccess, sendPaginated } = require('../utils/response.utils');

const getPendingDoctors = async (req, res, next) => {
  try {
    const doctors = await adminService.getPendingDoctors();
    sendSuccess(res, doctors);
  } catch (err) { next(err); }
};

const verifyDoctor = async (req, res, next) => {
  try {
    const { approved } = req.body;
    const doctor = await adminService.verifyDoctor(req.params.id, approved !== false);
    sendSuccess(res, doctor, approved !== false ? 'Doctor verified' : 'Doctor rejected');
  } catch (err) { next(err); }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const { users, total } = await adminService.getAllUsers({ role, page, limit });
    sendPaginated(res, users, total, page, limit);
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    await adminService.deleteUser(req.params.id);
    sendSuccess(res, null, 'User deleted');
  } catch (err) { next(err); }
};

const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await adminService.getPlatformAnalytics();
    sendSuccess(res, analytics);
  } catch (err) { next(err); }
};

module.exports = { getPendingDoctors, verifyDoctor, getAllUsers, deleteUser, getAnalytics };
