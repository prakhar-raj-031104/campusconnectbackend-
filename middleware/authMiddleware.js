const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const admin = require('../config/firebase'); // Firebase Admin SDK

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  let token = null;

  console.log("🛂 Auth middleware triggered");

  // ✅ Extract token
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  token = authHeader.split(' ')[1];
  console.log('AuthMiddleware: Token received:', authHeader);

  // ✅ 1. First, try Firebase token verification (RS256)
  try {
    const decodedFirebase = await admin.auth().verifyIdToken(token);
    console.log("✅ Firebase token verified:", decodedFirebase);

    let [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [decodedFirebase.email]);

    if (!rows.length) {
      const [result] = await pool.query(
        "INSERT INTO users (name, email) VALUES (?, ?)",
        [decodedFirebase.name || 'Unknown', decodedFirebase.email]
      );
      req.user = { id: result.insertId, name: decodedFirebase.name, email: decodedFirebase.email };
      console.log("🆕 New Firebase user created in MySQL:", req.user);
    } else {
      req.user = rows[0];
      console.log('✅ Existing Firebase user found in MySQL:', req.user);
    }

    return next();
  } catch (firebaseErr) {
    console.warn("⚠ Firebase verification failed, trying backend JWT:", firebaseErr.message);
  }

  // ✅ 2. If Firebase fails, fallback to backend JWT (HS256)
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token decoded (Backend JWT):", decoded);

    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [decoded.id]);
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found in database' });
    }

    req.user = rows[0];
    console.log('AuthMiddleware: Token verified using backend JWT, calling next()');
    return next();
  } catch (err) {
    console.error("❌ Token verification failed:", err.message);
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

module.exports = verifyToken;
