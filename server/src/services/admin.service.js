const User = require('../models/User.model');
const Doctor = require('../models/Doctor.model');
const Patient = require('../models/Patient.model');
const Appointment = require('../models/Appointment.model');
const Payment = require('../models/Payment.model');
const SOSRequest = require('../models/SOSRequest.model');

const getPendingDoctors = async () => {
  const pendingDoctors = await Doctor.find({ isVerifiedDoctor: false })
    .populate('userId', 'fullName email avatar createdAt');
  return pendingDoctors;
};

const verifyDoctor = async (doctorId, approved) => {
  const doctor = await Doctor.findByIdAndUpdate(
    doctorId,
    { isVerifiedDoctor: approved },
    { new: true }
  ).populate('userId', 'fullName email');
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };
  return doctor;
};

const getAllUsers = async ({ role, page = 1, limit = 20 }) => {
  const query = role ? { role } : {};
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(query).select('-password').skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  return { users, total };
};

const deleteUser = async (userId) => {
  const user = await User.findByIdAndDelete(userId);
  if (!user) throw { statusCode: 404, message: 'User not found' };

  if (user.role === 'doctor') await Doctor.findOneAndDelete({ userId });
  else if (user.role === 'patient') await Patient.findOneAndDelete({ userId });

  return user;
};

const getPlatformAnalytics = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalUsers, totalDoctors, totalPatients, verifiedDoctors,
    totalAppointments, monthlyAppointments, totalRevenue, sosRequests,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'doctor' }),
    User.countDocuments({ role: 'patient' }),
    Doctor.countDocuments({ isVerifiedDoctor: true }),
    Appointment.countDocuments(),
    Appointment.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    SOSRequest.countDocuments(),
  ]);

  const monthlyRevenue = await Payment.aggregate([
    { $match: { status: 'completed', createdAt: { $gte: startOfMonth } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  return {
    users: { total: totalUsers, doctors: totalDoctors, patients: totalPatients, verifiedDoctors },
    appointments: { total: totalAppointments, thisMonth: monthlyAppointments },
    revenue: { total: totalRevenue[0]?.total || 0, thisMonth: monthlyRevenue[0]?.total || 0 },
    sos: { total: sosRequests },
  };
};

module.exports = { getPendingDoctors, verifyDoctor, getAllUsers, deleteUser, getPlatformAnalytics };
