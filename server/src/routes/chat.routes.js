const router = require('express').Router();
const ctrl = require('../controllers/chat.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { uploadDocument } = require('../middlewares/upload.middleware');

router.use(authenticate);

router.get('/', ctrl.getChats);
router.post('/init/:userId', ctrl.initChat);
router.get('/:chatId/messages', ctrl.getMessages);
router.post('/:chatId/messages', uploadDocument.single('file'), ctrl.sendMessage);
router.put('/:chatId/read', ctrl.markRead);

module.exports = router;
