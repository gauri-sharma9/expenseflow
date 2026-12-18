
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

const budget = (overrides = {}) => ({
  category: 'Food',
  month: '2027-01',
  limit: 8000,
  ...overrides
});

const expense = (overrides = {}) => ({
  type: 'expense',
  amount: 1500,
  category: 'Food',
  description: 'Budget test',
  date: '2027-01-10',
  ...overrides
});

describe('Budgets API', () => {
  let alice;

  beforeEach(async () => {
    alice = await signup('alice@example.com');
  });

  describe('Create and update', () => {
    test('creates a budget and stores limit in paise', async () => {
      const res = await alice.put('/api/budgets')
        .send(budget())
        .expect(200);

      expect(res.body.data.budget.limitPaise).toBe(800000);
      expect(res.body.data.budget.category).toBe('Food');
    });

    test('updates an existing budget instead of creating a duplicate', async () => {
      await alice.put('/api/budgets')
        .send(budget())
        .expect(200);

      await alice.put('/api/budgets')
        .send(budget({ limit: 9000 }))
        .expect(200);

      const res = await alice.get('/api/budgets?month=2027-01')
        .expect(200);

      expect(res.body.data.budgets).toHaveLength(1);
      expect(res.body.data.budgets[0].limitPaise).toBe(900000);
    });

    test('rejects invalid category, month and limit', async () => {
      await alice.put('/api/budgets')
        .send(budget({ category: 'Salary' }))
        .expect(400);

      await alice.put('/api/budgets')
        .send(budget({ month: '2027-13' }))
        .expect(400);

      await alice.put('/api/budgets')
        .send(budget({ limit: 0 }))
        .expect(400);
    });

    test('rejects unauthenticated requests', async () => {
      await request(app)
        .put('/api/budgets')
        .send(budget())
        .expect(401);
    });
  });

  describe('Budget status calculations', () => {
    beforeEach(async () => {
      await alice.put('/api/budgets')
        .send(budget())
        .expect(200);
    });

    const getStatus = async () => {
      const res = await alice.get(
        '/api/budgets/status?month=2027-01'
      ).expect(200);

      return res.body.data;
    };

    test('starts with zero spending', async () => {
      const data = await getStatus();

      expect(data.budgets[0]).toMatchObject({
        category: 'Food',
        spentPaise: 0,
        remainingPaise: 800000,
        percentUsed: 0,
        status: 'ok'
      });
    });

    test('updates status at 50%, 80%, 100% and above budget', async () => {
      await alice.post('/api/transactions')
        .send(expense({ amount: 4000 }))
        .expect(201);

      let data = await getStatus();
      expect(data.budgets[0].status).toBe('ok');
      expect(data.budgets[0].percentUsed).toBe(50);

      await alice.post('/api/transactions')
        .send(expense({ amount: 2400 }))
        .expect(201);

      data = await getStatus();
      expect(data.budgets[0].status).toBe('warning');
      expect(data.budgets[0].percentUsed).toBe(80);

      await alice.post('/api/transactions')
        .send(expense({ amount: 1600 }))
        .expect(201);

      data = await getStatus();
      expect(data.budgets[0].status).toBe('limit_reached');
      expect(data.budgets[0].percentUsed).toBe(100);

      await alice.post('/api/transactions')
        .send(expense({ amount: 1000 }))
        .expect(201);

      data = await getStatus();
      expect(data.budgets[0].status).toBe('exceeded');
      expect(data.budgets[0].percentUsed).toBe(112.5);
      expect(data.budgets[0].remainingPaise).toBe(-100000);
    });

    test('recalculates spending after a transaction is edited and deleted', async () => {
      const created = await alice.post('/api/transactions')
        .send(expense({ amount: 4000 }))
        .expect(201);

      const id = created.body.data.transaction._id;

      let data = await getStatus();
      expect(data.budgets[0].spentPaise).toBe(400000);

      await alice.put(`/api/transactions/${id}`)
        .send(expense({ amount: 2000 }))
        .expect(200);

      data = await getStatus();
      expect(data.budgets[0].spentPaise).toBe(200000);

      await alice.delete(`/api/transactions/${id}`)
        .expect(200);

      data = await getStatus();
      expect(data.budgets[0].spentPaise).toBe(0);
    });

    test('ignores income and transactions from other months', async () => {
      await alice.post('/api/transactions')
        .send(expense({ amount: 2000 }))
        .expect(201);

      await alice.post('/api/transactions')
        .send({
          type: 'income',
          amount: 50000,
          category: 'Salary',
          description: 'Monthly salary',
          date: '2027-01-10'
        })
        .expect(201);

      await alice.post('/api/transactions')
        .send(expense({
          amount: 3000,
          date: '2027-02-10'
        }))
        .expect(201);

      const data = await getStatus();

      expect(data.budgets[0].spentPaise).toBe(200000);
    });

    test('returns spending for categories without budgets', async () => {
      await alice.post('/api/transactions')
        .send(expense({
          category: 'Transport',
          amount: 500
        }))
        .expect(201);

      const data = await getStatus();

      expect(data.unbudgeted).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            category: 'Transport',
            spentPaise: 50000
          })
        ])
      );
    });
  });

  describe('User isolation and deletion', () => {
    test('another user cannot see or delete Alice budget', async () => {
      await alice.put('/api/budgets')
        .send(budget())
        .expect(200);

      const aliceBudgets = await alice.get('/api/budgets')
        .expect(200);

      const id = aliceBudgets.body.data.budgets[0]._id;

      const bob = await signup('bob@example.com');

      const bobBudgets = await bob.get('/api/budgets')
        .expect(200);

      expect(bobBudgets.body.data.budgets).toHaveLength(0);

      await bob.delete(`/api/budgets/${id}`)
        .expect(404);

      const stillExists = await alice.get('/api/budgets')
        .expect(200);

      expect(stillExists.body.data.budgets).toHaveLength(1);
    });

    test('deletes an owned budget', async () => {
      await alice.put('/api/budgets')
        .send(budget())
        .expect(200);

      const { body } = await alice.get('/api/budgets')
        .expect(200);

      const id = body.data.budgets[0]._id;

      await alice.delete(`/api/budgets/${id}`)
        .expect(200);

      const remaining = await alice.get('/api/budgets')
        .expect(200);

      expect(remaining.body.data.budgets).toHaveLength(0);
    });
  });
});
