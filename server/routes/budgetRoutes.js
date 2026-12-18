const router = require('express').Router();

const {
  upsertBudget,
  getBudgets,
  getBudgetStatus,
  deleteBudget
} = require('../controllers/budgetController');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const {
  budgetRules,
  monthQueryRules,
  budgetIdRule
} = require('../validators/budgetValidators');

router.use(protect);

router.route('/')
  .get(monthQueryRules, validateRequest, getBudgets)
  .put(budgetRules, validateRequest, upsertBudget);

// Keep /status before any /:id route.
router.get('/status', monthQueryRules, validateRequest, getBudgetStatus);

router.delete('/:id', budgetIdRule, validateRequest, deleteBudget);

module.exports = router;