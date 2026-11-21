import { Router } from 'express';
import NegotiationController from '../controllers/negotiationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createNegotiationSchema, counterofferSchema } from '../validators/negotiationValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', NegotiationController.getUserNegotiations);
router.get('/:id', NegotiationController.getById);
router.post('/', validate(createNegotiationSchema), NegotiationController.createOffer);
router.post('/:id/counter', validate(counterofferSchema), NegotiationController.counterOffer);
router.post('/:id/accept', NegotiationController.acceptOffer);
router.post('/:id/reject', NegotiationController.rejectOffer);

export default router;

