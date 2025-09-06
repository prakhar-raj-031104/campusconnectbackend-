// server/services/paymentService.js
const pool = require('../config/db');

const paymentService = {
  /**
   * Pay the deliverer and update payment status
   * @param {number} requestId - The item request ID
   * @param {number} delivererId - The user ID of the deliverer
   * @param {number} amount - Amount to be paid
   */
  async payDeliverer(requestId, delivererId, amount) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // ✅ Step 1: Update payment status in item_requests
      await connection.query(
        'UPDATE item_requests SET payment_status = "paid" WHERE id = ?',
        [requestId]
      );

      // ✅ Step 2: Record payment transaction (optional table if exists)
      await connection.query(
        'INSERT INTO payments (request_id, deliverer_id, amount, status) VALUES (?, ?, ?, "success")',
        [requestId, delivererId, amount]
      );

      await connection.commit();
      console.log(`✅ Payment of ₹${amount} successful for deliverer ${delivererId}`);
      return { success: true };
    } catch (err) {
      await connection.rollback();
      console.error('❌ Payment failed:', err);
      return { success: false, error: err.message };
    } finally {
      connection.release();
    }
  }
};

module.exports = paymentService;
