import { Router } from 'express';
import { DoctorController } from '../controllers/doctorController.js';

const router = Router({ mergeParams: true });

// Doctor routes
router.get('/', DoctorController.getAllDoctors);
router.get('/:id', DoctorController.getDoctor);
router.post('/', DoctorController.createDoctor);
router.put('/:id', DoctorController.updateDoctor);
router.delete('/:id', DoctorController.deleteDoctor);

// Doctor status update
router.patch('/:id/status', DoctorController.updateDoctorStatus);

// Get available doctors
router.get('/available', DoctorController.getAvailableDoctors);

export default router;
