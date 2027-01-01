'use strict';

// Test-only dates: keep future-exam fixtures relative to a local calendar day.
// Noon and calendar arithmetic handle UTC offsets, midnight, and DST changes.
function futureExamDate(now = new Date(), days = 21) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime()) ||
      !Number.isInteger(days) || days < 2 || days > 90) {
    throw new TypeError('expected a valid date and a future calendar-day offset');
  }
  const exam = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12);
  return [exam.getFullYear(), String(exam.getMonth() + 1).padStart(2, '0'),
    String(exam.getDate()).padStart(2, '0')].join('-');
}

module.exports = { futureExamDate };
