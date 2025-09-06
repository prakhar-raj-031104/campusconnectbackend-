// // backend/routes/confirmReviewRoutes.js

// const express = require('express');
// const router = express.Router();

// const {
//   fetchDeliveryDetails,
//   submitDeliveryReview
// } = require('../controllers/confirmReviewController');

// const confirmReviewAuth = require('../middleware/confirmReviewAuth');

// // Route to get delivery details for the logged-in requester
// router.get('/delivery/details/:requestId', confirmReviewAuth, fetchDeliveryDetails);

// // Route to submit rating/review for a completed delivery
// router.post('/delivery/confirm-and-review', confirmReviewAuth, submitDeliveryReview);

// module.exports = router;






// // server/routes/confirmReviewRoutes.js
// const express = require('express');
// const router = express.Router();

// const { fetchDeliveryDetails, submitDeliveryReview } = require('../controllers/confirmReviewController');

// // Import your auth middleware correctly.
// // If your middleware file does `module.exports = verifyToken` then import like below:
// const confirmReviewAuth = require('../middleware/confirmReviewAuth'); // file you already made

// // GET details (I keep it protected so the frontend must pass token)
// router.get('/request-details/:requestId', confirmReviewAuth, fetchDeliveryDetails);

// // Submit review (protected)
// router.post('/confirm-and-review', confirmReviewAuth, submitDeliveryReview);

// module.exports = router;







// server/routes/confirmReviewRoutes.js
const express = require('express');
const router = express.Router();
const { fetchDeliveryDetails, submitDeliveryReview } = require('../controllers/confirmReviewController');

// If you already have a verifyToken that attaches req.user, import it:
const verifyToken = require('../middleware/authMiddleware'); // or the name you use

// Public GET — this mirrors ConfirmOfferPage behaviour
router.get('/delivery/request-details/:requestId', fetchDeliveryDetails);

// Protected POST — submit review (must be logged in)
router.post('/delivery/confirm-and-review', verifyToken, submitDeliveryReview);

module.exports = router;
