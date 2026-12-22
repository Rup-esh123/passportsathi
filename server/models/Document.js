const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  documentType: {
    type: String,
    enum: ['IDENTITY', 'ADDRESS', 'DOB', 'PHOTO', 'PREVIOUS_PASSPORT', 'OTHER'],
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  storagePath: {
    type: String,
    default: ''
  },
  fileUrl: {
    type: String,
    default: ''
  },
  fileSize: {
    type: Number,
    default: 0
  },
  mimeType: {
    type: String,
    default: 'application/octet-stream'
  },
  storageProvider: {
    type: String,
    enum: ['supabase', 'local'],
    default: 'supabase'
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'VERIFIED', 'REJECTED', 'PENDING'],
    default: 'pending'
  },
  verificationComment: {
    type: String,
    default: ''
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Document', documentSchema);
