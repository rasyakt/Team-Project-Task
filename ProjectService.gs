/**
 * ProjectService.gs
 * Pengelolaan Project, Project Members, dan Milestones.
 */

const ProjectService = {
  listProjects: function(currentUser) {
    const projects = DB.readAll('Projects');
    const members = DB.readAll('ProjectMembers');
    const tasks = DB.readAll('Tasks');
    const users = DB.readAll('Users');
    const milestones = DB.readAll('Milestones');

    const userMap = {};
    users.forEach(function(u) { userMap[u.user_id] = u; });

    let visibleProjects = projects;
    if (PermissionService.isMemberOrIntern(currentUser)) {
      const joinedIds = PermissionService.getUserProjectIds(currentUser.user_id);
      visibleProjects = projects.filter(function(p) {
        return p.manager_id === currentUser.user_id || joinedIds.indexOf(p.project_id) !== -1;
      });
    }

    return visibleProjects.map(function(p) {
      const projMembers = members.filter(function(m) { return m.project_id === p.project_id; });
      const projTasks = tasks.filter(function(t) { return t.project_id === p.project_id && t.status !== 'Cancelled'; });
      const completedTasks = projTasks.filter(function(t) { return t.status === 'Done'; }).length;
      const computedProgress = projTasks.length > 0
        ? Math.round((completedTasks / projTasks.length) * 100)
        : Number(p.progress || 0);

      const manager = userMap[p.manager_id];
      const projMilestones = milestones
        .filter(function(m) { return m.project_id === p.project_id; })
        .sort(function(a, b) { return Number(a.order_index || 0) - Number(b.order_index || 0); });

      return Object.assign({}, p, {
        progress: computedProgress,
        manager_name: manager ? manager.full_name : 'Belum ditentukan',
        member_count: projMembers.length,
        total_tasks: projTasks.length,
        completed_tasks: completedTasks,
        remaining_tasks: projTasks.length - completedTasks,
        members: projMembers.map(function(m) {
          const u = userMap[m.user_id] || {};
          return Object.assign({}, m, {
            full_name: u.full_name || '',
            email: u.email || '',
            position: u.position || '',
            role: u.role || '',
            character_id: u.character_id || 'char-dev-blue'
          });
        }),
        milestones: projMilestones
      });
    });
  },

  createProject: function(currentUser, payload) {
    if (!PermissionService.canManageProjects(currentUser)) {
      throw new Error('Anda tidak memiliki izin membuat project.');
    }
    const err = Validator.validateProjectInput(payload, false);
    if (err) throw new Error(err);

    const project = DB.insert('Projects', {
      project_name: Validator.cleanString(payload.project_name, 150),
      project_code: Validator.cleanString(payload.project_code, 30) || ('HCS-' + Math.floor(100 + Math.random() * 900)),
      description: Validator.cleanString(payload.description, 1000),
      manager_id: payload.manager_id || currentUser.user_id,
      start_date: Validator.cleanString(payload.start_date, 20) || todayDateJakarta(),
      due_date: Validator.cleanString(payload.due_date, 20),
      status: payload.status || 'Active',
      priority: payload.priority || 'Medium',
      progress: 0
    });

    // Otomatis tambahkan manager & pembuat ke ProjectMembers
    const memberIds = Array.isArray(payload.member_ids) ? payload.member_ids.slice() : [];
    if (memberIds.indexOf(project.manager_id) === -1) memberIds.push(project.manager_id);
    if (memberIds.indexOf(currentUser.user_id) === -1) memberIds.push(currentUser.user_id);

    const memberRecords = memberIds.map(function(uid) {
      return {
        project_id: project.project_id,
        user_id: uid,
        project_role: uid === project.manager_id ? 'Project Manager' : 'Contributor',
        joined_at: todayDateJakarta()
      };
    });
    DB.insertBatch('ProjectMembers', memberRecords);

    AuditService.log(currentUser, 'CREATE', 'Project', project.project_id, { project_name: project.project_name });
    return project;
  },

  updateProject: function(currentUser, projectId, payload) {
    if (!PermissionService.canManageProjects(currentUser)) {
      throw new Error('Anda tidak memiliki izin mengubah project.');
    }
    const existing = DB.findById('Projects', projectId);
    if (!existing) throw new Error('Project tidak ditemukan.');

    const err = Validator.validateProjectInput(payload, true);
    if (err) throw new Error(err);

    const updates = {};
    ['project_name', 'project_code', 'description', 'manager_id', 'start_date', 'due_date', 'status', 'priority'].forEach(function(f) {
      if (payload[f] !== undefined) updates[f] = Validator.cleanString(payload[f], 1000);
    });
    if (payload.progress !== undefined) {
      updates.progress = Validator.clampProgress(payload.progress);
    }

    const updated = DB.updateById('Projects', projectId, updates);
    AuditService.log(currentUser, 'UPDATE', 'Project', projectId, updates);
    return updated;
  },

  addProjectMember: function(currentUser, projectId, userId, projectRole) {
    if (!PermissionService.canManageProjects(currentUser)) {
      throw new Error('Anda tidak memiliki izin menambahkan anggota project.');
    }
    const existing = DB.readAll('ProjectMembers').filter(function(m) {
      return m.project_id === projectId && m.user_id === userId;
    });
    if (existing.length > 0) throw new Error('Anggota sudah tergabung dalam project ini.');

    const created = DB.insert('ProjectMembers', {
      project_id: projectId,
      user_id: userId,
      project_role: Validator.cleanString(projectRole, 60) || 'Contributor',
      joined_at: todayDateJakarta()
    });
    const proj = DB.findById('Projects', projectId);
    NotificationService.notify(
      userId,
      'project',
      'Ditambahkan ke Project',
      'Anda ditambahkan ke project "' + (proj ? proj.project_name : '') + '".',
      'Project',
      projectId
    );
    AuditService.log(currentUser, 'ADD_MEMBER', 'Project', projectId, { user_id: userId });
    return created;
  },

  removeProjectMember: function(currentUser, projectMemberId) {
    if (!PermissionService.canManageProjects(currentUser)) {
      throw new Error('Anda tidak memiliki izin menghapus anggota project.');
    }
    const ok = DB.deleteById('ProjectMembers', projectMemberId);
    if (!ok) throw new Error('Data anggota project tidak ditemukan.');
    AuditService.log(currentUser, 'REMOVE_MEMBER', 'ProjectMember', projectMemberId, {});
    return true;
  },

  addMilestone: function(currentUser, projectId, payload) {
    if (!PermissionService.canManageProjects(currentUser)) {
      throw new Error('Anda tidak memiliki izin mengelola milestone.');
    }
    const title = Validator.cleanString(payload.title, 150);
    if (!title) throw new Error('Judul milestone wajib diisi.');

    const existing = DB.readAll('Milestones').filter(function(m) { return m.project_id === projectId; });
    const created = DB.insert('Milestones', {
      project_id: projectId,
      title: title,
      description: Validator.cleanString(payload.description, 500),
      due_date: Validator.cleanString(payload.due_date, 20),
      status: payload.status || 'Pending',
      order_index: payload.order_index || (existing.length + 1)
    });
    AuditService.log(currentUser, 'CREATE', 'Milestone', created.milestone_id, { project_id: projectId, title: title });
    return created;
  },

  updateMilestoneStatus: function(currentUser, milestoneId, status) {
    if (!PermissionService.canManageProjects(currentUser)) {
      throw new Error('Anda tidak memiliki izin mengubah status milestone.');
    }
    const updated = DB.updateById('Milestones', milestoneId, { status: status });
    if (!updated) throw new Error('Milestone tidak ditemukan.');
    if (status === 'Completed') {
      const proj = DB.findById('Projects', updated.project_id);
      if (proj && proj.manager_id) {
        NotificationService.notify(
          proj.manager_id,
          'milestone',
          'Milestone Tercapai',
          'Milestone "' + updated.title + '" pada project "' + proj.project_name + '" telah selesai.',
          'Project',
          proj.project_id
        );
      }
    }
    AuditService.log(currentUser, 'UPDATE', 'Milestone', milestoneId, { status: status });
    return updated;
  }
};
