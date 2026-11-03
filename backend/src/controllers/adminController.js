import Event from '../models/Event.js';
import User from '../models/User.js';
import Report from '../models/Report.js';
import Registration from '../models/Registration.js';

/**
 * Get Admin Overview Statistics
 */
export const getAdminOverview = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const pendingEvents = await Event.countDocuments({ approvalStatus: 'pending' });
    const approvedEvents = await Event.countDocuments({ approvalStatus: 'approved' });
    const rejectedEvents = await Event.countDocuments({ approvalStatus: 'rejected' });
    const changesRequestedEvents = await Event.countDocuments({ approvalStatus: 'changes_requested' });
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const totalReports = await Report.countDocuments();
    const suspendedUsers = await User.countDocuments({ accountStatus: 'suspended' });

    // Recent 5 pending events
    const recentPending = await Event.find({ approvalStatus: 'pending' })
      .populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified')
      .sort({ lastSubmittedAt: -1, createdAt: -1 })
      .limit(5);

    // Recent 5 reports
    const recentReports = await Report.find()
      .populate('eventId', 'title date banner venue organizerId')
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.json({
      stats: {
        totalUsers,
        totalEvents,
        pendingEvents,
        approvedEvents,
        rejectedEvents,
        changesRequestedEvents,
        reportedEvents: pendingReports,
        totalReports,
        suspendedUsers,
      },
      recentPending,
      recentReports,
    });
  } catch (error) {
    console.error('getAdminOverview error:', error);
    return res.status(500).json({ message: error.message || 'Error fetching admin overview stats.' });
  }
};

/**
 * List Pending Events awaiting approval
 */
export const getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ approvalStatus: 'pending' })
      .populate('organizerId', 'name email profileImage phone organizerVerificationStatus isEmailVerified isPhoneVerified accountStatus')
      .sort({ lastSubmittedAt: -1, createdAt: -1 });

    return res.json({ events });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching pending events.' });
  }
};

/**
 * List Approved Events
 */
export const getApprovedEvents = async (req, res) => {
  try {
    const events = await Event.find({ approvalStatus: 'approved' })
      .populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified isPhoneVerified')
      .populate('reviewedBy', 'name email')
      .sort({ reviewedAt: -1, date: 1 });

    return res.json({ events });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching approved events.' });
  }
};

/**
 * List Rejected Events
 */
export const getRejectedEvents = async (req, res) => {
  try {
    const events = await Event.find({ approvalStatus: 'rejected' })
      .populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified isPhoneVerified')
      .populate('reviewedBy', 'name email')
      .sort({ reviewedAt: -1 });

    return res.json({ events });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching rejected events.' });
  }
};

/**
 * Approve an event
 */
export const approveEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).populate('organizerId', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    event.approvalStatus = 'approved';
    event.reviewedBy = req.user.id;
    event.reviewedAt = new Date();
    event.rejectionReason = '';
    event.requestedChanges = '';

    await event.save();

    return res.json({
      message: `Event "${event.title}" has been successfully approved!`,
      event,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error approving event.' });
  }
};

/**
 * Reject an event (Requires rejection reason)
 */
export const rejectEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: 'A rejection reason is required.' });
    }

    const event = await Event.findById(id).populate('organizerId', 'name email');
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    event.approvalStatus = 'rejected';
    event.rejectionReason = reason.trim();
    event.reviewedBy = req.user.id;
    event.reviewedAt = new Date();

    await event.save();

    return res.json({
      message: `Event "${event.title}" has been rejected.`,
      event,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error rejecting event.' });
  }
};

/**
 * Request modifications to an event (Requires change instructions)
 */
