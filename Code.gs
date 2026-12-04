/**
 * Code.gs
 * Entry point Web App Google Apps Script & API Handler untuk google.script.run.
 */

function doGet(e) {
  SeedService.ensureInitialized();
  const template = HtmlService.createTemplateFromFile('Index');
  return template.evaluate()
    .setTitle('LEN HCS Project Hub')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function withErrorHandling(fn) {
  try {
    const result = fn();
    return makeResponse(true, 'OK', result);
  } catch (err) {
    return makeResponse(false, err && err.message ? err.message : String(err), null);
  }
}

/* ==================== AUTH API ==================== */

function apiGetAuthBootstrap(token) {
  return withErrorHandling(function() {
    return AuthService.getAuthBootstrap(token);
  });
}

function apiLoginByEmail(email) {
  return withErrorHandling(function() {
    return AuthService.loginByEmail(email);
  });
}

function apiLogout(token) {
  return withErrorHandling(function() {
    return AuthService.logout(token);
  });
}

/* ==================== DASHBOARD & BUNDLE ==================== */

function apiGetDashboardBundle(token) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ReportService.getDashboardBundle(user);
  });
}

/* ==================== USER & TEAM API ==================== */

function apiCreateUser(token, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return UserService.createUser(user, payload);
  });
}

function apiUpdateUser(token, userId, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return UserService.updateUser(user, userId, payload);
  });
}

function apiDeleteUser(token, userId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return UserService.deleteUser(user, userId);
  });
}

function apiCreateTeam(token, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return UserService.createTeam(user, payload);
  });
}

/* ==================== PROJECT API ==================== */

function apiCreateProject(token, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ProjectService.createProject(user, payload);
  });
}

function apiUpdateProject(token, projectId, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ProjectService.updateProject(user, projectId, payload);
  });
}

function apiAddProjectMember(token, projectId, userId, projectRole) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ProjectService.addProjectMember(user, projectId, userId, projectRole);
  });
}

function apiRemoveProjectMember(token, projectMemberId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ProjectService.removeProjectMember(user, projectMemberId);
  });
}

function apiAddMilestone(token, projectId, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ProjectService.addMilestone(user, projectId, payload);
  });
}

function apiUpdateMilestoneStatus(token, milestoneId, status) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ProjectService.updateMilestoneStatus(user, milestoneId, status);
  });
}

/* ==================== TASK API ==================== */

function apiCreateTask(token, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return TaskService.createTask(user, payload);
  });
}

function apiUpdateTask(token, taskId, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return TaskService.updateTask(user, taskId, payload);
  });
}

function apiDeleteTask(token, taskId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return TaskService.deleteTask(user, taskId);
  });
}

function apiAddTaskComment(token, taskId, content) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return TaskService.addComment(user, taskId, content);
  });
}

/* ==================== WORKLOG API ==================== */

function apiCreateWorklog(token, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return WorklogService.createWorklog(user, payload);
  });
}

function apiUpdateWorklog(token, worklogId, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return WorklogService.updateWorklog(user, worklogId, payload);
  });
}

function apiReviewWorklog(token, worklogId, decision, reviewNotes) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return WorklogService.reviewWorklog(user, worklogId, decision, reviewNotes);
  });
}

/* ==================== ISSUE / BLOCKER API ==================== */

function apiCreateIssue(token, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return IssueService.createIssue(user, payload);
  });
}

function apiUpdateIssue(token, issueId, payload) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return IssueService.updateIssue(user, issueId, payload);
  });
}

/* ==================== NOTIFICATION, REPORT & AUDIT API ==================== */

function apiMarkNotificationRead(token, notificationId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return NotificationService.markAsRead(user, notificationId);
  });
}

function apiGenerateReport(token, params) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ReportService.generateReport(user, params);
  });
}

function apiListAuditLogs(token, limit) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return AuditService.listLogs(user, limit);
  });
}

function apiGetDatabaseInfo(token) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    if (!PermissionService.isAdmin(user)) {
      throw new Error('Hanya Administrator yang dapat melihat info database.');
    }
    const ss = getAppSpreadsheet();
    return {
      spreadsheet_id: ss.getId(),
      spreadsheet_url: ss.getUrl(),
      spreadsheet_name: ss.getName()
    };
  });
}

function apiSaveCategories(token, categories) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return saveCategories(user, categories);
  });
}

/* ==================== CHAT API ==================== */

function apiListMessages(token, targetId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ChatService.listMessages(user, targetId);
  });
}

function apiSendMessage(token, targetId, content, replyToId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ChatService.sendMessage(user, targetId, content, replyToId);
  });
}

function apiForwardMessage(token, messageId, targetId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ChatService.forwardMessage(user, messageId, targetId);
  });
}

function apiDeleteMessage(token, messageId) {
  return withErrorHandling(function() {
    const user = AuthService.requireAuth(token);
    return ChatService.deleteMessage(user, messageId);
  });
}

function triggerDailyWorklogReminders() {
  return NotificationService.sendDailyWorklogReminders();
}
