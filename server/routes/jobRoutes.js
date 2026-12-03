const express = require('express');
const { getJobs, getJobById } = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getJobs);
router.get('/:id', getJobById);

module.exports = router;
