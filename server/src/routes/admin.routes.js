const router = require('express').Router();
const ctrl = require('../controllers/admin.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.use(authenticate, authorize('admin'));

router.get('/doctors/pending', ctrl.getPendingDoctors);
router.put('/doctors/:id/verify', ctrl.verifyDoctor);
router.get('/users', ctrl.getAllUsers);
router.delete('/users/:id', ctrl.deleteUser);
router.get('/analytics', ctrl.getAnalytics);

module.exports = router;
