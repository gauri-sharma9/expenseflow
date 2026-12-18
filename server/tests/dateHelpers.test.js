
const { shiftMonth, lastNMonths } = require('../utils/dateHelpers');

describe('Date helpers', () => {
  test('shiftMonth crosses year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-02', -3)).toBe('2025-11');
    expect(shiftMonth('2026-05', 0)).toBe('2026-05');
  });

  test('lastNMonths returns oldest first', () => {
    expect(lastNMonths('2026-02', 4)).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02'
    ]);

    expect(lastNMonths('2026-12', 1)).toEqual(['2026-12']);
  });
});
