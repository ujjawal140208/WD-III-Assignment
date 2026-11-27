const { ObjectId } = require('mongodb');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { validateNote } = require('../utils/validators');
const { getDatabase } = require('../config/database');
const { toPublicNote } = require('../models/note.model');
const eventBus = require('../events/eventBus');

const notes = () => getDatabase().collection('notes');

function parseNoteId(id) {
  if (!ObjectId.isValid(id)) throw new ApiError(400, 'Note ID is not a valid MongoDB ObjectId.');
  return new ObjectId(id);
}

const createNote = asyncHandler(async (req, res) => {
  const { title, content } = req.body || {};
  const errors = validateNote({ title, content });
  if (errors.length) throw new ApiError(400, 'Please correct the note details.', errors);

  const now = new Date();
  const note = {
    title: title.trim(),
    content: content.trim(),
    ownerId: new ObjectId(req.user.id),
    createdAt: now,
    updatedAt: now
  };
  const result = await notes().insertOne(note);
  note._id = result.insertedId;

  eventBus.emit('note:created', { noteId: result.insertedId.toString(), ownerId: req.user.id });
  res.status(201).json({ success: true, message: 'Note created successfully.', data: { note: toPublicNote(note) } });
});

const getNotes = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
  const filter = { ownerId: new ObjectId(req.user.id) };
  const [items, total] = await Promise.all([
    notes().find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    notes().countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: {
      notes: items.map(toPublicNote),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    }
  });
});

const getNoteById = asyncHandler(async (req, res) => {
  const note = await notes().findOne({ _id: parseNoteId(req.params.id), ownerId: new ObjectId(req.user.id) });
  if (!note) throw new ApiError(404, 'Note not found.');
  res.status(200).json({ success: true, data: { note: toPublicNote(note) } });
});

const updateNote = asyncHandler(async (req, res) => {
  const { title, content } = req.body || {};
  const errors = validateNote({ title, content });
  if (errors.length) throw new ApiError(400, 'Please correct the note details.', errors);

  const updatedAt = new Date();
  const result = await notes().findOneAndUpdate(
    { _id: parseNoteId(req.params.id), ownerId: new ObjectId(req.user.id) },
    { $set: { title: title.trim(), content: content.trim(), updatedAt } },
    { returnDocument: 'after' }
  );
  const updatedNote = result && (result.value || result);
  if (!updatedNote) throw new ApiError(404, 'Note not found.');

  eventBus.emit('note:updated', { noteId: req.params.id, ownerId: req.user.id });
  res.status(200).json({ success: true, message: 'Note updated successfully.', data: { note: toPublicNote(updatedNote) } });
});

const deleteNote = asyncHandler(async (req, res) => {
  const result = await notes().deleteOne({ _id: parseNoteId(req.params.id), ownerId: new ObjectId(req.user.id) });
  if (result.deletedCount === 0) throw new ApiError(404, 'Note not found.');

  eventBus.emit('note:deleted', { noteId: req.params.id, ownerId: req.user.id });
  res.status(200).json({ success: true, message: 'Note deleted successfully.' });
});

module.exports = { createNote, getNotes, getNoteById, updateNote, deleteNote };
