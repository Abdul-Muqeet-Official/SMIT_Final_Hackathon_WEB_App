import mongoose from 'mongoose';

const medicineSchema = mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  duration: { type: String, required: true },
  instructions: { type: String }
});

const prescriptionSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  diagnosis: { type: String, required: true },
  medicines: [medicineSchema],
  notes: { type: String },
  aiExplanation: { type: String }, // AI-generated for patient
}, { timestamps: true });

export default mongoose.model('Prescription', prescriptionSchema);