const express = require('express');
const LabWaste = require('../models/LabWaste');
const Electricity = require('../models/Electricity');
const Water = require('../models/Water');
const Violation = require('../models/Violation');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Admin: consolidated stats for charts
router.get('/admin/stats', authorize('Admin'), async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [labByMonth, elecByMonth, waterByMonth, violationsOpen, violationsTotal] = await Promise.all([
      LabWaste.aggregate([
        { $match: { date: { $gte: startOfYear } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$date' } }, total: { $sum: '$quantity' } } },
        { $sort: { _id: 1 } }
      ]),
      Electricity.aggregate([
        { $match: { periodStart: { $gte: startOfYear } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$periodStart' } }, total: { $sum: '$unitsConsumed' } } },
        { $sort: { _id: 1 } }
      ]),
      Water.aggregate([
        { $match: { date: { $gte: startOfYear } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$date' } }, total: { $sum: '$usageLiters' } } },
        { $sort: { _id: 1 } }
      ]),
      Violation.countDocuments({ status: { $in: ['Open', 'Acknowledged'] } }),
      Violation.countDocuments({ createdAt: { $gte: startOfMonth } })
    ]);

    res.json({
      labByMonth,
      elecByMonth,
      waterByMonth,
      violationsOpen,
      violationsTotal
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Staff: alerts count (own violations)
router.get('/alerts', async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? { status: { $in: ['Open', 'Acknowledged'] } } : { staffId: req.user._id, status: { $in: ['Open', 'Acknowledged'] } };
    const count = await Violation.countDocuments(filter);
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
