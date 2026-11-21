import { Router } from 'express';
import PropertyController from '../controllers/propertyController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { propertyCreateSchema } from '../validators/propertyValidators.js';

const router = Router();

router.get('/search', optionalAuthenticate, PropertyController.search);
router.get('/nearby', optionalAuthenticate, PropertyController.findNearby);
router.get('/saved', authenticate, PropertyController.getSavedProperties);
router.get('/landlord/my-listings', authenticate, requireRole('LANDLORD'), PropertyController.getLandlordProperties);
router.get('/:id', optionalAuthenticate, PropertyController.getById);
router.post('/', authenticate, requireRole('LANDLORD'), validate(propertyCreateSchema), PropertyController.create);
router.post('/:id/save', authenticate, PropertyController.toggleSave);

export default router;

