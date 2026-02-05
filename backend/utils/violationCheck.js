const LabWaste = require('../models/LabWaste');
const Electricity = require('../models/Electricity');
const Water = require('../models/Water');
const Rule = require('../models/Rule');
const Violation = require('../models/Violation');
const { sendViolationAlert } = require('./emailService');

/* ================== DATE HELPERS ================== */
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/* ================== LAB WASTE ================== */
async function checkLabWasteViolations(data) {
  const rules = await Rule.find({
    category: 'lab_waste',
    isActive: true,
    periodType: 'daily'
  });

  if (!rules.length) return [];

  const dayStart = startOfDay(data.date);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const dailyTotal = await LabWaste.aggregate([
    { $match: { date: { $gte: dayStart, $lt: dayEnd }, department: data.department } },
    { $group: { _id: null, total: { $sum: '$quantity' } } }
  ]);

  const total = dailyTotal[0]?.total || 0;
  const violations = [];

  for (const rule of rules) {
    if (rule.operator === 'gt' && total > rule.threshold) {

      // 1️⃣ Create violation (DO NOT mark email sent yet)
      const violation = await Violation.create({
        ruleId: rule._id,
        ruleName: rule.name,
        category: 'lab_waste',
        staffId: data.staffId,
        staffEmail: data.staffEmail,
        staffName: data.staffName,
        department: data.department,
        dataId: data._id,
        dataModel: 'LabWaste',
        periodStart: dayStart,
        periodEnd: dayEnd,
        thresholdValue: rule.threshold,
        actualValue: total,
        unit: rule.unit,
        message: `Daily lab waste (${total} ${rule.unit}) exceeded threshold (${rule.threshold} ${rule.unit})`,
        adminNotified: false
      });

      // 2️⃣ Send email
      const emailResult = await sendViolationAlert(violation);

      // 3️⃣ Update DB only if email sent
      if (emailResult?.sent) {
        await Violation.findByIdAndUpdate(violation._id, {
          adminNotified: true,
          emailSentAt: new Date()
        });
      }

      await LabWaste.findByIdAndUpdate(data._id, {
        status: 'Violation',
        violationId: violation._id
      });

      violations.push(violation);
    }
  }

  if (violations.length === 0) {
    await LabWaste.findByIdAndUpdate(data._id, { status: 'Compliant' });
  }

  return violations;
}

/* ================== ELECTRICITY ================== */
async function checkElectricityViolations(data) {
  const rules = await Rule.find({ category: 'electricity', isActive: true });
  if (!rules.length) return [];

  const violations = [];

  for (const rule of rules) {
    let compareValue = data.unitsConsumed;

    if (rule.periodType === 'monthly' || rule.periodType === 'bi-monthly') {
      const agg = await Electricity.aggregate([
        { $match: { department: data.department } },
        { $group: { _id: null, total: { $sum: '$unitsConsumed' } } }
      ]);
      compareValue = agg[0]?.total || compareValue;
    }

    if (rule.operator === 'gt' && compareValue > rule.threshold) {

      const violation = await Violation.create({
        ruleId: rule._id,
        ruleName: rule.name,
        category: 'electricity',
        staffId: data.staffId,
        staffEmail: data.staffEmail,
        staffName: data.staffName,
        department: data.department,
        dataId: data._id,
        dataModel: 'Electricity',
        thresholdValue: rule.threshold,
        actualValue: compareValue,
        unit: rule.unit,
        message: `Electricity usage (${compareValue} ${rule.unit}) exceeded threshold (${rule.threshold} ${rule.unit})`,
        adminNotified: false
      });

      const emailResult = await sendViolationAlert(violation);

      if (emailResult?.sent) {
        await Violation.findByIdAndUpdate(violation._id, {
          adminNotified: true,
          emailSentAt: new Date()
        });
      }

      await Electricity.findByIdAndUpdate(data._id, {
        status: 'Violation',
        violationId: violation._id
      });

      violations.push(violation);
    }
  }

  if (!violations.length) {
    await Electricity.findByIdAndUpdate(data._id, { status: 'Compliant' });
  }

  return violations;
}

/* ================== WATER ================== */
async function checkWaterViolations(data) {
  const rules = await Rule.find({
    category: 'water',
    isActive: true,
    periodType: 'daily'
  });

  if (!rules.length) return [];

  const dayStart = startOfDay(data.date);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const dailyTotal = await Water.aggregate([
    { $match: { date: { $gte: dayStart, $lt: dayEnd }, department: data.department } },
    { $group: { _id: null, total: { $sum: '$usageLiters' } } }
  ]);

  const total = dailyTotal[0]?.total || 0;
  const violations = [];

  for (const rule of rules) {
    if (rule.operator === 'gt' && total > rule.threshold) {

      const violation = await Violation.create({
        ruleId: rule._id,
        ruleName: rule.name,
        category: 'water',
        staffId: data.staffId,
        staffEmail: data.staffEmail,
        staffName: data.staffName,
        department: data.department,
        dataId: data._id,
        dataModel: 'Water',
        periodStart: dayStart,
        periodEnd: dayEnd,
        thresholdValue: rule.threshold,
        actualValue: total,
        unit: rule.unit,
        message: `Daily water usage (${total} ${rule.unit}) exceeded threshold (${rule.threshold} ${rule.unit})`,
        adminNotified: false
      });

      const emailResult = await sendViolationAlert(violation);

      if (emailResult?.sent) {
        await Violation.findByIdAndUpdate(violation._id, {
          adminNotified: true,
          emailSentAt: new Date()
        });
      }

      await Water.findByIdAndUpdate(data._id, {
        status: 'Violation',
        violationId: violation._id
      });

      violations.push(violation);
    }
  }

  if (!violations.length) {
    await Water.findByIdAndUpdate(data._id, { status: 'Compliant' });
  }

  return violations;
}

/* ================== EXPORT ================== */
module.exports = {
  checkLabWasteViolations,
  checkElectricityViolations,
  checkWaterViolations
};
