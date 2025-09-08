const ApiLog = require('../models/ApiLog');
const XLSX = require('xlsx');
const { Parser } = require('@json2csv/plainjs');

const getLogs = async (req, res) => {
  try {
    const { startDate, endDate, endpoint, method, page = 1, limit = 10 } = req.query;

    // Build query
    let query = {};

    // Date filtering
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate);
      }
    }

    // Endpoint filtering
    if (endpoint) {
      query.endpoint = { $regex: endpoint, $options: 'i' };
    }

    // Method filtering
    if (method) {
      query.method = method.toUpperCase();
    }

    // Pagination
    const skip = (page - 1) * limit;

    const logs = await ApiLog.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ApiLog.countDocuments(query);

    res.json({
      success: true,
      count: logs.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      },
      data: logs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const exportLogsCSV = async (req, res) => {
  try {
    const { startDate, endDate, endpoint, method } = req.query;

    // Build query
    let query = {};

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    if (endpoint) {
      query.endpoint = { $regex: endpoint, $options: 'i' };
    }

    if (method) {
      query.method = method.toUpperCase();
    }

    const logs = await ApiLog.find(query).sort({ timestamp: -1 });

    // Prepare data for CSV
    const csvData = logs.map(log => ({
      endpoint: log.endpoint,
      method: log.method,
      statusCode: log.statusCode,
      responseTime: log.responseTime,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      timestamp: log.timestamp.toISOString(),
      requestData: JSON.stringify(log.requestData),
      responseData: JSON.stringify(log.responseData)
    }));

    const fields = ['endpoint', 'method', 'statusCode', 'responseTime', 'ipAddress', 'userAgent', 'timestamp', 'requestData', 'responseData'];
    const parser = new Parser({ fields });
    const csv = parser.parse(csvData);

    res.setHeader('Content-Disposition', 'attachment; filename=api-logs.csv');
    res.setHeader('Content-Type', 'text/csv');

    res.send(csv);

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Export failed',
      error: error.message
    });
  }
};

const exportLogsExcel = async (req, res) => {
  try {
    const { startDate, endDate, endpoint, method } = req.query;

    // Build query
    let query = {};

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    if (endpoint) {
      query.endpoint = { $regex: endpoint, $options: 'i' };
    }

    if (method) {
      query.method = method.toUpperCase();
    }

    const logs = await ApiLog.find(query).sort({ timestamp: -1 });

    // Prepare data for Excel
    const excelData = logs.map(log => ({
      Endpoint: log.endpoint,
      Method: log.method,
      'Status Code': log.statusCode,
      'Response Time (ms)': log.responseTime,
      'IP Address': log.ipAddress,
      'User Agent': log.userAgent,
      Timestamp: log.timestamp.toISOString(),
      'Request Data': JSON.stringify(log.requestData),
      'Response Data': JSON.stringify(log.responseData)
    }));

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Auto-size columns
    const colWidths = [];
    const headers = Object.keys(excelData[0] || {});
    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...excelData.map(row => String(row[header] || '').length)
      );
      colWidths[index] = { width: Math.min(maxLength + 2, 50) };
    });
    worksheet['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, 'API Logs');

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=api-logs.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    res.send(buffer);

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Excel export failed',
      error: error.message
    });
  }
};

module.exports = {
  getLogs,
  exportLogsExcel,
  exportLogsCSV
};
