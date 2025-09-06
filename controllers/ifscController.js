const axios = require('axios');
const ApiLog = require('../models/ApiLog');

const getIfscDetails = async (req, res) => {
  const startTime = Date.now();
  const { ifsc } = req.params;

  try {
    // Validate IFSC format (11 characters: 4 letters + 7 alphanumeric)
    if (!/^[A-Z]{4}[A-Z0-9]{7}$/.test(ifsc.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid IFSC format. Must be 11 characters (4 letters + 7 alphanumeric).'
      });
    }

    const response = await axios.get(`https://ifsc.razorpay.com/${ifsc.toUpperCase()}`);
    const responseTime = Date.now() - startTime;

    // Log API call
    await ApiLog.create({
      endpoint: `/api/ifsc/${ifsc}`,
      method: 'GET',
      requestData: { ifsc: ifsc.toUpperCase() },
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

    if (error.response && error.response.status === 404) {
      await ApiLog.create({
        endpoint: `/api/ifsc/${ifsc}`,
        method: 'GET',
        requestData: { ifsc: ifsc.toUpperCase() },
        responseData: { error: 'IFSC not found' },
        statusCode: 404,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(404).json({
        success: false,
        message: 'IFSC code not found'
      });
    }

    await ApiLog.create({
      endpoint: `/api/ifsc/${ifsc}`,
      method: 'GET',
      requestData: { ifsc: ifsc.toUpperCase() },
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
  getIfscDetails
};
