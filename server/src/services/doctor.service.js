const Doctor = require('../models/Doctor.model');
const User = require('../models/User.model');
const Appointment = require('../models/Appointment.model');
const Review = require('../models/Review.model');
const Payment = require('../models/Payment.model');

const getDoctors = async ({ specialty, city, country, language, type, minRating, maxFee, page = 1, limit = 12 }) => {
  const doctorFilter = {};
  if (specialty) doctorFilter.specialty = new RegExp(specialty, 'i');
  if (city) doctorFilter.city = new RegExp(city, 'i');
  if (country) doctorFilter.country = new RegExp(country, 'i');
  if (language) doctorFilter.languages = { $in: [new RegExp(language, 'i')] };
  if (type) doctorFilter.consultationType = { $in: [type] };
  if (minRating) doctorFilter.rating = { $gte: parseFloat(minRating) };
  if (maxFee) doctorFilter['consultationFee.video'] = { $lte: parseFloat(maxFee) };

  const skip = (page - 1) * limit;
  const [doctors, total] = await Promise.all([
    Doctor.find(doctorFilter).populate('userId', '-password').sort({ rating: -1 }).skip(skip).limit(parseInt(limit)),
    Doctor.countDocuments(doctorFilter),
  ]);

  return { doctors, total };
};

const getDoctorById = async (doctorId) => {
  const doctor = await Doctor.findById(doctorId).populate('userId', '-password');
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };

  const reviews = await Review.find({ doctorId: doctor.userId })
    .populate('patientId', 'fullName avatar')
    .sort({ createdAt: -1 })
    .limit(10);

  return { doctor, reviews };
};

const getAvailableSlots = async (doctorId, date) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };

  const queryDate = new Date(date);
  const dayOfWeek = queryDate.getDay();
  const daySchedule = doctor.workingHours.find((wh) => wh.day === dayOfWeek);
  if (!daySchedule) return [];

  const isVacation = doctor.vacationDates.some((vd) => {
    const d = new Date(vd);
    return d.toDateString() === queryDate.toDateString();
  });
  if (isVacation) return [];

  const booked = await Appointment.find({
    doctorId: doctor.userId,
    date: {
      $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
      $lt: new Date(queryDate.setHours(23, 59, 59, 999)),
    },
    status: { $in: ['pending', 'confirmed'] },
  });

  const bookedTimes = booked.map((a) => a.timeSlot.startTime);

  return daySchedule.slots
    .filter((slot) => !bookedTimes.includes(slot.startTime))
    .map((slot) => ({ startTime: slot.startTime, endTime: slot.endTime }));
};

const updateProfile = async (userId, updates) => {
  const doctor = await Doctor.findOne({ userId });
  if (!doctor) throw { statusCode: 404, message: 'Doctor profile not found' };

  const userFields = ['fullName', 'phone', 'avatar', 'country', 'city'];
  const userUpdates = {};
  const doctorUpdates = {};

  Object.keys(updates).forEach((key) => {
    if (userFields.includes(key)) userUpdates[key] = updates[key];
    else doctorUpdates[key] = updates[key];
  });

  if (Object.keys(userUpdates).length) await User.findByIdAndUpdate(userId, userUpdates);
  if (Object.keys(doctorUpdates).length) {
    Object.assign(doctor, doctorUpdates);
    await doctor.save();
  }

  return Doctor.findOne({ userId }).populate('userId', '-password');
};

const updateSchedule = async (userId, workingHours, vacationDates) => {
  const doctor = await Doctor.findOneAndUpdate(
    { userId },
    { workingHours, vacationDates },
    { new: true }
  );
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };
  return doctor;
};

const toggleSosStatus = async (userId, isAvailableForSOS) => {
  const doctor = await Doctor.findOneAndUpdate(
    { userId },
    { isAvailableForSOS },
    { new: true }
  );
  return doctor;
};

const getDoctorAnalytics = async (userId) => {
  const doctor = await Doctor.findOne({ userId });
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [total, thisMonth, completed, pending, totalReviews, avgRating] = await Promise.all([
    Appointment.countDocuments({ doctorId: userId }),
    Appointment.countDocuments({ doctorId: userId, createdAt: { $gte: startOfMonth } }),
    Appointment.countDocuments({ doctorId: userId, status: 'completed' }),
    Appointment.countDocuments({ doctorId: userId, status: 'pending' }),
    Review.countDocuments({ doctorId: userId }),
    Review.aggregate([{ $match: { doctorId: userId } }, { $group: { _id: null, avg: { $avg: '$rating' } } }]),
  ]);

  const monthlyPayments = await Payment.aggregate([
    { $match: { doctorId: userId, status: 'completed', createdAt: { $gte: startOfMonth } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  return {
    appointments: { total, thisMonth, completed, pending },
    earnings: {
      total: doctor.earnings.total,
      thisMonth: monthlyPayments[0]?.total || 0,
    },
    reviews: { total: totalReviews, avgRating: avgRating[0]?.avg || 0 },
  };
};

module.exports = { getDoctors, getDoctorById, getAvailableSlots, updateProfile, updateSchedule, toggleSosStatus, getDoctorAnalytics };
