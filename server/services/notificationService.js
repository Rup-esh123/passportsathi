const Notification = require('../models/Notification');

/**
 * Creates in-app notification and logs stubbed email send
 */
const sendNotification = async ({ userId, title, message, type = 'INFO', userEmail = null }) => {
  try {
    // 1. Create In-app Notification DB record
    const notification = await Notification.create({
      userId,
      title,
      message,
      type
    });

    // 2. Nodemailer Stub Email Logging (Phase 2-8 requirement)
    if (userEmail) {
      console.log(`\n======================================================`);
      console.log(`[EMAIL STUB - Nodemailer Simulation]`);
      console.log(`To: ${userEmail}`);
      console.log(`Subject: ${title}`);
      console.log(`Body: ${message}`);
      console.log(`Timestamp: ${new Date().toISOString()}`);
      console.log(`======================================================\n`);
    }

    return notification;
  } catch (error) {
    console.error('[Notification Service Error]', error);
  }
};

module.exports = { sendNotification };
