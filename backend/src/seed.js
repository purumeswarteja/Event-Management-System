import mongoose from 'mongoose';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import Report from './models/Report.js';
import { env } from './config/env.js';

async function seed() {
  try {
    console.log('Connecting to MongoDB eventhub...');
    await mongoose.connect(env.mongoUri, { dbName: 'eventhub' });
    console.log('Connected.');

    // Clear existing collections
    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    await Report.deleteMany({});
    console.log('Cleared existing data in eventhub.');

    // Create Initial Admin Account (Requirement: Not created through public signup, seeded securely)
    await User.create({
      name: 'Security Admin',
      email: 'admin@eventhub.com',
      password: 'Admin@123456',
      role: 'admin',
      accountStatus: 'active',
      organizerVerificationStatus: 'verified',
      isEmailVerified: true,
      isPhoneVerified: true,
      profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    });
    console.log('Created Admin account: admin@eventhub.com');

    console.log('Database initialized with admin account only (no default events or sample data).');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
