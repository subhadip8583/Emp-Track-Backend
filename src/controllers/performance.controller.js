const Performance = require('../models/Performance');
const Employee = require('../models/Employee');
const { computeScore, computeDeductionPct, computeTakeHome } = require('../utils/scoring');
const { generatePerformancePDF } = require('../services/pdf.service');

/**
Endpoints:
- POST /api/performance/    create or upsert performance for an employee/month
- GET  /api/performance/:employeeId/:year/:month   get
- GET  /api/performance/:employeeId/:year/:month/pdf   download pdf
- GET  /api/performance?year=...&month=...   list
*/

exports.upsert = async (req, res, next) => {
  try {
    const payload = req.body;
    const { employee, year, month, metrics, notes } = payload;
    if (!employee || year == null || month == null) return res.status(400).json({ message: 'employee, year, month required' });

    // compute
    const score = computeScore(metrics);
    const deductionPct = computeDeductionPct(score);
    // get employee base salary to compute takeHome (fallback to metrics.baseSalary)
    const emp = await Employee.findById(employee);
    const baseSalary = (emp && emp.baseSalary) || Number(payload.baseSalary) || 0;
    const takeHome = computeTakeHome(baseSalary, deductionPct);

    const data = {
      employee, year, month, metrics,
      computed: { score, deductionPct, takeHome },
      notes,
      evaluatedBy: req.user._id
    };
    
    const perf = await Performance.findOneAndUpdate(
      { employee, year, month },
      data,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(perf);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const perf = await Performance.findOne({ employee: employeeId }).populate('employee');
    if (!perf) return res.status(404).json({ message: 'Not found' });
    res.json(perf);
  } catch (err) { next(err); }
};

exports.listByMonth = async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    const q = {};
    if (!isNaN(year)) q.year = year;
    if (!isNaN(month)) q.month = month;
    const perfs = await Performance.find(q).populate('employee').sort({ 'computed.score': -1 });
    res.json(perfs);
  } catch (err) { next(err); }
};

exports.downloadPdf = async (req, res, next) => {
  try {
    const { employeeId, year, month } = req.params;
    const perf = await Performance.findOne({ employee: employeeId, year: Number(year), month: Number(month) }).populate('employee');
    if (!perf) return res.status(404).json({ message: 'Not found' });

    const doc = generatePerformancePDF(perf, perf.employee);
    res.setHeader('Content-disposition', `attachment; filename=performance_${perf.employee.name}_${year}_${month+1}.pdf`);
    res.setHeader('Content-type', 'application/pdf');
    doc.pipe(res);
  } catch (err) { next(err); }
};
