const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { getUsers } = require('../controllers/admin.controller');

const router = express.Router();
router.use(authenticate, requireRole('admin'));
router.get('/users', getUsers);

module.exports = router;
