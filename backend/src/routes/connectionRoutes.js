import { Router } from 'express';
import ConnectionController from '../controllers/connectionController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', ConnectionController.getUserConnections);
router.post('/request', requireRole('RENTER'), ConnectionController.sendRequest);
router.post('/schedule-visit', requireRole('RENTER'), ConnectionController.scheduleVisit);

export default router;

