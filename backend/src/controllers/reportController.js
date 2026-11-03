import Report from '../models/Report.js';
import Event from '../models/Event.js';

/**
 * Submit an event report (Authenticated users)
 */
export const createReport = async (req, res) => {
  try {
    const { eventId, reason, description } = req.body;
    const reportedBy = req.user.id;

    if (!eventId || !reason) {
      return res.status(400).json({ message: 'Event ID and reason are required.' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Prevent reporting own event
    if (event.organizerId.toString() === reportedBy.toString()) {
      return res.status(400).json({ message: 'You cannot report your own event.' });
    }

    // Prevent duplicate pending reports from the same user for this event
    const existingReport = await Report.findOne({
      eventId,
      reportedBy,
      status: { $in: ['pending', 'reviewed'] },
    });

    if (existingReport) {
      return res.status(400).json({
        message: 'You have already submitted an active report for this event. Our moderation team is reviewing it.',
      });
    }

    const report = await Report.create({
      eventId,
      reportedBy,
      reason,
      description: description ? description.trim() : '',
      status: 'pending',
    });

    return res.status(201).json({
      message: 'Report submitted successfully. Thank you for helping keep EventHub safe!',
      report,
    });
  } catch (error) {
    console.error('createReport error:', error);
    return res.status(500).json({ message: error.message || 'Error submitting report.' });
  }
};

/**
 * Get user's own submitted reports
 */
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ reportedBy: req.user.id })
      .populate('eventId', 'title date venue banner')
      .sort({ createdAt: -1 });

    return res.json({ reports });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error fetching reports.' });
  }
};
