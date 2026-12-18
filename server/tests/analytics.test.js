
const request = require('supertest');
const app = require('../app');

const signup = async (email) => {
  const agent = request.agent(app);

  await agent.post('/api/auth/register')
    .send({
      name: 'Test User',
      email,
      password: 'Passw0rdOK'
    })
    .expect(201);

  return agent;
};

const add = (agent, type, category, amount, date) =>
  agent.post('/api/transactions')
    .send({
      type,
      category,
      amount,
      date,
      description: 'Analytics test'
    })
    .expect(201);

const seed = async (agent) => {
  await add(agent, 'income', 'Salary', 50000, '2026-12-01');
  await add(agent, 'expense', 'Food', 1500, '2026-12-05');
  await add(agent, 'expense', 'Food', 500.5, '2026-12-31');
  await add(agent, 'expense', 'Transport', 300, '2026-12-10');
  await add(agent, 'income', 'Salary', 20000, '2026-11-15');
  await add(agent, 'expense', 'Food', 1000, '2026-11-20');
  await add(agent, 'expense', 'Bills', 700, '2026-09-12');
  await add(agent, 'expense', 'Food', 999, '2026-06-30');
  await add(agent, 'expense', 'Food', 999, '2027-01-01');
};

describe('Analytics API', () => {
  let alice;

  beforeEach(async () => {
    alice = await signup('alice@example.com');
  });

  describe('Summary', () => {
    test('matches hand-calculated totals', async () => {
      await seed(alice);

      const res = await alice
        .get('/api/analytics/summary?month=2026-12')
        .expect(200);

      expect(res.body.data).toMatchObject({
        incomePaise: 5000000,
        expensePaise: 230050,
        netPaise: 4769950,
        incomeCount: 1,
        expenseCount: 3
      });
    });

    test('December 31 belongs to December and January 1 to January', async () => {
      await seed(alice);

      const jan = await alice
        .get('/api/analytics/summary?month=2027-01')
        .expect(200);

      expect(jan.body.data).toMatchObject({
        incomePaise: 0,
        expensePaise: 99900
      });
    });

    test('an empty month returns zeros, not an error', async () => {
      const res = await alice
        .get('/api/analytics/summary?month=2026-12')
        .expect(200);

      expect(res.body.data).toMatchObject({
        incomePaise: 0,
        expensePaise: 0,
        netPaise: 0
      });
    });

    test('net is negative when spending exceeds income', async () => {
      await add(alice, 'expense', 'Shopping', 100, '2026-12-02');

      const res = await alice
        .get('/api/analytics/summary?month=2026-12')
        .expect(200);

      expect(res.body.data.netPaise).toBe(-10000);
    });

    test('rejects malformed months and query injection', async () => {
      await alice
        .get('/api/analytics/summary?month=2026-13')
        .expect(400);

      await alice
        .get('/api/analytics/summary?month[$ne]=x')
        .expect(400);
    });
  });

  describe('Categories', () => {
    test('sums categories, sorts largest first and calculates percentages', async () => {
      await seed(alice);

      const res = await alice
        .get('/api/analytics/categories?month=2026-12')
        .expect(200);

      const { categories, totalPaise } = res.body.data;

      expect(totalPaise).toBe(230050);

      expect(categories.map((c) => c.category))
        .toEqual(['Food', 'Transport']);

      expect(categories[0]).toMatchObject({
        totalPaise: 200050,
        count: 2
      });

      expect(categories[0].percentOfTotal).toBeCloseTo(87, 1);
      expect(categories[1].percentOfTotal).toBeCloseTo(13, 1);
    });

    test('excludes income by default and supports type=income', async () => {
      await seed(alice);

      const inc = await alice
        .get('/api/analytics/categories?month=2026-12&type=income')
        .expect(200);

      expect(inc.body.data.categories).toEqual([
        {
          category: 'Salary',
          totalPaise: 5000000,
          count: 1,
          percentOfTotal: 100
        }
      ]);
    });

    test('empty month returns an empty category list', async () => {
      const res = await alice
        .get('/api/analytics/categories?month=2026-12')
        .expect(200);

      expect(res.body.data).toMatchObject({
        totalPaise: 0,
        categories: []
      });
    });
  });

  describe('Trends', () => {
    test('returns six months oldest first, zero-filled, with exact totals', async () => {
      await seed(alice);

      const res = await alice
        .get('/api/analytics/trends?month=2026-12')
        .expect(200);

      const rows = res.body.data.months;

      expect(rows.map((r) => r.month)).toEqual([
        '2026-07',
        '2026-08',
        '2026-09',
        '2026-10',
        '2026-11',
        '2026-12'
      ]);

      expect(rows.map((r) => r.expensePaise)).toEqual([
        0, 0, 70000, 0, 100000, 230050
      ]);

      expect(rows.map((r) => r.incomePaise)).toEqual([
        0, 0, 0, 0, 2000000, 5000000
      ]);

      expect(rows[5].netPaise).toBe(4769950);
    });

    test('a new user gets six zero-filled rows', async () => {
      const res = await alice
        .get('/api/analytics/trends?month=2026-12')
        .expect(200);

      expect(res.body.data.months).toHaveLength(6);

      expect(
        res.body.data.months.every(
          (m) => m.incomePaise === 0 && m.expensePaise === 0
        )
      ).toBe(true);
    });

    test('respects months parameter and rejects invalid values', async () => {
      const res = await alice
        .get('/api/analytics/trends?month=2026-12&months=3')
        .expect(200);

      expect(res.body.data.months).toHaveLength(3);

      await alice
        .get('/api/analytics/trends?months=0')
        .expect(400);

      await alice
        .get('/api/analytics/trends?months=99')
        .expect(400);
    });
  });

  describe('Security', () => {
    test('requires authentication for all analytics endpoints', async () => {
      await request(app)
        .get('/api/analytics/summary')
        .expect(401);

      await request(app)
        .get('/api/analytics/categories')
        .expect(401);

      await request(app)
        .get('/api/analytics/trends')
        .expect(401);
    });

    test("Bob never sees Alice's analytics data", async () => {
      await seed(alice);

      const bob = await signup('bob@example.com');

      const summary = await bob
        .get('/api/analytics/summary?month=2026-12')
        .expect(200);

      expect(summary.body.data).toMatchObject({
        incomePaise: 0,
        expensePaise: 0
      });

      const categories = await bob
        .get('/api/analytics/categories?month=2026-12')
        .expect(200);

      expect(categories.body.data.categories).toEqual([]);

      const trends = await bob
        .get('/api/analytics/trends?month=2026-12')
        .expect(200);

      expect(
        trends.body.data.months.every(
          (m) => m.expensePaise === 0
        )
      ).toBe(true);
    });
  });
});
