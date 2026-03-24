const { db, admin } = require('../config/firebase');
const { DateTime } = require('luxon');

// List transactions with basic filtering (Optional)
exports.getTransactions = async (req, res) => {
    try {
        const userId = req.session.userId;
        // Fetch without orderBy to avoid needing a manual composite index in Firestore
        const transactionSnapshot = await db.collection('transactions')
            .where('userId', '==', userId)
            .get();

        const transactions = [];
        transactionSnapshot.forEach(doc => {
            const data = doc.data();
            // Safe date conversion helper
            const rawDate = data.date && typeof data.date.toDate === 'function' 
                ? data.date.toDate() 
                : new Date(data.date || Date.now());

            transactions.push({
                id: doc.id,
                ...data,
                dateObj: rawDate,
                formattedDate: DateTime.fromJSDate(rawDate).toFormat('yyyy-MM-dd')
            });
        });

        // Sort by date descending in JavaScript
        transactions.sort((a, b) => b.dateObj - a.dateObj);

        res.render('transactions', {
            title: 'My Transactions - Finance Manager',
            transactions
        });
    } catch (error) {
        console.error('Transactions Error:', error);
        req.flash('error', 'Error fetching transactions.');
        res.redirect('/dashboard');
    }
};

// Add transaction page
exports.getAddTransaction = (req, res) => {
    res.render('add-transaction', {
        title: 'Add Transaction - Finance Manager',
        today: DateTime.now().toFormat('yyyy-MM-dd')
    });
};

// Post add transaction
exports.postAddTransaction = async (req, res) => {
    const { type, category, amount, date, description } = req.body;
    try {
        const userId = req.session.userId;
        await db.collection('transactions').add({
            userId,
            type,
            category,
            amount: parseFloat(amount),
            date: admin.firestore.Timestamp.fromDate(new Date(date)),
            description,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });

        req.flash('success', 'Transaction added successfully!');
        res.redirect('/transactions');
    } catch (error) {
        console.error('Add transaction error:', error);
        req.flash('error', 'Failed to add transaction.');
        res.redirect('/transactions/add');
    }
};

// Edit transaction page
exports.getEditTransaction = async (req, res) => {
    const id = req.params.id;
    try {
        const doc = await db.collection('transactions').doc(id).get();
        if (!doc.exists || doc.data().userId !== req.session.userId) {
            req.flash('error', 'Transaction not found.');
            return res.redirect('/transactions');
        }

        const data = doc.data();
        const transaction = {
            id: doc.id,
            ...data,
            formattedDate: DateTime.fromJSDate(data.date.toDate()).toFormat('yyyy-MM-dd')
        };

        res.render('edit-transaction', {
            title: 'Edit Transaction - Finance Manager',
            transaction
        });
    } catch (error) {
        console.error('Edit transaction view error:', error);
        req.flash('error', 'Error opening transaction.');
        res.redirect('/transactions');
    }
};

// Post edit transaction (using PUT via method-override)
exports.postEditTransaction = async (req, res) => {
    const id = req.params.id;
    const { type, category, amount, date, description } = req.body;
    try {
        const doc = await db.collection('transactions').doc(id).get();
        if (!doc.exists || doc.data().userId !== req.session.userId) {
            req.flash('error', 'You are not authorized to edit this.');
            return res.redirect('/transactions');
        }

        await db.collection('transactions').doc(id).update({
            type,
            category,
            amount: parseFloat(amount),
            date: admin.firestore.Timestamp.fromDate(new Date(date)),
            description,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        req.flash('success', 'Transaction updated successfully!');
        res.redirect('/transactions');
    } catch (error) {
        console.error('Update transaction error:', error);
        req.flash('error', 'Failed to update transaction.');
        res.redirect(`/transactions/edit/${id}`);
    }
};

// Delete transaction
exports.postDeleteTransaction = async (req, res) => {
    const id = req.params.id;
    try {
        const doc = await db.collection('transactions').doc(id).get();
        if (!doc.exists || doc.data().userId !== req.session.userId) {
            req.flash('error', 'You are not authorized to delete this.');
            return res.redirect('/transactions');
        }

        await db.collection('transactions').doc(id).delete();
        req.flash('success', 'Transaction deleted successfully!');
        res.redirect('/transactions');
    } catch (error) {
        console.error('Delete transaction error:', error);
        req.flash('error', 'Error deleting transaction.');
        res.redirect('/transactions');
    }
};
