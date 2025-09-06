const { getOfferDetails, confirmPayment } = require('../models/confirmOfferModel');

const pool = require('../config/db');            // import DB connection
const twilio = require('twilio');                // import Twilio client


// Fetch offer details
const fetchOfferDetails = async (req, res) => {
  try {
    const { requestId } = req.params;
    const offer = await getOfferDetails(requestId);

    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    res.json(offer);
  } catch (error) {
    console.error("❌ Error fetching offer details:", error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Confirm payment
const handleConfirmPayment = async (req, res) => {
  try {
    const { requestId } = req.body;
    if (!requestId) {
      return res.status(400).json({ message: 'Request ID is required' });
    }

    // Update payment status in DB
    await confirmPayment(requestId);

    // → New: Notify the deliverer via SMS
    try {
      // Get deliverer's mobile number from the offers table
      const [[deliverer]] = await pool.query(
        `SELECT u.mobile, u.name 
         FROM offers o
         JOIN users u ON o.deliverer_id = u.id
         WHERE o.request_id = ?`,
        [requestId]
      );
      if (deliverer) {
        let delivererPhone = deliverer.mobile;
        // Ensure phone number has country code
        if (!delivererPhone.startsWith('+')) {
          delivererPhone = `+91${delivererPhone}`;
        }
        // Initialize Twilio client
        const client = new twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        // Craft the SMS message
        const smsMessage = `✅ Payment for request #${requestId} has been confirmed by the requester.`;
        // Send SMS to deliverer
        await client.messages.create({
          body: smsMessage,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: delivererPhone
        });
        console.log(`📲 SMS sent to deliverer (${delivererPhone}) for request ${requestId}`);
      }
    } catch (err) {
      console.error('⚠️ Error sending SMS to deliverer:', err);
      // We continue without failing the request if SMS sending fails
    }

    return res.status(200).json({ message: '✅ Payment confirmed and deliverer notified successfully' });
  } catch (error) {
    console.error("❌ Error confirming payment:", error);
    return res.status(500).json({ message: 'Server error' });
  }
};


module.exports = { fetchOfferDetails, handleConfirmPayment };
