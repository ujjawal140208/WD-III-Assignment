const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { createNote, getNotes, getNoteById, updateNote, deleteNote } = require('../controllers/notes.controller');

const router = express.Router();
router.use(authenticate);
router.route('/').post(createNote).get(getNotes);
router.route('/:id').get(getNoteById).put(updateNote).delete(deleteNote);

module.exports = router;
