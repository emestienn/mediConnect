const { v4: uuidv4 } = require('uuid');
const SOSRequest = require('../models/SOSRequest.model');
const Doctor = require('../models/Doctor.model');
const User = require('../models/User.model');

const createSOSRequest = async (patientId, { symptoms, urgencyLevel, country, city }) => {
  const sosRequest = await SOSRequest.create({
    patientId,
    symptoms,
    urgencyLevel,
    location: { country, city },
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const availableDoctors = await Doctor.find({
    isAvailableForSOS: true,
    isVerifiedDoctor: true,
    $or: [{ city: new RegExp(city, 'i') }, { country: new RegExp(country, 'i') }],
  }).populate('userId', '_id');

  const doctorUserIds = availableDoctors.map((d) => d.userId._id);
  await SOSRequest.findByIdAndUpdate(sosRequest._id, { notifiedDoctors: availableDoctors.map((d) => d._id) });

  return { sosRequest, doctorUserIds };
};

const acceptSOS = async (sosId, doctorUserId) => {
  const doctor = await Doctor.findOne({ userId: doctorUserId });
  if (!doctor) throw { statusCode: 404, message: 'Doctor profile not found' };

  const sos = await SOSRequest.findOneAndUpdate(
    { _id: sosId, status: 'pending' },
    {
      status: 'accepted',
      acceptedBy: doctor._id,
      acceptedAt: new Date(),
      videoRoomId: uuidv4(),
    },
    { new: true }
  ).populate('patientId', 'fullName email avatar');

  if (!sos) throw { statusCode: 409, message: 'SOS request already accepted or expired' };
  return sos;
};

const completeSOS = async (sosId, doctorUserId) => {
  const doctor = await Doctor.findOne({ userId: doctorUserId });
  const sos = await SOSRequest.findOneAndUpdate(
    { _id: sosId, acceptedBy: doctor._id, status: 'accepted' },
    { status: 'completed', completedAt: new Date() },
    { new: true }
  );
  if (!sos) throw { statusCode: 404, message: 'SOS request not found' };
  return sos;
};

const getActiveSOSRequests = async (doctorUserId) => {
  const doctor = await Doctor.findOne({ userId: doctorUserId });
  if (!doctor) throw { statusCode: 404, message: 'Doctor not found' };

  return SOSRequest.find({ status: 'pending', notifiedDoctors: doctor._id })
    .populate('patientId', 'fullName avatar')
    .sort({ createdAt: -1 });
};

const getSOSHistory = async (userId, role) => {
  let query = {};
  if (role === 'patient') query = { patientId: userId };
  else {
    const doctor = await Doctor.findOne({ userId });
    query = { acceptedBy: doctor?._id };
  }
  return SOSRequest.find(query).populate('patientId', 'fullName').sort({ createdAt: -1 });
};

module.exports = { createSOSRequest, acceptSOS, completeSOS, getActiveSOSRequests, getSOSHistory };
