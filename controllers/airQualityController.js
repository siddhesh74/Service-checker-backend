const axios = require('axios');
const ApiLog = require('../models/ApiLog');

const getAirQuality = async (req, res) => {
  const startTime = Date.now();
  const { city, country = 'IN', limit = 5 } = req.query;

  try {
    if (!city) {
      return res.status(400).json({
        success: false,
        message: 'City parameter is required'
      });
    }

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

    const responseTime = Date.now() - startTime;

    // Log API call
    await ApiLog.create({
      endpoint: '/api/air-quality',
      method: 'GET',
      requestData: { city, country, limit },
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

    // Handle deprecated API version message
    if (error.response && error.response.data && error.response.data.message && 
        error.response.data.message.includes('Version 1 and Version 2 API endpoints are retired')) {
      await ApiLog.create({
        endpoint: '/api/air-quality',
        method: 'GET',
        requestData: { city, country, limit },
        responseData: { error: 'API version deprecated' },
        statusCode: 410,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(410).json({
        success: false,
        message: 'OpenAQ API v2 is deprecated. Updated to use v3 endpoints.',
        error: error.response.data.message
      });
    }

    await ApiLog.create({
      endpoint: '/api/air-quality',
      method: 'GET',
      requestData: { city, country, limit },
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
  getAirQuality
};
