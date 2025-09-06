const express = require('express');
const router = express.Router();
const { getMyDeliveries, markDeliveryCompleted } = require('../controllers/deliveryController');
const authMiddleware = require('../middleware/authMiddleware');
const { confirmAndReviewDelivery } = require('../controllers/deliveryController');
 
console.log("🚀 [deliveryRoutes] Delivery routes loaded");

router.get('/deliveries', authMiddleware, (req, res, next) => {
  console.log("➡️ [GET] /api/deliveries called");
  next();
}, getMyDeliveries);

router.put('/deliveries/:requestId/mark-completed', authMiddleware, (req, res, next) => {
  console.log("➡️ [PUT] /api/deliveries/:requestId/mark-completed called");
  next();
}, markDeliveryCompleted);

router.post('/confirm-and-review', authMiddleware, confirmAndReviewDelivery);

module.exports = router;
