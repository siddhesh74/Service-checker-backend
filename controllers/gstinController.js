const axios = require('axios');
const ApiLog = require('../models/ApiLog');

const getGstinDetails = async (req, res) => {
  const startTime = Date.now();
  const { gstin } = req.params;

  try {
    // Validate GSTIN format (15 characters)
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin.toUpperCase())) {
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

    const response = await axios.get(`https://sheet.gstincheck.co.in/check/${apiKey}/${gstin.toUpperCase()}`);
    const responseTime = Date.now() - startTime;

    // Check for API key invalid response
    if (response.data.flag === false && response.data.errorCode === 'API_KEY_INVALID') {
      await ApiLog.create({
        endpoint: `/api/gstin/${gstin}`,
        method: 'GET',
        requestData: { gstin: gstin.toUpperCase() },
        responseData: response.data,
        statusCode: 401,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid API key configured',
        error: response.data.message
      });
    }

    // Log API call
    await ApiLog.create({
      endpoint: `/api/gstin/${gstin}`,
      method: 'GET',
      requestData: { gstin: gstin.toUpperCase() },
      responseData: response.data,
      statusCode: response.status,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: response.data,
      responseTime: `${responseTime}ms`
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    await ApiLog.create({
      endpoint: `/api/gstin/${gstin}`,
      method: 'GET',
      requestData: { gstin: gstin.toUpperCase() },
      responseData: { error: error.message },
      statusCode: error.response?.status || 500,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getGstinDetails
};
