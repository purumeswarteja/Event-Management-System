import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import { generateTicketToken, hashTicketToken, generateQrDataUrl } from '../utils/qrGenerator.js';

/**
 * Register the authenticated user for an event
 */
export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.body;
    const userId = req.user.id;

    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required.' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Business Rule 5: Users cannot register for their own events
    if (event.organizerId.toString() === userId.toString()) {
      return res.status(400).json({ message: 'Organizers cannot register for their own events.' });
    }

    // Business Rule 8: Cancelled events cannot accept new registrations
    if (event.status === 'cancelled') {
      return res.status(400).json({ message: 'This event has been cancelled and is no longer accepting registrations.' });
    }

    // Check if event is approved by admin
    if (event.approvalStatus && event.approvalStatus !== 'approved') {
      return res.status(400).json({ message: 'This event has not been approved by administrators yet.' });
    }

    // Check if event is published
    if (event.status !== 'published') {
      return res.status(400).json({ message: 'This event is not currently open for registrations.' });
    }

    // Business Rule 7: Check registration deadline
    const now = new Date();
    if (now > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed for this event.' });
    }

    // Business Rule 7: Check event capacity
    const currentCount = await Registration.countDocuments({
      eventId: event._id,
      status: { $ne: 'cancelled' },
    });

    if (currentCount >= event.capacity) {
      return res.status(400).json({ message: 'This event has reached its maximum participant capacity.' });
    }

    // Business Rule 6: Prevent duplicate registration
    let existingReg = await Registration.findOne({ userId, eventId: event._id });
    if (existingReg) {
      if (existingReg.status !== 'cancelled') {
        return res.status(400).json({ message: 'You are already registered for this event.' });
      }
      // If previously cancelled, re-activate with a fresh secure token
      const ticketToken = generateTicketToken();
      const ticketTokenHash = hashTicketToken(ticketToken);

      const qrPayload = {
        token: ticketToken,
        ticketId: existingReg._id.toString(),
        eventId: event._id.toString(),
      };
      const qrCodeDataUrl = await generateQrDataUrl(qrPayload);

      existingReg.ticketTokenHash = ticketTokenHash;
      existingReg.status = 'registered';
      existingReg.checkedInAt = null;
      existingReg.qrCodeDataUrl = qrCodeDataUrl;
      await existingReg.save();

      const populated = await Registration.findById(existingReg._id)
        .populate('eventId')
        .populate('userId', 'name email profileImage');

      return res.status(200).json({
        message: 'Successfully re-registered for this event!',
        registration: populated,
        ticketToken,
      });
    }

    // Generate cryptographically secure token & QR Code
    const ticketToken = generateTicketToken();
    const ticketTokenHash = hashTicketToken(ticketToken);

    // Initial placeholder for registration record to get _id
    const registration = new Registration({
      userId,
      eventId: event._id,
      ticketTokenHash,
      status: 'registered',
    });

    const qrPayload = {
      token: ticketToken,
      ticketId: registration._id.toString(),
      eventId: event._id.toString(),
    };
    registration.qrCodeDataUrl = await generateQrDataUrl(qrPayload);

    await registration.save();

    // Increment registeredCount on Event
    await Event.findByIdAndUpdate(event._id, { $inc: { registeredCount: 1 } });

    const populated = await Registration.findById(registration._id)
      .populate('eventId')
      .populate('userId', 'name email profileImage');

    return res.status(201).json({
      message: 'Registration successful! Your unique QR ticket has been generated.',
      registration: populated,
      ticketToken,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You are already registered for this event.' });
    }
    console.error('Registration error:', error);
    return res.status(500).json({ message: error.message || 'Error processing registration.' });
  }
};

/**
 * Get all registrations of logged in user (My Registrations)
 */
export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.user.id })
      .populate({
        path: 'eventId',
        populate: { path: 'organizerId', select: 'name email profileImage' },
      })
      .sort({ createdAt: -1 });

    return res.json({ registrations });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching registrations.' });
  }
};

/**
 * Get all tickets of logged in user (My Tickets)
 */
export const getMyTickets = async (req, res) => {
  try {
    const registrations = await Registration.find({
      userId: req.user.id,
      status: { $ne: 'cancelled' },
    })
      .populate('eventId')
      .populate('userId', 'name email profileImage')
      .sort({ createdAt: -1 });

    const tickets = registrations.map(reg => ({
      ticketId: reg._id,
      status: reg.status, // 'registered' or 'checked_in'
      checkedInAt: reg.checkedInAt,
      qrCodeDataUrl: reg.qrCodeDataUrl,
      event: reg.eventId,
      participant: {
        name: reg.userId?.name || req.user.name,
        email: reg.userId?.email || req.user.email,
        profileImage: reg.userId?.profileImage || req.user.profileImage,
      },
      registeredAt: reg.createdAt,
    }));

    return res.json({ tickets });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching tickets.' });
  }
};

/**
 * Cancel a registration
 */
export const cancelRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const registration = await Registration.findById(id).populate('eventId');

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    if (registration.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only cancel your own registrations.' });
    }

    if (registration.status === 'checked_in') {
      return res.status(400).json({ message: 'Cannot cancel a ticket that has already been checked in.' });
    }

    registration.status = 'cancelled';
    await registration.save();

    // Decrement registered count
    if (registration.eventId) {
      await Event.findByIdAndUpdate(registration.eventId._id, { $inc: { registeredCount: -1 } });
    }

    return res.json({ message: 'Registration cancelled successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error cancelling registration.' });
  }
};

