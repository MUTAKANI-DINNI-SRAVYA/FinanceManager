const { db } = require('../config/firebase');
const { DateTime } = require('luxon');

exports.getIndex = async (req, res) => {
    try {
        const userId = req.session.userId;
        const now = DateTime.now();
        const startOfMonth = now.startOf('month');
        const endOfMonth = now.endOf('month');

        // 1. Fetch All Transactions for this user
        // We fetch all to calculate correct balance and handle recent regardless of month
        // For production scale, you'd use dedicated summary docs, but for this app this is 100% reliable
        const allSnapshot = await db.collection('transactions')
            .where('userId', '==', userId)
            .get();

        const allTransactions = [];
        allSnapshot.forEach(doc => {
            const data = doc.data();
            const date = data.date && typeof data.date.toDate === 'function' ? data.date.toDate() : new Date(data.date);
            allTransactions.push({ id: doc.id, ...data, dateObj: date });
        });

        // 2. Sort by date desc
        allTransactions.sort((a, b) => b.dateObj - a.dateObj);

        // 3. Filter for this month's totals
        let income = 0;
        let expenses = 0;
        allTransactions.forEach(t => {
            const tDate = DateTime.fromJSDate(t.dateObj);
            if (tDate >= startOfMonth && tDate <= endOfMonth) {
                if (t.type === 'income') {
                    income += t.amount;
                } else if (t.type === 'expense') {
                    expenses += t.amount;
                }
            }
        });

        // 4. Calculate overall balance (from all time if desired, or just this month)
        // Usually dashboard shows Monthly summary but overall balance
        let totalIncomeAllTime = 0;
        let totalExpenseAllTime = 0;
        allTransactions.forEach(t => {
            if (t.type === 'income') totalIncomeAllTime += t.amount;
            else totalExpenseAllTime += t.amount;
        });
        const balance = totalIncomeAllTime - totalExpenseAllTime;
        const savings = income > expenses ? income - expenses : 0;

        // 5. Recent Transactions (Latest 5 EVER)
        const last5 = allTransactions.slice(0, 5);

        // 6. Chart Data (Current Month Expenses)
        const categoryData = {};
        allTransactions
            .filter(t => t.type === 'expense' && DateTime.fromJSDate(t.dateObj) >= startOfMonth)
            .forEach(t => {
                categoryData[t.category] = (categoryData[t.category] || 0) + t.amount;
            });

        // 7. Fetch Budgets
        const budgetSnapshot = await db.collection('budgets')
            .where('userId', '==', userId)
            .get();
        const budgets = [];
        budgetSnapshot.forEach(doc => budgets.push({ id: doc.id, ...doc.data() }));

        res.render('dashboard', {
            title: 'Dashboard - Finance Manager',
            totals: { income, expenses, balance, savings },
            recentTransactions: last5,
            budgets,
            chartData: JSON.stringify(categoryData),
            now: now.toFormat('MMMM yyyy')
        });
    } catch (error) {
        console.error('Dashboard Error:', error);
        req.flash('error', 'Failed to load dashboard data.');
        res.render('dashboard', {
             title: 'Dashboard - Finance Manager',
             totals: { income: 0, expenses: 0, balance: 0, savings: 0 },
             recentTransactions: [],
             budgets: [],
             chartData: '{}',
             now: DateTime.now().toFormat('MMMM yyyy')
        });
    }
};
