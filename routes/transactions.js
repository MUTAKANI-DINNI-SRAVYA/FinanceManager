const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/', isAuthenticated, transactionController.getTransactions);
router.get('/add', isAuthenticated, transactionController.getAddTransaction);
router.post('/add', isAuthenticated, transactionController.postAddTransaction);
router.get('/edit/:id', isAuthenticated, transactionController.getEditTransaction);
router.put('/edit/:id', isAuthenticated, transactionController.postEditTransaction);
router.delete('/delete/:id', isAuthenticated, transactionController.postDeleteTransaction);

module.exports = router;
