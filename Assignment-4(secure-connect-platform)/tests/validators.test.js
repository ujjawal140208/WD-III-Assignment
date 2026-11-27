const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeEmail, isValidEmail, validateSignup, validateNote, isValidRoomName } = require('../src/utils/validators');

test('normalizeEmail trims and lowercases email', () => {
  assert.equal(normalizeEmail('  USER@Example.COM '), 'user@example.com');
});

test('isValidEmail accepts a normal email and rejects malformed input', () => {
  assert.equal(isValidEmail('student@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
});

test('signup validation rejects short passwords and invalid usernames', () => {
  assert.ok(validateSignup({ username: 'A', email: 'bad', password: '123' }).length >= 3);
  assert.equal(validateSignup({ username: 'Victor', email: 'victor@example.com', password: 'StrongPass123' }).length, 0);
});

test('note validation checks title and content', () => {
  assert.equal(validateNote({ title: 'Lab note', content: 'Private content' }).length, 0);
  assert.ok(validateNote({ title: '', content: '' }).length > 0);
});

test('room names allow letters, digits, underscores and hyphens only', () => {
  assert.equal(isValidRoomName('general-1'), true);
  assert.equal(isValidRoomName('general room'), false);
});
