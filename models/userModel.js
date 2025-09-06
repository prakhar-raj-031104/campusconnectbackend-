const db = require('../config/db'); // promise pool

const getUserById = (userId, callback) => {
  console.log("🔍 [userModel] Fetching user by ID:", userId);

  const query = 'SELECT * FROM users WHERE id = ?';
  db.query(query, [userId])
    .then(([results]) => {
      if (results.length === 0) {
        console.warn("⚠️ [userModel] No user found with ID:", userId);
        return callback(null, null);
      }

      const user = results[0];

      // Parse JSON fields safely
      try {
        user.preferredDestinations = JSON.parse(user.preferredDestinations || '[]');
        user.pastTrips = JSON.parse(user.pastTrips || '[]');
      } catch (e) {
        console.warn("⚠️ [userModel] Error parsing JSON fields:", e.message);
        user.preferredDestinations = [];
        user.pastTrips = [];
      }

      console.log("✅ [userModel] User data fetched successfully");
      callback(null, user);
    })
    .catch((err) => {
      console.error("❌ [userModel] DB query failed:", err.message);
      callback(err);
    });
};

module.exports = { getUserById };
