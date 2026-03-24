const express = require('express');
const router = express.Router();
const goalController = require('../controllers/goalController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/', isAuthenticated, goalController.getGoals);
router.post('/add', isAuthenticated, goalController.postAddGoal);
router.post('/update/:id', isAuthenticated, goalController.postUpdateGoal);
router.delete('/delete/:id', isAuthenticated, goalController.postDeleteGoal);

module.exports = router;
