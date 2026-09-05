const { v4: uuidv4 } = require('uuid');
const Appointment = require('../models/Appointment.model');
const Doctor = require('../models/Doctor.model');
const Review = require('../models/Review.model');
const { sendEmail, appointmentConfirmationEmail } = require('../utils/email.utils');
const User = require('../models/User.model');

const bookAppointment = async (patientId, { doctorId, date, timeSlot, type, symptoms, notes }) => {
  const doctor = await Doctor.findOne({ userId: doctorId });
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };
  // verification is handled at admin level; all registered doctors can accept appointments

  const fee = type === 'video' ? doctor.consultationFee.video : doctor.consultationFee.inPerson;

  const existing = await Appointment.findOne({
    doctorId,
    date: new Date(date),
    'timeSlot.startTime': timeSlot.startTime,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (existing) throw { statusCode: 409, message: 'Time slot already booked' };

  const videoRoomId = type === 'video' ? uuidv4() : '';

  const appointment = await Appointment.create({
    patientId,
    doctorId,
    date: new Date(date),
    timeSlot,
    type,
    symptoms: symptoms || '',
    notes: notes || '',
    fee,
    videoRoomId,
  });

  const [patientUser, doctorUser] = await Promise.all([
    User.findById(patientId),
    User.findById(doctorId),
  ]);

  if (patientUser?.email) {
    const emailContent = appointmentConfirmationEmail(
      patientUser.fullName,
      doctorUser.fullName,
      date,
      timeSlot.startTime,
      type
    );
    sendEmail({ to: patientUser.email, ...emailContent }).catch(console.error);
  }

  return Appointment.findById(appointment._id)
    .populate('patientId', 'fullName email avatar')
    .populate('doctorId', 'fullName email avatar');
};

const getAppointments = async (userId, role, filters = {}) => {
  const query = role === 'patient' ? { patientId: userId } : { doctorId: userId };
  if (filters.status) query.status = filters.status;
  if (filters.type) query.type = filters.type;

  return Appointment.find(query)
    .populate('patientId', 'fullName email avatar')
    .populate('doctorId', 'fullName email avatar')
    .sort({ date: -1 });
};

const getAppointmentById = async (appointmentId, userId) => {
  const appointment = await Appointment.findById(appointmentId)
    .populate('patientId', 'fullName email avatar phone')
    .populate('doctorId', 'fullName email avatar')
    .populate('prescriptionId');

  if (!appointment) throw { statusCode: 404, message: 'Appointment not found' };
  const isParticipant = appointment.patientId._id.toString() === userId.toString() ||
    appointment.doctorId._id.toString() === userId.toString();
  if (!isParticipant) throw { statusCode: 403, message: 'Access denied' };

  return appointment;
};

const confirmAppointment = async (appointmentId, doctorId) => {
  const appointment = await Appointment.findOneAndUpdate(
    { _id: appointmentId, doctorId, status: 'pending' },
    { status: 'confirmed' },
    { new: true }
  );
  if (!appointment) throw { statusCode: 404, message: 'Appointment not found or cannot be confirmed' };
  return appointment;
};

const completeAppointment = async (appointmentId, doctorId, doctorNotes) => {
  const appointment = await Appointment.findOneAndUpdate(
    { _id: appointmentId, doctorId, status: 'confirmed' },
    { status: 'completed', doctorNotes: doctorNotes || '' },
    { new: true }
  );
  if (!appointment) throw { statusCode: 404, message: 'Appointment not found or cannot be completed' };
  return appointment;
};

const cancelAppointment = async (appointmentId, userId, role, reason) => {
  const query = role === 'patient'
    ? { _id: appointmentId, patientId: userId, status: { $in: ['pending', 'confirmed'] } }
    : { _id: appointmentId, doctorId: userId, status: { $in: ['pending', 'confirmed'] } };

  const appointment = await Appointment.findOneAndUpdate(
    query,
    { status: 'cancelled', cancelledBy: role, cancelReason: reason || '' },
    { new: true }
  );
  if (!appointment) throw { statusCode: 404, message: 'Appointment not found or cannot be cancelled' };
  return appointment;
};

const leaveReview = async (appointmentId, patientId, { rating, comment }) => {
  const appointment = await Appointment.findOne({ _id: appointmentId, patientId, status: 'completed' });
  if (!appointment) throw { statusCode: 404, message: 'Completed appointment not found' };

  const existing = await Review.findOne({ appointmentId });
  if (existing) throw { statusCode: 409, message: 'Review already submitted' };

  const review = await Review.create({
    doctorId: appointment.doctorId,
    patientId,
    appointmentId,
    rating,
    comment: comment || '',
  });

  const reviews = await Review.aggregate([
    { $match: { doctorId: appointment.doctorId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (reviews.length) {
    await Doctor.findOneAndUpdate(
      { userId: appointment.doctorId },
      { rating: Math.round(reviews[0].avg * 10) / 10, totalReviews: reviews[0].count }
    );
  }

  return review;
};

module.exports = {
  bookAppointment, getAppointments, getAppointmentById,
  confirmAppointment, completeAppointment, cancelAppointment, leaveReview,
};
