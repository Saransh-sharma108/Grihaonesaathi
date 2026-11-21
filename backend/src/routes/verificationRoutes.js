import { Router } from 'express';
import multer from 'multer';
import VerificationController from '../controllers/verificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  initiateVerificationSchema,
  tenantConsentSchema,
  submitPoliceReferenceSchema,
} from '../validators/verificationValidators.js';

const router = Router();
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

router.use(authenticate);

router.get('/', VerificationController.getUserRequests);
router.get('/:id', VerificationController.getById);
router.post('/initiate', requireRole('LANDLORD'), validate(initiateVerificationSchema), VerificationController.initiate);
router.post('/:id/consent', requireRole('RENTER'), validate(tenantConsentSchema), VerificationController.grantConsent);
router.post('/:id/upload', requireRole('RENTER'), upload.single('document'), VerificationController.uploadDocument);
router.post('/:id/submit-reference', requireRole('LANDLORD'), validate(submitPoliceReferenceSchema), VerificationController.submitReference);

export default router;

