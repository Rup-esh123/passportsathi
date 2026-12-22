const mongoose = require('mongoose');

const STATUS_ENUM = [
  'DRAFT',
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

const applicationSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    unique: true,
    sparse: true, // Allows null/undefined during draft stage before submission
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applicationType: {
    type: String,
    enum: ['NEW', 'REISSUE', 'TATKAL'],
    default: 'NEW'
  },
  personalDetails: {
    givenName: { type: String, trim: true },
    surname: { type: String, trim: true },
    dob: { type: Date },
    gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER'] },
    placeOfBirth: { type: String, trim: true },
    maritalStatus: { type: String, enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] },
    aadharNumber: { type: String, trim: true }
  },
  contactDetails: {
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: { type: String, trim: true }
  },
  familyDetails: {
    fatherName: { type: String, trim: true },
    motherName: { type: String, trim: true },
    spouseName: { type: String, trim: true }
  },
  employmentDetails: {
    employmentType: { type: String, enum: ['GOVERNMENT', 'PRIVATE', 'STUDENT', 'SELF_EMPLOYED', 'UNEMPLOYED', 'OTHER'], default: 'PRIVATE' },
    organization: { type: String, trim: true },
    isGovernmentServant: { type: Boolean, default: false }
  },
  passportDetails: {
    bookletType: { type: String, enum: ['36_PAGES', '60_PAGES'], default: '36_PAGES' },
    validityType: { type: String, enum: ['10_YEARS', 'MINORS_UPTO_18'], default: '10_YEARS' },
    previousPassportNo: { type: String, trim: true },
    issueDate: { type: Date }
  },
  status: {
    type: String,
    enum: STATUS_ENUM,
    default: 'DRAFT'
  },
  submittedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

applicationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUS_ENUM = STATUS_ENUM;
