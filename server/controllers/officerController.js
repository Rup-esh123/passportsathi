const Application = require('../models/Application');
const Appointment = require('../models/Appointment');
const Document = require('../models/Document');
const StatusHistory = require('../models/StatusHistory');
const User = require('../models/User');
const { sendNotification } = require('../services/notificationService');

// @desc    Get Officer Dashboard Stats
// @route   GET /api/v1/officer/dashboard-stats
// @access  Officer/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const totalApplications = await Application.countDocuments({ status: { $ne: 'DRAFT' } });
    const pendingVerification = await Application.countDocuments({
      status: { $in: ['SUBMITTED', 'DOCUMENT_VERIFICATION', 'APPOINTMENT_SCHEDULED', 'APPOINTMENT_COMPLETED', 'BACKGROUND_VERIFICATION'] }
    });
    const approvedCount = await Application.countDocuments({ status: { $in: ['APPROVED', 'PRINTING', 'DISPATCHED', 'DELIVERED'] } });
    const rejectedCount = await Application.countDocuments({ status: 'REJECTED' });

    const todayStr = new Date().toISOString().split('T')[0];
    const todaysAppointmentsCount = await Appointment.countDocuments({ date: todayStr, status: 'SCHEDULED' });

    res.status(200).json({
      success: true,
      stats: {
        totalApplications,
        pendingVerification,
        approvedCount,
        rejectedCount,
        todaysAppointmentsCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Applications Queue for Officer
// @route   GET /api/v1/officer/applications
// @access  Officer/Admin
exports.getApplicationsQueue = async (req, res) => {
  try {
    const { status, search } = req.query;

    let query = { status: { $ne: 'DRAFT' } };

    if (status && status !== 'ALL') {
      query.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { applicationId: searchRegex },
        { 'personalDetails.givenName': searchRegex },
        { 'personalDetails.surname': searchRegex }
      ];
    }

    const applications = await Application.find(query)
      .populate('userId', 'name email phone')
      .sort({ updatedAt: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Application Status Workflow (State Machine Execution)
// @route   PATCH /api/v1/officer/applications/:id/status
// @access  Officer/Admin
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    const validStatuses = [
      'SUBMITTED',
      'DOCUMENT_VERIFICATION',
      'APPOINTMENT_SCHEDULED',
      'APPOINTMENT_COMPLETED',
      'BACKGROUND_VERIFICATION',
      'APPROVED',
      'REJECTED',
      'PRINTING',
      'DISPATCHED',
      'DELIVERED'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status "${status}". Allowed values: ${validStatuses.join(', ')}` });
    }

    const application = await Application.findById(id).populate('userId', 'name email');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const oldStatus = application.status;
    application.status = status;
    await application.save();

    // Add entry to StatusHistory
    await StatusHistory.create({
      applicationId: application._id,
      status: status,
      comment: comment || `Status updated from ${oldStatus} to ${status} by verification officer.`,
      updatedBy: req.user.id
    });

    // Send Notification to Applicant
    const statusTitles = {
      DOCUMENT_VERIFICATION: 'Documents Under Review',
      APPOINTMENT_COMPLETED: 'Appointment Completed',
      BACKGROUND_VERIFICATION: 'Background Verification Initiated',
      APPROVED: 'Passport Application Approved!',
      REJECTED: 'Passport Application Rejected',
      PRINTING: 'Passport Printing in Progress',
      DISPATCHED: 'Passport Dispatched via Postal Service',
      DELIVERED: 'Passport Delivered Successfully'
    };

    const notifTitle = statusTitles[status] || `Application Status Updated: ${status}`;
    const notifMsg = comment || `Your passport application (${application.applicationId || 'PAS'}) status has been updated to ${status}.`;

    await sendNotification({
      userId: application.userId._id,
      title: notifTitle,
      message: notifMsg,
      type: status === 'REJECTED' ? 'ERROR' : (status === 'APPROVED' ? 'SUCCESS' : 'INFO'),
      userEmail: application.userId.email
    });

    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`,
      application
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
