const mongoose = require('mongoose');

/**
Performance document represents evaluation for a month:
{
  employee: ObjectId,
  year: Number,
  month: Number (0-11),
  metrics: {... raw inputs ...},
  computed: {
    score: Number,
    deductionPct: Number,
    takeHome: Number
  },
  notes: String
}
*/
const performanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  year: { type: Number, required: true },
  month: { type: Number, required: true }, // 0-11
  metrics: {
    attendancePercent: { type: Number, default: 100 },
    usedPaidOrSickLeaves: { type: Number, default: 0 },
    unexcusedAbsences: { type: Number, default: 0 },
    daysLate: { type: Number, default: 0 }, // negative = early
    clientFeedback: { type: String, enum: ['good','neutral','bad'], default: 'neutral' },
    dailyTaskPct: { type: Number, default: 100 },
    weeklyTaskPct: { type: Number, default: 100 },
    teamSupport: { type: String, enum: ['excellent','average','poor'], default: 'average' },
    upskilled: { type: Boolean, default: false },
    extraWork: { type: Boolean, default: false },
    clientLostDueToMistake: { type: Boolean, default: false }
  },
  computed: {
    score: { type: Number },
    deductionPct: { type: Number },
    takeHome: { type: Number }
  },
  notes: { type: String },
  evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

performanceSchema.index({ employee: 1, year: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Performance', performanceSchema);
