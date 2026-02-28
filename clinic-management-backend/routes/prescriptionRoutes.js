import express from 'express';
import {
  createPrescription,
  getPrescriptions,
  getPatientPrescriptions,
  getPrescriptionById
} from '../controllers/prescriptionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('doctor'), createPrescription)
  .get(protect, getPrescriptions);  // ← Yeh line missing thi!

router.route('/patient/:patientId')
  .get(protect, authorize('doctor', 'patient'), getPatientPrescriptions);

router.route('/:id')
  .get(protect, getPrescriptionById);

export default router;