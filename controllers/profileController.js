const { db } = require('../config/firebase');

exports.getProfile = async (req, res) => {
    try {
        const userId = req.session.userId;
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.exists ? userDoc.data() : { name: '', email: '', currency: '₹', darkMode: false };

        res.render('profile', {
            title: 'My Profile - Finance Manager',
            user: userData
        });
    } catch (error) {
        console.error('Profile View Error:', error);
        req.flash('error', 'Error loading profile.');
        res.redirect('/dashboard');
    }
};

exports.postUpdateProfile = async (req, res) => {
    const { name, currency, darkMode } = req.body;
    try {
        const userId = req.session.userId;
        await db.collection('users').doc(userId).update({
            name,
            currency,
            darkMode: darkMode === 'on', // Checkbox value handle
            updatedAt: new Date()
        });

        // Update session
        req.session.userName = name;
        req.session.currency = currency;

        req.flash('success', 'Profile updated successfully!');
        res.redirect('/profile');
    } catch (error) {
        console.error('Update Profile Error:', error);
        req.flash('error', 'Error updating profile.');
        res.redirect('/profile');
    }
};
