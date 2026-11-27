const { ObjectId } = require('mongodb');
const { getDatabase } = require('../config/database');

const collection = () => getDatabase().collection('notes');

function toPublicNote(note) {
  return {
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    ownerId: note.ownerId.toString(),
    createdAt: note.createdAt,
    updatedAt: note.updatedAt
  };
}

module.exports = { collection, ObjectId, toPublicNote };
