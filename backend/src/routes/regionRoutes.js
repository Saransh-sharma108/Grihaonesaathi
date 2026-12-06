import { Router } from 'express';
import { LAUNCH_REGIONS, ALL_INDIA_REGIONS } from '../constants/regions.js';
import { successResponse } from '../utils/apiResponse.js';

const router = Router();

router.get('/', (req, res) => {
  return successResponse(res, LAUNCH_REGIONS);
});

router.get('/all', (req, res) => {
  return successResponse(res, LAUNCH_REGIONS);
});

export default router;
