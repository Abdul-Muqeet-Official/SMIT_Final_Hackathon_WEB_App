import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';

// @desc    Create prescription
// @route   POST /api/prescriptions
const createPrescription = async (req, res) => {
  try {
    const { patientId, appointmentId, diagnosis, medicines, notes } = req.body;

    // Check if appointment exists and is completed
    if (appointmentId) {
      const appointment = await Appointment.findById(appointmentId);
      if (appointment) {
        appointment.status = 'completed';
        await appointment.save();
      }
    }

    const prescription = await Prescription.create({
      patient: patientId,
      doctor: req.user._id,
      appointment: appointmentId,
      diagnosis,
      medicines,
      notes
    });

    const populatedPrescription = await Prescription.findById(prescription._id)
      .populate('patient', 'name age gender contact')
      .populate('doctor', 'name email')
      .populate('appointment');

    res.status(201).json(populatedPrescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all prescriptions
// @route   GET /api/prescriptions
const getPrescriptions = async (req, res) => {
  try {
    let filter = {};
    
    // Role-based filtering
    if (req.user.role === 'doctor') {
      filter.doctor = req.user._id;
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ createdBy: req.user._id });
      if (patient) {
        filter.patient = patient._id;
      }
    }

    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name age gender contact')
      .populate('doctor', 'name email')
      .populate('appointment')
      .sort('-createdAt');

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get prescriptions for a patient
// @route   GET /api/prescriptions/patient/:patientId
const getPatientPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.params.patientId })
      .populate('doctor', 'name email')
      .populate('appointment')
      .sort('-createdAt');

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single prescription
// @route   GET /api/prescriptions/:id
const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'name age gender contact')
      .populate('doctor', 'name email')
      .populate('appointment');

    if (prescription) {
      res.json(prescription);
    } else {
      res.status(404).json({ message: 'Prescription not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createPrescription,
  getPrescriptions,
  getPatientPrescriptions,
  getPrescriptionById
};