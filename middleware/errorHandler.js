const ApiLog = require('../models/ApiLog');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error to database
  ApiLog.create({
    endpoint: req.originalUrl,
    method: req.method,
    requestData: { body: req.body, params: req.params, query: req.query },
    responseData: { error: error.message },
    statusCode: error.statusCode || 500,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent')
  }).catch(console.error);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  });
};

module.exports = errorHandler;
