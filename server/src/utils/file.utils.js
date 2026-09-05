const path = require('path');
const { uploadsBase } = require('../config/cloudinary');
const { SERVER_URL } = require('../config/env');

const getFileUrl = (file) => {
  if (!file) return '';
  const relative = path.relative(uploadsBase, file.path).split(path.sep).join('/');
  return `${SERVER_URL}/uploads/${relative}`;
};

module.exports = { getFileUrl };
