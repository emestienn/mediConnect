const paymentService = require('../services/payment.service');
const { sendSuccess } = require('../utils/response.utils');

const createClick = async (req, res, next) => {
  try {
    const result = await paymentService.createClickPayment(req.body.appointmentId, req.user._id);
    sendSuccess(res, result, 'Click payment initiated');
  } catch (err) { next(err); }
};

const confirmClick = async (req, res, next) => {
  try {
    const result = await paymentService.confirmClickPayment(req.body);
    res.json(result);
  } catch (err) { next(err); }
};

const createPayme = async (req, res, next) => {
  try {
    const result = await paymentService.createPaymePayment(req.body.appointmentId, req.user._id);
    sendSuccess(res, result, 'Payme payment initiated');
  } catch (err) { next(err); }
};

const confirmPayme = async (req, res, next) => {
  try {
    const result = await paymentService.confirmPaymePayment(req.body);
    res.json(result);
  } catch (err) { next(err); }
};

const getHistory = async (req, res, next) => {
  try {
    const payments = await paymentService.getPaymentHistory(req.user._id, req.user.role);
    sendSuccess(res, payments);
  } catch (err) { next(err); }
};

module.exports = { createClick, confirmClick, createPayme, confirmPayme, getHistory };
