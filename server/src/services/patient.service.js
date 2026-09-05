const Patient = require('../models/Patient.model');
const User = require('../models/User.model');
const Appointment = require('../models/Appointment.model');
const Prescription = require('../models/Prescription.model');

const getProfile = async (userId) => {
  const [user, patient] = await Promise.all([
    User.findById(userId).select('-password'),
    Patient.findOne({ userId }),
  ]);
  if (!patient) throw { statusCode: 404, message: 'Patient profile not found' };
  return { user, patient };
};

const updateProfile = async (userId, updates) => {
  const userFields = ['fullName', 'phone', 'avatar', 'country', 'city'];
  const patientFields = ['dateOfBirth', 'gender', 'bloodType', 'allergies', 'chronicConditions', 'currentMedications', 'emergencyContact'];

  const userUpdates = {};
  const patientUpdates = {};

  Object.keys(updates).forEach((key) => {
    if (userFields.includes(key)) userUpdates[key] = updates[key];
    else if (patientFields.includes(key)) patientUpdates[key] = updates[key];
  });

  const [user, patient] = await Promise.all([
    Object.keys(userUpdates).length ? User.findByIdAndUpdate(userId, userUpdates, { new: true }).select('-password') : User.findById(userId).select('-password'),
    Object.keys(patientUpdates).length ? Patient.findOneAndUpdate({ userId }, patientUpdates, { new: true }) : Patient.findOne({ userId }),
  ]);

  return { user, patient };
};

const addDocument = async (userId, doc) => {
  const patient = await Patient.findOneAndUpdate(
    { userId },
    { $push: { documents: doc } },
    { new: true }
  );
  return patient;
};

const getHealthRecord = async (userId) => {
  const [patient, prescriptions, appointments] = await Promise.all([
    Patient.findOne({ userId }),
    Prescription.find({ patientId: userId }).populate('doctorId', 'fullName').sort({ createdAt: -1 }).limit(10),
    Appointment.find({ patientId: userId, status: 'completed' }).populate('doctorId', 'fullName').sort({ date: -1 }).limit(5),
  ]);
  return { patient, prescriptions, appointments };
};

const getPatientById = async (patientUserId) => {
  const [user, patient] = await Promise.all([
    User.findById(patientUserId).select('-password'),
    Patient.findOne({ userId: patientUserId }),
  ]);
  if (!patient) throw { statusCode: 404, message: 'Patient not found' };

  const [appointments, prescriptions] = await Promise.all([
    Appointment.find({ patientId: patientUserId }).sort({ date: -1 }).limit(10),
    Prescription.find({ patientId: patientUserId }).sort({ createdAt: -1 }).limit(5),
  ]);

  return { user, patient, appointments, prescriptions };
};

const getDoctorPatients = async (doctorUserId) => {
  const appointments = await Appointment.find({ doctorId: doctorUserId })
    .distinct('patientId');

  const patients = await User.find({ _id: { $in: appointments } }).select('-password');
  return patients;
};

module.exports = { getProfile, updateProfile, addDocument, getHealthRecord, getPatientById, getDoctorPatients };
