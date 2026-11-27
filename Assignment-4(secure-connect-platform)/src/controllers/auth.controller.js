const bcrypt = require('bcrypt');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { validateSignup, normalizeEmail } = require('../utils/validators');
const { createUser, findUserByEmail, toPublicUser } = require('../models/user.model');
const { createAccessToken } = require('../utils/token.service');
const { loadConfig } = require('../config/env');
const eventBus = require('../events/eventBus');

const SALT_ROUNDS = 12;

const signup = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body || {};
  const errors = validateSignup({ username, email, password });
  if (errors.length) throw new ApiError(400, 'Please correct the signup details.', errors);

  const normalizedEmail = normalizeEmail(email);
  const existingUser = await findUserByEmail(normalizedEmail);
  if (existingUser) throw new ApiError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const config = loadConfig();
  const now = new Date();
  const user = await createUser({
    username: username.trim(),
    email: normalizedEmail,
    passwordHash,
    role: config.adminEmail && normalizedEmail === config.adminEmail ? 'admin' : 'user',
    createdAt: now,
    updatedAt: now
  });

  eventBus.emit('user:registered', { userId: user._id.toString(), email: user.email, role: user.role });

  res.status(201).json({
    success: true,
    message: 'User registered successfully.',
    data: { user: toPublicUser(user) }
  });
});

const login = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== 'string') throw new ApiError(400, 'Email and password are required.');

  const user = await findUserByEmail(email);
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !passwordMatches) throw new ApiError(401, 'Invalid email or password.');

  const token = createAccessToken(user);
  eventBus.emit('user:logged-in', { userId: user._id.toString(), email: user.email });

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: { token, tokenType: 'Bearer', expiresIn: loadConfig().jwtExpiresIn, user: toPublicUser(user) }
  });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});

module.exports = { signup, login, getCurrentUser };
