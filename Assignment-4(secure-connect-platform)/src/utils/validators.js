const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function isValidEmail(value) {
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

function validateSignup({ username, email, password }) {
  const errors = [];
  if (typeof username !== 'string' || username.trim().length < 2 || username.trim().length > 30) {
    errors.push('Username must contain between 2 and 30 characters.');
  }
  if (!isValidEmail(email)) errors.push('A valid email address is required.');
  if (typeof password !== 'string' || password.length < 8) {
    errors.push('Password must contain at least 8 characters.');
  } else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.push('Password must not exceed 72 bytes because bcrypt only uses the first 72 bytes.');
  }
  return errors;
}

function validateNote({ title, content }) {
  const errors = [];
  if (typeof title !== 'string' || title.trim().length < 1 || title.trim().length > 100) {
    errors.push('Title is required and must be at most 100 characters.');
  }
  if (typeof content !== 'string' || content.trim().length < 1 || content.trim().length > 5000) {
    errors.push('Content is required and must be at most 5000 characters.');
  }
  return errors;
}

function isValidRoomName(room) {
  return typeof room === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(room.trim());
}

module.exports = { normalizeEmail, isValidEmail, validateSignup, validateNote, isValidRoomName };
