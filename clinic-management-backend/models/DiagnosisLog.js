import mongoose from 'mongoose';

const diagnosisLogSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  symptoms: { type: String, required: true },
  age: Number,
  gender: String,
  aiResponse: { type: Object },
  riskLevel: { type: String, enum: ['low', 'medium', 'high'] },
  suggestedTests: [{ type: String }],
}, { timestamps: true });

export default mongoose.model('DiagnosisLog', diagnosisLogSchema);