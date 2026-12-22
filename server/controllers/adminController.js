const User = require('../models/User');
const Application = require('../models/Application');
const Appointment = require('../models/Appointment');

// @desc    Get Admin Overview Analytics & Chart.js Data
// @route   GET /api/v1/admin/stats
// @access  Admin
exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalApplicants = await User.countDocuments({ role: 'applicant' });
    const totalOfficers = await User.countDocuments({ role: 'officer' });
    const totalApplications = await Application.countDocuments();

    // Group Applications by Status (For Status Breakdown Doughnut/Pie Chart)
    const statusAggregation = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const statusCounts = {};
    statusAggregation.forEach(item => {
      statusCounts[item._id] = item.count;
    });

    // Group Applications by Type (NEW, REISSUE, TATPAL)
    const typeAggregation = await Application.aggregate([
      { $group: { _id: '$applicationType', count: { $sum: 1 } } }
    ]);

    const typeCounts = {};
    typeAggregation.forEach(item => {
      typeCounts[item._id] = item.count;
    });

    // Total Booked Appointments
    const totalAppointments = await Appointment.countDocuments({ status: 'SCHEDULED' });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalApplicants,
        totalOfficers,
        totalApplications,
        totalAppointments,
        statusCounts,
        typeCounts
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users with optional role filter
// @route   GET /api/v1/admin/users
// @access  Admin
exports.getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    let query = {};

    if (role && role !== 'ALL') {
      query.role = role;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create Officer Account
// @route   POST /api/v1/admin/officers
// @access  Admin
exports.createOfficer = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Please fill in all officer details' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const officer = await User.create({
      name,
      email,
      phone,
      password,
      role: 'officer'
    });

    res.status(201).json({
      success: true,
      message: 'Officer account created successfully!',
      user: {
        id: officer._id,
        name: officer.name,
        email: officer.email,
        phone: officer.phone,
        role: officer.role,
        createdAt: officer.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update User Role
// @route   PATCH /api/v1/admin/users/:id/role
// @access  Admin
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['applicant', 'officer', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, message: `Role updated to ${role}`, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Master Applications List for Admin
// @route   GET /api/v1/admin/applications
// @access  Admin
exports.getAllApplications = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};

    if (status && status !== 'ALL') {
      query.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { applicationId: searchRegex },
        { 'personalDetails.givenName': searchRegex },
        { 'personalDetails.surname': searchRegex },
        { 'contactDetails.email': searchRegex }
      ];
    }

    const applications = await Application.find(query)
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
