const router = require('express').Router();
const ctrl = require('../controllers/sos.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { sosRules, validate } = require('../utils/validation.utils');
const rateLimit = require('express-rate-limit');

const sosLimiter = rateLimit({ windowMs: 60 * 1000, max: 3, message: 'Too many SOS requests' });

router.use(authenticate);

router.post('/', authorize('patient'), sosLimiter, sosRules, validate, ctrl.createSOS);
router.get('/active', authorize('doctor'), ctrl.getActive);
router.get('/history', ctrl.getHistory);
router.put('/:id/accept', authorize('doctor'), ctrl.accept);
router.put('/:id/complete', authorize('doctor'), ctrl.complete);

module.exports = router;
