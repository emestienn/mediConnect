const router = require('express').Router();
const ctrl = require('../controllers/prescription.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.use(authenticate);

router.post('/', authorize('doctor'), ctrl.create);
router.get('/:id', ctrl.getOne);
router.get('/:id/pdf', ctrl.downloadPDF);

module.exports = router;
