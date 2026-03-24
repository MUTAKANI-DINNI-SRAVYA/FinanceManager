const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budgetController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/', isAuthenticated, budgetController.getBudgets);
router.post('/add', isAuthenticated, budgetController.postAddBudget);
router.delete('/delete/:id', isAuthenticated, budgetController.postDeleteBudget);

module.exports = router;
