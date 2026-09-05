const patientService = require('../services/patient.service');
const { sendSuccess } = require('../utils/response.utils');
const { getFileUrl } = require('../utils/file.utils');

const getProfile = async (req, res, next) => {
  try {
    const result = await patientService.getProfile(req.user._id);
    sendSuccess(res, result);
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    if (req.file) req.body.avatar = getFileUrl(req.file);
    const result = await patientService.updateProfile(req.user._id, req.body);
    sendSuccess(res, result, 'Profile updated');
  } catch (err) { next(err); }
};

const addDocument = async (req, res, next) => {
  try {
    if (!req.file) return next({ statusCode: 400, message: 'File required' });
    const doc = { name: req.body.name || req.file.originalname, url: getFileUrl(req.file), type: req.file.mimetype };
    const patient = await patientService.addDocument(req.user._id, doc);
    sendSuccess(res, patient, 'Document uploaded', 201);
  } catch (err) { next(err); }
};

const getHealthRecord = async (req, res, next) => {
  try {
    const record = await patientService.getHealthRecord(req.user._id);
    sendSuccess(res, record);
  } catch (err) { next(err); }
};

const getPatientById = async (req, res, next) => {
  try {
    const patient = await patientService.getPatientById(req.params.id);
    sendSuccess(res, patient);
  } catch (err) { next(err); }
};

const getDoctorPatients = async (req, res, next) => {
  try {
    const patients = await patientService.getDoctorPatients(req.user._id);
    sendSuccess(res, patients);
  } catch (err) { next(err); }
};

module.exports = { getProfile, updateProfile, addDocument, getHealthRecord, getPatientById, getDoctorPatients };
