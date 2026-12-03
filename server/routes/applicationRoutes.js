const express = require('express');
const {
  applyToJob,
  getMyApplications,
  getApplicationStats
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my', getMyApplications);
router.get('/stats', getApplicationStats);
router.post('/:jobId', applyToJob);

module.exports = router;
