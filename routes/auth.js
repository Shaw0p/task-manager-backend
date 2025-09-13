const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

// 🔐 Register Route
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  console.log('Register request:', req.body);

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    db.run(
      'INSERT INTO users (email, password) VALUES (?, ?)',
      [email, hashed],
      function (err) {
        if (err) {
          console.error('Register error:', err.message);
          return res.status(400).json({ message: 'User already exists or DB error' });
        }
        res.json({ message: 'Registered successfully' });
      }
    );
  } catch (err) {
    console.error('Hashing error:', err.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// 🔓 Login Route
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  console.log('Login request:', req.body);

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      console.error('DB error:', err.message);
      return res.status(500).json({ message: 'Database error' });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    try {
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET,
        { expiresIn: '2h' } // Optional: token expires in 2 hours
      );

      res.json({ token });
    } catch (err) {
      console.error('Login error:', err.message);
      res.status(500).json({ message: 'Server error during login' });
    }
  });
});

module.exports = router;