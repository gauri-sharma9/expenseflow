const { computeBudgetStatus } = require('../utils/budgetStatus');

describe('Budget status calculation', () => {
  const limit = 800000; // ₹8,000

  test.each([
    [0, 'ok', 0],
    [400000, 'ok', 50],
    [639999, 'ok', 80],
    [640000, 'warning', 80],
    [799999, 'warning', 100],
    [800000, 'limit_reached', 100],
    [900000, 'exceeded', 112.5]
  ])(
    'spent %i paise returns status %s',
    (spent, expectedStatus, expectedPercent) => {
      const result = computeBudgetStatus(limit, spent);

      expect(result.status).toBe(expectedStatus);
      expect(result.percentUsed).toBe(expectedPercent);
      expect(result.spentPaise).toBe(spent);
      expect(result.remainingPaise).toBe(limit - spent);
    }
  );
});