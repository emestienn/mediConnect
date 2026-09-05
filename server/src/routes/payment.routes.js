const router = require('express').Router();
const ctrl = require('../controllers/payment.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.post('/click/create', authenticate, authorize('patient'), ctrl.createClick);
router.post('/click/confirm', ctrl.confirmClick);
router.post('/payme/create', authenticate, authorize('patient'), ctrl.createPayme);
router.post('/payme/confirm', ctrl.confirmPayme);
router.get('/history', authenticate, ctrl.getHistory);

module.exports = router;
