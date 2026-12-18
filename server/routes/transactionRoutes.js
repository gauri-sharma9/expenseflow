
const router = require('express').Router();

const {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const {
  transactionRules,
  idRule,
  listQueryRules
} = require('../validators/transactionValidators');

// Every transaction route requires authentication.
router.use(protect);

router.route('/')
  .get(listQueryRules, validateRequest, getTransactions)
  .post(transactionRules, validateRequest, createTransaction);

// Keep future static routes such as /export above /:id.
router.route('/:id')
  .get(idRule, validateRequest, getTransaction)
  .put(idRule, transactionRules, validateRequest, updateTransaction)
  .delete(idRule, validateRequest, deleteTransaction);

module.exports = router;
