import { Router } from 'express';
import PropertyController from '../controllers/propertyController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { propertyCreateSchema, propertyStatusSchema } from '../validators/propertyValidators.js';
import multer from 'multer';

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8, fields: 1, parts: 9 },
  fileFilter(req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Upload property photos as JPEG, PNG, or WebP files.');
      error.statusCode = 400;
      error.code = 'UNSUPPORTED_PROPERTY_IMAGE';
      error.isOperational = true;
      return callback(error);
    }
    return callback(null, true);
  },
});

function uploadPropertyImages(req, res, next) {
  imageUpload.array('images', 8)(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode = 400;
      error.isOperational = true;
    }
    next(error);
  });
}

function parseMultipartListing(req, res, next) {
  if (!req.is('multipart/form-data')) return next();

  try {
    const payload = JSON.parse(req.body.payload);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('Listing details must be an object.');
    }
    req.body = {
      ...payload,
      images: (req.files || []).map((_, index) => `https://upload.invalid/${index}`),
    };
    return next();
  } catch {
    const error = new Error('Listing details could not be read.');
    error.statusCode = 400;
    error.code = 'INVALID_PROPERTY_FORM';
    error.isOperational = true;
    return next(error);
  }
}

const router = Router();

router.get('/search', optionalAuthenticate, PropertyController.search);
router.get('/inventory-summary', PropertyController.getInventorySummary);
router.get('/nearby', optionalAuthenticate, PropertyController.findNearby);
router.get('/saved', authenticate, requireRole('RENTER'), PropertyController.getSavedProperties);
router.get('/landlord/my-listings', authenticate, requireRole('LANDLORD'), PropertyController.getLandlordProperties);
router.get('/:id', optionalAuthenticate, PropertyController.getById);
router.post(
  '/',
  authenticate,
  requireRole('LANDLORD'),
  uploadPropertyImages,
  parseMultipartListing,
  validate(propertyCreateSchema),
  PropertyController.create
);
router.patch('/:id/status', authenticate, requireRole('LANDLORD'), validate(propertyStatusSchema), PropertyController.updateStatus);
router.post('/:id/save', authenticate, requireRole('RENTER'), PropertyController.toggleSave);

export default router;

