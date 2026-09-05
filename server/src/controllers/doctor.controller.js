const doctorService = require('../services/doctor.service');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response.utils');
const { getFileUrl } = require('../utils/file.utils');

const getDoctors = async (req, res, next) => {
  try {
    const { specialty, city, country, language, type, minRating, maxFee, page = 1, limit = 12 } = req.query;
    const { doctors, total } = await doctorService.getDoctors({ specialty, city, country, language, type, minRating, maxFee, page, limit });
    sendPaginated(res, doctors, total, page, limit);
  } catch (err) { next(err); }
};

const getDoctorById = async (req, res, next) => {
  try {
    const result = await doctorService.getDoctorById(req.params.id);
    sendSuccess(res, result);
  } catch (err) { next(err); }
};

const getAvailableSlots = async (req, res, next) => {
  try {
    const slots = await doctorService.getAvailableSlots(req.params.id, req.query.date);
    sendSuccess(res, slots);
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    if (req.file) req.body.avatar = getFileUrl(req.file);
    const doctor = await doctorService.updateProfile(req.user._id, req.body);
    sendSuccess(res, doctor, 'Profile updated');
  } catch (err) { next(err); }
};

const updateSchedule = async (req, res, next) => {
  try {
    const { workingHours, vacationDates } = req.body;
    const doctor = await doctorService.updateSchedule(req.user._id, workingHours, vacationDates);
    sendSuccess(res, doctor, 'Schedule updated');
  } catch (err) { next(err); }
};

const toggleSosStatus = async (req, res, next) => {
  try {
    const { isAvailableForSOS } = req.body;
    const doctor = await doctorService.toggleSosStatus(req.user._id, isAvailableForSOS);
    sendSuccess(res, doctor, 'SOS status updated');
  } catch (err) { next(err); }
};

const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await doctorService.getDoctorAnalytics(req.user._id);
    sendSuccess(res, analytics);
  } catch (err) { next(err); }
};

module.exports = { getDoctors, getDoctorById, getAvailableSlots, updateProfile, updateSchedule, toggleSosStatus, getAnalytics };
