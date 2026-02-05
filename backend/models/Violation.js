const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema({
  ruleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Rule' },
  ruleName: { type: String, required: true },
  category: { type: String, enum: ['lab_waste', 'electricity', 'water', 'combined'], required: true },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  staffEmail: { type: String, required: true },
  staffName: { type: String, required: true },
  department: { type: String, required: true },
  dataId: { type: mongoose.Schema.Types.ObjectId, required: true },
  dataModel: { type: String, enum: ['LabWaste', 'Electricity', 'Water'], required: true },
  periodStart: { type: Date },
  periodEnd: { type: Date },
  thresholdValue: { type: Number, required: true },
  actualValue: { type: Number, required: true },
  unit: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['Open', 'Acknowledged', 'Corrected', 'Compliant'], default: 'Open' },
  adminNotified: { type: Boolean, default: false },
  emailSentAt: { type: Date },
  correctedAt: { type: Date },
  correctedValue: { type: Number },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Violation', violationSchema);
