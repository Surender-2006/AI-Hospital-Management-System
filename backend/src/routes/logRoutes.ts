import { Router } from 'express';
import { LogController } from '../controllers/logController.js';

const router = Router();

// Log routes
router.get('/', LogController.getLogs);
router.get('/type/:type', LogController.getLogsByType);
router.delete('/', LogController.clearLogs);

export default router;
