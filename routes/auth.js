const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { isGuest } = require('../middleware/auth');

const router = express.Router();

// Show login page
router.get('/login', isGuest, (req, res) => {
  res.render('login', { error: null });
});

// Show signup page
router.get('/signup', isGuest, (req, res) => {
  res.render('signup', { error: null });
});

// Handle signup
router.post('/signup', isGuest, async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  try {
    // Validation
    if (!name || !email || !password || !confirmPassword) {
      return res.render('signup', { error: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.render('signup', { error: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.render('signup', { error: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.render('signup', { error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await db.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
      [name, email, hashedPassword]
    );

    // Set session (new users default to 'user' role)
    req.session.userId = result.rows[0].id;
    req.session.userName = name;
    req.session.userRole = 'user';

    res.redirect('/expenses/dashboard');
  } catch (error) {
    console.error('Signup error:', error);
    res.render('signup', { error: 'An error occurred. Please try again.' });
  }
});

// Handle login
router.post('/login', isGuest, async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.render('login', { error: 'All fields are required' });
    }

    // Find user
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.render('login', { error: 'Invalid email or password' });
    }

    const user = result.rows[0];

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.render('login', { error: 'Invalid email or password' });
    }

    // Set session
    req.session.userId = user.id;
    req.session.userName = user.name;
    req.session.userRole = user.role;

    res.redirect('/expenses/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { error: 'An error occurred. Please try again.' });
  }
});

// Handle logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/auth/login');
});

module.exports = router;