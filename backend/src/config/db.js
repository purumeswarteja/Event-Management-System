import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  const mongoUri = env.mongoUri;
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(mongoUri, {
      dbName: 'eventhub',
    });
    console.log('MongoDB connected successfully to database: eventhub');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}
