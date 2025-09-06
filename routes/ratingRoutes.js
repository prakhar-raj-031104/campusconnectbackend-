// routes/ratingRoutes.js
const express = require('express');
const router = express.Router();
const { rateDeliverer } = require('../controllers/ratingController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/', verifyToken, rateDeliverer);

module.exports = router;
