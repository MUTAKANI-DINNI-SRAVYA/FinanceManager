const { admin, auth, db } = require('../config/firebase');
const bcrypt = require('bcryptjs');

// Sign Up
exports.getSignUp = (req, res) => {
    res.render('register', { title: 'Register - Finance Manager' });
};

exports.postSignUp = async (req, res) => {
    const { name, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        req.flash('error', 'Passwords do not match.');
        return res.redirect('/register');
    }

    try {
        // Create user in Firebase Auth
        const userRecord = await auth.createUser({
            email,
            password,
            displayName: name,
        });

        // Hash password for "stored credentials" as requested (optional but following prompt's wording)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Store extra user info in Firestore
        await db.collection('users').doc(userRecord.uid).set({
            name,
            email,
            password: hashedPassword, // Store hashed password as requested
            currency: '₹',
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });

        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/login');
    } catch (error) {
        console.error('Sign up error:', error);
        req.flash('error', error.message || 'Error creating user.');
        res.redirect('/register');
    }
};

// Login
exports.getLogin = (req, res) => {
    res.render('login', { title: 'Login - Finance Manager' });
};

// Using Admin SDK + Bcrypt for a cleaner server-side login

// Initialization not needed for custom auth logic

exports.postLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Find user in Firestore by email
        const userQuery = await db.collection('users').where('email', '==', email).get();
        if (userQuery.empty) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        const userDoc = userQuery.docs[0];
        const userData = userDoc.data();

        // Verify password with Bcrypt
        const isMatch = await bcrypt.compare(password, userData.password);
        if (!isMatch) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        // Set session
        req.session.userId = userDoc.id;
        req.session.userName = userData.name;
        req.session.userEmail = userData.email;
        req.session.currency = userData.currency || '$';

        req.flash('success', `Welcome back, ${req.session.userName}!`);
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error);
        req.flash('error', 'An error occurred during login.');
        res.redirect('/login');
    }
};

// Logout
exports.postLogout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/login');
    });
};

// Forgot Password
exports.getForgotPassword = (req, res) => {
    res.render('forgot-password', { title: 'Forgot Password - Finance Manager' });
};

exports.postForgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const resetLink = await auth.generatePasswordResetLink(email);
        // In a real app, you'd send this via email. For demo, we flash it or say "Sent".
        // For simplicity, we'll simulate sending.
        console.log(`Password reset link for ${email}: ${resetLink}`);
        req.flash('success', 'Password reset instructions sent to your email.');
        res.redirect('/login');
    } catch (error) {
        console.error('Password reset error:', error);
        req.flash('error', error.message || 'Error generating reset link.');
        res.redirect('/forgot-password');
    }
};
