const express = require('express');
const router = express.Router();

const { getLogs, exportLogsExcel, exportLogsCSV } = require('../controllers/logsController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Routes
router.get('/', getLogs);
router.get('/export/csv', exportLogsCSV);

module.exports = router;
