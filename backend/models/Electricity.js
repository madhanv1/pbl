const mongoose = require('mongoose');

const electricitySchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  staffEmail: { type: String, required: true },
  staffName: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  readingDate: { type: Date, required: true },
  periodType: { type: String, enum: ['monthly', 'bi-monthly'], required: true },
  periodStart: { type: Date, required: true },
  periodEnd: { type: Date, required: true },
  unitsConsumed: { type: Number, required: true, min: 0 }, // kWh
  meterReading: { type: Number },
  building: { type: String, trim: true },
  notes: { type: String, trim: true },
  status: { type: String, enum: ['Compliant', 'Violation', 'Pending'], default: 'Pending' },
  violationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Violation' },
  correctedAt: { type: Date },
  correctedUnits: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Electricity', electricitySchema);
