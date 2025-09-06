const express = require('express');
const router = express.Router();
const { fetchUserProfile } = require('../controllers/userController');
const db = require('../config/db'); // Assuming you have a db config file
const authenticateMiddleware = require('../middleware/authMiddleware');
const verifyToken = require('../middleware/authMiddleware');

router.get('/profile', authenticateMiddleware, fetchUserProfile);


router.patch('/profile', authenticateMiddleware, async (req, res) => {
  const userId = req.user.id; // from JWT
  const { displayName, preferredDestinations } = req.body;

  try {
    const result = await db.query(
      `UPDATE users 
       SET name = ?,  preferredDestinations  = ?
       WHERE id = ?`,
      [displayName, JSON.stringify(preferredDestinations), userId]
    );

    res.status(200).json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Failed to update profile:', err);

    res.status(500).json({ error: 'Internal server error' });
  }
});



module.exports = router;
