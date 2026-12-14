const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const COOKIE_NAME = 'token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/'
});

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

const sendAuthResponse = (res, user, statusCode) => {
  const token = signToken(user._id);

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: SEVEN_DAYS_MS
  });

  res.status(statusCode).json({
    success: true,
    data: { user }
  });
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const user = await User.create({ name, email, password });

  sendAuthResponse(res, user, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  sendAuthResponse(res, user, 200);
});

exports.logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out'
  });
};

exports.getMe = (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user }
  });
};