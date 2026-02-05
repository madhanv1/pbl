const express = require('express');
const { body, validationResult } = require('express-validator');
const Rule = require('../models/Rule');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('Admin'));

// @route   GET /api/rules
router.get('/', async (req, res) => {
  try {
    const rules = await Rule.find().sort({ category: 1, createdAt: -1 });
    res.json(rules);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/rules
router.post('/', [
  body('name').trim().notEmpty(),
  body('category').isIn(['lab_waste', 'electricity', 'water', 'combined']),
  body('periodType').isIn(['daily', 'monthly', 'bi-monthly', 'billing-cycle']),
  body('threshold').isFloat({ min: 0 }),
  body('unit').trim().notEmpty(),
  body('operator').optional().isIn(['gt', 'gte', 'lt', 'lte']),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const rule = await Rule.create(req.body);
    res.status(201).json(rule);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/rules/:id
router.put('/:id', [
  body('name').optional().trim().notEmpty(),
  body('category').optional().isIn(['lab_waste', 'electricity', 'water', 'combined']),
  body('periodType').optional().isIn(['daily', 'monthly', 'bi-monthly', 'billing-cycle']),
  body('threshold').optional().isFloat({ min: 0 }),
  body('unit').optional().trim().notEmpty(),
  body('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const rule = await Rule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    res.json(rule);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/rules/:id
router.delete('/:id', async (req, res) => {
  try {
    const rule = await Rule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    res.json({ message: 'Rule deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
