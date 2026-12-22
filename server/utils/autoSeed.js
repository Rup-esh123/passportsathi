const User = require('../models/User');
const Application = require('../models/Application');
const Document = require('../models/Document');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const StatusHistory = require('../models/StatusHistory');

const autoSeedIfEmpty = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) return;

    console.log('[AutoSeed] Database is empty. Seeding default demo accounts...');

    // 1. Create Admin Account
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@passport.dev',
      phone: '+1-800-555-0100',
      password: 'Password123!',
      role: 'admin'
    });

    // 2. Create Officer Account
    const officer = await User.create({
      name: 'Officer Rajesh Kumar',
      email: 'officer@passport.dev',
      phone: '+1-800-555-0101',
      password: 'Password123!',
      role: 'officer'
    });

    // 3. Create Applicant Account
    const applicant = await User.create({
      name: 'Ananya Sharma',
      email: 'applicant@passport.dev',
      phone: '+1-987-654-3210',
      password: 'Password123!',
      role: 'applicant'
    });

    // 4. Sample Application
    const sampleApp = await Application.create({
      applicationId: 'PAS-2026-000101',
      userId: applicant._id,
      applicationType: 'NEW',
      personalDetails: {
        givenName: 'Ananya',
        surname: 'Sharma',
        dob: new Date('1998-05-15'),
        gender: 'FEMALE',
        placeOfBirth: 'New Delhi',
        maritalStatus: 'SINGLE',
        aadharNumber: '998877665544'
      },
      contactDetails: {
        email: 'applicant@passport.dev',
        phone: '+1-987-654-3210',
        street: '42 MG Road, Block C',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001'
      },
      familyDetails: {
        fatherName: 'Suresh Sharma',
        motherName: 'Sunita Sharma'
      },
      employmentDetails: {
        employmentType: 'PRIVATE',
        organization: 'Tech Innovators Corp'
      },
      passportDetails: {
        bookletType: '36_PAGES',
        validityType: '10_YEARS'
      },
      status: 'DOCUMENT_VERIFICATION',
      submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    });

    // 5. Sample Documents
    await Document.insertMany([
      { applicationId: sampleApp._id, documentType: 'IDENTITY', fileName: 'Aadhar_Card_Ananya.pdf', fileUrl: '/uploads/sample_identity.pdf', status: 'verified', verificationComment: 'Aadhar verified' },
      { applicationId: sampleApp._id, documentType: 'ADDRESS', fileName: 'Utility_Bill_Address.pdf', fileUrl: '/uploads/sample_address.pdf', status: 'pending' },
      { applicationId: sampleApp._id, documentType: 'DOB', fileName: 'Birth_Certificate.pdf', fileUrl: '/uploads/sample_dob.pdf', status: 'verified' },
      { applicationId: sampleApp._id, documentType: 'PHOTO', fileName: 'Passport_Photo_Ananya.jpg', fileUrl: '/uploads/sample_photo.jpg', status: 'verified' }
    ]);

    // 6. Sample Appointment
    const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    await Appointment.create({
      applicationId: sampleApp._id,
      applicantId: applicant._id,
      center: 'Passport Seva Kendra - Metro Central',
      date: tomorrowStr,
      time: '10:00 AM',
      status: 'SCHEDULED'
    });

    // 7. Status History
    await StatusHistory.create([
      { applicationId: sampleApp._id, status: 'DRAFT', comment: 'Application draft created', updatedBy: applicant._id, timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000) },
      { applicationId: sampleApp._id, status: 'SUBMITTED', comment: 'Application submitted', updatedBy: applicant._id, timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      { applicationId: sampleApp._id, status: 'DOCUMENT_VERIFICATION', comment: 'Document review initiated by officer', updatedBy: officer._id, timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) }
    ]);

    // 8. Notifications
    await Notification.create([
      { userId: applicant._id, title: 'Application Submitted', message: 'Your application PAS-2026-000101 has been submitted.', type: 'SUCCESS', isRead: true },
      { userId: applicant._id, title: 'Document Under Review', message: 'Officer Rajesh Kumar is reviewing your documents.', type: 'INFO', isRead: false }
    ]);

    console.log('[AutoSeed] Auto-seeding completed successfully.');
  } catch (err) {
    console.error('[AutoSeed Error]', err);
  }
};

module.exports = autoSeedIfEmpty;