/**
 * Verify QR Ticket (Requirement 7)
 * Workflow:
 * 1. Event creator scans participant's QR code.
 * 2. Scanned data sent to backend.
 * 3. Token hashed and verified.
 * 4. Checks event matching, cancellation, already checked in.
 * 5. Atomic check-in prevents duplicate scans.
 */
export const verifyTicket = async (req, res) => {
  try {
    const eventId = req.params.eventId || req.body.eventId;
    const tokenData = req.body.tokenData || req.body.token;

    if (!tokenData) {
      return res.status(400).json({
        verified: false,
        resultType: 'invalid',
        message: 'Invalid Ticket: No ticket token provided.',
      });
    }

    if (!eventId) {
      return res.status(400).json({
        verified: false,
        resultType: 'invalid',
        message: 'Invalid Request: Event ID is required for verification.',
      });
    }

    // Verify requesting user is the creator of this event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        verified: false,
        resultType: 'not_found',
        message: 'Event not found.',
      });
    }

    if (event.organizerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        verified: false,
        resultType: 'unauthorized',
        message: 'Unauthorized. Only the event creator can verify tickets for this event.',
      });
    }

    // Parse token: might be string or JSON
    let token = tokenData;
    let explicitTicketId = null;
    let explicitEventId = null;

    if (typeof tokenData === 'string' && tokenData.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(tokenData);
        token = parsed.token || parsed.ticketToken || tokenData;
        explicitTicketId = parsed.ticketId || parsed.registrationId;
        explicitEventId = parsed.eventId;
      } catch (e) {
        // use raw string
      }
    }

    // Check wrong event if explicitEventId is provided
    if (explicitEventId && explicitEventId.toString() !== eventId.toString()) {
      return res.status(400).json({
        verified: false,
        resultType: 'wrong_event',
        message: 'Wrong Event: This ticket was issued for a different event!',
      });
    }

    const hashed = hashTicketToken(token);

    // Find registration by hash or explicit id
    let regQuery = { ticketTokenHash: hashed };
    if (explicitTicketId) {
      regQuery = { $or: [{ ticketTokenHash: hashed }, { _id: explicitTicketId }] };
    }

    const registration = await Registration.findOne(regQuery)
      .populate('userId', 'name email profileImage')
      .populate('eventId', 'title date venue');

    if (!registration) {
      return res.status(404).json({
        verified: false,
        resultType: 'invalid',
        message: 'Invalid Ticket: Ticket not recognized or token does not exist. Entry rejected.',
      });
    }

    // Requirement: Check whether registration belongs to that event
    if (registration.eventId._id.toString() !== eventId.toString()) {
      return res.status(400).json({
        verified: false,
        resultType: 'wrong_event',
        message: `Wrong Event: This ticket is for "${registration.eventId?.title || 'Another Event'}", not this event!`,
        attendee: {
          name: registration.userId?.name,
          email: registration.userId?.email,
        },
      });
    }

    // Requirement: Check whether registration is cancelled
    if (registration.status === 'cancelled') {
      return res.status(400).json({
        verified: false,
        resultType: 'cancelled',
        message: 'Cancelled Registration: This registration was cancelled by the participant. Entry rejected.',
        attendee: {
          name: registration.userId?.name,
          email: registration.userId?.email,
        },
      });
    }

    // Requirement: Check whether ticket has already been used
    if (registration.status === 'checked_in') {
      return res.status(400).json({
        verified: false,
        resultType: 'already_scanned',
        message: 'Already Scanned: Duplicate entry warning! This ticket has already been used.',
        checkedInAt: registration.checkedInAt,
        attendee: {
          name: registration.userId?.name,
          email: registration.userId?.email,
          profileImage: registration.userId?.profileImage,
        },
      });
    }

    // Atomic update to avoid race conditions when two scanners scan simultaneously
    const updated = await Registration.findOneAndUpdate(
      {
        _id: registration._id,
        status: 'registered',
        eventId: event._id,
      },
      {
        $set: {
          status: 'checked_in',
          checkedInAt: new Date(),
        },
      },
      { new: true }
    ).populate('userId', 'name email profileImage');

    if (!updated) {
      // Race condition occurred: another scanner checked in in the meantime
      const latest = await Registration.findById(registration._id).populate('userId', 'name email');
      return res.status(400).json({
        verified: false,
        resultType: 'already_scanned',
        message: 'Already Scanned: Duplicate entry warning! Ticket was just checked in.',
        checkedInAt: latest?.checkedInAt,
        attendee: {
          name: latest?.userId?.name,
          email: latest?.userId?.email,
        },
      });
    }

    return res.json({
      verified: true,
      resultType: 'valid',
      message: 'Valid Ticket: Entry approved!',
      attendee: {
        id: updated.userId?._id,
        name: updated.userId?.name,
        email: updated.userId?.email,
        profileImage: updated.userId?.profileImage,
      },
      checkedInAt: updated.checkedInAt,
    });
  } catch (error) {
    console.error('verifyTicket error:', error);
    return res.status(500).json({
      verified: false,
      resultType: 'error',
      message: error.message || 'Internal server error while verifying ticket.',
    });
  }
};
