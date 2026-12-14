const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

require('../models/User');
require('../models/Transaction');
require('../models/Budget');

let mongo;

async function diagnose() {
  try {
    console.log('TEST 1: Starting MongoDB');

    mongo = await MongoMemoryServer.create();

    console.log('TEST 2: MongoDB started:', mongo.getUri());

    await mongoose.connect(mongo.getUri());

    console.log('TEST 3: Mongoose connected');

    for (const model of Object.values(mongoose.models)) {
      console.log(`Initializing model: ${model.modelName}`);

      await model.init();

      console.log(`Initialized model: ${model.modelName}`);
    }

    console.log('TEST 4: All indexes initialized');
  } catch (error) {
    console.error('DIAGNOSTIC FAILED:', error);
  } finally {
    await mongoose.disconnect();

    if (mongo) {
      await mongo.stop();
    }

    console.log('Diagnostic finished');
  }
}

diagnose();