import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import Report from './models/Report.js';
import { env } from './config/env.js';
import { generateTicketToken, hashTicketToken, generateQrDataUrl } from './utils/qrGenerator.js';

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

    // 1. Create Initial Admin Account (Requirement: Not created through public signup, seeded securely)
    const adminUser = await User.create({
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
    console.log('Created Admin account: admin@eventhub.com / Admin@123456');

    // 2. Create Sample Users
    const userSarah = await User.create({
      name: 'Dr. Sarah Johnson',
      email: 'sarah@eventhub.com',
      password: 'password123',
      role: 'user',
      accountStatus: 'active',
      organizerVerificationStatus: 'verified',
      isEmailVerified: true,
      isPhoneVerified: true,
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    });

    const userCultural = await User.create({
      name: 'Cultural Committee',
      email: 'cultural@eventhub.com',
      password: 'password123',
      role: 'user',
      accountStatus: 'active',
      organizerVerificationStatus: 'verified',
      isEmailVerified: true,
      isPhoneVerified: false,
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    });

    const userAlex = await User.create({
      name: 'Alex Rivera',
      email: 'alex@eventhub.com',
      password: 'password123',
      role: 'user',
      accountStatus: 'active',
      organizerVerificationStatus: 'pending',
      isEmailVerified: false,
      isPhoneVerified: false,
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    });

    const userJohn = await User.create({
      name: 'John Doe',
      email: 'demo@eventhub.com',
      password: 'password123',
      role: 'user',
      accountStatus: 'active',
      organizerVerificationStatus: 'unverified',
      isEmailVerified: false,
      isPhoneVerified: false,
      profileImage: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    });

    console.log('Created sample users.');

    // Dates for upcoming events
    const today = new Date();
    const eventDate1 = new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000);
    const eventDate2 = new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000);
    const eventDate3 = new Date(2026, 11, 20, 10, 0, 0);
    const eventDate4 = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);
    const eventDatePending = new Date(today.getTime() + 8 * 24 * 60 * 60 * 1000);
    const eventDateChanges = new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000);

    const deadline1 = new Date(eventDate1.getTime() - 24 * 60 * 60 * 1000);
    const deadline2 = new Date(eventDate2.getTime() - 24 * 60 * 60 * 1000);
    const deadline3 = new Date(eventDate3.getTime() - 48 * 60 * 60 * 1000);
    const deadline4 = new Date(eventDate4.getTime() - 24 * 60 * 60 * 1000);
    const deadlinePending = new Date(eventDatePending.getTime() - 24 * 60 * 60 * 1000);
    const deadlineChanges = new Date(eventDateChanges.getTime() - 24 * 60 * 60 * 1000);

    // 3. Create Approved Events
    const event1 = await Event.create({
      title: 'Blockchain Technology Workshop',
      description: 'Learn the fundamentals of blockchain technology, smart contract development with Solidity, and build your first decentralized application (DApp) hands-on.',
      category: 'Technology',
      banner: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1200&auto=format&fit=crop&q=80',
      date: eventDate1,
      startTime: '10:00 AM',
      endTime: '04:00 PM',
      venue: 'Tech Lab A',
      capacity: 50,
      registrationDeadline: deadline1,
      visibility: 'public',
      status: 'published',
      approvalStatus: 'approved',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
      lastSubmittedAt: new Date(),
      organizerId: userSarah._id,
      tags: ['Blockchain', 'Cryptocurrency', 'Web3', 'Intermediate'],
      rating: 4.8,
    });

    const event2 = await Event.create({
      title: 'Cultural Night 2026',
      description: 'Join us for an unforgettable evening of cultural dance performances, live classical and contemporary music, and theatrical celebrations under the stars.',
      category: 'Cultural',
      banner: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
      date: eventDate2,
      startTime: '06:00 PM',
      endTime: '10:00 PM',
      venue: 'Main Auditorium',
      capacity: 200,
      registrationDeadline: deadline2,
      visibility: 'public',
      status: 'published',
      approvalStatus: 'approved',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
      lastSubmittedAt: new Date(),
      organizerId: userCultural._id,
      tags: ['Dance', 'Music', 'Art', 'All Levels'],
      rating: 4.9,
    });

    const event3 = await Event.create({
      title: 'Tech Fest 2026',
      description: 'Innovation Meets Inspiration! Annual flagship technology festival featuring international keynote speakers, robotics competitions, and project showcases.',
      category: 'Technology',
      banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
      date: eventDate3,
      startTime: '09:00 AM',
      endTime: '06:00 PM',
      venue: 'RGUKT RK Valley',
      capacity: 500,
      registrationDeadline: deadline3,
      visibility: 'public',
      status: 'published',
      approvalStatus: 'approved',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
      lastSubmittedAt: new Date(),
      organizerId: userAlex._id,
      tags: ['Innovation', 'Hackathon', 'Robotics', 'Keynote'],
      rating: 5.0,
    });

    const event4 = await Event.create({
      title: 'National Hackathon & AI Sprint',
      description: '36-hour intense hackathon challenging students and developers to build transformative AI agents and machine learning solutions for real-world impact.',
      category: 'Academic',
      banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80',
      date: eventDate4,
      startTime: '08:00 AM',
      endTime: '08:00 PM',
      venue: 'Innovation Hub Hall 3',
      capacity: 100,
      registrationDeadline: deadline4,
      visibility: 'public',
      status: 'published',
      approvalStatus: 'approved',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
      lastSubmittedAt: new Date(),
      organizerId: userSarah._id,
      tags: ['AI', 'Hackathon', 'Coding', 'Prizes'],
      rating: 4.7,
    });

    // 4. Create Pending Event (Awaiting Admin Moderation)
    const pendingEvent = await Event.create({
      title: 'Zero-Day Cybersecurity & Ethical Hacking Bootcamp',
      description: 'Hands-on offensive and defensive cybersecurity training. Learn penetration testing, network sniffing, and vulnerability assessments in a sandboxed lab environment.',
      category: 'Technology',
      banner: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
      date: eventDatePending,
      startTime: '10:00 AM',
      endTime: '04:00 PM',
      venue: 'Cyber Range Lab 4',
      capacity: 40,
      registrationDeadline: deadlinePending,
      visibility: 'public',
      status: 'published',
      approvalStatus: 'pending',
      lastSubmittedAt: new Date(),
      organizerId: userAlex._id,
      tags: ['Cybersecurity', 'EthicalHacking', 'Networking'],
      rating: 4.6,
    });

    // 5. Create Changes Requested Event
    const changesEvent = await Event.create({
      title: 'Inter-College Music Fiesta 2026',
      description: 'Battle of the university bands with acoustic and electric sets.',
      category: 'Music',
      banner: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80',
      date: eventDateChanges,
      startTime: '05:00 PM',
      endTime: '11:00 PM',
      venue: 'Open Air Amphitheater',
      capacity: 350,
      registrationDeadline: deadlineChanges,
      visibility: 'public',
      status: 'published',
      approvalStatus: 'changes_requested',
      requestedChanges: 'Please clarify noise permit approval and provide the finalized list of participating colleges before approval.',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
      lastSubmittedAt: new Date(),
      organizerId: userJohn._id,
      tags: ['Music', 'Concert', 'Live'],
      rating: 4.5,
    });

    console.log('Created sample approved, pending, and changes_requested events.');

    // 6. Create sample registrations
    const token1 = generateTicketToken();
    const token1Hash = hashTicketToken(token1);
    const reg1 = new Registration({
      userId: userJohn._id,
      eventId: event1._id,
      ticketTokenHash: token1Hash,
      status: 'registered',
    });
    reg1.qrCodeDataUrl = await generateQrDataUrl({
      token: token1,
      ticketId: reg1._id.toString(),
      eventId: event1._id.toString(),
    });
    await reg1.save();

    const token3 = generateTicketToken();
    const token3Hash = hashTicketToken(token3);
    const reg3 = new Registration({
      userId: userJohn._id,
      eventId: event3._id,
      ticketTokenHash: token3Hash,
      status: 'registered',
    });
    reg3.qrCodeDataUrl = await generateQrDataUrl({
      token: token3,
      ticketId: reg3._id.toString(),
      eventId: event3._id.toString(),
    });
    await reg3.save();

    // 7. Create a Sample Event Report (Fraud Prevention Demonstration)
    await Report.create({
      eventId: pendingEvent._id,
      reportedBy: userSarah._id,
      reason: 'Misleading information',
      description: 'The venue listed as Cyber Range Lab 4 has conflicting bookings for another departmental examination on that date. Please verify venue reservation details.',
      status: 'pending',
    });

    console.log('Created sample registrations and moderation report.');
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
