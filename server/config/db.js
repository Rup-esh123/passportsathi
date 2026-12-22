const mongoose = require('mongoose');

let mongoServer;

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/passport_automation';
  const isProduction = process.env.NODE_ENV === 'production';

  try {
    // Attempt standard connection to MongoDB with cloud-safe timeout
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: isProduction ? 15000 : 5000
    });
    console.log(`[Database] MongoDB Connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.error(`[Database] Connection to '${mongoUri}' failed: ${err.message}`);

    if (isProduction) {
      console.error('[Database] FATAL: Production environment detected. Refusing in-memory fallback. Please verify MONGODB_URI and IP whitelist.');
      process.exit(1);
    }

    console.warn('[Database] Development environment: Starting MongoMemoryServer local fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      await mongoose.connect(inMemoryUri);
      console.log(`[Database] MongoMemoryServer connected successfully at: ${inMemoryUri}`);
    } catch (memErr) {
      console.error('[Database] MongoMemoryServer initialization error:', memErr.message);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
