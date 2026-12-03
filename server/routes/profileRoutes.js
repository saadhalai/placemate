const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadResume: handleResumeUpload,
  downloadResume,
  deleteResume,
  uploadProfilePicture,
  deleteProfilePicture
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { uploadResume, uploadAvatar } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/resume', uploadResume.single('resume'), handleResumeUpload);
router.get('/resume/download', downloadResume);
router.delete('/resume', deleteResume);
router.post('/avatar', uploadAvatar.single('avatar'), uploadProfilePicture);
router.delete('/avatar', deleteProfilePicture);

module.exports = router;
