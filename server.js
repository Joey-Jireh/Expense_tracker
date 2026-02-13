const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const db = require('./config/database');
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/auth', authRoutes);
app.use('/expenses', expenseRoutes);

// Home route - with demo data for guests
app.get('/', (req, res) => {
  if (req.session.userId) {
    res.redirect('/expenses/dashboard');
  } else {
    // Demo data for guests
    const demoData = {
      todaySpending: 24.50,
      weekSpending: 159.49,
      budgetLeft: 340.51,
      categories: [
        { category: 'Food & Dining', total: 458 },
        { category: 'Transportation', total: 234 },
        { category: 'Entertainment', total: 189 },
        { category: 'Shopping', total: 567 },
        { category: 'Utilities', total: 890 }
      ],
      recentExpenses: [
        { description: 'Starbucks Coffee', category: 'Food & Dining', date: '2026-02-12', amount: 24.50 },
        { description: 'Uber Ride', category: 'Transportation', date: '2026-02-11', amount: 15.00 },
        { description: 'Netflix Subscription', category: 'Entertainment', date: '2026-02-10', amount: 12.99 }
      ]
    };
    
    res.render('home', {
      isGuest: true,
      ...demoData
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});