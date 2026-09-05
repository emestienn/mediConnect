const aiService = require('../services/ai.service');
const { sendSuccess } = require('../utils/response.utils');

const symptomCheck = async (req, res, next) => {
  try {
    const result = await aiService.symptomCheck(req.body);
    sendSuccess(res, result, 'Symptom check complete');
  } catch (err) { next(err); }
};

const formatNotes = async (req, res, next) => {
  try {
    const result = await aiService.formatNotes(req.body);
    sendSuccess(res, result, 'Notes formatted');
  } catch (err) { next(err); }
};

const suggestSpecialist = async (req, res, next) => {
  try {
    const result = await aiService.suggestSpecialist(req.body);
    sendSuccess(res, result, 'Specialist suggestions ready');
  } catch (err) { next(err); }
};

module.exports = { symptomCheck, formatNotes, suggestSpecialist };
