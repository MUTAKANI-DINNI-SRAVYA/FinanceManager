const { db, admin } = require('../config/firebase');
const { DateTime } = require('luxon');

exports.getBudgets = async (req, res) => {
    try {
        const userId = req.session.userId;
        const now = DateTime.now();
        const startOfMonth = now.startOf('month').toJSDate();
        const endOfMonth = now.endOf('month').toJSDate();

        // Fetch user budgets
        const budgetSnapshot = await db.collection('budgets')
            .where('userId', '==', userId)
            .get();
        
        const budgets = [];
        budgetSnapshot.forEach(doc => budgets.push({ id: doc.id, ...doc.data() }));

        // For each budget, calculate current spending this month in that category
        const transactionsSnapshot = await db.collection('transactions')
            .where('userId', '==', userId)
            .where('type', '==', 'expense')
            .where('date', '>=', startOfMonth)
            .where('date', '<=', endOfMonth)
            .get();
        
        const categorySpending = {};
        transactionsSnapshot.forEach(doc => {
            const data = doc.data();
            categorySpending[data.category] = (categorySpending[data.category] || 0) + data.amount;
        });

        const budgetsWithSpending = budgets.map(b => ({
            ...b,
            spent: categorySpending[b.category] || 0,
            remaining: b.amount - (categorySpending[b.category] || 0),
            percent: Math.min(Math.round(((categorySpending[b.category] || 0) / b.amount) * 100), 100)
        }));

        res.render('budgets', {
            title: 'Budgets - Finance Manager',
            budgets: budgetsWithSpending,
            month: now.toFormat('MMMM yyyy')
        });
    } catch (error) {
        console.error('Budgets Error:', error);
        req.flash('error', 'Error fetching budgets.');
        res.redirect('/dashboard');
    }
};

exports.postAddBudget = async (req, res) => {
    const { category, amount } = req.body;
    try {
        const userId = req.session.userId;
        // Basic check if a budget for this category already exists for the user
        // In a real app, maybe only one budget per category per month.
        await db.collection('budgets').add({
            userId,
            category,
            amount: parseFloat(amount),
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });

        req.flash('success', 'Budget set successfully!');
        res.redirect('/budgets');
    } catch (error) {
        console.error('Add budget error:', error);
        req.flash('error', 'Failed to set budget.');
        res.redirect('/budgets');
    }
};

exports.postDeleteBudget = async (req, res) => {
    const id = req.params.id;
    try {
        await db.collection('budgets').doc(id).delete();
        req.flash('success', 'Budget deleted successfully!');
        res.redirect('/budgets');
    } catch (error) {
        console.error('Delete budget error:', error);
        req.flash('error', 'Error deleting budget.');
        res.redirect('/budgets');
    }
};
