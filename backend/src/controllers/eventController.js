import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';

/**
 * List all published, public events for exploration
 */
export const listEvents = async (req, res) => {
  try {
    const { search, category, location, dateFilter } = req.query;

    const query = {
      visibility: 'public',
      status: 'published',
      approvalStatus: 'approved',
    };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (location) {
      query.venue = { $regex: location, $options: 'i' };
    }

    if (dateFilter && dateFilter !== 'all') {
      const now = new Date();
      if (dateFilter === 'upcoming') {
        query.date = { $gte: now };
      } else if (dateFilter === 'today') {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setHours(23, 59, 59, 999);
        query.date = { $gte: start, $lte: end };
      } else if (dateFilter === 'thisWeek') {
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        query.date = { $gte: now, $lte: nextWeek };
      }
    }

    const events = await Event.find(query)
      .populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified isPhoneVerified')
      .sort({ date: 1 });

    // Compute live registration count for each event
    const eventIds = events.map(e => e._id);
    const regCounts = await Registration.aggregate([
      { $match: { eventId: { $in: eventIds }, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$eventId', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    regCounts.forEach(item => {
      countMap[item._id.toString()] = item.count;
    });

    const enrichedEvents = events.map(e => {
      const obj = e.toObject();
      obj.registeredCount = countMap[e._id.toString()] || 0;
      obj.isSoldOut = obj.registeredCount >= obj.capacity;
      return obj;
    });

    return res.json({ events: enrichedEvents });
  } catch (error) {
    console.error('listEvents error:', error);
    return res.status(500).json({ message: error.message || 'Error fetching events' });
  }
};

/**
 * Get single event details
 */
export const getEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified isPhoneVerified phone');

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const registeredCount = await Registration.countDocuments({
      eventId: event._id,
      status: { $ne: 'cancelled' },
    });

    const checkedInCount = await Registration.countDocuments({
      eventId: event._id,
      status: 'checked_in',
    });

    const eventObj = event.toObject();
    eventObj.registeredCount = registeredCount;
    eventObj.checkedInCount = checkedInCount;
    eventObj.isSoldOut = registeredCount >= event.capacity;

    // Check if registration deadline has passed
    const now = new Date();
    eventObj.isRegistrationClosed = now > new Date(event.registrationDeadline) || eventObj.isSoldOut || event.status !== 'published';

    return res.json({ event: eventObj });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching event' });
  }
};

/**
 * Create a new event (Draft or Published)
 */
export const createEvent = async (req, res) => {
  try {
    if (req.user.accountStatus === 'suspended') {
      return res.status(403).json({ message: 'Your account is suspended. You cannot create events.' });
    }

    const {
      title,
      description,
      category,
      banner,
      date,
      startTime,
      endTime,
      venue,
      capacity,
      registrationDeadline,
      visibility,
      status,
      tags,
    } = req.body;

    if (!title || !description || !date || !venue || !capacity || !registrationDeadline) {
      return res.status(400).json({
        message: 'Please provide all required fields: title, description, date, venue, capacity, and registrationDeadline.',
      });
    }

    // If created by an admin, auto-approve immediately without requiring separate moderation
    const isAdmin = req.user.role === 'admin';
    const approvalStatus = isAdmin ? 'approved' : 'pending';

    const event = await Event.create({
      title: title.trim(),
      description,
      category: category || 'General',
      banner: banner || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
      date: new Date(date),
      startTime: startTime || '10:00 AM',
      endTime: endTime || '05:00 PM',
      venue: venue.trim(),
      capacity: Number(capacity),
      registrationDeadline: new Date(registrationDeadline),
      visibility: visibility === 'private' ? 'private' : 'public',
      status: status === 'draft' ? 'draft' : 'published',
      approvalStatus,
      lastSubmittedAt: new Date(),
      reviewedBy: isAdmin ? req.user.id : null,
      reviewedAt: isAdmin ? new Date() : null,
      organizerId: req.user.id,
      tags: Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });

    const populated = await Event.findById(event._id).populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified isPhoneVerified');

    return res.status(201).json({
      message: isAdmin
        ? 'Event created and published directly by administrator!'
        : 'Event submitted successfully for admin approval! It will appear publicly once approved.',
      event: populated,
    });
  } catch (error) {
    console.error('createEvent error:', error);
    return res.status(500).json({ message: error.message || 'Error creating event' });
  }
};

