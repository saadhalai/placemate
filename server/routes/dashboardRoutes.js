const express = require('express');
const {
  getDashboardStats,
  getRecentApplications,
  getRecommendations
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/recent-applications', getRecentApplications);
router.get('/recommendations', getRecommendations);

module.exports = router;
