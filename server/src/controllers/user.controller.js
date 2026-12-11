const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');


exports.listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email role').sort({ name: 1 });
  res.json(users);
});