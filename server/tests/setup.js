
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-expenseflow-tests';

const os = require('os');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Register models so their indexes can be initialized.
require('../models/User');
require('../models/Transaction');
require('../models/Budget');

let mongo;

beforeAll(async () => {
  console.log('TEST 1: Starting MongoDB');

  mongo = await MongoMemoryServer.create();

  console.log('TEST 2: MongoDB started:', mongo.getUri());

  await mongoose.connect(mongo.getUri(), {
  runtimeAdapters: {
    os
  }
});

  console.log('TEST 3: Mongoose connected');

  for (const model of Object.values(mongoose.models)) {
    console.log(`Initializing model: ${model.modelName}`);

    await model.init();

    console.log(`Initialized model: ${model.modelName}`);
  }

  console.log('TEST 4: All indexes initialized');
}, 60000);

afterEach(async () => {
  // Keep tests isolated from one another.
  for (const collection of Object.values(mongoose.connection.collections)) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();

  if (mongo) {
    await mongo.stop();
  }
});
