const { db, admin } = require('../config/firebase');
const { DateTime } = require('luxon');

exports.getGoals = async (req, res) => {
    try {
        const userId = req.session.userId;
        const snapshot = await db.collection('goals')
            .where('userId', '==', userId)
            .get();
        
        const goals = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            const progress = (data.currentAmount / data.targetAmount) * 100;
            goals.push({
                id: doc.id,
                ...data,
                progress: Math.min(Math.round(progress), 100),
                deadline: DateTime.fromJSDate(data.deadline.toDate()).toFormat('yyyy-MM-dd')
            });
        });

        res.render('goals', {
            title: 'Savings Goals - Finance Manager',
            goals
        });
    } catch (error) {
        console.error('Goals Error:', error);
        req.flash('error', 'Error fetching goals.');
        res.redirect('/dashboard');
    }
};

exports.postAddGoal = async (req, res) => {
    const { name, targetAmount, deadline } = req.body;
    try {
        const userId = req.session.userId;
        await db.collection('goals').add({
            userId,
            name,
            targetAmount: parseFloat(targetAmount),
            currentAmount: 0, // Starts at 0
            deadline: admin.firestore.Timestamp.fromDate(new Date(deadline)),
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });

        req.flash('success', 'Savings goal added!');
        res.redirect('/goals');
    } catch (error) {
        console.error('Add goal error:', error);
        req.flash('error', 'Failed to add savings goal.');
        res.redirect('/goals');
    }
};

exports.postUpdateGoal = async (req, res) => {
    const id = req.params.id;
    const { addAmount } = req.body;
    try {
        const docRef = db.collection('goals').doc(id);
        const doc = await docRef.get();
        if (!doc.exists || doc.data().userId !== req.session.userId) {
            req.flash('error', 'Goal not found.');
            return res.redirect('/goals');
        }

        const newAmount = doc.data().currentAmount + parseFloat(addAmount);
        await docRef.update({ currentAmount: newAmount });

        req.flash('success', 'Progress updated!');
        res.redirect('/goals');
    } catch (error) {
        console.error('Update goal error:', error);
        req.flash('error', 'Error updating progress.');
        res.redirect('/goals');
    }
};

exports.postDeleteGoal = async (req, res) => {
    const id = req.params.id;
    try {
        await db.collection('goals').doc(id).delete();
        req.flash('success', 'Goal deleted.');
        res.redirect('/goals');
    } catch (error) {
        console.error('Delete goal error:', error);
        req.flash('error', 'Error deleting goal.');
        res.redirect('/goals');
    }
};
