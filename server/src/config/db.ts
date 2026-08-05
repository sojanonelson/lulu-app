import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lulu_apartment';
    await mongoose.connect(connStr);
    console.log(`[MongoDB] Connected successfully to ${connStr}`);
  } catch (error) {
    console.error('[MongoDB] Connection error:', error);
    // In prototype/dev mode, log warning so app can continue if MongoDB is starting
  }
};
