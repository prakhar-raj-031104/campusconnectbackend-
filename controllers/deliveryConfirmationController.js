// server/controllers/deliveryConfirmationController.js
const pool = require('../config/db');
const { sendDeliveryConfirmationSMS } = require('../utils/sendSMS');
const { markDeliveryPendingReview } = require('../models/deliveryConfirmationModel');

const confirmDeliveryByDeliverer = async (req, res) => {
  try {
    const { requestId } = req.params;

    // Mark status -> completed_pending_review
    const success = await markDeliveryPendingReview(requestId);
    if (!success) return res.status(400).json({ message: 'Unable to mark delivery as pending review' });

    // Fetch requester mobile to notify
    const [rows] = await pool.query(`
      SELECT u.mobile AS requester_mobile, u.id AS requester_id
      FROM item_requests r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `, [requestId]);

    const requester = rows && rows[0];
    if (requester && requester.requester_mobile) {
      await sendDeliveryConfirmationSMS(requester.requester_mobile, requestId);
      console.log(`📲 Sent delivery -> review SMS to ${requester.requester_mobile} for request ${requestId}`);
    } else {
      console.warn('⚠️ Requester mobile not found for request', requestId);
    }

    res.json({ message: 'Delivery marked pending review and SMS sent' });
  } catch (err) {
    console.error('❌ confirmDeliveryByDeliverer error:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { confirmDeliveryByDeliverer };
