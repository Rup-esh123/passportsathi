const Application = require('../models/Application');
const Document = require('../models/Document');
const Appointment = require('../models/Appointment');
const StatusHistory = require('../models/StatusHistory');
const { generateApplicationId } = require('../utils/applicationIdGenerator');
const { sendNotification } = require('../services/notificationService');

// @desc    Create or Update Draft Application
// @route   POST /api/v1/applications/draft
// @access  Applicant
exports.saveDraft = async (req, res) => {
  try {
    const {
      id,
      applicationType,
      personalDetails,
      contactDetails,
      familyDetails,
      employmentDetails,
      passportDetails
    } = req.body;

    let application;

    if (id) {
      // Find existing draft
      application = await Application.findOne({ _id: id, userId: req.user.id });
      if (!application) {
        return res.status(404).json({ success: false, message: 'Application draft not found' });
      }
      if (application.status !== 'DRAFT') {
        return res.status(400).json({ success: false, message: 'Cannot edit an application after submission' });
      }

      if (applicationType) application.applicationType = applicationType;
      if (personalDetails) application.personalDetails = { ...application.personalDetails, ...personalDetails };
      if (contactDetails) application.contactDetails = { ...application.contactDetails, ...contactDetails };
      if (familyDetails) application.familyDetails = { ...application.familyDetails, ...familyDetails };
      if (employmentDetails) application.employmentDetails = { ...application.employmentDetails, ...employmentDetails };
      if (passportDetails) application.passportDetails = { ...application.passportDetails, ...passportDetails };

      await application.save();
    } else {
      // Create new draft
      application = await Application.create({
        userId: req.user.id,
        applicationType: applicationType || 'NEW',
        personalDetails: personalDetails || {},
        contactDetails: contactDetails || {},
        familyDetails: familyDetails || {},
        employmentDetails: employmentDetails || {},
        passportDetails: passportDetails || {},
        status: 'DRAFT'
      });

      // Log initial draft creation in StatusHistory
      await StatusHistory.create({
        applicationId: application._id,
        status: 'DRAFT',
        comment: 'Application draft initialized',
        updatedBy: req.user.id
      });
    }

    res.status(200).json({
      success: true,
      message: 'Draft saved successfully',
      application
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's applications
// @route   GET /api/v1/applications/my
// @access  Applicant
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single application details
// @route   GET /api/v1/applications/:id
// @access  Protected (Owner/Officer/Admin)
exports.getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    let application;

    // Check if ID is ObjectId or applicationId string
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      application = await Application.findById(id).populate('userId', 'name email phone');
    } else {
      application = await Application.findOne({ applicationId: id }).populate('userId', 'name email phone');
    }

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Security Authorization Check: Applicants can only view their own application
    if (req.user.role === 'applicant' && application.userId._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot view another applicant’s application.' });
    }

    const documents = await Document.find({ applicationId: application._id });
    const appointment = await Appointment.findOne({ applicationId: application._id, status: 'SCHEDULED' });
    const history = await StatusHistory.find({ applicationId: application._id }).populate('updatedBy', 'name role').sort({ timestamp: 1 });

    res.status(200).json({
      success: true,
      application,
      documents,
      appointment,
      history
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit application with document completeness check
// @route   POST /api/v1/applications/:id/submit
// @access  Applicant
exports.submitApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await Application.findOne({ _id: id, userId: req.user.id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.status !== 'DRAFT') {
      return res.status(400).json({ success: false, message: 'Application has already been submitted' });
    }

    // 1. Verify Personal Details Completeness
    const p = application.personalDetails || {};
    const c = application.contactDetails || {};
    const f = application.familyDetails || {};

    if (!p.givenName || !p.surname || !p.dob || !p.gender || !p.aadharNumber || !c.email || !c.phone || !c.street || !c.city || !c.state || !c.pincode || !f.fatherName || !f.motherName) {
      return res.status(400).json({
        success: false,
        message: 'Application details are incomplete. Please complete all form steps before submitting.'
      });
    }

    // 2. Automated Completeness Check for Documents
    const uploadedDocs = await Document.find({ applicationId: application._id });
    const uploadedTypes = uploadedDocs.map(d => d.documentType);

    const requiredTypes = ['IDENTITY', 'ADDRESS', 'DOB', 'PHOTO'];
    if (application.applicationType === 'REISSUE') {
      requiredTypes.push('PREVIOUS_PASSPORT');
    }

    const missingDocs = requiredTypes.filter(type => !uploadedTypes.includes(type));
    if (missingDocs.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Submission blocked! Missing mandatory documents: ${missingDocs.join(', ')}`,
        missingDocs
      });
    }

    // 3. Generate Auto Unique Application ID (PAS-YYYY-NNNNNN)
    const applicationId = await generateApplicationId();

    application.applicationId = applicationId;
    application.status = 'SUBMITTED';
    application.submittedAt = new Date();
    await application.save();

    // 4. Record Status History
    await StatusHistory.create({
      applicationId: application._id,
      status: 'SUBMITTED',
      comment: `Application submitted successfully with Application ID ${applicationId}`,
      updatedBy: req.user.id
    });

    // 5. Trigger Notification & Stubbed Email
    await sendNotification({
      userId: req.user.id,
      title: 'Passport Application Submitted',
      message: `Your passport application (${applicationId}) has been successfully submitted and is under verification.`,
      type: 'SUCCESS',
      userEmail: req.user.email
    });

    res.status(200).json({
      success: true,
      message: 'Application submitted successfully!',
      applicationId: application.applicationId,
      application
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Public Application Status Tracker by Application ID
// @route   GET /api/v1/applications/track/:applicationId
// @access  Public
exports.trackApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findOne({ applicationId: applicationId.toUpperCase() })
      .select('applicationId applicationType status submittedAt createdAt updatedAt');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: `No passport application found matching ID "${applicationId}"`
      });
    }

    const history = await StatusHistory.find({ applicationId: application._id })
      .select('status comment timestamp')
      .sort({ timestamp: 1 });

    res.status(200).json({
      success: true,
      application,
      timeline: history
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Draft Application by ID
// @route   PUT /api/v1/applications/:id
// @access  Applicant
exports.updateDraft = async (req, res) => {
  try {
    req.body.id = req.params.id;
    return exports.saveDraft(req, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Draft Application
// @route   DELETE /api/v1/applications/:id
// @access  Applicant
exports.deleteDraft = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findOne({ _id: id, userId: req.user.id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application draft not found' });
    }
    if (application.status !== 'DRAFT') {
      return res.status(400).json({ success: false, message: 'Cannot delete an application after submission' });
    }
    await Application.deleteOne({ _id: id });
    await StatusHistory.deleteMany({ applicationId: id });
    await Document.deleteMany({ applicationId: id });
    res.status(200).json({ success: true, message: 'Draft application deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

