/**
 * Run: node scripts/seedAdmin.js
 * Creates initial Admin user if none exists.
 * Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_DEPT in env or edit below.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/academic-env-compliance';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@college.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
const ADMIN_NAME = process.env.ADMIN_NAME || 'College Admin';
const ADMIN_DEPT = process.env.ADMIN_DEPT || 'Administration';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  const existing = await User.findOne({ role: 'Admin' });
  if (existing) {
    console.log('Admin already exists:', existing.email);
    process.exit(0);
    return;
  }
  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'Admin',
    department: ADMIN_DEPT,
    isAuthorized: true
  });
  console.log('Admin created:', ADMIN_EMAIL, '- Password:', ADMIN_PASSWORD);
  process.exit(0);
}
seed().catch(err => { console.error(err); process.exit(1); });
