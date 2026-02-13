const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    res.redirect('/auth/login');
  }
};

const isGuest = (req, res, next) => {
  if (!req.session.userId) {
    next();
  } else {
    res.redirect('/expenses/dashboard');
  }
};

const isAdmin = (req, res, next) => {
  if (req.session.userId && req.session.userRole === 'admin') {
    next();
  } else {
    res.status(403).render('error', { 
      message: 'Access denied. Admin only.',
      error: { status: 403 }
    });
  }
};

module.exports = { isAuthenticated, isGuest, isAdmin };