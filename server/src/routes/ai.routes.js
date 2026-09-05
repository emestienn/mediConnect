const router = require('express').Router();
const ctrl = require('../controllers/ai.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const rateLimit = require('express-rate-limit');

const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 10, message: 'Too many AI requests' });

router.use(authenticate, aiLimiter);

router.post('/symptom-check', ctrl.symptomCheck);
router.post('/format-notes', ctrl.formatNotes);
router.post('/suggest-specialist', ctrl.suggestSpecialist);

module.exports = router;
