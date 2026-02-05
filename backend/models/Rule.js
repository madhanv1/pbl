const mongoose = require('mongoose');

const ruleSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['lab_waste', 'electricity', 'water', 'combined'], required: true },
  periodType: { type: String, enum: ['daily', 'monthly', 'bi-monthly', 'billing-cycle'], required: true },
  threshold: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true }, // kg, kWh, liters
  operator: { type: String, enum: ['gt', 'gte', 'lt', 'lte'], default: 'gt' }, // gt = exceed
  description: { type: String, trim: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rule', ruleSchema);
