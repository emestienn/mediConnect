const appointmentService = require('../services/appointment.service');
const { sendSuccess } = require('../utils/response.utils');

const book = async (req, res, next) => {
  try {
    const appointment = await appointmentService.bookAppointment(req.user._id, req.body);
    sendSuccess(res, appointment, 'Appointment booked', 201);
  } catch (err) { next(err); }
};

const getAll = async (req, res, next) => {
  try {
    const appointments = await appointmentService.getAppointments(req.user._id, req.user.role, req.query);
    sendSuccess(res, appointments);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const appointment = await appointmentService.getAppointmentById(req.params.id, req.user._id);
    sendSuccess(res, appointment);
  } catch (err) { next(err); }
};

const confirm = async (req, res, next) => {
  try {
    const appointment = await appointmentService.confirmAppointment(req.params.id, req.user._id);
    sendSuccess(res, appointment, 'Appointment confirmed');
  } catch (err) { next(err); }
};

const complete = async (req, res, next) => {
  try {
    const appointment = await appointmentService.completeAppointment(req.params.id, req.user._id, req.body.doctorNotes);
    sendSuccess(res, appointment, 'Appointment completed');
  } catch (err) { next(err); }
};

const cancel = async (req, res, next) => {
  try {
    const appointment = await appointmentService.cancelAppointment(req.params.id, req.user._id, req.user.role, req.body.reason);
    sendSuccess(res, appointment, 'Appointment cancelled');
  } catch (err) { next(err); }
};

const review = async (req, res, next) => {
  try {
    const r = await appointmentService.leaveReview(req.params.id, req.user._id, req.body);
    sendSuccess(res, r, 'Review submitted', 201);
  } catch (err) { next(err); }
};

module.exports = { book, getAll, getOne, confirm, complete, cancel, review };
