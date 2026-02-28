import mongoose from 'mongoose';

const patientSchema = mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  contact: { type: String, required: true },
  address: { type: String },
  bloodGroup: { type: String },
  medicalHistory: [{ type: String }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // receptionist/admin
}, { timestamps: true });

export default mongoose.model('Patient', patientSchema);