/**
 * Run: node scripts/seedRules.js
 * Seeds sample environmental rules for testing.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Rule = require('../models/Rule');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/academic-env-compliance';

const sampleRules = [
  { name: 'Daily Lab Waste Limit', category: 'lab_waste', periodType: 'daily', threshold: 50, unit: 'kg', operator: 'gt', description: 'Max daily lab waste per department' },
  { name: 'Monthly Electricity Limit', category: 'electricity', periodType: 'monthly', threshold: 5000, unit: 'kWh', operator: 'gt', description: 'Max monthly electricity per department' },
  { name: 'Daily Water Limit', category: 'water', periodType: 'daily', threshold: 10000, unit: 'liters', operator: 'gt', description: 'Max daily water usage per department' }
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  const count = await Rule.countDocuments();
  if (count > 0) {
    console.log('Rules already exist, skipping seed.');
    process.exit(0);
    return;
  }
  await Rule.insertMany(sampleRules);
  console.log('Sample rules created:', sampleRules.length);
  process.exit(0);
}
seed().catch(err => { console.error(err); process.exit(1); });
