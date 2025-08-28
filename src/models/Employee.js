const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  employeeid: { type: Number, required: true, unique: true },
  role: { type: String },
  department: { type: String },
  joinedAt: { type: Date, default: Date.now },
  // other fields you may want
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  performanceRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'Performance' },
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