export const requestChanges = async (req, res) => {
  try {
    const { id } = req.params;
    const { instructions } = req.body;

    if (!instructions || !instructions.trim()) {
      return res.status(400).json({ message: 'Instructions for requested changes are required.' });
    }

    const event = await Event.findById(id).populate('organizerId', 'name email');
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    event.approvalStatus = 'changes_requested';
    event.requestedChanges = instructions.trim();
    event.reviewedBy = req.user.id;
    event.reviewedAt = new Date();

    await event.save();

    return res.json({
      message: `Modifications requested for "${event.title}". Organizer can now review and resubmit.`,
      event,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error requesting changes.' });
  }
};

/**
 * Get all users with stats (User Management)
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    const userIds = users.map(u => u._id);

    const eventCounts = await Event.aggregate([
      { $match: { organizerId: { $in: userIds } } },
      { $group: { _id: '$organizerId', count: { $sum: 1 } } }
    ]);
    const eventCountMap = {};
    eventCounts.forEach(c => { eventCountMap[c._id.toString()] = c.count; });

    const enrichedUsers = users.map(u => {
      const obj = u.toObject();
      obj.eventsCreatedCount = eventCountMap[u._id.toString()] || 0;
      return obj;
    });

    return res.json({ users: enrichedUsers });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching users.' });
  }
};

/**
 * Suspend user account
 */
export const suspendUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot suspend your own admin account.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.accountStatus = 'suspended';
    await user.save();

    // Cancel published events by this user
    await Event.updateMany(
      { organizerId: user._id, status: 'published' },
      { status: 'cancelled' }
    );

    return res.json({
      message: `User account for ${user.name} (${user.email}) has been suspended.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        accountStatus: user.accountStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error suspending user.' });
  }
};

/**
 * Reactivate user account
 */
export const reactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.accountStatus = 'active';
    await user.save();

    return res.json({
      message: `User account for ${user.name} has been reactivated.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        accountStatus: user.accountStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error reactivating user.' });
  }
};

/**
 * Verify or reject organizer status
 */
export const verifyOrganizer = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['verified', 'rejected', 'unverified'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status. Must be verified, rejected, or unverified.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.organizerVerificationStatus = status;
    if (status === 'verified') {
      user.isEmailVerified = true;
    }
    await user.save();

    return res.json({
      message: `Organizer status for ${user.name} updated to ${status}.`,
      user: {
        id: user._id,
        name: user.name,
        organizerVerificationStatus: user.organizerVerificationStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error updating verification status.' });
  }
};

/**
 * Get all participant reports
 */
export const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate({
        path: 'eventId',
        populate: {
          path: 'organizerId',
          select: 'name email organizerVerificationStatus accountStatus',
        },
      })
      .populate('reportedBy', 'name email profileImage')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.json({ reports });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching reports.' });
  }
};

/**
 * Dismiss report as invalid
 */
export const dismissReport = async (req, res) => {
  try {
    const { id } = req.params;
    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    report.status = 'dismissed';
    report.reviewedBy = req.user.id;
    report.actionTaken = 'Dismissed as invalid or unverified';
    await report.save();

    return res.json({ message: 'Report dismissed.', report });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error dismissing report.' });
  }
};

/**
 * Resolve report and remove/suspend fraudulent event
 */
export const resolveReportAndRemoveEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, suspendOrganizer } = req.body;

    const report = await Report.findById(id).populate('eventId');
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    if (report.eventId) {
      const event = await Event.findById(report.eventId._id);
      if (event) {
        event.status = 'cancelled';
        event.approvalStatus = 'rejected';
        event.rejectionReason = `Event removed due to resolved violation report: ${report.reason}`;
        await event.save();
      }

      if (suspendOrganizer && event?.organizerId) {
        await User.findByIdAndUpdate(event.organizerId, { accountStatus: 'suspended' });
      }
    }

    report.status = 'resolved';
    report.reviewedBy = req.user.id;
    report.actionTaken = action || 'Event cancelled and removed from platform';
    await report.save();

    return res.json({
      message: 'Report resolved and event removed successfully.',
      report,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error resolving report.' });
  }
};
