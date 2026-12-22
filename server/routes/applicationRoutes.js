const express = require('express');
const router = express.Router();
const {
  saveDraft,
  updateDraft,
  deleteDraft,
  getMyApplications,
  getApplicationById,
  submitApplication,
  trackApplication
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.get('/track/:applicationId', trackApplication);

router.post('/draft', protect, authorize('applicant'), saveDraft);
router.get('/my', protect, authorize('applicant'), getMyApplications);
router.get('/:id', protect, getApplicationById);
router.put('/:id', protect, authorize('applicant'), updateDraft);
router.delete('/:id', protect, authorize('applicant'), deleteDraft);
router.post('/:id/submit', protect, authorize('applicant'), submitApplication);

module.exports = router;

