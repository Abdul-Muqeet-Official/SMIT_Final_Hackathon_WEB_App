import express from 'express';
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('admin', 'receptionist', 'patient'), createAppointment)
  .get(protect, getAppointments);

router.route('/:id')
  .put(protect, authorize('admin', 'doctor', 'receptionist'), updateAppointmentStatus);

export default router;