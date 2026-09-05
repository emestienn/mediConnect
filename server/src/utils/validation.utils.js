const { body, validationResult } = require('express-validator');
const { sendError } = require('./response.utils');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400, errors.array());
  }
  next();
};

const registerRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('role').isIn(['patient', 'doctor']).withMessage('Role must be patient or doctor'),
];

const loginRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const appointmentRules = [
  body('doctorId').notEmpty().withMessage('Doctor ID is required'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('timeSlot.startTime').notEmpty().withMessage('Start time is required'),
  body('timeSlot.endTime').notEmpty().withMessage('End time is required'),
  body('type').isIn(['in-person', 'video']).withMessage('Type must be in-person or video'),
];

const sosRules = [
  body('symptoms').notEmpty().withMessage('Symptoms are required'),
  body('urgencyLevel').isIn(['moderate', 'severe', 'critical']).withMessage('Invalid urgency level'),
];

module.exports = { validate, registerRules, loginRules, appointmentRules, sosRules };
