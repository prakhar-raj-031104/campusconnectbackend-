// server/routes/request.js
const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const verifyToken = require('../middleware/authMiddleware');


router.post('/postrequest', verifyToken, requestController.postRequest);
router.get('/requests', verifyToken, requestController.getAllRequests); // 👈 GET all posted requests


module.exports = router;
