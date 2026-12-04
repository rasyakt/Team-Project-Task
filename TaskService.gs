/**
 * TaskService.gs
 * Pengelolaan Task, Status, Checklist, Komentar, dan Deteksi Overdue.
 */

const TaskService = {
  isOverdue: function(task, today) {
    if (!task.due_date) return false;
    if (task.status === 'Done' || task.status === 'Cancelled') return false;
    return task.due_date < (today || todayDateJakarta());
  },

  listTasks: function(currentUser, filters) {
    const tasks = DB.readAll('Tasks');
    const projects = DB.readAll('Projects');
    const users = DB.readAll('Users');
    const comments = DB.readAll('Comments');
    const today = todayDateJakarta();

    const projMap = {};
    projects.forEach(function(p) { projMap[p.project_id] = p; });
    const userMap = {};
    users.forEach(function(u) { userMap[u.user_id] = u; });

    const accessibleProjectIds = PermissionService.isMemberOrIntern(currentUser)
      ? PermissionService.getUserProjectIds(currentUser.user_id)
      : null;

    let result = tasks.filter(function(t) {
      if (PermissionService.isMemberOrIntern(currentUser)) {
        if (t.assignee_id !== currentUser.user_id && accessibleProjectIds.indexOf(t.project_id) === -1) {
          return false;
        }
      }
      if (filters) {
        if (filters.project_id && t.project_id !== filters.project_id) return false;
        if (filters.assignee_id && t.assignee_id !== filters.assignee_id) return false;
        if (filters.status && t.status !== filters.status) return false;
        if (filters.priority && t.priority !== filters.priority) return false;
        if (filters.only_mine && t.assignee_id !== currentUser.user_id) return false;
      }
      return true;
    });

    return result.map(function(t) {
      const proj = projMap[t.project_id];
      const assignee = userMap[t.assignee_id];
      const reporter = userMap[t.reporter_id];
      const taskComments = comments.filter(function(c) { return c.task_id === t.task_id; }).map(function(c) {
        const cu = userMap[c.user_id];
        return Object.assign({}, c, {
          user_name: cu ? cu.full_name : 'Unknown',
          character_id: cu ? cu.character_id : 'char-dev-blue'
        });
      });

      let checklist = [];
      try {
        checklist = t.checklist_json ? JSON.parse(t.checklist_json) : [];
      } catch (e) { checklist = []; }

      return Object.assign({}, t, {
        progress: Number(t.progress || 0),
        estimated_hours: Number(t.estimated_hours || 0),
        actual_hours: Number(t.actual_hours || 0),
        project_name: proj ? proj.project_name : 'Unknown Project',
        project_code: proj ? proj.project_code : '',
        assignee_name: assignee ? assignee.full_name : 'Unassigned',
        assignee_character: assignee ? assignee.character_id : 'char-dev-blue',
        reporter_name: reporter ? reporter.full_name : '',
        is_overdue: TaskService.isOverdue(t, today),
        checklist: checklist,
        comments: taskComments
      });
    });
  },

  createTask: function(currentUser, payload) {
    if (!PermissionService.canCreateOrAssignTasks(currentUser)) {
      throw new Error('Hanya Team Leader atau Admin yang dapat membuat dan membagikan task.');
    }
    const err = Validator.validateTaskInput(payload, false);
    if (err) throw new Error(err);

    const project = DB.findById('Projects', payload.project_id);
    if (!project) throw new Error('Project tidak ditemukan.');

    const created = DB.insert('Tasks', {
      project_id: payload.project_id,
      title: Validator.cleanString(payload.title, 200),
      description: Validator.cleanString(payload.description, 2000),
      assignee_id: payload.assignee_id,
      reporter_id: currentUser.user_id,
      status: payload.status || 'To Do',
      priority: payload.priority || 'Medium',
      start_date: Validator.cleanString(payload.start_date, 20) || todayDateJakarta(),
      due_date: Validator.cleanString(payload.due_date, 20),
      progress: Validator.clampProgress(payload.progress || 0),
      estimated_hours: Number(payload.estimated_hours || 0),
      actual_hours: Number(payload.actual_hours || 0),
      work_result: Validator.cleanString(payload.work_result, 1000),
      checklist_json: JSON.stringify(Array.isArray(payload.checklist) ? payload.checklist : []),
      attachment_url: Validator.cleanString(payload.attachment_url, 500)
    });

    if (created.assignee_id && created.assignee_id !== currentUser.user_id) {
      NotificationService.notify(
        created.assignee_id,
        'task',
        'Task Baru Diberikan',
        currentUser.full_name + ' menugaskan task "' + created.title + '" kepada Anda.',
        'Task',
        created.task_id
      );
    }

    AuditService.log(currentUser, 'CREATE', 'Task', created.task_id, {
      title: created.title,
      assignee_id: created.assignee_id
    });
    return created;
  },

  updateTask: function(currentUser, taskId, payload) {
    const existing = DB.findById('Tasks', taskId);
    if (!existing) throw new Error('Task tidak ditemukan.');
    if (!PermissionService.canUpdateTask(currentUser, existing)) {
      throw new Error('Anda tidak memiliki izin mengubah task ini.');
    }

    const merged = Object.assign({}, existing, payload);
    const err = Validator.validateTaskInput(merged, true);
    if (err) throw new Error(err);

    const updates = {};
    const editableFields = ['title', 'description', 'status', 'priority', 'start_date', 'due_date', 'work_result', 'attachment_url'];
    editableFields.forEach(function(f) {
      if (payload[f] !== undefined) {
        updates[f] = Validator.cleanString(payload[f], 2000);
      }
    });

    if (PermissionService.canCreateOrAssignTasks(currentUser)) {
      if (payload.project_id !== undefined) updates.project_id = payload.project_id;
      if (payload.assignee_id !== undefined) updates.assignee_id = payload.assignee_id;
      if (payload.estimated_hours !== undefined) updates.estimated_hours = Number(payload.estimated_hours || 0);
    }

    if (payload.actual_hours !== undefined) updates.actual_hours = Number(payload.actual_hours || 0);
    if (payload.progress !== undefined) updates.progress = Validator.clampProgress(payload.progress);
    if (updates.status === 'Done' && (updates.progress === undefined || Number(updates.progress) < 100)) {
      updates.progress = 100;
    }
    if (payload.checklist !== undefined) {
      updates.checklist_json = JSON.stringify(Array.isArray(payload.checklist) ? payload.checklist : []);
    }

    const updated = DB.updateById('Tasks', taskId, updates);

    if (updates.status && updates.status !== existing.status) {
      AuditService.log(currentUser, 'STATUS_CHANGE', 'Task', taskId, {
        from: existing.status,
        to: updates.status
      });
      if (existing.reporter_id && existing.reporter_id !== currentUser.user_id) {
        NotificationService.notify(
          existing.reporter_id,
          'task',
          'Status Task Diperbarui',
          'Task "' + existing.title + '" berubah dari ' + existing.status + ' menjadi ' + updates.status + '.',
          'Task',
          taskId
        );
      }
    } else {
      AuditService.log(currentUser, 'UPDATE', 'Task', taskId, updates);
    }

    return updated;
  },

  deleteTask: function(currentUser, taskId) {
    if (!PermissionService.canDeleteTasks(currentUser)) {
      throw new Error('Anda tidak memiliki izin menghapus task.');
    }
    const existing = DB.findById('Tasks', taskId);
    if (!existing) throw new Error('Task tidak ditemukan.');
    DB.deleteById('Tasks', taskId);
    AuditService.log(currentUser, 'DELETE', 'Task', taskId, { title: existing.title });
    return true;
  },

  addComment: function(currentUser, taskId, content) {
    const task = DB.findById('Tasks', taskId);
    if (!task) throw new Error('Task tidak ditemukan.');
    if (!PermissionService.canAccessProject(currentUser, task.project_id) && task.assignee_id !== currentUser.user_id) {
      throw new Error('Anda tidak memiliki akses untuk berkomentar pada task ini.');
    }
    const clean = Validator.cleanString(content, 1000);
    if (!clean) throw new Error('Komentar tidak boleh kosong.');

    const comment = DB.insert('Comments', {
      task_id: taskId,
      user_id: currentUser.user_id,
      content: clean
    });
    if (task.assignee_id && task.assignee_id !== currentUser.user_id) {
      NotificationService.notify(
        task.assignee_id,
        'comment',
        'Komentar Baru pada Task',
        currentUser.full_name + ' mengomentari task "' + task.title + '".',
        'Task',
        taskId
      );
    }
    AuditService.log(currentUser, 'COMMENT', 'Task', taskId, { comment_id: comment.comment_id });
    return comment;
  }
};
