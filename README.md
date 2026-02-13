# Budget Buddies 💰

An expense tracking web application with role-based access control. Built for a university course project (Survey of Programming Languages & Financial Accounting), but used personally to keep tabs of my expenses. Planned for mobile app conversion with offline capabilities.

## Features

- 📊 Track daily and weekly spending with visual analytics
- 🏷️ Categorize expenses (Food, Transport, Entertainment, etc.)
- 👥 Multi-user support with admin dashboard
- 👀 Guest demo mode with sample data
- 🔐 Secure authentication with role-based permissions

## Tech Stack

Node.js • Express • PostgreSQL • EJS • bcryptjs

## Quick Start

**1. Clone and install:**
```bash
git clone https://github.com/yourusername/budget-buddies.git
cd budget-buddies
npm install
```

**2. Set up PostgreSQL database:**
```sql
CREATE DATABASE expense_tracker;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE expenses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**3. Create `.env` file:**
```env
PORT=3000
DB_HOST=localhost
DB_USER=postgres
DB_NAME=expense_tracker
DB_PASSWORD=your_password
DB_PORT=5432
JWT_SECRET=change_this_to_random_string
SESSION_SECRET=change_this_to_random_string
```

**4. Run:**
```bash
npm run dev
```

Visit `http://localhost:3000`

## User Roles

- **Guest**: View demo data only
- **User**: Manage personal expenses
- **Admin**: View all users and system-wide statistics

To create an admin, sign up first then run:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
```

## Future Plans

Converting to mobile app with:
- React Native for iOS/Android
- Offline-first architecture with local SQLite
- Cloud sync when online
- Receipt photo capture
- Budget notifications

## Scripts

```bash
npm run dev   # Development with auto-reload
npm start     # Production
```

## License

MIT