const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const resumesDir = path.join(__dirname, '..', 'uploads', 'resumes');
const avatarsDir = path.join(__dirname, '..', 'uploads', 'avatars');

fs.mkdirSync(resumesDir, { recursive: true });
fs.mkdirSync(avatarsDir, { recursive: true });

function buildSafeFilename(userId, ext) {
  const randomSuffix = crypto.randomBytes(6).toString('hex');
  return `${userId}-${Date.now()}-${randomSuffix}${ext}`;
}

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, resumesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.pdf';
    cb(null, buildSafeFilename(req.user._id, ext));
  }
});

const resumeFileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype !== 'application/pdf' || ext !== '.pdf') {
    const err = new Error('Only PDF files (.pdf) are allowed for resume upload.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
};

const uploadResume = multer({
  storage: resumeStorage,
  fileFilter: resumeFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, avatarsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    cb(null, buildSafeFilename(req.user._id, ext));
  }
});

const avatarFileFilter = (_req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedMimes.includes(file.mimetype) || !allowedExts.includes(ext)) {
    const err = new Error('Only JPG, PNG, or WEBP images are allowed for profile pictures.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
};

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: avatarFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024
  }
});

module.exports = {
  resumesDir,
  avatarsDir,
  uploadResume,
  uploadAvatar
};
