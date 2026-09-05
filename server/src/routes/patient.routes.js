const router = require('express').Router();
const ctrl = require('../controllers/patient.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { uploadAvatar, uploadDocument } = require('../middlewares/upload.middleware');

router.get('/profile', authenticate, authorize('patient'), ctrl.getProfile);
router.put('/profile', authenticate, authorize('patient'), uploadAvatar.single('avatar'), ctrl.updateProfile);
router.post('/documents', authenticate, authorize('patient'), uploadDocument.single('document'), ctrl.addDocument);
router.get('/health-record', authenticate, authorize('patient'), ctrl.getHealthRecord);
router.get('/my-patients', authenticate, authorize('doctor'), ctrl.getDoctorPatients);
router.get('/:id', authenticate, authorize('doctor'), ctrl.getPatientById);

module.exports = router;
