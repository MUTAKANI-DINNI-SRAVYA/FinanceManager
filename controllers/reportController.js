const { db } = require('../config/firebase');
const { DateTime } = require('luxon');

exports.getReports = async (req, res) => {
    try {
        const userId = req.session.userId;
        const snapshot = await db.collection('transactions')
            .where('userId', '==', userId)
            .get();
        
        const transactions = [];
        snapshot.forEach(doc => transactions.push({ id: doc.id, ...doc.data() }));

        // Current Month Data
        const now = DateTime.now();
        const currentMonth = transactions.filter(t => {
            const tDate = DateTime.fromJSDate(t.date.toDate());
            return tDate.month === now.month && tDate.year === now.year;
        });

        // Summary Statistics
        const income = currentMonth.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expenses = currentMonth.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

        // Category breakdown for expenses
        const categories = {};
        currentMonth.filter(t => t.type === 'expense').forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + t.amount;
        });

        res.render('reports', {
            title: 'Reports - Finance Manager',
            stats: { income, expenses, balance: income - expenses },
            categories: JSON.stringify(categories),
            monthName: now.toFormat('MMMM yyyy')
        });
    } catch (error) {
        console.error('Reports Error:', error);
        req.flash('error', 'Error generating reports.');
        res.redirect('/dashboard');
    }
};

exports.exportCSV = async (req, res) => {
    try {
        const userId = req.session.userId;
        const snapshot = await db.collection('transactions')
            .where('userId', '==', userId)
            .orderBy('date', 'desc')
            .get();
        
        let csvContent = 'Date,Type,Category,Amount,Description\n';
        snapshot.forEach(doc => {
            const data = doc.data();
            const dateStr = DateTime.fromJSDate(data.date.toDate()).toFormat('yyyy-MM-dd');
            csvContent += `${dateStr},${data.type},${data.category},${data.amount},"${data.description || ''}"\n`;
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
        res.send(csvContent);
    } catch (error) {
        console.error('CSV Export Error:', error);
        req.flash('error', 'Error exporting data.');
        res.redirect('/reports');
    }
};
