const mongoose = require('mongoose');

const waterSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  staffEmail: { type: String, required: true },
  staffName: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
  usageLiters: { type: Number, required: true, min: 0 },
  source: { type: String, enum: ['Municipal', 'Groundwater', 'Recycled', 'Other'], default: 'Municipal' },
  building: { type: String, trim: true },
  notes: { type: String, trim: true },
  status: { type: String, enum: ['Compliant', 'Violation', 'Pending'], default: 'Pending' },
  violationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Violation' },
  correctedAt: { type: Date },
  correctedUsage: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Water', waterSchema);
