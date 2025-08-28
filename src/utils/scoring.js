// ---- Performance Scoring Engine ---- //

function computeScore(metrics = {}) {
  let score = 100;

  const attendance = Number(metrics.attendancePercent ?? 100);
  const usedLeaves = Number(metrics.usedPaidOrSickLeaves ?? 0);
  const unexcused = Math.max(0, Number(metrics.unexcusedAbsences ?? 0));
  const daysLate = Number(metrics.daysLate ?? 0);

  // Attendance bonuses/penalties
  if (attendance === 100 && usedLeaves === 0) {
    score += 5;
  }
  if (unexcused > 0) {
    const penalty = -5 * unexcused;
    score += penalty;
  }

  // Delivery timing
  if (daysLate < 0) {
    score += 5;
  } else if (daysLate > 0) {
    const penalty = -5 * Math.ceil(daysLate / 7);
    score += penalty;
  }

  // Client feedback
  if (metrics.clientFeedback === "good") {
    score += 5;
  }
  if (metrics.clientFeedback === "bad") {
    score -= 5;
  }

  // Daily task completion
  const daily = Number(metrics.dailyTaskPct ?? 0);
  if (daily >= 100) {
    score += 5;
  } else if (daily < 80) {
    score -= 5;
  }

  // Weekly task completion
  const weekly = Number(metrics.weeklyTaskPct ?? 0);
  if (weekly >= 100) {
    score += 5;
  } else if (weekly < 80) {
    score -= 5;
  }

  // Team support
  if (metrics.teamSupport === "excellent") {
    score += 5;
  }
  if (metrics.teamSupport === "poor") {
    score -= 5;
  }

  // Upskilling & extra work
  if (metrics.upskilled) {
    score += 5;
  }
  if (metrics.extraWork) {
    score += 5;
  }

  // Severe penalty if client lost
  if (metrics.clientLostDueToMistake) {
    score -= 20;
  }

  // Clamp final score
  score = Math.max(0, Math.min(120, score));

  return score;
}

// Deduction percentage based on score
function computeDeductionPct(score) {
  if (score > 80) return 0;

  // base 20% + 5% per 10 points below 80
  const extra = Math.ceil((80 - score) / 10) * 5;
  return Math.min(100, 20 + extra);
}

// Compute final take-home salary
function computeTakeHome(baseSalary, deductionPct) {
  if (!baseSalary || baseSalary <= 0) return 0;
  return Math.round(baseSalary * (1 - deductionPct / 100));
}

module.exports = {
  computeScore,
  computeDeductionPct,
  computeTakeHome,
};
