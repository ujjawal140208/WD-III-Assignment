const asyncHandler = require('../utils/asyncHandler');
const { listSafeUsers, countUsers } = require('../models/user.model');

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
  const [users, total] = await Promise.all([
    listSafeUsers({ skip: (page - 1) * limit, limit }),
    countUsers()
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map((user) => ({
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    }
  });
});

module.exports = { getUsers };
