/**
 * ReportService.gs
 * Dashboard KPI, Team Monitoring Snapshot, dan Laporan Analytics.
 */

const ReportService = {
  getDashboardBundle: function(currentUser) {
    const today = todayDateJakarta();
    const projects = ProjectService.listProjects(currentUser);
    const tasks = TaskService.listTasks(currentUser, {});
    const users = UserService.listUsers(currentUser);
    const worklogs = WorklogService.listWorklogs(currentUser, {});
    const issues = IssueService.listIssues(currentUser, {});
    const notifications = NotificationService.listForUser(currentUser, 20);
    const dailySummary = WorklogService.getDailySubmissionSummary(currentUser, today);

    const activeProjects = projects.filter(function(p) { return p.status === 'Active'; });
    const applicableTasks = tasks.filter(function(t) { return t.status !== 'Cancelled'; });
    const completedTasks = applicableTasks.filter(function(t) { return t.status === 'Done'; });
    const inProgressTasks = applicableTasks.filter(function(t) { return t.status === 'In Progress'; });
    const overdueTasks = applicableTasks.filter(function(t) { return t.is_overdue; });
    const blockedTasks = applicableTasks.filter(function(t) { return t.status === 'Blocked'; });

    const activeMembers = users.filter(function(u) { return u.account_status === 'Active'; });
    const submittedTodayCount = dailySummary.filter(function(d) {
      return ['Submitted', 'Reviewed', 'Locked'].indexOf(d.status) !== -1;
    }).length;
    const dailySubmissionRate = activeMembers.length > 0
      ? Math.round((submittedTodayCount / activeMembers.length) * 100)
      : 0;

    const activeBlockers = issues.filter(function(i) {
      return i.status !== 'Resolved' && i.status !== 'Closed';
    });

    const upcomingDeadlines = applicableTasks
      .filter(function(t) { return t.due_date && t.status !== 'Done'; })
      .sort(function(a, b) { return a.due_date.localeCompare(b.due_date); })
      .slice(0, 8);

    const recentLogs = DB.readAll('AuditLogs')
      .sort(function(a, b) { return (b.created_at || '').localeCompare(a.created_at || ''); })
      .slice(0, 10);

    // Team monitoring snapshot (untuk Team Workspace & Virtual Office)
    const teamSnapshot = activeMembers.map(function(u) {
      const userTasks = applicableTasks.filter(function(t) { return t.assignee_id === u.user_id && t.status !== 'Done'; });
      const activeTask = userTasks.filter(function(t) { return t.status === 'In Progress'; })[0] || userTasks[0] || null;
      const userWorklogs = worklogs.filter(function(w) { return w.user_id === u.user_id; });
      const latestWorklog = userWorklogs[0] || null;
      const todaySub = dailySummary.filter(function(d) { return d.user_id === u.user_id; })[0];

      return {
        user_id: u.user_id,
        full_name: u.full_name,
        role: u.role,
        position: u.position,
        character_id: u.character_id || 'char-dev-blue',
        work_status: u.work_status || 'Online / Available',
        current_room: u.current_room || 'Development Room',
        active_project: activeTask ? activeTask.project_name : '-',
        current_task: activeTask ? activeTask.title : 'Belum ada task aktif',
        current_task_progress: activeTask ? activeTask.progress : 0,
        active_task_count: userTasks.length,
        overdue_task_count: userTasks.filter(function(t) { return t.is_overdue; }).length,
        high_priority_count: userTasks.filter(function(t) { return t.priority === 'Critical' || t.priority === 'High'; }).length,
        latest_worklog: latestWorklog,
        daily_worklog_status: todaySub ? todaySub.status : 'Not Submitted'
      };
    });

    return {
      today: today,
      categories: getCategories(),
      kpis: {
        totalProjects: projects.length,
        activeProjects: activeProjects.length,
        totalTasks: applicableTasks.length,
        completedTasks: completedTasks.length,
        inProgressTasks: inProgressTasks.length,
        overdueTasks: overdueTasks.length,
        blockedTasks: blockedTasks.length,
        taskCompletionRate: applicableTasks.length > 0 ? Math.round((completedTasks.length / applicableTasks.length) * 100) : 0,
        activeMembers: activeMembers.length,
        submittedTodayCount: submittedTodayCount,
        dailySubmissionRate: dailySubmissionRate,
        activeBlockersCount: activeBlockers.length
      },
      projects: projects,
      tasks: tasks,
      users: users,
      worklogs: worklogs.slice(0, 60),
      issues: issues,
      notifications: notifications.slice(0, 15),
      dailySummary: dailySummary,
      upcomingDeadlines: upcomingDeadlines,
      activeBlockers: activeBlockers,
      recentActivities: recentLogs,
      teamSnapshot: teamSnapshot
    };
  },

  generateReport: function(currentUser, params) {
    const type = (params && params.report_type) || 'Project Progress Report';
    const startDate = params && params.start_date ? params.start_date : '';
    const endDate = params && params.end_date ? params.end_date : '';
    const projectId = params && params.project_id ? params.project_id : '';
    const userId = params && params.user_id ? params.user_id : '';

    const projects = ProjectService.listProjects(currentUser).filter(function(p) {
      return !projectId || p.project_id === projectId;
    });
    const tasks = TaskService.listTasks(currentUser, {
      project_id: projectId || undefined,
      assignee_id: userId || undefined
    });
    const worklogs = WorklogService.listWorklogs(currentUser, {
      project_id: projectId || undefined,
      user_id: userId || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined
    });
    const issues = IssueService.listIssues(currentUser, {
      project_id: projectId || undefined
    });
    const users = UserService.listUsers(currentUser).filter(function(u) {
      return u.account_status === 'Active' && (!userId || u.user_id === userId);
    });

    let columns = [];
    let rows = [];

    if (type === 'Project Progress Report') {
      columns = ['Kode', 'Nama Project', 'PM', 'Status', 'Prioritas', 'Total Task', 'Selesai', 'Progress (%)', 'Deadline'];
      rows = projects.map(function(p) {
        return [p.project_code, p.project_name, p.manager_name, p.status, p.priority, p.total_tasks, p.completed_tasks, p.progress + '%', p.due_date || '-'];
      });
    } else if (type === 'Task Completion Report' || type === 'Overdue Task Report') {
      const list = type === 'Overdue Task Report' ? tasks.filter(function(t) { return t.is_overdue; }) : tasks;
      columns = ['Judul Task', 'Project', 'Assignee', 'Status', 'Prioritas', 'Progress', 'Deadline', 'Overdue'];
      rows = list.map(function(t) {
        return [t.title, t.project_name, t.assignee_name, t.status, t.priority, t.progress + '%', t.due_date || '-', t.is_overdue ? 'Ya' : 'Tidak'];
      });
    } else if (type === 'Team Workload Report') {
      columns = ['Nama Anggota', 'Role', 'Posisi', 'Task Aktif', 'Prioritas Tinggi', 'Overdue', 'Status Kerja'];
      rows = users.map(function(u) {
        const ut = tasks.filter(function(t) { return t.assignee_id === u.user_id && t.status !== 'Done' && t.status !== 'Cancelled'; });
        return [
          u.full_name,
          u.role,
          u.position,
          ut.length,
          ut.filter(function(t) { return t.priority === 'High' || t.priority === 'Critical'; }).length,
          ut.filter(function(t) { return t.is_overdue; }).length,
          u.work_status
        ];
      });
    } else if (type === 'Blocker & Issue Report') {
      columns = ['Judul Kendala', 'Project', 'Pelapor', 'Urgensi', 'Status', 'Resolver', 'Tanggal'];
      rows = issues.map(function(i) {
        return [i.title, i.project_name, i.reporter_name, i.urgency, i.status, i.resolver_name, (i.created_at || '').substring(0, 10)];
      });
    } else {
      // Daily / Weekly / Monthly Activity & Worklog Submission Report
      columns = ['Tanggal', 'Anggota', 'Project', 'Task', 'Aktivitas', 'Hasil', 'Progress', 'Status'];
      rows = worklogs.map(function(w) {
        return [w.activity_date, w.user_name, w.project_name, w.task_title, w.activity_title, w.work_result, w.progress_update + '%', w.submission_status];
      });
    }

    return {
      report_type: type,
      generated_at: nowIsoJakarta(),
      columns: columns,
      rows: rows
    };
  }
};
