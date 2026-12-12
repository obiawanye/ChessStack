import { Router } from 'express';
import { analyseGameController } from '../controllers/analysis.controller';
import { analysisRateLimit } from '../middleware/auth-rate-limit.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { analysisSchema } from '../validators/analysis.schema';

const router = Router();

router.post('/', analysisRateLimit, validateBody(analysisSchema), analyseGameController);

export default router;
