/**
 * PermissionService.gs
 * Role-Based Access Control (RBAC) sesuai Section 3.6 Matriks Hak Akses.
 */

const PermissionService = {
  isAdmin: function(user) {
    return user && user.role === ROLES.ADMIN;
  },

  isManager: function(user) {
    return user && user.role === ROLES.MANAGER;
  },

  isTeamLeader: function(user) {
    return user && user.role === ROLES.TEAM_LEADER;
  },

  isMemberOrIntern: function(user) {
    return user && [ROLES.MEMBER, ROLES.INTERN, ROLES.PKL, ROLES.KP, ROLES.MAGANGHUB].indexOf(user.role) !== -1;
  },

  canManageUsers: function(user) {
    return this.isAdmin(user);
  },

  canViewUsers: function(user) {
    return Boolean(user);
  },

  canManageProjects: function(user) {
    return this.isAdmin(user) || this.isTeamLeader(user);
  },

  canCreateOrAssignTasks: function(user) {
    return this.isAdmin(user) || this.isTeamLeader(user);
  },

  canDeleteTasks: function(user) {
    return this.isAdmin(user) || this.isTeamLeader(user);
  },

  canUpdateTask: function(user, task) {
    if (!user || !task) return false;
    if (this.isAdmin(user) || this.isTeamLeader(user)) return true;
    if (this.isMemberOrIntern(user)) {
      return task.assignee_id === user.user_id;
    }
    return false;
  },

  canReviewWorklog: function(user) {
    return this.isAdmin(user) || this.isTeamLeader(user);
  },

  canViewWorklog: function(user, worklog) {
    if (!user || !worklog) return false;
    if (this.isAdmin(user) || this.isManager(user) || this.isTeamLeader(user)) return true;
    return worklog.user_id === user.user_id;
  },

  canEditWorklog: function(user, worklog) {
    if (!user || !worklog) return false;
    if (worklog.submission_status === 'Locked' && !this.isAdmin(user)) return false;
    if (this.isAdmin(user)) return true;
    if (worklog.user_id !== user.user_id) return false;
    return ['Draft', 'Submitted', 'Returned for Revision'].indexOf(worklog.submission_status) !== -1;
  },

  canManageIssues: function(user) {
    return this.isAdmin(user) || this.isTeamLeader(user);
  },

  canViewAudit: function(user) {
    return Boolean(user);
  },

  getUserProjectIds: function(userId) {
    const members = DB.readAll('ProjectMembers');
    return members
      .filter(function(m) { return m.user_id === userId; })
      .map(function(m) { return m.project_id; });
  },

  canAccessProject: function(user, projectId) {
    if (!user) return false;
    if (this.isAdmin(user) || this.isManager(user) || this.isTeamLeader(user)) return true;
    const project = DB.findById('Projects', projectId);
    if (project && project.manager_id === user.user_id) return true;
    const ids = this.getUserProjectIds(user.user_id);
    return ids.indexOf(projectId) !== -1;
  }
};
