const express = require('express');
const db = require('../config/database');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Dashboard - main page
router.get('/dashboard', isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.userId;
    const isAdmin = req.session.userRole === 'admin';

    // Get user's expenses
    const expensesResult = await db.query(
      'SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC',
      [userId]
    );

    // Calculate today's spending
    const today = new Date().toISOString().split('T')[0];
    const todayResult = await db.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = $1 AND date = $2',
      [userId, today]
    );

    // Calculate this week's spending
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekResult = await db.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = $1 AND date >= $2',
      [userId, weekAgo.toISOString().split('T')[0]]
    );

    // Get spending by category
    const categoryResult = await db.query(
      'SELECT category, COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = $1 GROUP BY category',
      [userId]
    );

    // Get recent expenses (last 5)
    const recentExpenses = expensesResult.rows.slice(0, 5);

    res.render('dashboard', {
      userName: req.session.userName,
      isAdmin: isAdmin,
      todaySpending: parseFloat(todayResult.rows[0].total),
      weekSpending: parseFloat(weekResult.rows[0].total),
      budgetLeft: 500 - parseFloat(weekResult.rows[0].total), // Hardcoded budget for now
      categories: categoryResult.rows,
      recentExpenses: recentExpenses
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).send('Error loading dashboard');
  }
});

// View all expenses
router.get('/all', isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.userId;
    
    const result = await db.query(
      'SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC',
      [userId]
    );

    res.render('expenses-list', {
      expenses: result.rows,
      userName: req.session.userName,
      isAdmin: req.session.userRole === 'admin'
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).send('Error loading expenses');
  }
});

// Show add expense page
router.get('/add', isAuthenticated, (req, res) => {
  res.render('add-expense', {
    userName: req.session.userName,
    isAdmin: req.session.userRole === 'admin',
    error: null
  });
});

// Handle add expense
router.post('/add', isAuthenticated, async (req, res) => {
  const { amount, category, description, date } = req.body;
  const userId = req.session.userId;

  try {
    if (!amount || !category || !date) {
      return res.render('add-expense', {
        userName: req.session.userName,
        isAdmin: req.session.userRole === 'admin',
        error: 'Amount, category, and date are required'
      });
    }

    await db.query(
      'INSERT INTO expenses (user_id, amount, category, description, date) VALUES ($1, $2, $3, $4, $5)',
      [userId, amount, category, description || '', date]
    );

    res.redirect('/expenses/dashboard');
  } catch (error) {
    console.error('Add expense error:', error);
    res.render('add-expense', {
      userName: req.session.userName,
      isAdmin: req.session.userRole === 'admin',
      error: 'Error adding expense'
    });
  }
});

// Delete expense
router.post('/delete/:id', isAuthenticated, async (req, res) => {
  const expenseId = req.params.id;
  const userId = req.session.userId;

  try {
    // Make sure user owns this expense
    await db.query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2',
      [expenseId, userId]
    );

    res.redirect('/expenses/all');
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).send('Error deleting expense');
  }
});

// Admin routes
router.get('/admin/users', isAdmin, async (req, res) => {
  try {
    const usersResult = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    
    // Get total expenses per user
    const expenseCountResult = await db.query(
      'SELECT user_id, COUNT(*) as count, COALESCE(SUM(amount), 0) as total FROM expenses GROUP BY user_id'
    );

    const expenseData = {};
    expenseCountResult.rows.forEach(row => {
      expenseData[row.user_id] = {
        count: row.count,
        total: parseFloat(row.total)
      };
    });

    res.render('admin-users', {
      users: usersResult.rows,
      expenseData: expenseData,
      userName: req.session.userName,
      isAdmin: true
    });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).send('Error loading users');
  }
});

router.get('/admin/stats', isAdmin, async (req, res) => {
  try {
    // Total users
    const usersCount = await db.query('SELECT COUNT(*) as count FROM users');
    
    // Total expenses
    const expensesCount = await db.query('SELECT COUNT(*) as count FROM expenses');
    
    // Total amount
    const totalAmount = await db.query('SELECT COALESCE(SUM(amount), 0) as total FROM expenses');
    
    // Expenses by category (system-wide)
    const categoryResult = await db.query(
      'SELECT category, COALESCE(SUM(amount), 0) as total FROM expenses GROUP BY category ORDER BY total DESC'
    );

    res.render('admin-stats', {
      totalUsers: usersCount.rows[0].count,
      totalExpenses: expensesCount.rows[0].count,
      totalAmount: parseFloat(totalAmount.rows[0].total),
      categories: categoryResult.rows,
      userName: req.session.userName,
      isAdmin: true
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).send('Error loading statistics');
  }
});

module.exports = router;