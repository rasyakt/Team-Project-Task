/**
 * AuditService.gs
 * Pencatatan Audit Trail ke sheet AuditLogs.
 */

const AuditService = {
  log: function(user, action, entityType, entityId, details) {
    try {
      DB.insert('AuditLogs', {
        user_id: user ? user.user_id : 'SYSTEM',
        user_email: user ? user.email : 'system@internal',
        action: action,
        entity_type: entityType,
        entity_id: entityId || '',
        details: typeof details === 'string' ? details : JSON.stringify(details || {})
      });
    } catch (e) {
      // Jangan menggagalkan operasi utama jika audit log gagal
      console.error('AuditService.log error:', e);
    }
  },

  listLogs: function(currentUser, limit) {
    if (!PermissionService.canViewAudit(currentUser)) {
      throw new Error('Anda tidak memiliki izin untuk melihat Audit Log.');
    }
    let logs = DB.readAll('AuditLogs');
    if (currentUser.role === ROLES.MEMBER || currentUser.role === ROLES.INTERN) {
      logs = logs.filter(function(l) { return l.user_id === currentUser.user_id; });
    }
    logs.sort(function(a, b) {
      return (b.created_at || '').localeCompare(a.created_at || '');
    });
    return logs.slice(0, limit || 100);
  }
};
