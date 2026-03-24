const { auth } = require('../config/firebase');

const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    // If not authenticated, redirect to login
    req.flash('error', 'Please log in to access this page.');
    console.log('User not authenticated, redirecting to login');
    res.redirect('/login');
};

const isGuest = (req, res, next) => {
    if (req.session && req.session.userId) {
        return res.redirect('/dashboard');
    }
    next();
};

module.exports = { isAuthenticated, isGuest };
