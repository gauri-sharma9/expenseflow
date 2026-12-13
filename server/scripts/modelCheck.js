
require('dotenv').config();

const mongoose = require('mongoose');

const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

const attempt = async (label, fn) => {
  try {
    const result = await fn();

    console.log(`✅ ${label}`, result?._id ? `(id: ${result._id})` : '');
  } catch (err) {
    console.log(
      `❌ ${label} -> ${
        err.code === 11000 ? 'duplicate key' : err.message
      }`
    );
  }
};

(async () => {
  let user;

  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Connected to MongoDB');

    // Build indexes before testing duplicate constraints
    await Promise.all([
      User.init(),
      Transaction.init(),
      Budget.init()
    ]);

    console.log('Database indexes initialized');

    // Create a unique test user
    const email = `test${Date.now()}@example.com`;

    user = await User.create({
      name: 'Test User',
      email,
      password: 'secret123'
    });

    console.log('✅ Valid user created');

    // Verify password hashing
    const userWithPassword = await User
      .findById(user._id)
      .select('+password');

    console.log(
      'Password is hashed:',
      userWithPassword.password.startsWith('$2')
    );

    // Verify password is hidden by default
    const userWithoutPassword = await User.findById(user._id);

    console.log(
      'Password hidden by default:',
      userWithoutPassword.password === undefined
    );

    // Verify password comparison
    console.log(
      'Password comparison works:',
      await userWithPassword.comparePassword('secret123')
    );

    // Valid transaction
    await attempt('Valid expense', () =>
      Transaction.create({
        userId: user._id,
        type: 'expense',
        amountPaise: 150000,
        category: 'Food',
        date: new Date()
      })
    );

    // Invalid transaction tests
    await attempt('Zero amount (should fail)', () =>
      Transaction.create({
        userId: user._id,
        type: 'expense',
        amountPaise: 0,
        category: 'Food'
      })
    );

    await attempt('Float amount (should fail)', () =>
      Transaction.create({
        userId: user._id,
        type: 'expense',
        amountPaise: 10.5,
        category: 'Food'
      })
    );

    await attempt('Salary as expense (should fail)', () =>
      Transaction.create({
        userId: user._id,
        type: 'expense',
        amountPaise: 100,
        category: 'Salary'
      })
    );

    await attempt('Invalid transaction type (should fail)', () =>
      Transaction.create({
        userId: user._id,
        type: 'loan',
        amountPaise: 100,
        category: 'Food'
      })
    );

    // Valid budget
    await attempt('Valid budget', () =>
      Budget.create({
        userId: user._id,
        category: 'Food',
        month: '2026-12',
        limitPaise: 800000
      })
    );

    // Invalid budget tests
    await attempt('Duplicate budget (should fail)', () =>
      Budget.create({
        userId: user._id,
        category: 'Food',
        month: '2026-12',
        limitPaise: 500000
      })
    );

    await attempt('Invalid month format (should fail)', () =>
      Budget.create({
        userId: user._id,
        category: 'Food',
        month: '2026-13',
        limitPaise: 1000
      })
    );

    // Duplicate email test
    await attempt('Duplicate email (should fail)', () =>
      User.create({
        name: 'Other User',
        email,
        password: 'secret123'
      })
    );

  } catch (err) {
    console.error('Model verification failed:', err.message);

  } finally {
    // Remove test data
    if (user) {
      await Promise.all([
        Transaction.deleteMany({ userId: user._id }),
        Budget.deleteMany({ userId: user._id }),
        User.deleteOne({ _id: user._id })
      ]);
    }

    await mongoose.disconnect();

    console.log('Disconnected from MongoDB');
    console.log('Model verification finished');
  }
})();
