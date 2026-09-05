const prescriptionService = require('../services/prescription.service');
const { sendSuccess } = require('../utils/response.utils');

const create = async (req, res, next) => {
  try {
    const prescription = await prescriptionService.createPrescription(req.user._id, req.body);
    sendSuccess(res, prescription, 'Prescription created', 201);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const prescription = await prescriptionService.getPrescription(req.params.id, req.user._id);
    sendSuccess(res, prescription);
  } catch (err) { next(err); }
};

const downloadPDF = async (req, res, next) => {
  try {
    const pdfBuffer = await prescriptionService.generatePrescriptionPDF(req.params.id, req.user._id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=prescription-${req.params.id}.pdf`);
    res.send(pdfBuffer);
  } catch (err) { next(err); }
};

module.exports = { create, getOne, downloadPDF };
