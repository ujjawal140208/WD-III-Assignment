const { MongoClient } = require('mongodb');
const { loadConfig } = require('./env');

let client;
let database;

async function connectDatabase() {
  if (database) return database;

  const config = loadConfig();
  client = new MongoClient(config.mongoUri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10
  });

  await client.connect();
  database = client.db(config.mongoDbName);

  // Indexes protect uniqueness and keep common owner/date queries efficient.
  await Promise.all([
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('notes').createIndex({ ownerId: 1, updatedAt: -1 }),
    database.collection('notes').createIndex({ ownerId: 1, _id: 1 })
  ]);

  console.log(`[database] Connected to MongoDB database: ${config.mongoDbName}`);
  return database;
}

function getDatabase() {
  if (!database) throw new Error('Database is not connected.');
  return database;
}

async function closeDatabase() {
  if (client) await client.close();
  client = undefined;
  database = undefined;
}

module.exports = { connectDatabase, getDatabase, closeDatabase };
