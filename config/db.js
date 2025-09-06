const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "U@u8304adv", //notTellinYa
  database: "campus_connect",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ✅ Test connection
(async () => {
  try {
    const connection = await pool.getConnection();
    await connection.query("SELECT 1");
    connection.release();
    console.log("✅ Connected to MySQL DB (Promise Pool)");
  } catch (error) {
    console.error("❌ MySQL connection failed:", error.message);
  }
})();

module.exports = pool;
