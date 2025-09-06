const pool = require('../config/db');

// Fetch offer details
const getOfferDetails = async (requestId) => {
  const connection = await pool.getConnection();

  const [rows] = await connection.query(`
    SELECT 
      r.id AS requestId,
      r.item_name,
      r.offered_money,
      r.predicted_price,
      u.name AS offererName,
      u.mobile AS offererMobile
    FROM offers o
    JOIN item_requests r ON o.request_id = r.id
    JOIN users u ON o.user_id = u.id
    WHERE o.request_id = ?
  `, [requestId]);

  connection.release();
  return rows[0] || null;
};



// Confirm payment
const confirmPayment = async (requestId) => {
  const connection = await pool.getConnection();

  try {
    console.log("⚙️ Running SQL to find deliverer for requestId:", requestId);

    // 🔍 Step 1: Get deliverer's user_id from offers table
    const [offerRows] = await connection.query(
      `SELECT user_id FROM offers WHERE request_id = ?`,
      [requestId]
    );

    if (offerRows.length === 0) {
      console.log("❌ No offer found for request");
      return;
    }

    const delivererId = offerRows[0].user_id;
    console.log("✅ Found deliverer ID:", delivererId);

    // ✅ Step 2: Update item_requests with payment_status, status, and deliverer_id
    const [result] = await connection.query(
      `UPDATE item_requests 
       SET payment_status = 'paid',
           status = 'assigned',
           deliverer_id = ?
       WHERE id = ?`,
      [delivererId, requestId]
    );

    console.log("✅ Request updated. Rows affected:", result.affectedRows);

  } catch (error) {
    console.error("❌ Error in confirmPayment:", error);
    throw error;

  } finally {
    connection.release();
  }
};


module.exports = { confirmPayment };


module.exports = { getOfferDetails, confirmPayment };
