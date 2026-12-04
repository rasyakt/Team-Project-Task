/**
 * SeedService.gs
 * Inisialisasi otomatis struktur Google Sheets dan data contoh LEN HCS Project Hub.
 */

const SeedService = {
  ensureInitialized: function() {
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('HCS_INITIALIZED') === 'true') {
      return;
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (props.getProperty('HCS_INITIALIZED') === 'true') return;
      DB.ensureAllSheets();
      const users = DB.readAll('Users', true);
      if (users.length === 0) {
        this.seedDemoData();
      }
      props.setProperty('HCS_INITIALIZED', 'true');
    } finally {
      lock.releaseLock();
    }
  },

  seedDemoData: function() {
    DB.ensureAllSheets();
    const today = todayDateJakarta();
    const tomorrow = Utilities.formatDate(new Date(Date.now() + 86400000), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
    const nextWeek = Utilities.formatDate(new Date(Date.now() + 7 * 86400000), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
    const yesterday = Utilities.formatDate(new Date(Date.now() - 86400000), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');

    // 1. Teams
    const team1 = DB.insert('Teams', {
      team_name: 'HCS Software Engineering',
      description: 'Tim pengembangan sistem internal Human Capital Services PT Len Industri'
    });

    // 2. Users (mencakup seluruh 5 role)
    const uAdmin = DB.insert('Users', {
      full_name: 'Raka Pratama',
      email: 'admin.hcs@len.co.id',
      role: ROLES.ADMIN,
      team_id: team1.team_id,
      position: 'System Administrator',
      character_id: 'char-ops-rose',
      work_status: 'Online / Available',
      current_room: 'Project Room',
      account_status: 'Active'
    });
    const uManager = DB.insert('Users', {
      full_name: 'Dian Kusuma',
      email: 'manager.hcs@len.co.id',
      role: ROLES.MANAGER,
      team_id: team1.team_id,
      position: 'HCS Supervisor / Manager',
      character_id: 'char-ui-amber',
      work_status: 'In Meeting',
      current_room: 'Meeting Room',
      account_status: 'Active'
    });
    const uLead = DB.insert('Users', {
      full_name: 'Andi Wijaya',
      email: 'lead.hcs@len.co.id',
      role: ROLES.TEAM_LEADER,
      team_id: team1.team_id,
      position: 'Project Manager / Team Leader',
      character_id: 'char-lead-purple',
      work_status: 'Working',
      current_room: 'Project Room',
      account_status: 'Active'
    });
    const uDev = DB.insert('Users', {
      full_name: 'Sinta Lestari',
      email: 'sinta.dev@len.co.id',
      role: ROLES.MEMBER,
      team_id: team1.team_id,
      position: 'Software Engineer',
      character_id: 'char-qa-green',
      work_status: 'Working',
      current_room: 'Development Room',
      account_status: 'Active'
    });
    const uIntern = DB.insert('Users', {
      full_name: 'Rasya Syahreza',
      email: 'rasya.intern@len.co.id',
      role: ROLES.INTERN,
      team_id: team1.team_id,
      position: 'Fullstack Intern',
      character_id: 'char-dev-blue',
      work_status: 'Working',
      current_room: 'Development Room',
      account_status: 'Active',
      institution: 'Politeknik / Universitas Mitra',
      intern_start: yesterday,
      intern_end: nextWeek,
      supervisor_id: uLead.user_id
    });

    // Tambahkan juga email pemilik script jika berbeda
    try {
      const ownerEmail = Session.getEffectiveUser().getEmail();
      if (ownerEmail && ownerEmail !== uAdmin.email) {
        DB.insert('Users', {
          full_name: 'Workspace Owner (Admin)',
          email: ownerEmail.toLowerCase(),
          role: ROLES.ADMIN,
          team_id: team1.team_id,
          position: 'System Owner',
          character_id: 'char-lead-purple',
          work_status: 'Online / Available',
          current_room: 'Project Room',
          account_status: 'Active'
        });
      }
    } catch (e) {}

    DB.updateById('Teams', team1.team_id, { lead_id: uLead.user_id });

    // 3. Projects
    const p1 = DB.insert('Projects', {
      project_name: 'Internal HR Management System',
      project_code: 'HCS-HRIS-01',
      description: 'Modernisasi sistem pengelolaan data karyawan, absensi, dan evaluasi kinerja divisi HCS.',
      manager_id: uLead.user_id,
      start_date: yesterday,
      due_date: nextWeek,
      status: 'Active',
      priority: 'High',
      progress: 50
    });
    const p2 = DB.insert('Projects', {
      project_name: 'LEN HCS Project Hub',
      project_code: 'HCS-HUB-02',
      description: 'Platform terpusat Project Management, Task Tracking & Daily Worklog tim HCS.',
      manager_id: uLead.user_id,
      start_date: today,
      due_date: nextWeek,
      status: 'Active',
      priority: 'Critical',
      progress: 65
    });

    // 4. ProjectMembers
    [uLead.user_id, uDev.user_id, uIntern.user_id, uAdmin.user_id].forEach(function(uid) {
      DB.insert('ProjectMembers', {
        project_id: p1.project_id,
        user_id: uid,
        project_role: uid === uLead.user_id ? 'Project Manager' : 'Engineer',
        joined_at: today
      });
      DB.insert('ProjectMembers', {
        project_id: p2.project_id,
        user_id: uid,
        project_role: uid === uLead.user_id ? 'Project Manager' : 'Engineer',
        joined_at: today
      });
    });

    // 5. Milestones
    DB.insertBatch('Milestones', [
      { project_id: p1.project_id, title: 'Requirement Analysis & ERD', description: 'Finalisasi kebutuhan bisnis & struktur tabel', due_date: yesterday, status: 'Completed', order_index: 1 },
      { project_id: p1.project_id, title: 'Backend API & Auth', description: 'Implementasi endpoint inti dan RBAC', due_date: tomorrow, status: 'In Progress', order_index: 2 },
      { project_id: p1.project_id, title: 'Frontend Integration & UAT', description: 'Pengujian bersama tim HCS', due_date: nextWeek, status: 'Pending', order_index: 3 }
    ]);

    // 6. Tasks
    const t1 = DB.insert('Tasks', {
      project_id: p1.project_id,
      title: 'Implementasi Authentication API',
      description: 'Membangun endpoint login, validasi request, dan role guard.',
      assignee_id: uIntern.user_id,
      reporter_id: uLead.user_id,
      status: 'In Progress',
      priority: 'High',
      start_date: yesterday,
      due_date: tomorrow,
      progress: 75,
      estimated_hours: 8,
      actual_hours: 5,
      checklist_json: JSON.stringify([
        { text: 'Analisis struktur authentication', done: true },
        { text: 'Implementasi endpoint login', done: true },
        { text: 'Pengujian refresh token', done: false }
      ])
    });
    const t2 = DB.insert('Tasks', {
      project_id: p1.project_id,
      title: 'Desain UI Dashboard Karyawan',
      description: 'Membuat tampilan dark mode KPI cards dan tabel data pegawai.',
      assignee_id: uDev.user_id,
      reporter_id: uLead.user_id,
      status: 'Done',
      priority: 'Medium',
      start_date: yesterday,
      due_date: today,
      progress: 100,
      estimated_hours: 6,
      actual_hours: 6,
      work_result: 'Komponen KPI cards dan tabel responsif selesai dan sudah diuji.'
    });
    const t3 = DB.insert('Tasks', {
      project_id: p2.project_id,
      title: 'Integrasi Google Sheets Batch Service',
      description: 'Optimasi read/write dengan LockService dan CacheService.',
      assignee_id: uDev.user_id,
      reporter_id: uLead.user_id,
      status: 'In Review',
      priority: 'Critical',
      start_date: yesterday,
      due_date: yesterday, // sengaja overdue untuk demo
      progress: 90,
      estimated_hours: 5,
      actual_hours: 4.5
    });
    DB.insert('Tasks', {
      project_id: p2.project_id,
      title: 'Virtual Office Pixel Sprite',
      description: 'Membuat karakter pixel animasi idle, working, dan celebration.',
      assignee_id: uIntern.user_id,
      reporter_id: uLead.user_id,
      status: 'To Do',
      priority: 'Medium',
      start_date: today,
      due_date: nextWeek,
      progress: 20,
      estimated_hours: 4,
      actual_hours: 1
    });

    // 7. Worklogs
    DB.insert('Worklogs', {
      user_id: uIntern.user_id,
      project_id: p1.project_id,
      task_id: t1.task_id,
      activity_date: today,
      activity_title: 'Implementasi Endpoint Login & Validasi Request',
      activity_description: 'Melakukan analisis struktur authentication, mengimplementasikan endpoint login, mengembangkan validasi request, dan pengujian menggunakan Postman.',
      work_result: 'Endpoint login berhasil dibuat dan pengujian beberapa skenario berhasil.',
      progress_update: 75,
      duration_minutes: 300,
      blocker: 'Masih terdapat penyesuaian pada response API.',
      next_plan: 'Menyelesaikan refresh token dan pengujian integrasi dengan frontend.',
      submission_status: 'Submitted'
    });
    DB.insert('Worklogs', {
      user_id: uDev.user_id,
      project_id: p1.project_id,
      task_id: t2.task_id,
      activity_date: today,
      activity_title: 'Finalisasi UI Dashboard Karyawan',
      activity_description: 'Menyempurnakan responsive breakpoint desktop dan mobile serta dark mode contrast.',
      work_result: 'Halaman Dashboard Karyawan selesai 100%.',
      progress_update: 100,
      duration_minutes: 240,
      blocker: '',
      next_plan: 'Lanjut review integrasi DatabaseService.',
      submission_status: 'Reviewed',
      reviewed_by: uLead.user_id,
      review_notes: 'Hasil rapi dan sesuai standar desain.',
      reviewed_at: nowIsoJakarta()
    });

    // 8. Issues / Blockers
    DB.insert('Issues', {
      title: 'Penyesuaian Format Response API Auth',
      description: 'Frontend membutuhkan field role dan permissions langsung pada payload login.',
      project_id: p1.project_id,
      task_id: t1.task_id,
      reporter_id: uIntern.user_id,
      urgency: 'High',
      status: 'Investigating',
      resolver_id: uLead.user_id,
      resolution_notes: 'Sedang diselaraskan dengan kontrak API v1.'
    });

    // 9. Settings
    DB.insert('Settings', {
      setting_key: 'allow_quick_login',
      setting_value: 'true',
      description: 'Izinkan pemilihan akun demo saat berjalan dalam mode anonymous/testing'
    });

    AuditService.log(uAdmin, 'SEED', 'System', 'INIT', { message: 'Database & demo data initialized' });
  }
};
