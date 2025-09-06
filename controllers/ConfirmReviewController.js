// // backend/controllers/confirmReviewController.js

// const pool = require('../config/db'); // MySQL connection pool
// const { getDeliveryDetails, submitReview } = require('../models/confirmReviewModel');

// // Fetch delivery/request details
// const fetchDeliveryDetails = async (req, res) => {
//   try {
//     const requestId = req.params.requestId;

//     const details = await getDeliveryDetails(requestId);

//     if (!details) {
//       return res.status(404).json({ error: 'Delivery details not found.' });
//     }

//     // Optional: Only return minimal info
//     res.json({
//       id: details.id,
//       item_name: details.item_name,
//       delivererName: details.deliverer_name,
//       requester_id: details.user_id,
//     });
//   } catch (err) {
//     console.error('❌ Error fetching delivery details:', err);
//     res.status(500).json({ error: 'Internal server error.' });
//   }
// };

// // Submit review
// const submitDeliveryReview = async (req, res) => {
//   try {
//     const { requestId, rating, review, trust_score } = req.body;
//     const reviewerId = req.user.id;

//     if (!requestId || rating === undefined) {
//       return res.status(400).json({ error: 'Missing required fields.' });
//     }

//     // Insert review into database
//     const result = await submitReview({
//       requestId,
//       reviewerId,
//       rating,
//       review_text: review,
//       trust_score: trust_score || 0,
//     });

//     if (!result.affectedRows) {
//       return res.status(500).json({ error: 'Failed to submit review.' });
//     }

//     // Optional: Update item_request status to 'completed' if needed
//     res.json({ message: 'Review submitted successfully!' });
//   } catch (err) {
//     console.error('❌ Error submitting review:', err);
//     res.status(500).json({ error: 'Internal server error.' });
//   }
// };

// module.exports = { fetchDeliveryDetails, submitDeliveryReview };





// // server/controllers/confirmReviewController.js
// const { getDeliveryDetails, submitReview } = require('../models/confirmReviewModel');

// /**
//  * GET /api/delivery/request-details/:requestId
//  */
// async function fetchDeliveryDetails(req, res) {
//   try {
//     const requestId = req.params.requestId;
//     const details = await getDeliveryDetails(requestId);
//     if (!details) return res.status(404).json({ error: 'Delivery details not found.' });

//     // Return exactly what the frontend needs
//     return res.json({
//       id: details.id,
//       item_name: details.item_name,
//       requester_id: details.requester_id,
//       requester_name: details.requester_name,
//       requester_email: details.requester_email,
//       deliverer_id: details.deliverer_id,
//       deliverer_name: details.deliverer_name,
//       status: details.status,
//       payment_status: details.payment_status
//     });
//   } catch (err) {
//     console.error('❌ Error fetching delivery details:', err);
//     return res.status(500).json({ error: 'Internal server error.' });
//   }
// }

// /**
//  * POST /api/delivery/confirm-and-review
//  * body: { request_id, rating, review_text, trust_score }
//  * Requires authentication middleware that sets req.user.id
//  */
// async function submitDeliveryReview(req, res) {
//   try {
//     // prefer name `request_id` in body because frontend sends that
//     const requestId = req.body.request_id || req.body.requestId;
//     const rating = req.body.rating;
//     const review_text = req.body.review_text || req.body.review;
//     const trust_score = req.body.trust_score || 0;
//     const reviewerId = req.user && req.user.id;

//     if (!requestId || rating === undefined) {
//       return res.status(400).json({ error: 'Missing required fields.' });
//     }

//     if (!reviewerId) return res.status(401).json({ error: 'Not authenticated' });

//     const result = await submitReview({
//       requestId,
//       reviewerId,
//       rating,
//       review_text,
//       trust_score
//     });

//     if (!result.ok) {
//       return res.status(result.code || 500).json({ error: result.message || 'Failed' });
//     }

//     return res.json({ message: 'Review submitted successfully', reviewId: result.insertId });
//   } catch (err) {
//     console.error('❌ Error submitting review:', err);
//     return res.status(500).json({ error: 'Internal server error.' });
//   }
// }

// module.exports = { fetchDeliveryDetails, submitDeliveryReview };










// server/controllers/confirmReviewController.js
const { getDeliveryDetails, submitReview } = require('../models/confirmReviewModel');

const fetchDeliveryDetails = async (req, res) => {
  try {
    const requestId = req.params.requestId;
    const details = await getDeliveryDetails(requestId);
    if (!details) return res.status(404).json({ error: 'Delivery details not found.' });

    // Return fields frontend expects (include requester_email)
    return res.json({
      id: details.id,
      item_name: details.item_name,
      requester_id: details.requester_id,
      requester_email: details.requester_email,
      requester_name: details.requester_name,
      deliverer_id: details.deliverer_id,
      deliverer_name: details.deliverer_name,
      status: details.status
    });
  } catch (err) {
    console.error('❌ fetchDeliveryDetails error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

const submitDeliveryReview = async (req, res) => {
  try {
    const { request_id, rating, review_text, trust_score } = req.body;
    const reviewerId = req.user?.id; // requires auth middleware to set req.user

    if (!request_id || rating === undefined) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const result = await submitReview({
      requestId: request_id,
      reviewerId,
      rating,
      review_text,
      trust_score: trust_score || 0
    });

    if (!result || result.affectedRows === 0) {
      return res.status(500).json({ error: 'Failed to submit review.' });
    }

    return res.json({ message: 'Review submitted successfully' });
  } catch (err) {
    console.error('❌ submitDeliveryReview error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { fetchDeliveryDetails, submitDeliveryReview };
