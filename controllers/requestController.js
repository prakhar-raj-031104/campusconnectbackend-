const Request = require('../models/requestModel');
const db = require('../config/db');

// POST /api/requests - Authenticated users only
const postRequest = (req, res) => {
  const userId = req.user.id; // Comes from verifyToken middleware
  console.log('Received data:', req.body);
  console.log('Predicted price:', req.body.predictedPrice);
  console.log("In the requestController");

  const { itemName, numberOfItems, byDate, probableLocation, offeredMoney, predictedPrice, notes, image } = req.body;

  const requestData = {
    itemName,
    numberOfItems,
    byDate,
    probableLocation,
    offeredMoney: parseFloat(offeredMoney),
    predictedPrice: predictedPrice || 0,
    notes,
    image,
    userId, // Save who made the request
  };

  Request.createRequest(requestData, (err, requestId) => {
    if (err) {
      console.error('Request insert error:', err.message);
      return res.status(500).json({ error: 'Failed to post request' });
    }

    res.status(200).json({ message: 'Request posted successfully', requestId });
  });
};

// GET /api/requests - Public route (no token needed)
const getAllRequests = async (req, res) => {
  try {
    // Extract user ID if authenticated (optional)
    const userId = req.user ? req.user.id : null;
    console.log('Fetching requests for user:', userId);

    const [rows] = await db.query(
      `
      SELECT 
        ir.*, 
        u.name AS requester_name, 
        u.email AS requester_email,
        CASE 
          WHEN ir.user_id = ? THEN 1
          ELSE 0
        END AS is_owner,
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM offers o WHERE o.request_id = ir.id AND o.user_id = ?
          ) THEN 'asked'
          ELSE 'offer'
        END AS offer_status
      FROM item_requests ir
      JOIN users u ON ir.user_id = u.id
      ORDER BY ir.id DESC
      `,
      [userId, userId]
    );

    res.status(200).json({ requests: rows });

  } catch (err) {
    console.error('Error fetching requests:', err.message);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
};

module.exports = {
  postRequest,
  getAllRequests,
};
