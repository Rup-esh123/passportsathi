const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');
const {
  uploadDocument,
  getApplicationDocuments,
  deleteDocument,
  verifyDocument,
  viewDocument,
  getDocumentSignedUrl
} = require('../controllers/documentController');

router.post('/upload', protect, authorize('applicant'), upload.single('file'), uploadDocument);
router.get('/application/:applicationId', protect, getApplicationDocuments);
router.get('/:id/signed-url', protect, getDocumentSignedUrl);
router.get('/:id/url', protect, getDocumentSignedUrl);
router.get('/:id/view', protect, viewDocument);
router.delete('/:id', protect, authorize('applicant'), deleteDocument);
router.patch('/:id/verify', protect, authorize('officer', 'admin'), verifyDocument);

module.exports = router;
