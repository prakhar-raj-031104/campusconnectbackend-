const express = require('express');
const router = express.Router();
const { offerToDeliver } = require('../controllers/offerController');
const authMiddleware = require('../middleware/authMiddleware');
const { confirmOffer } = require('../controllers/offerController');

router.post('/offer', authMiddleware, offerToDeliver);
router.put('/offer/confirm', authMiddleware, confirmOffer);



module.exports = router;