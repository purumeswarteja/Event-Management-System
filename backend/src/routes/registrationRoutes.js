import { Router } from 'express';
import {
  registerForEvent,
  getMyRegistrations,
  getMyTickets,
  cancelRegistration,
  verifyTicket,
} from '../controllers/registrationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Registration actions
router.post('/register', protect, registerForEvent);
router.post('/', protect, registerForEvent);
router.get('/me', protect, getMyRegistrations);
router.get('/tickets', protect, getMyTickets);
router.delete('/:id/cancel', protect, cancelRegistration);

// QR Ticket Verification (Scanned by event creator)
router.post('/verify/:eventId', protect, verifyTicket);
router.post('/verify-ticket', protect, verifyTicket);

export default router;
