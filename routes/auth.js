const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isGuest, isAuthenticated } = require('../middleware/authMiddleware');

router.get('/register', isGuest, authController.getSignUp);
router.post('/register', isGuest, authController.postSignUp);

router.get('/login', isGuest, authController.getLogin);
router.post('/login', isGuest, authController.postLogin);

router.post('/logout', isAuthenticated, (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

router.get('/forgot-password', isGuest, authController.getForgotPassword);
router.post('/forgot-password', isGuest, authController.postForgotPassword);

module.exports = router;
