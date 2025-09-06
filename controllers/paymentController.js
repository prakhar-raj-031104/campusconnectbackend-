const pool = require('../config/db');
const { sendConfirmationSMS } = require('../utils/sendSMS');

const notifyDelivererPayment = async (req, res) => {
  try {
    const { requestId } = req.body;

    // fetch deliverer from offers table
    const [[deliverer]] = await pool.query(`
      SELECT u.mobile, u.name 
      FROM offers o
      JOIN users u ON o.deliverer_id = u.id
      WHERE o.request_id = ?
    `, [requestId]);

    if (!deliverer) {
      return res.status(404).json({ message: 'Deliverer not found for this request' });
    }

    // send SMS to deliverer
    await sendConfirmationSMS(
      deliverer.mobile,
      `✅ Payment for request #${requestId} has been confirmed by the requester.`
    );

    console.log(`📲 SMS sent to deliverer (${deliverer.mobile}) about payment for request ${requestId}`);

    return res.status(200).json({ message: 'Deliverer notified about payment successfully' });
  } catch (err) {
    console.error('❌ Error notifying deliverer about payment:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { notifyDelivererPayment };
