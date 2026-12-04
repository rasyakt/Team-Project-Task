/**
 * WorklogService.gs
 * Pengelolaan Daily Worklog, Submission Status, dan Review Team Leader.
 */

const WorklogService = {
  listWorklogs: function(currentUser, filters) {
    const worklogs = DB.readAll('Worklogs');
    const projects = DB.readAll('Projects');
    const tasks = DB.readAll('Tasks');
    const users = DB.readAll('Users');

    const projMap = {};
    projects.forEach(function(p) { projMap[p.project_id] = p; });
    const taskMap = {};
    tasks.forEach(function(t) { taskMap[t.task_id] = t; });
    const userMap = {};
    users.forEach(function(u) { userMap[u.user_id] = u; });

    let filtered = worklogs.filter(function(w) {
      if (!PermissionService.canViewWorklog(currentUser, w)) return false;
      if (filters) {
        if (filters.user_id && w.user_id !== filters.user_id) return false;
        if (filters.project_id && w.project_id !== filters.project_id) return false;
        if (filters.activity_date && w.activity_date !== filters.activity_date) return false;
        if (filters.start_date && w.activity_date < filters.start_date) return false;
        if (filters.end_date && w.activity_date > filters.end_date) return false;
        if (filters.submission_status && w.submission_status !== filters.submission_status) return false;
      }
      return true;
    });

    filtered.sort(function(a, b) {
      const dateCmp = (b.activity_date || '').localeCompare(a.activity_date || '');
      if (dateCmp !== 0) return dateCmp;
      return (b.created_at || '').localeCompare(a.created_at || '');
    });

    return filtered.map(function(w) {
      const u = userMap[w.user_id];
      const p = projMap[w.project_id];
      const t = taskMap[w.task_id];
      const rev = userMap[w.reviewed_by];
      return Object.assign({}, w, {
        progress_update: Number(w.progress_update || 0),
        duration_minutes: Number(w.duration_minutes || 0),
        user_name: u ? u.full_name : 'Unknown',
        user_role: u ? u.role : '',
        character_id: u ? u.character_id : 'char-dev-blue',
        project_name: p ? p.project_name : '-',
        task_title: t ? t.title : '-',
        reviewer_name: rev ? rev.full_name : ''
      });
    });
  },

  createWorklog: function(currentUser, payload) {
    const err = Validator.validateWorklogInput(payload, false);
    if (err) throw new Error(err);

    const status = ['Draft', 'Submitted'].indexOf(payload.submission_status) !== -1
      ? payload.submission_status
      : 'Submitted';

    const created = DB.insert('Worklogs', {
      user_id: currentUser.user_id,
      project_id: Validator.cleanString(payload.project_id),
      task_id: Validator.cleanString(payload.task_id),
      activity_date: Validator.cleanString(payload.activity_date, 20) || todayDateJakarta(),
      activity_title: Validator.cleanString(payload.activity_title, 200),
      activity_description: Validator.cleanString(payload.activity_description, 3000),
      work_result: Validator.cleanString(payload.work_result, 2000),
      progress_update: Validator.clampProgress(payload.progress_update || 0),
      duration_minutes: Math.max(0, Number(payload.duration_minutes || 0)),
      blocker: Validator.cleanString(payload.blocker, 1000),
      next_plan: Validator.cleanString(payload.next_plan, 1000),
      attachment_url: Validator.cleanString(payload.attachment_url, 500),
      submission_status: status,
      reviewed_by: '',
      review_notes: '',
      reviewed_at: ''
    });

    // Sinkronkan progres ke task jika terhubung dan pengguna memiliki akses update
    if (created.task_id && payload.progress_update !== undefined) {
      const task = DB.findById('Tasks', created.task_id);
      if (task && PermissionService.canUpdateTask(currentUser, task)) {
        const nextProgress = Validator.clampProgress(payload.progress_update);
        const taskUpdates = { progress: nextProgress };
        if (nextProgress === 100 && created.work_result && task.status !== 'Done') {
          taskUpdates.status = 'In Review';
          taskUpdates.work_result = created.work_result;
        }
        DB.updateById('Tasks', task.task_id, taskUpdates);
      }
    }

    AuditService.log(currentUser, 'CREATE', 'Worklog', created.worklog_id, {
      activity_date: created.activity_date,
      status: status
    });
    return created;
  },

  updateWorklog: function(currentUser, worklogId, payload) {
    const existing = DB.findById('Worklogs', worklogId);
    if (!existing) throw new Error('Worklog tidak ditemukan.');
    if (!PermissionService.canEditWorklog(currentUser, existing)) {
      throw new Error('Worklog ini sudah dikunci atau Anda tidak memiliki izin mengubahnya.');
    }

    const err = Validator.validateWorklogInput(payload, true);
    if (err) throw new Error(err);

    const updates = {};
    ['project_id', 'task_id', 'activity_date', 'activity_title', 'activity_description', 'work_result', 'blocker', 'next_plan', 'attachment_url'].forEach(function(f) {
      if (payload[f] !== undefined) updates[f] = Validator.cleanString(payload[f], 3000);
    });
    if (payload.progress_update !== undefined) updates.progress_update = Validator.clampProgress(payload.progress_update);
    if (payload.duration_minutes !== undefined) updates.duration_minutes = Math.max(0, Number(payload.duration_minutes || 0));
    if (payload.submission_status && ['Draft', 'Submitted'].indexOf(payload.submission_status) !== -1) {
      updates.submission_status = payload.submission_status;
    }

    const updated = DB.updateById('Worklogs', worklogId, updates);
    AuditService.log(currentUser, 'UPDATE', 'Worklog', worklogId, updates);
    return updated;
  },

  reviewWorklog: function(currentUser, worklogId, decision, reviewNotes) {
    if (!PermissionService.canReviewWorklog(currentUser)) {
      throw new Error('Hanya Team Leader atau Admin yang dapat melakukan review worklog.');
    }
    const existing = DB.findById('Worklogs', worklogId);
    if (!existing) throw new Error('Worklog tidak ditemukan.');

    if (['Reviewed', 'Returned for Revision', 'Locked'].indexOf(decision) === -1) {
      throw new Error('Status review tidak valid.');
    }

    const updated = DB.updateById('Worklogs', worklogId, {
      submission_status: decision,
      reviewed_by: currentUser.user_id,
      review_notes: Validator.cleanString(reviewNotes, 1000),
      reviewed_at: nowIsoJakarta()
    });

    NotificationService.notify(
      existing.user_id,
      'worklog',
      decision === 'Returned for Revision' ? 'Worklog Perlu Revisi' : 'Worklog Direview',
      'Worklog "' + existing.activity_title + '" (' + existing.activity_date + ') berstatus ' + decision +
      (reviewNotes ? ': ' + reviewNotes : '.'),
      'Worklog',
      worklogId
    );

    AuditService.log(currentUser, 'REVIEW', 'Worklog', worklogId, { decision: decision });
    return updated;
  },

  getDailySubmissionSummary: function(currentUser, dateStr) {
    const targetDate = dateStr || todayDateJakarta();
    const users = DB.readAll('Users').filter(function(u) {
      return u.account_status === 'Active';
    });
    const worklogs = DB.readAll('Worklogs').filter(function(w) {
      return w.activity_date === targetDate;
    });

    const userWorklogs = {};
    worklogs.forEach(function(w) {
      if (!userWorklogs[w.user_id]) userWorklogs[w.user_id] = [];
      userWorklogs[w.user_id].push(w);
    });

    return users.map(function(u) {
      const list = userWorklogs[u.user_id] || [];
      let status = 'Not Submitted';
      if (list.length > 0) {
        const statuses = list.map(function(x) { return x.submission_status; });
        if (statuses.indexOf('Locked') !== -1) status = 'Locked';
        else if (statuses.indexOf('Reviewed') !== -1) status = 'Reviewed';
        else if (statuses.indexOf('Returned for Revision') !== -1) status = 'Returned for Revision';
        else if (statuses.indexOf('Submitted') !== -1) status = 'Submitted';
        else status = 'Draft';
      }
      return {
        user_id: u.user_id,
        full_name: u.full_name,
        role: u.role,
        position: u.position,
        character_id: u.character_id,
        count: list.length,
        status: status,
        latest_title: list.length > 0 ? list[list.length - 1].activity_title : ''
      };
    });
  }
};
