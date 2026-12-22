const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getCentersAndSlots,
  bookAppointment,
  getMyAppointments,
  getAllAppointments
} = require('../controllers/appointmentController');

router.get('/centers', protect, getCentersAndSlots);
router.post('/book', protect, authorize('applicant'), bookAppointment);
router.get('/my', protect, authorize('applicant'), getMyAppointments);
router.get('/all', protect, authorize('officer', 'admin'), getAllAppointments);

module.exports = router;
