const ApiLog = require('../models/ApiLog');

const getDashboard = async (req, res) => {
  try {
    const user = {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    };

    // Fetch recent activity from ApiLog for this user (best-effort)
    let recentActivity = [];
    try {
      recentActivity = await ApiLog.find({ 'requestData.userId': req.user.id })
        .sort({ timestamp: -1 })
        .limit(5)
        .select('endpoint method statusCode timestamp');
    } catch (e) {
      // If logs collection not available, continue gracefully
      recentActivity = [];
    }

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      user,
      quickLinks: {
        profile: '/api/auth/me',
        serviceCheck: '/api/services/check',
        serviceHistory: '/api/services/history',
        logs: '/api/logs'
      },
      recentActivity
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to load dashboard',
      error: error.message
    });
  }
};

module.exports = { getDashboard };
