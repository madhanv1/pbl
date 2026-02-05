const mongoose = require('mongoose');

const labWasteSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  staffEmail: { type: String, required: true },
  staffName: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
  wasteType: { type: String, enum: ['Chemical', 'Biological', 'Electronic', 'General'], required: true },
  quantity: { type: Number, required: true, min: 0 }, // in kg or units
  unit: { type: String, enum: ['kg', 'liters', 'units'], default: 'kg' },
  disposalMethod: { type: String, trim: true },
  notes: { type: String, trim: true },
  status: { type: String, enum: ['Compliant', 'Violation', 'Pending'], default: 'Pending' },
  violationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Violation' },
  correctedAt: { type: Date },
  correctedQuantity: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('LabWaste', labWasteSchema);
