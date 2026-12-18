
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

const expense = (overrides = {}) => ({
  type: 'expense',
  amount: 1500,
  category: 'Food',
  description: 'Groceries',
  date: '2026-12-10',
  ...overrides
});

describe('Transactions API', () => {
  let alice;

  beforeEach(async () => {
    alice = await signup('alice@example.com');
  });

  describe('Create', () => {
    test('stores money as integer paise', async () => {
      const res = await alice.post('/api/transactions')
        .send(expense())
        .expect(201);

      expect(res.body.data.transaction.amountPaise).toBe(150000);

      const res2 = await alice.post('/api/transactions')
        .send(expense({ amount: 19.99 }))
        .expect(201);

      expect(res2.body.data.transaction.amountPaise).toBe(1999);
    });

    test.each([0, -5, 10.999, 'abc', ''])(
      'rejects invalid amount %p',
      async (amount) => {
        await alice.post('/api/transactions')
          .send(expense({ amount }))
          .expect(400);
      }
    );

    test('rejects an income category on an expense', async () => {
      await alice.post('/api/transactions')
        .send(expense({ category: 'Salary' }))
        .expect(400);
    });

    test('rejects an impossible date', async () => {
      await alice.post('/api/transactions')
        .send(expense({ date: '2026-02-30' }))
        .expect(400);
    });

    test('ignores a userId sent by the client', async () => {
      const res = await alice.post('/api/transactions')
        .send({
          ...expense(),
          userId: '64b7f0f0f0f0f0f0f0f0f0f0'
        })
        .expect(201);

      const me = await alice.get('/api/auth/me');

      expect(res.body.data.transaction.userId)
        .toBe(me.body.data.user._id);
    });

    test('rejects unauthenticated requests', async () => {
      await request(app)
        .post('/api/transactions')
        .send(expense())
        .expect(401);
    });
  });

  describe('Update and delete', () => {
    test('updates a transaction', async () => {
      const { body } = await alice.post('/api/transactions')
        .send(expense())
        .expect(201);

      const id = body.data.transaction._id;

      const res = await alice.put(`/api/transactions/${id}`)
        .send(expense({
          amount: 200,
          category: 'Transport'
        }))
        .expect(200);

      expect(res.body.data.transaction.amountPaise).toBe(20000);
      expect(res.body.data.transaction.category).toBe('Transport');
    });

    test('deletes a transaction', async () => {
      const { body } = await alice.post('/api/transactions')
        .send(expense())
        .expect(201);

      const id = body.data.transaction._id;

      await alice.delete(`/api/transactions/${id}`).expect(200);
      await alice.get(`/api/transactions/${id}`).expect(404);
    });

    test('returns 400 for a malformed ID', async () => {
      await alice.get('/api/transactions/123').expect(400);
    });
  });

  describe('User isolation', () => {
    test('user B cannot read, update or delete user A transaction', async () => {
      const { body } = await alice.post('/api/transactions')
        .send(expense())
        .expect(201);

      const id = body.data.transaction._id;
      const bob = await signup('bob@example.com');

      await bob.get(`/api/transactions/${id}`).expect(404);

      await bob.put(`/api/transactions/${id}`)
        .send(expense({ amount: 1 }))
        .expect(404);

      await bob.delete(`/api/transactions/${id}`).expect(404);

      const res = await alice.get(`/api/transactions/${id}`)
        .expect(200);

      expect(res.body.data.transaction.amountPaise).toBe(150000);
    });

    test('list only returns the caller transactions', async () => {
      await alice.post('/api/transactions')
        .send(expense())
        .expect(201);

      const bob = await signup('bob@example.com');

      const res = await bob.get('/api/transactions').expect(200);

      expect(res.body.data.transactions).toHaveLength(0);
      expect(res.body.data.pagination.total).toBe(0);
    });
  });

  describe('Filters and pagination', () => {
    beforeEach(async () => {
      await alice.post('/api/transactions')
        .send(expense({ description: 'Groceries' }));

      await alice.post('/api/transactions')
        .send(expense({
          category: 'Transport',
          description: 'Metro card',
          date: '2026-12-31'
        }));

      await alice.post('/api/transactions')
        .send({
          type: 'income',
          amount: 50000,
          category: 'Salary',
          description: 'Pay',
          date: '2027-01-01'
        });
    });

    const list = async (qs) => {
      const res = await alice.get(`/api/transactions${qs}`);
      return res.body.data;
    };

    test('filters by type, category and search', async () => {
      expect((await list('?type=income')).transactions).toHaveLength(1);
      expect((await list('?category=Transport')).transactions).toHaveLength(1);
      expect((await list('?search=grocer')).transactions).toHaveLength(1);
    });

    test('month filter respects date boundaries', async () => {
      expect((await list('?month=2026-12')).transactions).toHaveLength(2);
      expect((await list('?month=2027-01')).transactions).toHaveLength(1);
    });

    test('paginates and sorts newest first', async () => {
      const page1 = await list('?limit=2&page=1');

      expect(page1.transactions).toHaveLength(2);
      expect(page1.pagination).toMatchObject({
        total: 3,
        totalPages: 2
      });

      expect(page1.transactions[0].date.slice(0, 10))
        .toBe('2027-01-01');

      expect((await list('?limit=2&page=2')).transactions)
        .toHaveLength(1);
    });

    test('special characters in search do not crash', async () => {
      const res = await alice.get('/api/transactions?search=(')
        .expect(200);

      expect(res.body.data.transactions).toHaveLength(0);
    });

    test('rejects operator injection and bad params', async () => {
      await alice.get('/api/transactions?category[$ne]=x').expect(400);
      await alice.get('/api/transactions?limit=1000').expect(400);
      await alice.get('/api/transactions?month=2026-13').expect(400);
    });
  });
});
