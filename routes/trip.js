// server/routes/trip.js
const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const verifyToken = require('../middleware/authMiddleware'); // Reuse auth middleware if needed

// POST /api/posttrip - Authenticated users only
router.post('/posttrip', verifyToken, tripController.postTrip);

// GET /api/trips - Public route
router.get('/trips', tripController.getAllTrips);

module.exports = router;
