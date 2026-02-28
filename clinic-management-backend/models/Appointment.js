import mongoose from 'mongoose';

const appointmentSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  symptoms: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // receptionist/patient
}, { timestamps: true });

export default mongoose.model('Appointment', appointmentSchema);