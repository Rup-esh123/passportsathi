const Application = require('../models/Application');

/**
 * Generates a unique Application ID in format PAS-YYYY-NNNNNN
 * e.g., PAS-2026-000123
 */
const generateApplicationId = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `PAS-${currentYear}-`;

  // Find the latest application for current year
  const lastApp = await Application.findOne({
    applicationId: { $regex: `^${prefix}` }
  })
    .sort({ createdAt: -1 })
    .select('applicationId');

  let nextSequence = 1;
  if (lastApp && lastApp.applicationId) {
    const parts = lastApp.applicationId.split('-');
    if (parts.length === 3) {
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSequence = lastSeq + 1;
      }
    }
  }

  const paddedSequence = String(nextSequence).padStart(6, '0');
  const generatedId = `${prefix}${paddedSequence}`;

  // Double check uniqueness just in case
  const exists = await Application.findOne({ applicationId: generatedId });
  if (exists) {
    // Add random suffix fallback if collision
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${String(nextSequence + 1).padStart(6, '0')}`;
  }

  return generatedId;
};

module.exports = { generateApplicationId };
