const Appointment = require('../models/Appointment');
const Application = require('../models/Application');
const StatusHistory = require('../models/StatusHistory');
const { sendNotification } = require('../services/notificationService');

// Static List of Available Passport Centers & Standard Time Slots
const PASSPORT_CENTERS = [
  { id: 'PSK-CENTRAL', name: 'Passport Seva Kendra - Metro Central', city: 'Metro City', address: '123 Government Plaza, Central District' },
  { id: 'PSK-WEST', name: 'Passport Seva Kendra - City West', city: 'West City', address: '45 Civic Center Road, West District' },
  { id: 'PSK-EAST', name: 'Passport Seva Kendra - Subregional East', city: 'East Region', address: '88 Innovation Avenue, East Tech Zone' }
];

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM'
];

// @desc    Get Available Passport Centers and Slots for a given Date
// @route   GET /api/v1/appointments/centers
// @access  Protected
exports.getCentersAndSlots = async (req, res) => {
  try {
    const { center, date } = req.query;

    if (!center || !date) {
      return res.status(200).json({
        success: true,
        centers: PASSPORT_CENTERS,
        timeSlots: TIME_SLOTS
      });
    }

    // Find already booked slots for this center and date
    const bookedAppointments = await Appointment.find({
      center,
      date,
      status: { $ne: 'CANCELLED' }
    }).select('time');

    const bookedTimes = bookedAppointments.map(a => a.time);

    // Compute available slots
    const availableSlots = TIME_SLOTS.map(time => ({
      time,
      isAvailable: !bookedTimes.includes(time)
    }));

    res.status(200).json({
      success: true,
      centers: PASSPORT_CENTERS,
      selectedCenter: center,
      selectedDate: date,
      slots: availableSlots
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Book Appointment Slot (With strict database level double-booking prevention)
// @route   POST /api/v1/appointments/book
// @access  Applicant
exports.bookAppointment = async (req, res) => {
  try {
    const { applicationId, center, date, time } = req.body;

    if (!applicationId || !center || !date || !time) {
      return res.status(400).json({ success: false, message: 'Please provide applicationId, center, date, and time slot' });
    }

    const application = await Application.findOne({ _id: applicationId, userId: req.user.id });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (!['SUBMITTED', 'DOCUMENT_VERIFICATION', 'APPOINTMENT_SCHEDULED'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: 'Application must be submitted before booking an appointment.'
      });
    }

    // Check if slot is already booked in database query
    const existingSlot = await Appointment.findOne({
      center,
      date,
      time,
      status: { $ne: 'CANCELLED' }
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: `Conflict Error: Time slot ${time} at ${center} on ${date} is already booked by another applicant. Please select another slot.`
      });
    }

    // Cancel any previous active appointment for this application if rescheduling
    await Appointment.updateMany(
      { applicationId: application._id, status: 'SCHEDULED' },
      { status: 'CANCELLED' }
    );

    let appointment;
    try {
      // Create new appointment record (triggers DB compound unique index guard)
      appointment = await Appointment.create({
        applicationId: application._id,
        applicantId: req.user.id,
        center,
        date,
        time,
        status: 'SCHEDULED'
      });
    } catch (dbErr) {
      if (dbErr.code === 11000) {
        return res.status(409).json({
          success: false,
          message: `Double-Booking Prevented (DB Constraint): Slot ${time} at ${center} on ${date} was just taken by another user.`
        });
      }
      throw dbErr;
    }

    // Advance Application Status to APPOINTMENT_SCHEDULED
    application.status = 'APPOINTMENT_SCHEDULED';
    await application.save();

    // Log in StatusHistory
    await StatusHistory.create({
      applicationId: application._id,
      status: 'APPOINTMENT_SCHEDULED',
      comment: `Appointment scheduled at ${center} on ${date} at ${time}`,
      updatedBy: req.user.id
    });

    // Send Notification
    await sendNotification({
      userId: req.user.id,
      title: 'Passport Appointment Confirmed',
      message: `Your appointment is confirmed at ${center} on ${date} at ${time}. Application ID: ${application.applicationId}`,
      type: 'SUCCESS',
      userEmail: req.user.email
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      appointment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my booked appointments
// @route   GET /api/v1/appointments/my
// @access  Applicant
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ applicantId: req.user.id })
      .populate('applicationId', 'applicationId status applicationType')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all booked appointments (for Officers and Admins)
// @route   GET /api/v1/appointments/all
// @access  Officer/Admin
exports.getAllAppointments = async (req, res) => {
  try {
    const { center, date } = req.query;
    let query = {};

    if (center && center !== 'ALL') {
      query.center = center;
    }
    if (date) {
      query.date = date;
    }

    const appointments = await Appointment.find(query)
      .populate('applicationId', 'applicationId status applicationType personalDetails')
      .populate('applicantId', 'name email phone')
      .sort({ date: 1, time: 1 });

    res.status(200).json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

