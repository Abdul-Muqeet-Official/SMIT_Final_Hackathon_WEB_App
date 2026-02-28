import express from 'express';
import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient
} from '../controllers/patientController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('admin', 'receptionist'), createPatient)
  .get(protect, authorize('admin', 'doctor', 'receptionist'), getPatients);

router.route('/:id')
  .get(protect, getPatientById)  // ← yeh line honi chahiye
  .put(protect, authorize('admin', 'receptionist'), updatePatient)
  .delete(protect, authorize('admin'), deletePatient);delete(protect, authorize('admin'), deletePatient);

export default router;