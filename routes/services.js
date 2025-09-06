const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { manualServiceCheck, getServiceHistory } = require('../controllers/serviceController');
const { protect } = require('../middleware/auth');

// Validation middleware for service check
const serviceCheckValidation = [
  body('serviceType')
    .isIn(['pincode', 'ifsc', 'gstin', 'air-quality', 'holidays'])
    .withMessage('Invalid service type. Supported types: pincode, ifsc, gstin, air-quality, holidays'),
  body('value')
    .notEmpty()
    .withMessage('Value is required for service check')
];

// All routes are protected
router.use(protect);

// Routes
router.post('/check', serviceCheckValidation, manualServiceCheck);
router.get('/history', getServiceHistory);

module.exports = router;
