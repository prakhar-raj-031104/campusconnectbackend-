const express = require('express');
const { signUp, login, verifyGoogleToken } = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware'); // ✅ Use existing middleware

const router = express.Router();

router.post('/signup', signUp);
router.post('/login', login);
router.post('/google', verifyGoogleToken);

// ✅ Current user endpoint (now using middleware for token verification)
router.get('/me', verifyToken, async (req, res) => {
  try {
    // `req.user` is already populated by authMiddleware (either Firebase or backend JWT)
    res.json({ user: req.user });
  } catch (err) {
    console.error("Error in /me:", err);
    res.status(401).json({ error: "Unauthorized" });
  }
});

module.exports = router;
