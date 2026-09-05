const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDir = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };

const uploadsBase = path.join(process.cwd(), 'uploads');
ensureDir(path.join(uploadsBase, 'avatars'));
ensureDir(path.join(uploadsBase, 'documents'));
ensureDir(path.join(uploadsBase, 'licenses'));

const makeStorage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(uploadsBase, folder);
      ensureDir(dir);
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${path.extname(file.originalname)}`);
    },
  });

const avatarStorage = makeStorage('avatars');
const documentStorage = makeStorage('documents');
const licenseStorage = makeStorage('licenses');

module.exports = { avatarStorage, documentStorage, licenseStorage, uploadsBase };
