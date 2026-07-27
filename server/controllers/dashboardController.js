const dataStore = require('./dataStore');

exports.getDashboardData = (req, res) => {
  try {
    const metrics = dataStore.getDashboardMetrics();
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAnalytics = (req, res) => {
  try {
    const analytics = dataStore.getAnalyticsData();
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getNotifications = (req, res) => {
  try {
    const notifications = dataStore.getNotifications();
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getActivityLogs = (req, res) => {
  try {
    const activityLogs = dataStore.getActivityLogs();
    res.json({ success: true, activityLogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
