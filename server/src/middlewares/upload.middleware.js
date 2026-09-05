const multer = require('multer');
const { avatarStorage, documentStorage, licenseStorage } = require('../config/cloudinary');

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Faqat rasmlar qabul qilinadi'), false);
};

const docFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Faqat rasm va PDF fayllar qabul qilinadi'), false);
};

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
});

const uploadDocument = multer({
  storage: documentStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: docFilter,
});

const uploadLicense = multer({
  storage: licenseStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = { uploadAvatar, uploadDocument, uploadLicense };
