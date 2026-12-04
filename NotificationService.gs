/**
 * NotificationService.gs
 * Pengelolaan In-App Notification dan Time-driven Worklog Reminder.
 */

const NotificationService = {
  notify: function(userId, type, title, message, entityType, entityId) {
    if (!userId) return null;
    try {
      return DB.insert('Notifications', {
        user_id: userId,
        type: type || 'info',
        title: Validator.cleanString(title, 150),
        message: Validator.cleanString(message, 400),
        entity_type: entityType || '',
        entity_id: entityId || '',
        is_read: 'false'
      });
    } catch (e) {
      return null;
    }
  },

  listForUser: function(currentUser, limit) {
    const all = DB.readAll('Notifications')
      .filter(function(n) { return n.user_id === currentUser.user_id; })
      .sort(function(a, b) {
        return (b.created_at || '').localeCompare(a.created_at || '');
      });
    return all.slice(0, limit || 30);
  },

  markAsRead: function(currentUser, notificationId) {
    if (notificationId === 'ALL') {
      const list = DB.readAll('Notifications').filter(function(n) {
        return n.user_id === currentUser.user_id && n.is_read !== 'true';
      });
      list.forEach(function(n) {
        DB.updateById('Notifications', n.notification_id, { is_read: 'true' });
      });
      return true;
    }
    const target = DB.findById('Notifications', notificationId);
    if (!target || target.user_id !== currentUser.user_id) {
      throw new Error('Notifikasi tidak ditemukan.');
    }
    return DB.updateById('Notifications', notificationId, { is_read: 'true' });
  },

  /**
   * Dapat dijalankan melalui time-driven trigger harian (mis. pukul 16:30 WIB).
   */
  sendDailyWorklogReminders: function() {
    const today = todayDateJakarta();
    const users = DB.readAll('Users').filter(function(u) {
      return u.account_status === 'Active' &&
        (u.role === ROLES.MEMBER || u.role === ROLES.INTERN || u.role === ROLES.TEAM_LEADER);
    });
    const worklogs = DB.readAll('Worklogs').filter(function(w) {
      return w.activity_date === today &&
        ['Submitted', 'Reviewed', 'Locked'].indexOf(w.submission_status) !== -1;
    });

    const submittedUserIds = {};
    worklogs.forEach(function(w) { submittedUserIds[w.user_id] = true; });

    let count = 0;
    users.forEach(function(u) {
      if (!submittedUserIds[u.user_id]) {
        NotificationService.notify(
          u.user_id,
          'reminder',
          'Pengingat Daily Worklog',
          'Anda belum mengirimkan Daily Worklog untuk tanggal ' + today + '. Mohon segera lengkapi sebelum jam kerja berakhir.',
          'Worklog',
          ''
        );
        count++;
      }
    });
    return count;
  }
};
