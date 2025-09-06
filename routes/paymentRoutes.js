const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const { notifyDelivererPayment } = require('../controllers/paymentController');

router.post('/notify-deliverer', verifyToken, notifyDelivererPayment);

module.exports = router;
