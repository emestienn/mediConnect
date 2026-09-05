const sosService = require('../services/sos.service');
const { sendSuccess } = require('../utils/response.utils');

const createSOS = async (req, res, next) => {
  try {
    const result = await sosService.createSOSRequest(req.user._id, {
      ...req.body,
      country: req.user.country,
      city: req.user.city,
    });
    sendSuccess(res, result, 'SOS request created', 201);
  } catch (err) { next(err); }
};

const getActive = async (req, res, next) => {
  try {
    const requests = await sosService.getActiveSOSRequests(req.user._id);
    sendSuccess(res, requests);
  } catch (err) { next(err); }
};

const accept = async (req, res, next) => {
  try {
    const sos = await sosService.acceptSOS(req.params.id, req.user._id);
    sendSuccess(res, sos, 'SOS accepted');
  } catch (err) { next(err); }
};

const complete = async (req, res, next) => {
  try {
    const sos = await sosService.completeSOS(req.params.id, req.user._id);
    sendSuccess(res, sos, 'SOS completed');
  } catch (err) { next(err); }
};

const getHistory = async (req, res, next) => {
  try {
    const history = await sosService.getSOSHistory(req.user._id, req.user.role);
    sendSuccess(res, history);
  } catch (err) { next(err); }
};

module.exports = { createSOS, getActive, accept, complete, getHistory };
