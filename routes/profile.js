const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/', isAuthenticated, profileController.getProfile);
router.post('/edit', isAuthenticated, profileController.postUpdateProfile);

module.exports = router;
