const express = require('express');
const { body, validationResult } = require('express-validator');
const Electricity = require('../models/Electricity');
const { protect, authorize } = require('../middleware/auth');
const { checkElectricityViolations, revalidateAndUpdate } = require('../utils/violationCheck');

const router = express.Router();

// @route   GET /api/electricity - Electricity Staff sees own; Admin sees all
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { staffId: req.user._id };
    const data = await Electricity.find(filter).sort({ readingDate: -1 }).limit(500);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/electricity - Electricity Staff only
router.post('/', protect, authorize('Electricity Staff'), [
  body('readingDate').isISO8601(),
  body('periodType').isIn(['monthly', 'bi-monthly']),
  body('periodStart').isISO8601(),
  body('periodEnd').isISO8601(),
  body('unitsConsumed').isFloat({ min: 0 }),
  body('meterReading').optional().isFloat({ min: 0 }),
  body('building').optional().trim(),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const payload = {
      ...req.body,
      staffId: req.user._id,
      staffEmail: req.user.email,
      staffName: req.user.name,
      role: req.user.role,
      department: req.user.department
    };
    const data = await Electricity.create(payload);
    await checkElectricityViolations(data);
    const updated = await Electricity.findById(data._id);
    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/electricity/:id/correct
router.put('/:id/correct', protect, authorize('Electricity Staff'), [
  body('unitsConsumed').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const record = await Electricity.findOne({ _id: req.params.id, staffId: req.user._id });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    await Electricity.findByIdAndUpdate(req.params.id, { unitsConsumed: req.body.unitsConsumed });
    const result = await revalidateAndUpdate('Electricity', req.params.id, req.body.unitsConsumed);
    const updated = await Electricity.findById(req.params.id);
    res.json({ ...updated.toObject(), validationResult: result });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
