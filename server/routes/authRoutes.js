const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');

const {
  register,
  login,
  logout,
  getMe
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const {
  registerRules,
  loginRules
} = require('../validators/authValidators');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    message: 'Too many attempts. Try again later.'
  }
});

router.post('/register', authLimiter, registerRules, validateRequest, register);
router.post('/login', authLimiter, loginRules, validateRequest, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;