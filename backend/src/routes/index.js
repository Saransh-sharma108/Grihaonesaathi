import { Router } from 'express';
import authRoutes from './authRoutes.js';
import propertyRoutes from './propertyRoutes.js';
import negotiationRoutes from './negotiationRoutes.js';
import dealRoutes from './dealRoutes.js';
import verificationRoutes from './verificationRoutes.js';
import connectionRoutes from './connectionRoutes.js';
import messageRoutes from './messageRoutes.js';
import adminRoutes from './adminRoutes.js';
import regionRoutes from './regionRoutes.js';
import assistantRoutes from './assistantRoutes.js';
import propertyDataRoutes from '../modules/property-data/routes/propertyDataRoutes.js';
import { successResponse } from '../utils/apiResponse.js';

const router = Router();

router.get('/health', (req, res) => {
  return successResponse(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Griha Saathi API',
    version: '1.0.0',
    regionsSupported: ['Jammu & Kashmir', 'Haryana', 'Himachal Pradesh', 'Delhi (NCT)', 'Punjab'],
  });
});

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/negotiations', negotiationRoutes);
router.use('/deals', dealRoutes);
router.use('/verification', verificationRoutes);
router.use('/connections', connectionRoutes);
router.use('/messages', messageRoutes);
router.use('/admin', adminRoutes);
router.use('/regions', regionRoutes);
router.use('/assistant', assistantRoutes);
router.use('/property-data', propertyDataRoutes);

export default router;

