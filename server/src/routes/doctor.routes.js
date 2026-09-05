const router = require('express').Router();
const ctrl = require('../controllers/doctor.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { uploadAvatar } = require('../middlewares/upload.middleware');

router.get('/', ctrl.getDoctors);
router.get('/analytics', authenticate, authorize('doctor'), ctrl.getAnalytics);
router.get('/:id', ctrl.getDoctorById);
router.get('/:id/slots', ctrl.getAvailableSlots);
router.put('/profile', authenticate, authorize('doctor'), uploadAvatar.single('avatar'), ctrl.updateProfile);
router.put('/schedule', authenticate, authorize('doctor'), ctrl.updateSchedule);
router.put('/sos-status', authenticate, authorize('doctor'), ctrl.toggleSosStatus);

module.exports = router;
