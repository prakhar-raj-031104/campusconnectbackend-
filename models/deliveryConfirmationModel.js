const pool = require('../config/db');

// Step 1: Mark delivery as pending review
const markDeliveryPendingReview = async (requestId) => {
  const [result] = await pool.query(
    "UPDATE item_requests SET status='completed_pending_review' WHERE id=? AND status='assigned'",
    [requestId]
  );
  return result.affectedRows > 0;
};

// Step 2: Add review from requester
const addReview = async (reviewData) => {
  const { request_id, reviewer_id, deliverer_id, rating, review_text, trust_score } = reviewData;
  const [result] = await pool.query(
    "INSERT INTO reviews (request_id, reviewer_id, deliverer_id, rating, review_text, trust_score) VALUES (?, ?, ?, ?, ?, ?)",
    [request_id, reviewer_id, deliverer_id, rating, review_text, trust_score]
  );
  return result.insertId;
};

// Step 3: Mark request as completed after review
const markRequestCompleted = async (requestId) => {
  const [result] = await pool.query(
    "UPDATE item_requests SET status='completed' WHERE id=? AND status='completed_pending_review'",
    [requestId]
  );
  return result.affectedRows > 0;
};

module.exports = { 
  markDeliveryPendingReview, 
  addReview, 
  markRequestCompleted 
};
