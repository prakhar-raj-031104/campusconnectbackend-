const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const admin = require("./config/firebase");
const authRoutes = require("./routes/auth");
const bodyParser = require('body-parser');
const tripRoutes = require('./routes/trip'); 
const tripController = require('./controllers/tripController'); 
const requestRoutes = require('./routes/request');
const userRoutes = require('./routes/user');
const predictRoute = require('./routes/predict');
const confirmOfferRoutes = require('./routes/confirmOfferRoutes');
const deliveryConfirmationRoutes = require('./routes/deliveryConfirmationRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const offerRoutes = require('./routes/offerRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const confirmDeliveryRoutes = require('./routes/deliveryRoutes');
const confirmReviewRoutes = require('./routes/confirmReviewRoutes');

dotenv.config();

const app = express();

// ✅ Important for Render secure cookies
app.set('trust proxy', 1);

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173", 
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api', deliveryConfirmationRoutes);
app.use('/api', deliveryRoutes);
console.log("✅ [server] Delivery routes registered");

app.use('/api', tripRoutes);
app.use("/api/auth", authRoutes);
app.use('/api', requestRoutes);
app.use('/api/user', userRoutes);
app.use('/api', predictRoute);
app.use('/api', confirmReviewRoutes);
app.use('/api', offerRoutes);
app.use('/api/offer', confirmOfferRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api', confirmDeliveryRoutes);
app.use('/api/confirm-offer', confirmOfferRoutes);
app.use("/api/requests", paymentRoutes);

// ✅ Health check endpoint for Render
app.get('/healthz', (req, res) => res.status(200).send('ok'));

// ✅ Use Render PORT if available
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
