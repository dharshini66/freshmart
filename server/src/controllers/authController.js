const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/db');
const { JWT_SECRET } = require('../middleware/auth');

async function register(req, res) {
  try {
    const { username, password, name, email, role = 'customer', phone, address } = req.body;

    if (!username || !password || !name) {
      return res.status(400).json({ success: false, message: 'Username, password, and name are required.' });
    }

    // Check if username or email already exists
    const existingUser = await db.get(
      'SELECT id FROM users WHERE username = ? OR (email IS NOT NULL AND email = ?)',
      [username, email || '']
    );

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username or email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = 'U' + Date.now().toString().slice(-6);

    // Only allow customer role on public registration unless requested by admin
    const finalRole = req.user && req.user.role === 'admin' ? role : 'customer';

    await db.run(
      `INSERT INTO users (id, username, email, password_hash, role, name, phone, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, username, email || null, passwordHash, finalRole, name, phone || null, address || null]
    );

    const token = jwt.sign(
      { id: userId, username, role: finalRole, name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      token,
      user: { id: userId, username, name, email, role: finalRole, phone, address }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during registration.' });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const user = await db.get(
      'SELECT * FROM users WHERE username = ? OR (email IS NOT NULL AND email = ?)',
      [username, username]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during login.' });
  }
}

async function getMe(req, res) {
  try {
    const user = await db.get(
      'SELECT id, username, email, role, name, phone, address, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    return res.json({ success: true, user });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

module.exports = {
  register,
  login,
  getMe
};
