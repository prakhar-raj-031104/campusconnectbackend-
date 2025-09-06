const pool = require('../config/db'); // your MySQL connection
const { sendConfirmationSMS } = require('../utils/sendSMS');

const offerToDeliver = async (req, res) => {
  try {
    const { requestId, offeredMoney } = req.body;
    const offererId = req.user.id;

    const connection = await pool.getConnection();

    // 🔍 Fetch request details with requester info
    const [requestRows] = await connection.query(`
      SELECT r.id, r.item_name, r.user_id AS requesterId, u.mobile AS requesterMobile, u.name AS requesterName
      FROM item_requests r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `, [requestId]);

    if (requestRows.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Request not found' });
    }

    const request = requestRows[0];

    // 🔍 Fetch offerer info
    const [offererRows] = await connection.query(`
      SELECT name, mobile FROM users WHERE id = ?
    `, [offererId]);

    if (offererRows.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Offerer not found' });
    }

    const offerer = offererRows[0];

    // ✅ Validate mobile numbers
    if (!request.requesterMobile || !/^[6-9]\d{9}$/.test(request.requesterMobile)) {
      console.error("❌ Invalid mobile number of requester:", request.requesterMobile);
      connection.release();
      return res.status(400).json({ message: 'Invalid mobile number of requester' });
    }

    if (!offerer.mobile || !/^[6-9]\d{9}$/.test(offerer.mobile)) {
      console.error("❌ Invalid mobile number of offerer:", offerer.mobile);
      connection.release();
      return res.status(400).json({ message: 'Invalid mobile number of offerer' });
    }

    // 🆕 Check for duplicate offer
    const [existingOffer] = await connection.query(`
      SELECT id FROM offers WHERE user_id = ? AND request_id = ?
    `, [offererId, requestId]);

    if (existingOffer.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'You have already offered' });
    }

    // 💾 Insert new offer (FIXED: added deliverer_id)
    await connection.query(`
      INSERT INTO offers (user_id, request_id, deliverer_id, created_at, offered_at)
      VALUES (?, ?, ?, NOW(), NOW())
    `, [offererId, requestId, offererId]);

    // 📲 Send SMS with dynamic confirmation link
    await sendConfirmationSMS(request.requesterMobile, requestId);

    console.log("✅ Offer submitted successfully:", {
      offererId,
      requestId,
      requesterMobile: request.requesterMobile,
      offererMobile: offerer.mobile
    });

    connection.release();
    res.status(200).json({ message: 'Offer submitted and SMS sent successfully' });

  } catch (error) {
    console.error('Error in offerToDeliver:', error);
    res.status(500).json({ message: 'Server error' });
  }
};




const confirmOffer = async (req, res) => {
  console.log("📥 [offerController] confirmOffer called");

  try {
    const { requestId } = req.body;
    const delivererId = req.user.id;

    console.log("🆔 Request ID:", requestId, "Deliverer ID:", delivererId);
    console.log("Token user ID:", req.user.id);

    const [updateResult] = await pool.query(
      `UPDATE item_requests 
       SET deliverer_id = ?, status = 'assigned'
       WHERE id = ? AND status = 'pending'`,
      [delivererId, requestId]
    );

    console.log("🛠 Update result:", updateResult);

    if (updateResult.affectedRows === 0) {
      console.warn("⚠️ No request updated. It may already be assigned.");
      return res.status(400).json({ message: 'Offer confirmation failed' });
    }

    res.status(200).json({ message: '✅ Offer confirmed and delivery assigned' });
  } catch (error) {
    console.error("❌ Error in confirmOffer:", error);
    res.status(500).json({ message: 'Server error' });
  }
};








const rateDeliverer = async (req, res) => {
  const { requestId, rating, comment } = req.body;
  const raterId = req.user.id;

  try {
    const connection = await pool.getConnection();

    // get deliverer's user_id from the offer
    const [[offer]] = await connection.query(
      `SELECT user_id FROM offers WHERE request_id = ?`,
      [requestId]
    );

    if (!offer) {
      connection.release();
      return res.status(404).json({ message: 'Offer not found' });
    }

    // insert rating
    await connection.query(
      `INSERT INTO ratings (request_id, rater_id, ratee_id, rating, comment, rated_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [requestId, raterId, offer.user_id, rating, comment]
    );

    // mark delivery as complete
    await connection.query(
      `UPDATE item_requests SET status = 'delivered' WHERE id = ?`,
      [requestId]
    );

    connection.release();
    res.status(200).json({ message: 'Rating submitted successfully' });
  } catch (err) {
    console.error('❌ Error submitting rating:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  offerToDeliver,
  rateDeliverer,
  confirmOffer
};
