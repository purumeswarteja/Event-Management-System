import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

/**
 * Get dashboard stats for the logged-in user
 */
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Events created by user
    const eventsCreatedCount = await Event.countDocuments({ organizerId: userId });

    // Events registered by user
    const registrationsCount = await Registration.countDocuments({
      userId,
      status: { $ne: 'cancelled' },
    });

    // Upcoming registered events
    const now = new Date();
    const upcomingRegistrations = await Registration.find({
      userId,
      status: { $ne: 'cancelled' },
    })
      .populate({
        path: 'eventId',
        match: { date: { $gte: now } },
      })
      .sort({ createdAt: -1 })
      .limit(5);

    // Filter out populated nulls if any event didn't match the date condition
    const activeUpcomingRegistrations = upcomingRegistrations.filter(r => r.eventId != null);

    // Events created by user with upcoming dates
    const upcomingCreatedEvents = await Event.find({
      organizerId: userId,
      date: { $gte: now },
      status: { $ne: 'cancelled' },
    })
      .sort({ date: 1 })
      .limit(5);

    // Recent activities (created events and registrations)
    const recentRegistrations = await Registration.find({ userId })
      .populate('eventId', 'title date venue')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentCreated = await Event.find({ organizerId: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    const activities = [
      ...recentRegistrations.map(r => ({
        id: r._id,
        type: 'registration',
        text: `Registered for "${r.eventId?.title || 'an event'}"`,
        date: r.createdAt,
        status: r.status,
      })),
      ...recentCreated.map(e => ({
        id: e._id,
        type: 'event_created',
        text: `Created event "${e.title}" (${e.status})`,
        date: e.createdAt,
        status: e.status,
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    return res.json({
      stats: {
        eventsCreated: eventsCreatedCount,
        eventsRegistered: registrationsCount,
        upcomingRegistrationsCount: activeUpcomingRegistrations.length,
        upcomingCreatedCount: upcomingCreatedEvents.length,
      },
      upcomingRegistrations: activeUpcomingRegistrations,
      upcomingCreatedEvents,
      activities,
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({ message: error.message || 'Error fetching dashboard stats' });
  }
};

/**
 * Get profile
 */
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Request Organizer Verification (User initiated)
 */
export const requestVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.organizerVerificationStatus === 'verified') {
      return res.status(400).json({ message: 'You are already a verified organizer.' });
    }

    if (user.organizerVerificationStatus === 'pending') {
      return res.status(400).json({ message: 'Verification request is already under review.' });
    }

    user.organizerVerificationStatus = 'pending';
    await user.save();

    return res.json({
      message: 'Verification request submitted. Administrators will review your profile.',
      user: {
        id: user._id,
        name: user.name,
        organizerVerificationStatus: user.organizerVerificationStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
