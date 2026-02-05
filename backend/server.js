require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const labWasteRoutes = require('./routes/labWaste');
const electricityRoutes = require('./routes/electricity');
const waterRoutes = require('./routes/water');
const rulesRoutes = require('./routes/rules');
const violationsRoutes = require('./routes/violations');
const dashboardRoutes = require('./routes/dashboard');

const app = express();


// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/academic-env-compliance';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lab-waste', labWasteRoutes);
app.use('/api/electricity', electricityRoutes);
app.use('/api/water', waterRoutes);
app.use('/api/rules', rulesRoutes);
app.use('/api/violations', violationsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
