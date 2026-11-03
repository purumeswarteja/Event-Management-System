import { Router } from 'express';
import {
  listEvents,
  getEvent,
  createEvent,
  getMyEvents,
  updateEvent,
  deleteEvent,
  publishEvent,
  cancelEvent,
  resubmitEvent,
  getEventParticipants,
  getAttendanceReport,
} from '../controllers/eventController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.get('/', listEvents);
router.get('/my-events', protect, getMyEvents);
router.get('/:id', getEvent);

// Protected routes
router.post('/', protect, createEvent);
router.put('/:id', protect, updateEvent);
router.delete('/:id', protect, deleteEvent);
router.patch('/:id/publish', protect, publishEvent);
router.patch('/:id/resubmit', protect, resubmitEvent);
router.patch('/:id/cancel', protect, cancelEvent);
router.get('/:id/participants', protect, getEventParticipants);
router.get('/:id/attendance', protect, getAttendanceReport);

export default router;