/**
 * Get all events created by logged-in user
 */
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.user.id }).sort({ createdAt: -1 });

    const eventIds = events.map(e => e._id);
    const stats = await Registration.aggregate([
      { $match: { eventId: { $in: eventIds } } },
      {
        $group: {
          _id: '$eventId',
          totalRegistered: {
            $sum: { $cond: [{ $ne: ['$status', 'cancelled'] }, 1, 0] },
          },
          checkedIn: {
            $sum: { $cond: [{ $eq: ['$status', 'checked_in'] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = {};
    stats.forEach(s => {
      statsMap[s._id.toString()] = s;
    });

    const enrichedEvents = events.map(e => {
      const obj = e.toObject();
      const s = statsMap[e._id.toString()] || { totalRegistered: 0, checkedIn: 0 };
      obj.registeredCount = s.totalRegistered;
      obj.checkedInCount = s.checkedIn;
      obj.attendanceRate = obj.registeredCount > 0 ? Math.round((obj.checkedInCount / obj.registeredCount) * 100) : 0;
      return obj;
    });

    return res.json({ events: enrichedEvents });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching user events' });
  }
};

/**
 * Update an event (Only creator can update)
 */
export const updateEvent = async (req, res) => {
  try {
    if (req.user.accountStatus === 'suspended') {
      return res.status(403).json({ message: 'Your account is suspended. You cannot edit events.' });
    }

    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only edit your own events.' });
    }

    // Critical fields that require re-approval if changed after approval
    const criticalFields = ['title', 'description', 'venue', 'date', 'capacity', 'startTime', 'endTime'];
    let criticalFieldModified = false;

    criticalFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'date') {
          if (new Date(req.body[field]).getTime() !== new Date(event[field]).getTime()) {
            criticalFieldModified = true;
          }
        } else if (field === 'capacity') {
          if (Number(req.body[field]) !== Number(event[field])) {
            criticalFieldModified = true;
          }
        } else if (req.body[field].toString().trim() !== (event[field] || '').toString().trim()) {
          criticalFieldModified = true;
        }
      }
    });

    const fields = [
      'title', 'description', 'category', 'banner', 'date',
      'startTime', 'endTime', 'venue', 'capacity',
      'registrationDeadline', 'visibility', 'status', 'tags'
    ];

    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'date' || field === 'registrationDeadline') {
          event[field] = new Date(req.body[field]);
        } else if (field === 'capacity') {
          event[field] = Number(req.body[field]);
        } else {
          event[field] = req.body[field];
        }
      }
    });

    // Rule: If an organizer modifies important details after approval, require another admin review (admins bypass this)
    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && event.approvalStatus === 'approved' && criticalFieldModified) {
      event.approvalStatus = 'pending';
      event.lastSubmittedAt = new Date();
      event.reviewedBy = null;
      event.reviewedAt = null;
    } else if (!isAdmin && event.approvalStatus === 'changes_requested') {
      // If organizer updates event where changes were requested, put back to pending
      event.approvalStatus = 'pending';
      event.lastSubmittedAt = new Date();
    }

    await event.save();
    const updated = await Event.findById(event._id).populate('organizerId', 'name email profileImage organizerVerificationStatus isEmailVerified');

    let msg = 'Event updated successfully.';
    if (event.approvalStatus === 'pending') {
      msg = 'Event details updated and submitted for administrator re-approval.';
    }

    return res.json({ message: msg, event: updated });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error updating event' });
  }
};

/**
 * Resubmit an event (from changes_requested or rejected)
 */
export const resubmitEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only resubmit your own events.' });
    }

    event.approvalStatus = 'pending';
    event.lastSubmittedAt = new Date();
    await event.save();

    return res.json({
      message: 'Event successfully resubmitted for admin review.',
      event,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error resubmitting event' });
  }
};

/**
 * Delete an event (Only creator can delete)
 */
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only delete your own events.' });
    }

    // Delete registrations associated with this event
    await Registration.deleteMany({ eventId: event._id });
    await Event.findByIdAndDelete(event._id);

    return res.json({ message: 'Event and associated registrations deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error deleting event' });
  }
};

/**
 * Publish a draft event
 */
export const publishEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only publish your own events.' });
    }

    // Business Rule: A pending or rejected event cannot be published
    if (event.approvalStatus !== 'approved') {
      return res.status(400).json({
        message: `Cannot publish event. Current approval status is "${event.approvalStatus}". Only approved events can be published.`,
      });
    }

    event.status = 'published';
    await event.save();

    return res.json({ message: 'Event published successfully!', event });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error publishing event' });
  }
};

/**
 * Cancel an event
 */
export const cancelEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only cancel your own events.' });
    }

    event.status = 'cancelled';
    await event.save();

    return res.json({ message: 'Event cancelled successfully.', event });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error cancelling event' });
  }
};

/**
 * View registered participants (Only creator can view)
 */
export const getEventParticipants = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. Only the event creator can access participants.' });
    }

    const participants = await Registration.find({ eventId: event._id })
      .populate('userId', 'name email profileImage')
      .sort({ createdAt: -1 });

    return res.json({
      event: {
        id: event._id,
        title: event.title,
        capacity: event.capacity,
        date: event.date,
        venue: event.venue,
      },
      participants: participants.map(p => ({
        id: p._id,
        _id: p._id,
        user: p.userId,
        status: p.status,
        checkedInAt: p.checkedInAt,
        registeredAt: p.createdAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching participants' });
  }
};

/**
 * Attendance Report for an event (Requirement 8)
 */
export const getAttendanceReport = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. Only the event creator can view attendance reports.' });
    }

    const registrations = await Registration.find({ eventId: event._id })
      .populate('userId', 'name email profileImage')
      .sort({ createdAt: 1 });

    const totalRegistered = registrations.filter(r => r.status !== 'cancelled').length;
    const totalCheckedIn = registrations.filter(r => r.status === 'checked_in').length;
    const notCheckedIn = registrations.filter(r => r.status === 'registered').length;
    const cancelledCount = registrations.filter(r => r.status === 'cancelled').length;
    const attendancePercentage = totalRegistered > 0 ? Math.round((totalCheckedIn / totalRegistered) * 100) : 0;

    return res.json({
      event: {
        id: event._id,
        title: event.title,
        venue: event.venue,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        capacity: event.capacity,
      },
      summary: {
        totalRegistered,
        totalCheckedIn,
        notCheckedIn,
        cancelledCount,
        attendancePercentage,
        capacity: event.capacity,
      },
      participants: registrations.map(r => ({
        registrationId: r._id,
        name: r.userId?.name || 'Unknown',
        email: r.userId?.email || 'N/A',
        profileImage: r.userId?.profileImage || '',
        status: r.status,
        registeredAt: r.createdAt,
        checkedInAt: r.checkedInAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error generating attendance report' });
  }
};
