const { ObjectId } = require('mongodb');
const { getDatabase } = require('../config/database');

const collection = () => getDatabase().collection('users');

async function createUser(user) {
  const result = await collection().insertOne(user);
  return { ...user, _id: result.insertedId };
}

async function findUserByEmail(email) {
  return collection().findOne({ email });
}

async function findUserById(id) {
  if (!ObjectId.isValid(id)) return null;
  return collection().findOne({ _id: new ObjectId(id) });
}

async function listSafeUsers({ skip = 0, limit = 50 } = {}) {
  return collection()
    .find({}, { projection: { passwordHash: 0 } })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
}

async function countUsers() {
  return collection().countDocuments();
}

function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

module.exports = { createUser, findUserByEmail, findUserById, listSafeUsers, countUsers, toPublicUser };
