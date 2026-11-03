import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import {
  getAdminOverview,
  getPendingEvents,
  getApprovedEvents,
  getRejectedEvents,
  approveEvent,
  rejectEvent,
  requestChanges,
  getAllUsers,
  suspendUser,
  reactivateUser,
  verifyOrganizer,
  getReports,
  dismissReport,
  resolveReportAndRemoveEvent,
} from '../controllers/adminController.js';

const router = Router();

// Enforce authentication & admin privileges on all admin routes
router.use(protect, adminOnly);

// A. Overview
router.get('/overview', getAdminOverview);

// B. Event Approval Workflow
router.get('/events/pending', getPendingEvents);
router.get('/events/approved', getApprovedEvents);
router.get('/events/rejected', getRejectedEvents);
router.post('/events/:id/approve', approveEvent);
router.post('/events/:id/reject', rejectEvent);
router.post('/events/:id/request-changes', requestChanges);

// E. User Management
router.get('/users', getAllUsers);
router.post('/users/:id/suspend', suspendUser);
router.post('/users/:id/reactivate', reactivateUser);
router.post('/users/:id/verify-organizer', verifyOrganizer);

// F. Reported Events
router.get('/reports', getReports);
router.post('/reports/:id/dismiss', dismissReport);
router.post('/reports/:id/resolve', resolveReportAndRemoveEvent);

export default router;
