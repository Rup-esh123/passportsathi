const Document = require('../models/Document');
const Application = require('../models/Application');
const supabaseStorageService = require('../services/supabaseStorageService');
const fs = require('fs');
const path = require('path');

// @desc    Upload document file to Supabase Storage
// @route   POST /api/v1/documents/upload
// @access  Applicant (Private)
exports.uploadDocument = async (req, res) => {
  let uploadResult = null;
  try {
    const { applicationId, documentType } = req.body;

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: 'Please upload a valid document file' });
    }

    if (!applicationId || !documentType) {
      return res.status(400).json({ success: false, message: 'Please provide applicationId and documentType' });
    }

    const validDocTypes = ['IDENTITY', 'ADDRESS', 'DOB', 'PHOTO', 'PREVIOUS_PASSPORT', 'OTHER'];
    if (!validDocTypes.includes(documentType)) {
      return res.status(400).json({ success: false, message: `Invalid documentType. Must be one of: ${validDocTypes.join(', ')}` });
    }

    // IDOR Protection: Verify application exists and belongs to current authenticated applicant
    const application = await Application.findOne({ _id: applicationId, userId: req.user.id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized' });
    }

    if (application.status !== 'DRAFT') {
      return res.status(400).json({ success: false, message: 'Cannot upload or modify documents after application submission' });
    }

    // Upload file to Supabase Storage
    try {
      uploadResult = await supabaseStorageService.uploadDocumentFile({
        fileBuffer: req.file.buffer,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        userId: req.user.id,
        applicationId: application._id
      });
    } catch (storageErr) {
      return res.status(500).json({ success: false, message: `Storage upload failed: ${storageErr.message}` });
    }

    // Upsert: If document of same type exists for this application, replace it
    let document = await Document.findOne({ applicationId: application._id, documentType });

    if (document) {
      const oldStoragePath = document.storagePath;

      document.fileName = req.file.originalname;
      document.storagePath = uploadResult.storagePath;
      document.fileUrl = uploadResult.localFilePath || uploadResult.storagePath;
      document.fileSize = uploadResult.fileSize;
      document.mimeType = uploadResult.mimeType;
      document.storageProvider = uploadResult.storageProvider;
      document.status = 'pending';
      document.verificationComment = '';
      document.uploadedAt = new Date();
      await document.save();

      // Clean up previous file from storage AFTER successful DB save
      if (oldStoragePath && oldStoragePath !== uploadResult.storagePath) {
        await supabaseStorageService.deleteDocumentFile(oldStoragePath);
      }
    } else {
      document = await Document.create({
        applicationId: application._id,
        userId: req.user.id,
        documentType,
        fileName: req.file.originalname,
        storagePath: uploadResult.storagePath,
        fileUrl: uploadResult.localFilePath || uploadResult.storagePath,
        fileSize: uploadResult.fileSize,
        mimeType: uploadResult.mimeType,
        storageProvider: uploadResult.storageProvider,
        status: 'pending'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Document uploaded successfully',
      document
    });
  } catch (error) {
    // Rollback uploaded file from storage if DB transaction failed
    if (uploadResult && uploadResult.storagePath) {
      try {
        await supabaseStorageService.deleteDocumentFile(uploadResult.storagePath);
      } catch (rollbackErr) {
        console.warn(`[DocumentController] Rollback warning: ${rollbackErr.message}`);
      }
    }
    console.error('[DocumentController] Upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get documents for an application
// @route   GET /api/v1/documents/application/:applicationId
// @access  Protected (Owner/Officer/Admin)
exports.getApplicationDocuments = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // IDOR / RBAC Check
    if (req.user.role === 'applicant' && application.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot view documents for another applicant.' });
    }

    const documents = await Document.find({ applicationId });
    res.status(200).json({ success: true, count: documents.length, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete document
// @route   DELETE /api/v1/documents/:id
// @access  Applicant
exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const application = await Application.findById(document.applicationId);
    if (!application || application.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot delete document belonging to another user' });
    }

    if (application.status !== 'DRAFT') {
      return res.status(400).json({ success: false, message: 'Cannot delete document after application submission' });
    }

    // Delete file from Supabase / Fallback storage
    if (document.storagePath) {
      await supabaseStorageService.deleteDocumentFile(document.storagePath);
    } else if (document.fileUrl) {
      const filePath = path.join(__dirname, '..', document.fileUrl);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
    }

    await document.deleteOne();

    res.status(200).json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Officer/Admin verify or reject document
// @route   PATCH /api/v1/documents/:id/verify
// @access  Officer/Admin
exports.verifyDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    const normalizedStatus = status ? status.toLowerCase() : '';
    if (!['verified', 'rejected'].includes(normalizedStatus)) {
      return res.status(400).json({ success: false, message: 'Status must be verified or rejected' });
    }

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    document.status = normalizedStatus;
    document.verificationComment = comment || '';
    await document.save();

    res.status(200).json({
      success: true,
      message: `Document status updated to ${normalizedStatus}`,
      document
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get temporary signed URL for viewing/downloading document
// @route   GET /api/v1/documents/:id/signed-url
// @access  Protected (Owner/Officer/Admin)
exports.getDocumentSignedUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const application = await Application.findById(document.applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application associated with document not found' });
    }

    // IDOR / RBAC Check
    if (req.user.role === 'applicant' && application.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot access documents belonging to another applicant.' });
    }

    const storagePath = document.storagePath || document.fileUrl;
    const { signedUrl, expiresIn } = await supabaseStorageService.getSignedUrl(storagePath, 300);

    res.status(200).json({
      success: true,
      signedUrl,
      expiresIn,
      fileName: document.fileName,
      mimeType: document.mimeType
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Securely view/download document file (redirects to signed URL or streams)
// @route   GET /api/v1/documents/:id/view
// @access  Protected (Owner/Officer/Admin)
exports.viewDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const application = await Application.findById(document.applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application associated with document not found' });
    }

    // IDOR / RBAC Check
    if (req.user.role === 'applicant' && application.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot access documents belonging to another applicant.' });
    }

    const wantsJson = req.headers.accept?.includes('application/json') || req.query.format === 'json';
    const storagePath = document.storagePath || document.fileUrl;

    if (supabaseStorageService.isConfigured() || document.storageProvider === 'supabase') {
      const { signedUrl, expiresIn } = await supabaseStorageService.getSignedUrl(storagePath, 300);

      if (wantsJson) {
        return res.status(200).json({ success: true, signedUrl, expiresIn, fileName: document.fileName });
      }
      return res.redirect(signedUrl);
    }

    // Fallback: Local filesystem stream
    const localFileName = path.basename(storagePath);
    const localDir = path.join(__dirname, '../../server/uploads');
    let filePath = path.join(localDir, localFileName);

    if (!fs.existsSync(filePath) && document.fileUrl) {
      filePath = path.join(__dirname, '..', document.fileUrl);
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on storage service' });
    }

    if (wantsJson) {
      return res.status(200).json({
        success: true,
        signedUrl: `/uploads/${path.basename(filePath)}`,
        fileName: document.fileName
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
