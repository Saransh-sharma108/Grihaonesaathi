import { Router } from 'express';
import AdminController from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', AdminController.getStats);
router.get('/listings', AdminController.getListings);
router.patch('/listings/:id/status', AdminController.updateListingStatus);
router.patch('/listings/:id', AdminController.updateListing);
router.get('/audit-logs', AdminController.getAuditLogs);
router.get('/reports', AdminController.getReports);

export default router;

