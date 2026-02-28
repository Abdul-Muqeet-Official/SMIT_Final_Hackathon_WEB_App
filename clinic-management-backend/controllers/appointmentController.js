import Appointment from '../models/Appointment.js';
import Patient from '../models/Patient.js';
import User from '../models/User.js';

// @desc    Create appointment
// @route   POST /api/appointments
const createAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, symptoms } = req.body;

    // Check if patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Check if doctor exists and has role 'doctor'
    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctorId,
      date,
      symptoms,
      status: 'pending',
      createdBy: req.user._id
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patient', 'name age gender contact')
      .populate('doctor', 'name email')
      .populate('createdBy', 'name role');

    res.status(201).json(populatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
const getAppointments = async (req, res) => {
  try {
    let filter = {};
    
    // Role-based filtering
    if (req.user.role === 'doctor') {
      filter.doctor = req.user._id;
    } else if (req.user.role === 'patient') {
      // First find patient linked to this user
      const patient = await Patient.findOne({ createdBy: req.user._id });
      if (patient) {
        filter.patient = patient._id;
      }
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name age gender contact')
      .populate('doctor', 'name email')
      .populate('createdBy', 'name role')
      .sort('-createdAt');

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check authorization
    if (req.user.role === 'doctor' && appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this appointment' });
    }

    appointment.status = status;
    const updatedAppointment = await appointment.save();

    res.json(updatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createAppointment,
  getAppointments,
  updateAppointmentStatus
};