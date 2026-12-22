const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAdminStats,
  getAllUsers,
  createOfficer,
  updateUserRole,
  getAllApplications
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.post('/officers', createOfficer);
router.patch('/users/:id/role', updateUserRole);
router.get('/applications', getAllApplications);

module.exports = router;
