const express = require('express');
const { body, validationResult } = require('express-validator');
const LabWaste = require('../models/LabWaste');
const { protect, authorize } = require('../middleware/auth');
const { checkLabWasteViolations, revalidateAndUpdate } = require('../utils/violationCheck');

const router = express.Router();

// @route   GET /api/lab-waste - Lab Staff sees own; Admin sees all
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { staffId: req.user._id };
    const data = await LabWaste.find(filter).sort({ date: -1 }).limit(500);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/lab-waste - Lab Staff only
router.post('/', protect, authorize('Lab Staff'), [
  body('date').isISO8601(),
  body('wasteType').isIn(['Chemical', 'Biological', 'Electronic', 'General']),
  body('quantity').isFloat({ min: 0 }),
  body('unit').optional().isIn(['kg', 'liters', 'units']),
  body('disposalMethod').optional().trim(),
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
    const data = await LabWaste.create(payload);
    await checkLabWasteViolations(data);
    const updated = await LabWaste.findById(data._id);
    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/lab-waste/:id/correct - Correct data (Lab Staff, revalidate)
router.put('/:id/correct', protect, authorize('Lab Staff'), [
  body('quantity').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const record = await LabWaste.findOne({ _id: req.params.id, staffId: req.user._id });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    await LabWaste.findByIdAndUpdate(req.params.id, { quantity: req.body.quantity });
    const result = await revalidateAndUpdate('LabWaste', req.params.id, req.body.quantity);
    const updated = await LabWaste.findById(req.params.id);
    res.json({ ...updated.toObject(), validationResult: result });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
