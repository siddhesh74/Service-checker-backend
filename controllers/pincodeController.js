const axios = require('axios');
const ApiLog = require('../models/ApiLog');

const getPincodeDetails = async (req, res) => {
  const startTime = Date.now();
  const { pin } = req.params;

  try {
    // Validate pincode format
    if (!/^\d{6}$/.test(pin)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pincode format. Must be 6 digits.'
      });
    }

    const response = await axios.get(`http://www.postalpincode.in/api/pincode/${pin}`);
    const responseTime = Date.now() - startTime;

    // Log API call
    await ApiLog.create({
      endpoint: `/api/pincode/${pin}`,
      method: 'GET',
      requestData: { pin },
      responseData: response.data,
      statusCode: response.status,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    if (response.data.Status === 'Error') {
      return res.status(404).json({
        success: false,
        message: 'Pincode not found',
        data: response.data
      });
    }

    res.json({
      success: true,
      data: response.data,
      responseTime: `${responseTime}ms`
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    // Handle rate limiting
    if (error.response && error.response.status === 429) {
      await ApiLog.create({
        endpoint: `/api/pincode/${pin}`,
        method: 'GET',
        requestData: { pin },
        responseData: { error: 'Rate limit exceeded' },
        statusCode: 429,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: '1 hour'
      });
    }

    await ApiLog.create({
      endpoint: `/api/pincode/${pin}`,
      method: 'GET',
      requestData: { pin },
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
  getPincodeDetails
};
