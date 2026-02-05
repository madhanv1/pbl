const express = require('express');
const Violation = require('../models/Violation');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Staff sees own violations; Admin sees all
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { staffId: req.user._id };
    const violations = await Violation.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(violations);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: update violation status (Acknowledge)
router.put('/:id/acknowledge', protect, authorize('Admin'), async (req, res) => {
  try {
    const v = await Violation.findByIdAndUpdate(req.params.id, { status: 'Acknowledged', updatedAt: new Date() }, { new: true });
    if (!v) return res.status(404).json({ message: 'Violation not found' });
    res.json(v);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
