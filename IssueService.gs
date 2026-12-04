/**
 * IssueService.gs
 * Pengelolaan Issue & Blocker Management.
 */

const IssueService = {
  listIssues: function(currentUser, filters) {
    const issues = DB.readAll('Issues');
    const projects = DB.readAll('Projects');
    const tasks = DB.readAll('Tasks');
    const users = DB.readAll('Users');

    const projMap = {};
    projects.forEach(function(p) { projMap[p.project_id] = p; });
    const taskMap = {};
    tasks.forEach(function(t) { taskMap[t.task_id] = t; });
    const userMap = {};
    users.forEach(function(u) { userMap[u.user_id] = u; });

    let filtered = issues.filter(function(i) {
      if (PermissionService.isMemberOrIntern(currentUser)) {
        if (!PermissionService.canAccessProject(currentUser, i.project_id) && i.reporter_id !== currentUser.user_id) {
          return false;
        }
      }
      if (filters) {
        if (filters.project_id && i.project_id !== filters.project_id) return false;
        if (filters.status && i.status !== filters.status) return false;
        if (filters.urgency && i.urgency !== filters.urgency) return false;
      }
      return true;
    });

    filtered.sort(function(a, b) {
      return (b.created_at || '').localeCompare(a.created_at || '');
    });

    return filtered.map(function(i) {
      const p = projMap[i.project_id];
      const t = taskMap[i.task_id];
      const rep = userMap[i.reporter_id];
      const res = userMap[i.resolver_id];
      return Object.assign({}, i, {
        project_name: p ? p.project_name : '-',
        task_title: t ? t.title : '-',
        reporter_name: rep ? rep.full_name : 'Unknown',
        resolver_name: res ? res.full_name : 'Belum ditugaskan'
      });
    });
  },

  createIssue: function(currentUser, payload) {
    const err = Validator.validateIssueInput(payload, false);
    if (err) throw new Error(err);

    const created = DB.insert('Issues', {
      title: Validator.cleanString(payload.title, 200),
      description: Validator.cleanString(payload.description, 2000),
      project_id: payload.project_id,
      task_id: Validator.cleanString(payload.task_id),
      reporter_id: currentUser.user_id,
      urgency: payload.urgency || 'Medium',
      status: 'Open',
      resolver_id: Validator.cleanString(payload.resolver_id),
      resolution_notes: ''
    });

    // Notifikasi ke Project Manager
    const proj = DB.findById('Projects', created.project_id);
    if (proj && proj.manager_id && proj.manager_id !== currentUser.user_id) {
      NotificationService.notify(
        proj.manager_id,
        'blocker',
        'Blocker Baru Dilaporkan',
        currentUser.full_name + ' melaporkan blocker "' + created.title + '" (' + created.urgency + ').',
        'Issue',
        created.issue_id
      );
    }

    AuditService.log(currentUser, 'CREATE', 'Issue', created.issue_id, { title: created.title, urgency: created.urgency });
    return created;
  },

  updateIssue: function(currentUser, issueId, payload) {
    const existing = DB.findById('Issues', issueId);
    if (!existing) throw new Error('Issue tidak ditemukan.');

    const canManage = PermissionService.canManageIssues(currentUser);
    const isOwner = existing.reporter_id === currentUser.user_id || existing.resolver_id === currentUser.user_id;
    if (!canManage && !isOwner) {
      throw new Error('Anda tidak memiliki izin memperbarui issue ini.');
    }

    const err = Validator.validateIssueInput(payload, true);
    if (err) throw new Error(err);

    const updates = {};
    ['title', 'description', 'urgency', 'status', 'resolution_notes'].forEach(function(f) {
      if (payload[f] !== undefined) updates[f] = Validator.cleanString(payload[f], 2000);
    });
    if (canManage && payload.resolver_id !== undefined) {
      updates.resolver_id = Validator.cleanString(payload.resolver_id);
    }

    const updated = DB.updateById('Issues', issueId, updates);
    AuditService.log(currentUser, 'UPDATE', 'Issue', issueId, updates);
    return updated;
  }
};
