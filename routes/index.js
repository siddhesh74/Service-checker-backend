const express = require('express');
const router = express.Router();

const pincodeController = require('../controllers/pincodeController');
const ifscController = require('../controllers/ifscController');
const gstinController = require('../controllers/gstinController');
const airQualityController = require('../controllers/airQualityController');
const holidaysController = require('../controllers/holidaysController');

// Import new route modules
const authRoutes = require('./auth');
const logsRoutes = require('./logs');
const servicesRoutes = require('./services');
const dashboardRoutes = require('./dashboard');

// Auth routes
router.use('/auth', authRoutes);

// Logs routes
router.use('/logs', logsRoutes);

// Services routes
router.use('/services', servicesRoutes);

// Dashboard routes
router.use('/dashboard', dashboardRoutes);

// Pincode routes
router.get('/pincode/:pin', pincodeController.getPincodeDetails);

// IFSC routes
router.get('/ifsc/:ifsc', ifscController.getIfscDetails);

// GSTIN routes
router.get('/gstin/:gstin', gstinController.getGstinDetails);

// Air Quality routes
router.get('/air-quality', airQualityController.getAirQuality);

// Public Holidays routes
router.get('/holidays/:year', holidaysController.getPublicHolidays);
router.get('/holidays/:year/:country', holidaysController.getPublicHolidays);

// Health check route
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
