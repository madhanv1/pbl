const express = require('express');
const { body, validationResult } = require('express-validator');
const Water = require('../models/Water');
const { protect, authorize } = require('../middleware/auth');
const { checkWaterViolations, revalidateAndUpdate } = require('../utils/violationCheck');

const router = express.Router();

// @route   GET /api/water - Water Staff sees own; Admin sees all
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { staffId: req.user._id };
    const data = await Water.find(filter).sort({ date: -1 }).limit(500);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/water - Water Staff only
router.post('/', protect, authorize('Water Staff'), [
  body('date').isISO8601(),
  body('usageLiters').isFloat({ min: 0 }),
  body('source').optional().isIn(['Municipal', 'Groundwater', 'Recycled', 'Other']),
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
    const data = await Water.create(payload);
    await checkWaterViolations(data);
    const updated = await Water.findById(data._id);
    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/water/:id/correct
router.put('/:id/correct', protect, authorize('Water Staff'), [
  body('usageLiters').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const record = await Water.findOne({ _id: req.params.id, staffId: req.user._id });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    await Water.findByIdAndUpdate(req.params.id, { usageLiters: req.body.usageLiters });
    const result = await revalidateAndUpdate('Water', req.params.id, req.body.usageLiters);
    const updated = await Water.findById(req.params.id);
    res.json({ ...updated.toObject(), validationResult: result });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
