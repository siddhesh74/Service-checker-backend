const axios = require('axios');
const ApiLog = require('../models/ApiLog');

const getPublicHolidays = async (req, res) => {
  const startTime = Date.now();
  // Default to India (IN) if no country is specified
  const { year, country = 'US' } = req.params;

  try {
    // Validate year
    const currentYear = new Date().getFullYear();
    const yearNum = parseInt(year);
    
    if (!year || isNaN(yearNum) || yearNum < 2000 || yearNum > currentYear + 10) {
      return res.status(400).json({
        success: false,
        message: 'Invalid year. Must be between 2000 and ' + (currentYear + 10)
      });
    }

    const response = await axios.get(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country.toUpperCase()}`);
    const responseTime = Date.now() - startTime;

    // Handle 204 No Content response
    if (response.status === 204 || !response.data || response.data.length === 0) {
      await ApiLog.create({
        endpoint: `/api/holidays/${year}/${country}`,
        method: 'GET',
        requestData: { year, country: country.toUpperCase() },
        responseData: { message: 'No holidays found' },
        statusCode: 204,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.json({
        success: true,
        message: 'No public holidays found for the specified year and country',
        data: [],
        responseTime: `${responseTime}ms`,
        count: 0
      });
    }

    // Log API call
    await ApiLog.create({
      endpoint: `/api/holidays/${year}/${country}`,
      method: 'GET',
      requestData: { year, country: country.toUpperCase() },
      responseData: response.data,
      statusCode: response.status,
      responseTime,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      data: response.data,
      responseTime: `${responseTime}ms`,
      count: response.data.length,
      country: country.toUpperCase(),
      year: yearNum
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    if (error.response && error.response.status === 404) {
      await ApiLog.create({
        endpoint: `/api/holidays/${year}/${country}`,
        method: 'GET',
        requestData: { year, country: country.toUpperCase() },
        responseData: { error: 'No holidays found' },
        statusCode: 404,
        responseTime,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(404).json({
        success: false,
        message: 'No holidays found for the specified year and country'
      });
    }

    await ApiLog.create({
      endpoint: `/api/holidays/${year}/${country}`,
      method: 'GET',
      requestData: { year, country: country.toUpperCase() },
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
  getPublicHolidays
};
