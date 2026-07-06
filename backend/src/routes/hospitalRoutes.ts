import { Router } from 'express';
import { HospitalController } from '../controllers/hospitalController.js';

const router = Router();

// Hospital routes
router.get('/', HospitalController.getAllHospitals);
router.get('/:id', HospitalController.getHospital);
router.post('/', HospitalController.createHospital);
router.put('/:id', HospitalController.updateHospital);
router.delete('/:id', HospitalController.deleteHospital);

// Hospital stats routes
router.get('/:id/stats', HospitalController.getHospitalStats);
router.put('/:id/stats', HospitalController.updateHospitalStats);

export default router;
