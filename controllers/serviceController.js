const { validationResult } = require('express-validator');
const ApiLog = require('../models/ApiLog');
const axios = require('axios');

const manualServiceCheck = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { serviceType, value, additionalData } = req.body;
    let result = {};
    let endpoint = '';

    switch (serviceType) {
      case 'pincode':
        endpoint = `/api/services/check/pincode`;
        if (!/^\d{6}$/.test(value)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid pincode format. Must be 6 digits.'
          });
        }
        try {
          const response = await axios.get(`http://www.postalpincode.in/api/pincode/${value}`);
          result = response.data;
        } catch (error) {
          result = { error: error.message };
        }
        break;

      case 'ifsc':
        endpoint = `/api/services/check/ifsc`;
        if (!/^[A-Z]{4}[A-Z0-9]{7}$/.test(value.toUpperCase())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid IFSC format. Must be 11 characters (4 letters + 7 alphanumeric).'
          });
        }
        try {
          const response = await axios.get(`https://ifsc.razorpay.com/${value.toUpperCase()}`);
          result = response.data;
        } catch (error) {
          result = { error: error.message };
        }
        break;

      case 'gstin':
        endpoint = `/api/services/check/gstin`;
        if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value.toUpperCase())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid GSTIN format.'
          });
        }
        const apiKey = process.env.GSTIN_API_KEY;
        if (!apiKey) {
          return res.status(500).json({
            success: false,
            message: 'GSTIN API key not configured'
          });
        }
        try {
          const response = await axios.get(`https://sheet.gstincheck.co.in/check/${apiKey}/${value.toUpperCase()}`);
          result = response.data;
        } catch (error) {
          result = { error: error.message };
        }
        break;

      case 'air-quality':
        endpoint = `/api/services/check/air-quality`;
        const { city, country = 'IN', limit = 5 } = additionalData || {};
        if (!city) {
          return res.status(400).json({
            success: false,
            message: 'City parameter is required for air quality check'
          });
        }
        try {
          const response = await axios.get(`https://api.openaq.org/v3/locations`, {
            params: {
              countries: country.toUpperCase(),
              cities: city,
              limit: parseInt(limit)
            },
            headers: {
              'Accept': 'application/json',
              'X-API-Key': process.env.OPENAQ_API_KEY
            }
          });
          result = response.data;
        } catch (error) {
          result = { error: error.message };
        }
        break;

      case 'holidays':
        endpoint = `/api/services/check/holidays`;
        const { year, country: holidayCountry = 'IN' } = additionalData || {};
        const currentYear = new Date().getFullYear();
        const yearNum = parseInt(year || currentYear);
        
        if (isNaN(yearNum) || yearNum < 2000 || yearNum > currentYear + 10) {
          return res.status(400).json({
            success: false,
            message: 'Invalid year. Must be between 2000 and ' + (currentYear + 10)
          });
        }
        try {
          const response = await axios.get(`https://date.nager.at/api/v3/PublicHolidays/${yearNum}/${holidayCountry.toUpperCase()}`);
          result = response.data;
        } catch (error) {
          result = { error: error.message };
        }
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid service type. Supported types: pincode, ifsc, gstin, air-quality, holidays'
        });
    }

    const responseTime = Date.now() - startTime;

    // Log the manual check
    await ApiLog.create({
      endpoint,
      method: 'POST',
      requestData: { serviceType, value, additionalData, userId: req.user.id },
      responseData: result,
      statusCode: 200,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      serviceType,
      value,
      data: result,
      responseTime: `${responseTime}ms`,
      checkedBy: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    await ApiLog.create({
      endpoint: '/api/services/check',
      method: 'POST',
      requestData: { serviceType: req.body.serviceType, value: req.body.value, userId: req.user?.id },
      responseData: { error: error.message },
      statusCode: 500,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(500).json({
      success: false,
      message: 'Service check failed',
      error: error.message
    });
  }
};

const getServiceHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, serviceType, startDate, endDate } = req.query;

    let query = {
      endpoint: { $regex: '/api/services/check', $options: 'i' },
      'requestData.userId': req.user.id
    };

    if (serviceType) {
      query['requestData.serviceType'] = serviceType;
    }

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const history = await ApiLog.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ApiLog.countDocuments(query);

    res.json({
      success: true,
      count: history.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      },
      data: history
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch service history',
      error: error.message
    });
  }
};

module.exports = {
  manualServiceCheck,
  getServiceHistory
};
