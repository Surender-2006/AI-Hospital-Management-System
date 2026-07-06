import { Router } from 'express';
import { TriageController } from '../controllers/triageController.js';

const router = Router();

// Triage routes
router.post('/', TriageController.processTriage);

export default router;
