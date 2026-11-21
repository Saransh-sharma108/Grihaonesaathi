import { Router } from 'express';
import ConnectionController from '../controllers/connectionController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', ConnectionController.getUserConnections);
router.post('/request', ConnectionController.sendRequest);
router.post('/schedule-visit', ConnectionController.scheduleVisit);

export default router;

