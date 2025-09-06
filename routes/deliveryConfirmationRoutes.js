const express = require('express');
const router = express.Router();
const { confirmDeliveryByDeliverer } = require('../controllers/deliveryConfirmationController');

router.put('/delivery/:requestId/mark-pending-review', confirmDeliveryByDeliverer);
// router.post('/delivery/submit-review', submitReview);

module.exports = router;
