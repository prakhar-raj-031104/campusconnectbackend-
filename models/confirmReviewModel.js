// backend/models/confirmReviewModel.js

// const pool = require('../config/db'); // Import MySQL connection

// /**
//  * Get delivery details for a given request ID
//  * @param {number} requestId
//  * @returns {Promise<Object|null>}
//  */
// const getDeliveryDetails = async (requestId) => {
//   try {
//     const [rows] = await pool.query(
//       `SELECT ir.id, ir.item_name, ir.user_id, u.name AS deliverer_name
//        FROM item_requests ir
//        LEFT JOIN users u ON u.id = ir.deliverer_id
//        WHERE ir.id = ?`,
//       [requestId]
//     );

//     if (rows.length === 0) return null;
//     return rows[0];
//   } catch (err) {
//     console.error('❌ getDeliveryDetails error:', err);
//     throw err;
//   }
// };

// /**
//  * Submit a review for a delivery
//  * @param {Object} reviewData
//  * @param {number} reviewData.requestId
//  * @param {number} reviewData.reviewerId
//  * @param {number} reviewData.rating
//  * @param {string} reviewData.review_text
//  * @param {number} reviewData.trust_score
//  * @returns {Promise<Object>} result of insertion
//  */
// const submitReview = async ({ requestId, reviewerId, rating, review_text, trust_score }) => {
//   try {
//     const [result] = await pool.query(
//       `INSERT INTO reviews (request_id, reviewer_id, deliverer_id, rating, review_text, trust_score)
//        SELECT ir.id, ?, ir.deliverer_id, ?, ?, ?
//        FROM item_requests ir
//        WHERE ir.id = ?`,
//       [reviewerId, rating, review_text, trust_score, requestId]
//     );

//     return result;
//   } catch (err) {
//     console.error('❌ submitReview error:', err);
//     throw err;
//   }
// };

// module.exports = { getDeliveryDetails, submitReview };




// server/models/confirmReviewModel.js
// const pool = require('../config/db');

// /**
//  * getDeliveryDetails(requestId)
//  * Returns item_requests row joined with requester and deliverer names and mobiles.
//  */
// async function getDeliveryDetails(requestId) {
//   const [rows] = await pool.query(
//     `SELECT 
//        ir.id,
//        ir.item_name,
//        ir.user_id AS requester_id,
//        req_user.name AS requester_name,
//        req_user.email AS requester_email,
//        ir.deliverer_id,
//        del_user.name AS deliverer_name,
//        del_user.email AS deliverer_email,
//        ir.status,
//        ir.payment_status
//      FROM item_requests ir
//      LEFT JOIN users req_user ON req_user.id = ir.user_id
//      LEFT JOIN users del_user ON del_user.id = ir.deliverer_id
//      WHERE ir.id = ?`,
//     [requestId]
//   );

//   return rows[0] || null;
// }

// /**
//  * submitReview({ requestId, reviewerId, rating, review_text, trust_score })
//  * - Validates that reviewerId is the requester for this request
//  * - Inserts into `reviews`
//  * - Updates deliverer stats (trust_score, total_completed) if needed
//  * - Deletes (or updates) the item_requests row (your preference). This implementation marks completed.
//  */
// async function submitReview({ requestId, reviewerId, rating, review_text, trust_score = 0 }) {
//   const conn = await pool.getConnection();
//   try {
//     await conn.query('START TRANSACTION');

//     // 1) Get the item_request and deliverer_id + requester_id
//     const [rows] = await conn.query(
//       'SELECT user_id AS requester_id, deliverer_id, status FROM item_requests WHERE id = ? FOR UPDATE',
//       [requestId]
//     );
//     const reqRow = rows[0];
//     if (!reqRow) {
//       await conn.query('ROLLBACK');
//       return { ok: false, code: 404, message: 'Request not found' };
//     }

//     if (String(reqRow.requester_id) !== String(reviewerId)) {
//       await conn.query('ROLLBACK');
//       return { ok: false, code: 403, message: 'Not authorized: you are not the requester' };
//     }

//     const delivererId = reqRow.deliverer_id;
//     // If no deliverer assigned, return error
//     if (!delivererId) {
//       await conn.query('ROLLBACK');
//       return { ok: false, code: 400, message: 'No deliverer assigned for this request' };
//     }

//     // 2) Insert review
//     const [ins] = await conn.query(
//       `INSERT INTO reviews (request_id, reviewer_id, deliverer_id, rating, review_text, trust_score)
//        VALUES (?, ?, ?, ?, ?, ?)`,
//       [requestId, reviewerId, delivererId, rating, review_text, trust_score]
//     );

//     // 3) Update deliverer stats (trust_score and total_completed) — assume users table has these columns
//     await conn.query(
//       'UPDATE users SET trust_score = IFNULL(trust_score,0) + ?, total_completed = IFNULL(total_completed,0) + 1 WHERE id = ?',
//       [trust_score, delivererId]
//     );

//     // 4) Mark request completed (or delete if you want)
//     await conn.query(
//       "UPDATE item_requests SET status = 'completed' WHERE id = ?",
//       [requestId]
//     );

