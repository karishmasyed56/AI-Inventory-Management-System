const { getDB } = require('../config/database');

async function getNotifications(req, res, next) {
  try {
    const db = await getDB();
    const notifications = await db.all('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50');
    const unread = await db.get('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0');

    res.json({
      success: true,
      notifications,
      unreadCount: unread ? unread.count : 0
    });
  } catch (err) {
    next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const db = await getDB();
    const { id } = req.params;

    if (id === 'all') {
      await db.run('UPDATE notifications SET is_read = 1');
    } else {
      await db.run('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    }

    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getNotifications,
  markAsRead
};
