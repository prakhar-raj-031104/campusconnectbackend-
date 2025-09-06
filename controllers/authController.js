  const admin = require("../config/firebase");
  const mysql = require('mysql2/promise');
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  const pool = require('../config/db'); // use the pool, not db
  const dotenv = require('dotenv');
  dotenv.config();


  // Firebase Google Authentication
  const verifyGoogleToken = async (req, res) => {
    const { idToken } = req.body;

    try {
      const decoded = await admin.auth().verifyIdToken(idToken);
      const { email, name, uid } = decoded;
      console.log("Decoded Google Token:", decoded);

      // 1. Check if user exists in your MySQL users table
      const [users] = await pool.query("SELECT * FROM users WHERE email = ? AND auth_provider = ?", [email, 'google']);

      if (users.length === 0) {
        // ✅ Return 401 Unauthorized instead of 200
        return res.status(401).json({
          error: "Google account not registered. Please sign up first."
        });
      }

      // 2. User exists — generate JWT token
      const user = users[0];
      const token = jwt.sign(
        { id: user.id, email, provider: 'google' },
        process.env.JWT_SECRET || 'your_secret_key',
        { expiresIn: '1h' }
      );

      return res.status(200).json({
        message: "User logged in",
        token,
        user: {
          id: user.id,
          email,
          name: user.name || name,
          firebase_uid: user.firebase_uid,
          provider: 'google'
        }
      });
    } catch (err) {
      console.error('Google auth error:', err);
      return res.status(401).json({ error: "Authentication failed" });
    }
  };

const signUp = async (req, res) => {
  const { name, email, password, confirmPassword, mobile } = req.body;

  try {
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords don't match" });
    }

    // ✅ Mobile number regex validation
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      return res.status(400).json({ error: "Invalid mobile number format" });
    }

    const [exists] = await pool.query('SELECT 1 FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(400).json({ error: "Email already exists" });

    const hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, mobile, auth_provider) VALUES (?, ?, ?, ?, ?)',
      [name, email, hash, mobile, 'google']
    );

    const token = jwt.sign({ id: result.insertId, email }, process.env.JWT_SECRET, { expiresIn: '1h' });

    return res.status(201).json({
      message: "User registered",
      token,
      user: {
        id: result.insertId,
        name,
        email,
        mobile,
        provider: 'google'
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};



  const login = async (req, res) => {
    const { email, password } = req.body;
    try {
      // Look for email/password user
      const [rows] = await pool.query(
        'SELECT * FROM users WHERE email = ? AND auth_provider = ?',
        [email, 'google']
      );

      if (!rows.length) return res.status(401).json({ error: "Invalid credentials" });

      const user = rows[0];
      if (!await bcrypt.compare(password, user.password))
        return res.status(401).json({ error: "Invalid credentials" });

      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, provider: 'google' }
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  };



  module.exports = { 
    verifyGoogleToken,
    signUp, 
    login   
  };