const multer = require('multer');

// In-Memory Storage configuration for cloud / Supabase uploads
const storage = multer.memoryStorage();

// File Filter (MIME Whitelist)
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type! Only PDF, JPG, and PNG files are allowed.'), false);
  }
};

// Upload Middleware Instance (Max 5MB per file)
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB limit
  }
});

module.exports = upload;
