// server/utils/sendSMS.js
const twilio = require('twilio');
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = new twilio(accountSid, authToken);

// Existing function (leave as-is)
const sendConfirmationSMS = async (phoneNumber, requestId) => {
  const baseUrl = process.env.NODE_ENV === 'production'
    ? 'https://campusconnect.in'
    : 'http://localhost:5173';

  const confirmLink = `${baseUrl}/confirm-offer/${requestId}`;
  const message = `Someone offered to deliver your item. Click to confirm and set a price: ${confirmLink}`;

  try {
    if (!phoneNumber.startsWith('+')) phoneNumber = `+91${phoneNumber}`;
    const response = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });
    console.log('✅ SMS sent (offer):', response.sid);
    return response.sid;
  } catch (error) {
    console.error('❌ Error sending offer SMS:', error);
    throw error;
  }
};

// NEW: delivery confirmation -> rating link
const sendDeliveryConfirmationSMS = async (phoneNumber, requestId) => {
  const baseUrl =
    process.env.NODE_ENV === 'production'
      ? 'https://campusconnect.in'
      : 'http://localhost:5173';

  const confirmLink = `${baseUrl}/confirm-delivery/${requestId}`;
  const message = `Your delivery is marked completed. Please confirm and leave a review: ${confirmLink}`;

  try {
    if (!phoneNumber.startsWith('+')) {
      phoneNumber = `+91${phoneNumber}`;
    }

    const response = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });

    console.log('✅ Delivery confirmation SMS sent:', response.sid);
    return response.sid;
  } catch (error) {
    console.error('❌ Error sending delivery confirmation SMS:', error);
    throw error;
  }
};


module.exports = { sendConfirmationSMS, sendDeliveryConfirmationSMS };
