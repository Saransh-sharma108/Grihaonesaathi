import { Router } from 'express';
import DealController from '../controllers/dealController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', DealController.getUserDeals);
router.get('/:id', DealController.getById);
router.get('/:id/agreement-draft', DealController.generateAgreementDraft);

export default router;

