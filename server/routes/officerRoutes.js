const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats,
  getApplicationsQueue,
  updateApplicationStatus
} = require('../controllers/officerController');

router.get('/dashboard-stats', protect, authorize('officer', 'admin'), getDashboardStats);
router.get('/applications', protect, authorize('officer', 'admin'), getApplicationsQueue);
router.patch('/applications/:id/status', protect, authorize('officer', 'admin'), updateApplicationStatus);

module.exports = router;
