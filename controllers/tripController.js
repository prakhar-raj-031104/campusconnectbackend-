// server/controllers/tripController.js
const Trip = require('../models/tripModel');
const db = require('../config/db');

// POST /api/posttrip - Authenticated users only
const postTrip = (req, res) => {
  const userId = req.user.id; // from verifyToken middleware
  const { fromLocation, destination, date, time, vehicleType, notes } = req.body;

  const tripData = {
    fromLocation,
    destination,
    date,
    time,
    vehicleType,
    notes,
    userId, // associate trip with user
  };

  Trip.createTrip(tripData, (err, tripId) => {
    if (err) {
      console.error('Trip insert error:', err.message);
      return res.status(500).json({ error: 'Failed to post trip' });
    }

    res.status(200).json({ message: 'Trip posted successfully', tripId });
  });
};

// GET /api/trips - Public route
const getAllTrips = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        t.*, 
        u.name AS trip_poster_name, 
        u.email AS trip_poster_email 
      FROM trip_posts t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.id DESC
    `);

    res.status(200).json({ trips: rows });
  } catch (err) {
    console.error('Error fetching trips:', err.message);
    res.status(500).json({ error: 'Failed to fetch trips' });
  }
};

module.exports = {
  postTrip,
  getAllTrips,
};
