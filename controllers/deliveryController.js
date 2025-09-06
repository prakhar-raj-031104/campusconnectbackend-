const pool = require('../config/db');
const { sendDeliveryConfirmationSMS } = require('../utils/sendSMS');

// Fetch deliveries for logged-in deliverer
const getMyDeliveries = async (req, res) => {
  console.log("📥 [deliveryController] getMyDeliveries called");

  try {
    const delivererId = req.user.id;
    console.log("👤 Deliverer ID:", delivererId);

    const [deliveries] = await pool.query(`
      SELECT ir.*, u.name AS requester_name, u.mobile AS requester_mobile
      FROM item_requests ir
      JOIN users u ON ir.user_id = u.id
      WHERE ir.deliverer_id = ?
      ORDER BY ir.id DESC
    `, [delivererId]);

    console.log("📦 Deliveries fetched from DB:", deliveries);

    if (deliveries.length === 0) {
      console.warn("⚠️ No deliveries found for deliverer:", delivererId);
    }

    res.status(200).json({ deliveries });
  } catch (error) {
    console.error('❌ Error fetching deliveries:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Mark delivery as completed (notify requester via SMS)
const markDeliveryCompleted = async (req, res) => {
  console.log("📥 [deliveryController] markDeliveryCompleted called");
  try {
    const { requestId } = req.params;
    const delivererId = req.user.id;
    console.log("🆔 Request ID:", requestId, "Deliverer ID:", delivererId);

    const [result] = await pool.query(
      `UPDATE item_requests SET status='completed_pending_review'
       WHERE id = ? AND deliverer_id = ? AND status='assigned'`,
      [requestId, delivererId]
    );

    console.log("🛠 Update Result:", result);

    if (result.affectedRows === 0) {
      console.warn("⚠️ No matching delivery to update OR already marked.");
      return res.status(400).json({ message: 'Delivery update failed or already marked' });
    }

    // Fetch requester info to send SMS
    const [[requester]] = await pool.query(`
      SELECT u.mobile 
      FROM item_requests ir
      JOIN users u ON ir.user_id = u.id
      WHERE ir.id = ?
    `, [requestId]);

    console.log("📞 Requester fetched for SMS:", requester);

    if (requester?.mobile) {
      console.log("📲 Sending SMS to:", requester.mobile);
      await sendDeliveryConfirmationSMS(requester.mobile, requestId);
    } else {
      console.warn("⚠️ No requester mobile number found for request:", requestId);
    }

    res.status(200).json({ message: '✅ Delivery marked as completed and SMS sent' });
  } catch (error) {
    console.error('❌ Error marking delivery completed:', error);
    res.status(500).json({ message: 'Server error' });
  }
};




const confirmAndReviewDelivery = async (req, res) => {
  const { request_id, rating, review_text, trust_score } = req.body;
  const reviewer_id = req.user.id; // logged-in user (requester)

  try {
    await pool.query('START TRANSACTION');

    // 1. Get deliverer ID & verify requester
    const [[request]] = await pool.query(
      'SELECT user_id AS requester_id, deliverer_id FROM item_requests WHERE id = ?',
      [request_id]
    );

    if (!request) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.requester_id !== reviewer_id) {
      await pool.query('ROLLBACK');
      return res.status(403).json({ error: 'You are not authorized to confirm this delivery' });
    }

    const deliverer_id = request.deliverer_id;

    // 2. Mark request as completed
    await pool.query(
      "UPDATE item_requests SET status = 'completed' WHERE id = ? AND status = 'completed_pending_review'",
      [request_id]
    );

    // 3. Insert review
    await pool.query(
      'INSERT INTO reviews (request_id, reviewer_id, deliverer_id, rating, review_text, trust_score) VALUES (?, ?, ?, ?, ?, ?)',
      [request_id, reviewer_id, deliverer_id, rating, review_text, trust_score]
    );

    // 4. Update deliverer stats
    await pool.query(
      'UPDATE users SET trust_score = trust_score + ?, total_completed = total_completed + 1 WHERE id = ?',
      [trust_score, deliverer_id]
    );

    await pool.query('COMMIT');
    res.status(200).json({ message: '✅ Delivery confirmed and review submitted' });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('❌ Error in confirmAndReviewDelivery:', error);
    res.status(500).json({ error: 'Error confirming delivery and submitting review' });
  }
};




module.exports = { getMyDeliveries, markDeliveryCompleted, confirmAndReviewDelivery };
