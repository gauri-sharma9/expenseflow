
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  // Get token from the HttpOnly cookie
  const token = req.cookies?.token;

  if (!token) {
    throw new AppError('Not authenticated', 401);
  }

  // Verify the JWT
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET,
    { algorithms: ['HS256'] }
  );

  // Find the user associated with the token
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError('Not authenticated', 401);
  }

  // Attach authenticated user to request
  req.user = user;

  next();
});
