// server/models/tripModel.js
const db = require('../config/db');

const createTrip = (tripData, callback) => {
  const { destination, date, timeSlot, time, capacity, notes, transport, userId } = tripData;

  const sql = `
    INSERT INTO trip_posts (destination, date, time_slot, time, capacity, notes, transport, user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [destination, date, timeSlot, time, capacity, notes, transport, userId], (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(null, result.insertId);
  });
};

module.exports = {
  createTrip,
};
