import { Router } from 'express';
import { BedController } from '../controllers/bedController.js';

const router = Router({ mergeParams: true });

// Bed routes
router.get('/', BedController.getHospitalBeds);
router.get('/availability', BedController.getBedAvailability);
router.put('/:bedType', BedController.updateBedOccupancy);

export default router;
