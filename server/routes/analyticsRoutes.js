
const router = require('express').Router();

const {
  summary,
  categories,
  trends
} = require('../controllers/analyticsController');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const {
  summaryRules,
  categoryRules,
  trendRules
} = require('../validators/analyticsValidators');

router.use(protect);

router.get('/summary', summaryRules, validateRequest, summary);
router.get('/categories', categoryRules, validateRequest, categories);
router.get('/trends', trendRules, validateRequest, trends);

module.exports = router;
