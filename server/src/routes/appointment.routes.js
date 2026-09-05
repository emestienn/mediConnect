const router = require('express').Router();
const ctrl = require('../controllers/appointment.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { appointmentRules, validate } = require('../utils/validation.utils');

router.use(authenticate);

router.post('/', authorize('patient'), appointmentRules, validate, ctrl.book);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.put('/:id/confirm', authorize('doctor'), ctrl.confirm);
router.put('/:id/complete', authorize('doctor'), ctrl.complete);
router.put('/:id/cancel', ctrl.cancel);
router.post('/:id/review', authorize('patient'), ctrl.review);

module.exports = router;
