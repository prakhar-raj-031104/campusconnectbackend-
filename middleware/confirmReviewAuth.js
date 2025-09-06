// backend/middleware/confirmReviewAuth.js

const jwt = require('jsonwebtoken');

const confirmReviewAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token missing. Login required.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // attach decoded info to request
    req.user = {
      id: decoded.id || null,
      email: decoded.email || null,
      uid: decoded.uid || null,
    };
    next();
  } catch (err) {
    console.error('❌ JWT verification failed:', err);
    return res.status(403).json({ error: 'Invalid token. Access denied.' });
  }
};

module.exports = confirmReviewAuth;
