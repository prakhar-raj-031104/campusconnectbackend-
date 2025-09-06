const express = require('express');
const router = express.Router();
const { fetchOfferDetails, handleConfirmPayment } = require('../controllers/confirmOfferController');
const verifyToken = require('../middleware/authMiddleware');

// GET offer details
router.get('/:requestId', fetchOfferDetails);

// POST confirm payment (with token verification)
router.post('/confirm-payment', verifyToken, handleConfirmPayment);

module.exports = router;