//     await conn.query('COMMIT');
//     return { ok: true, insertId: ins.insertId };
//   } catch (err) {
//     await conn.query('ROLLBACK').catch(()=>{});
//     throw err;
//   } finally {
//     conn.release();
//   }
// }

// module.exports = { getDeliveryDetails, submitReview };






// // server/models/confirmReviewModel.js
// const pool = require('../config/db');

// async function getDeliveryDetails(requestId) {
//   const [rows] = await pool.query(
//     `SELECT 
//        r.id,
//        r.item_name,
//        r.user_id AS requester_id,
//        ru.email AS requester_email,
//        ru.name AS requester_name,
//        r.deliverer_id,
//        du.name AS deliverer_name,
//        r.status
//      FROM item_requests r
//      LEFT JOIN users ru ON r.user_id = ru.id
//      LEFT JOIN users du ON r.deliverer_id = du.id
//      WHERE r.id = ?`,
//     [requestId]
//   );
//   return rows[0] || null;
// }

// async function submitReview({ requestId, reviewerId, rating, review_text, trust_score = 0 }) {
//   const conn = await pool.getConnection();
//   try {
//     await conn.query('START TRANSACTION');

//     // insert review (deliverer_id fetched from item_requests)
//     const [insertRes] = await conn.query(
//       `INSERT INTO reviews (request_id, reviewer_id, deliverer_id, rating, review_text, trust_score)
//        VALUES (?, ?, (SELECT deliverer_id FROM item_requests WHERE id = ?), ?, ?, ?)`,
//       [requestId, reviewerId, requestId, rating, review_text, trust_score]
//     );

//     // update deliverer stats
//     await conn.query(
//       `UPDATE users
//        SET trust_score = COALESCE(trust_score,0) + ?, total_completed = COALESCE(total_completed,0) + 1
//        WHERE id = (SELECT deliverer_id FROM item_requests WHERE id = ?)`,
//       [trust_score, requestId]
//     );

//     // mark request completed
//     await conn.query(
//       `UPDATE item_requests SET status = 'completed' WHERE id = ?`,
//       [requestId]
//     );

//     await conn.query('COMMIT');
//     return { insertId: insertRes.insertId, affectedRows: insertRes.affectedRows };
//   } catch (err) {
//     await conn.query('ROLLBACK');
//     throw err;
//   } finally {
//     conn.release();
//   }
// }

// module.exports = { getDeliveryDetails, submitReview };









// server/models/confirmReviewModel.js
const pool = require('../config/db');

/**
 * Get delivery / request details used by frontend.
 * Returns one row with fields:
 *   id, item_name, requester_id, requester_name, deliverer_id, deliverer_name, status
 */
const getDeliveryDetails = async (requestId) => {
  const [rows] = await pool.query(
    `SELECT 
       ir.id,
       ir.item_name,
       ir.user_id AS requester_id,
       r.name AS requester_name,
       ir.deliverer_id,
       d.name AS deliverer_name,
       ir.status
     FROM item_requests ir
     LEFT JOIN users r ON ir.user_id = r.id
     LEFT JOIN users d ON ir.deliverer_id = d.id
     WHERE ir.id = ?`,
    [requestId]
  );

  return rows[0] || null;
};

/**
 * Submit review & finalize delivery.
 * - Inserts a row into reviews (uses deliverer_id from item_requests)
 * - Increments deliverer's trustScore and totalCompleted (camelCase columns)
 * - Marks item_requests.status = 'completed'
 *
 * Returns an object with insertId and success flags.
 */
const submitReview = async ({ requestId, reviewerId, rating, review_text, trust_score = 0 }) => {
  const connection = await pool.getConnection();
  try {
    await connection.query('START TRANSACTION');

    // Validate request and get deliverer_id
    const [[request]] = await connection.query(
      'SELECT deliverer_id, user_id AS requester_id, status FROM item_requests WHERE id = ? FOR UPDATE',
      [requestId]
    );

    if (!request) {
      await connection.query('ROLLBACK');
      throw new Error('Request not found');
    }

    // Optional: you can validate request.status === 'completed_pending_review' here
    // if you want to enforce flow.

    const delivererId = request.deliverer_id;
    if (!delivererId) {
      await connection.query('ROLLBACK');
      throw new Error('Deliverer not assigned to this request');
    }

    // 1) Insert into reviews
    const [insertRes] = await connection.query(
      `INSERT INTO reviews (request_id, reviewer_id, deliverer_id, rating, review_text, trust_score)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [requestId, reviewerId, delivererId, rating, review_text, trust_score]
    );

    // 2) Update deliverer stats (use camelCase names from your DB)
    await connection.query(
      `UPDATE users
       SET trustScore = COALESCE(trustScore, 0) + ?, totalCompleted = COALESCE(totalCompleted, 0) + 1
       WHERE id = ?`,
      [trust_score, delivererId]
    );

    // 3) Mark request as completed
    await connection.query(
      `UPDATE item_requests
       SET status = 'completed'
       WHERE id = ?`,
      [requestId]
    );

    await connection.query('COMMIT');
    return { insertId: insertRes.insertId, success: true };
  } catch (err) {
    try { await connection.query('ROLLBACK'); } catch (e) { /* ignore */ }
    throw err;
  } finally {
    connection.release();
  }
};

module.exports = { getDeliveryDetails, submitReview };
