/**
 * SeedService.gs
 * Inisialisasi otomatis struktur Google Sheets dan data Team Project (9 Anggota + Imam sebagai PM).
 */

const SeedService = {
  SEED_VERSION: 'v2_team_project_9',

  ensureInitialized: function() {
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('HCS_SEED_VERSION') === this.SEED_VERSION) {
      return;
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (props.getProperty('HCS_SEED_VERSION') === this.SEED_VERSION) return;
      DB.ensureAllSheets();
      this.resetAndSeedDemoData();
      props.setProperty('HCS_INITIALIZED', 'true');
      props.setProperty('HCS_SEED_VERSION', this.SEED_VERSION);
    } finally {
      lock.releaseLock();
    }
  },

  resetAndSeedDemoData: function() {
    ['Teams', 'Users', 'Projects', 'ProjectMembers', 'Milestones', 'Tasks', 'Worklogs', 'Comments', 'Issues', 'Notifications', 'Settings'].forEach(function(name) {
      DB.clearSheetData(name);
    });
    this.seedDemoData();
  },

  seedDemoData: function() {
    DB.ensureAllSheets();
    const today = todayDateJakarta();
    const tomorrow = Utilities.formatDate(new Date(Date.now() + 86400000), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
    const nextWeek = Utilities.formatDate(new Date(Date.now() + 7 * 86400000), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
    const yesterday = Utilities.formatDate(new Date(Date.now() - 86400000), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');

    // 1. Team Project HCS
    const teamProject = DB.insert('Teams', {
      team_name: 'HCS Team Project',
      description: 'Tim pengembangan aplikasi internal Human Capital Services PT Len Industri (9 Anggota)'
    });

    // 2. Roster 9 Anggota Team Project (Imam sebagai Project Manager)
    const uImam = DB.insert('Users', {
      full_name: 'Imam',
      email: 'imam@len.co.id',
      role: ROLES.TEAM_LEADER,
      team_id: teamProject.team_id,
      position: 'Project Manager',
      character_id: 'char-lead-purple',
      work_status: 'Working',
      current_room: 'Project Room',
      account_status: 'Active'
    });

    const membersSpec = [
      { full_name: 'Farhan', email: 'farhan@len.co.id', char: 'char-dev-blue', status: 'Working', room: 'Development Room' },
      { full_name: 'Jihad Akbar', email: 'jihad.akbar@len.co.id', char: 'char-qa-green', status: 'Working', room: 'Development Room' },
      { full_name: 'Inka Aqila', email: 'inka.aqila@len.co.id', char: 'char-ui-amber', status: 'In Meeting', room: 'Project Room' },
      { full_name: 'Zidny', email: 'zidny@len.co.id', char: 'char-ops-rose', status: 'Working', room: 'Testing Room' },
      { full_name: 'Rasya Syahreza', email: 'rasya.syahreza@len.co.id', char: 'char-dev-blue', status: 'Working', room: 'Development Room' },
      { full_name: 'Al Azka', email: 'al.azka@len.co.id', char: 'char-intern-cyan', status: 'Online / Available', room: 'Development Room' },
      { full_name: 'Rifky', email: 'rifky@len.co.id', char: 'char-qa-green', status: 'Working', room: 'Testing Room' },
      { full_name: 'Syifa', email: 'syifa@len.co.id', char: 'char-ui-amber', status: 'Online / Available', room: 'Meeting Room' }
    ];

    const memberUsers = membersSpec.map(function(m) {
      return DB.insert('Users', {
        full_name: m.full_name,
        email: m.email,
        role: ROLES.MEMBER,
        team_id: teamProject.team_id,
        position: 'Team Project',
        character_id: m.char,
        work_status: m.status,
        current_room: m.room,
        account_status: 'Active'
      });
    });

    const allTeamUsers = [uImam].concat(memberUsers);
    DB.updateById('Teams', teamProject.team_id, { lead_id: uImam.user_id });

    // Tambahkan akun pemilik script sebagai Admin sistem (fallback ke admin.hcs@len.co.id jika kosong)
    let hasAdmin = false;
    try {
      const ownerEmail = Session.getEffectiveUser().getEmail();
      if (ownerEmail) {
        const cleanOwner = ownerEmail.toLowerCase();
        const exists = allTeamUsers.some(function(u) { return u.email === cleanOwner; });
        if (!exists) {
          DB.insert('Users', {
            full_name: 'System Admin',
            email: cleanOwner,
            role: ROLES.ADMIN,
            team_id: teamProject.team_id,
            position: 'Administrator',
            character_id: 'char-ops-rose',
            work_status: 'Online / Available',
            current_room: 'Project Room',
            account_status: 'Active'
          });
          hasAdmin = true;
        }
      }
    } catch (e) {}

    if (!hasAdmin) {
      DB.insert('Users', {
        full_name: 'System Admin',
        email: 'admin.hcs@len.co.id',
        role: ROLES.ADMIN,
        team_id: teamProject.team_id,
        position: 'Administrator',
        character_id: 'char-ops-rose',
        work_status: 'Online / Available',
        current_room: 'Project Room',
        account_status: 'Active'
      });
    }

    // 3. Projects
    const p1 = DB.insert('Projects', {
      project_name: 'LEN HCS Project Hub',
      project_code: 'HCS-HUB-01',
      description: 'Platform terpusat Project Management, Task Tracking & Daily Worklog Team Project HCS.',
      manager_id: uImam.user_id,
      start_date: yesterday,
      due_date: nextWeek,
      status: 'Active',
      priority: 'Critical',
      progress: 55
    });
    const p2 = DB.insert('Projects', {
      project_name: 'Internal HR Management System',
      project_code: 'HCS-HRIS-02',
      description: 'Modernisasi sistem pengelolaan data karyawan, absensi, dan evaluasi kinerja divisi HCS.',
      manager_id: uImam.user_id,
      start_date: today,
      due_date: nextWeek,
      status: 'Active',
      priority: 'High',
      progress: 35
    });

    // 4. ProjectMembers (seluruh 9 anggota tergabung)
    const pmBatch = [];
    [p1, p2].forEach(function(proj) {
      allTeamUsers.forEach(function(u) {
        pmBatch.push({
          project_id: proj.project_id,
          user_id: u.user_id,
          project_role: u.user_id === uImam.user_id ? 'Project Manager' : 'Team Project',
          joined_at: today
        });
      });
    });
    DB.insertBatch('ProjectMembers', pmBatch);

    // 5. Milestones
    DB.insertBatch('Milestones', [
      { project_id: p1.project_id, title: 'Requirement & System Design', description: 'Finalisasi SRS dan ERD', due_date: yesterday, status: 'Completed', order_index: 1 },
      { project_id: p1.project_id, title: 'Core Backend & RBAC', description: 'Implementasi Google Sheets DB & layanan inti', due_date: tomorrow, status: 'In Progress', order_index: 2 },
      { project_id: p1.project_id, title: 'UI/UX & UAT Team Project', description: 'Pengujian bersama 9 anggota tim', due_date: nextWeek, status: 'Pending', order_index: 3 }
    ]);

    // 6. Sample Tasks terdistribusi ke anggota Team Project
    const uFarhan = memberUsers[0];
    const uJihad = memberUsers[1];
    const uInka = memberUsers[2];
    const uZidny = memberUsers[3];
    const uRasya = memberUsers[4];

    const t1 = DB.insert('Tasks', {
      project_id: p1.project_id,
      title: 'Implementasi Authentication & RBAC',
      description: 'Membangun sistem autentikasi dan pembatasan akses role.',
      assignee_id: uRasya.user_id,
      reporter_id: uImam.user_id,
      status: 'In Progress',
      priority: 'High',
      start_date: yesterday,
      due_date: tomorrow,
      progress: 75,
      estimated_hours: 8,
      actual_hours: 5
    });
    const t2 = DB.insert('Tasks', {
      project_id: p1.project_id,
      title: 'Desain UI Dashboard & Theme System',
      description: 'Menyempurnakan Dark/Light mode dan responsive grid.',
      assignee_id: uInka.user_id,
      reporter_id: uImam.user_id,
      status: 'Done',
      priority: 'Medium',
      start_date: yesterday,
      due_date: today,
      progress: 100,
      estimated_hours: 6,
      actual_hours: 6,
      work_result: 'Tampilan Light/Dark mode dan ikon monokrom selesai.'
    });
    DB.insert('Tasks', {
      project_id: p1.project_id,
      title: 'Integrasi Google Sheets Batch Service',
      description: 'Optimasi read/write dengan LockService dan CacheService.',
      assignee_id: uFarhan.user_id,
      reporter_id: uImam.user_id,
      status: 'In Review',
      priority: 'Critical',
      start_date: yesterday,
      due_date: tomorrow,
      progress: 90,
      estimated_hours: 5,
      actual_hours: 4.5
    });
    DB.insert('Tasks', {
      project_id: p2.project_id,
      title: 'Pengujian Modul Daily Worklog',
      description: 'Verifikasi validasi input dan alur review Project Manager.',
      assignee_id: uZidny.user_id,
      reporter_id: uImam.user_id,
      status: 'To Do',
      priority: 'Medium',
      start_date: today,
      due_date: nextWeek,
      progress: 20,
      estimated_hours: 4,
      actual_hours: 1
    });
    DB.insert('Tasks', {
      project_id: p2.project_id,
      title: 'Setup Struktur Database HRIS',
      description: 'Penyusunan skema tabel pegawai dan relasi project.',
      assignee_id: uJihad.user_id,
      reporter_id: uImam.user_id,
      status: 'In Progress',
      priority: 'High',
      start_date: today,
      due_date: nextWeek,
      progress: 50,
      estimated_hours: 6,
      actual_hours: 3
    });

    // 7. Sample Worklogs
    DB.insert('Worklogs', {
      user_id: uRasya.user_id,
      project_id: p1.project_id,
      task_id: t1.task_id,
      activity_date: today,
      activity_title: 'Pengembangan AuthService & Permission Guard',
      activity_description: 'Mengimplementasikan validasi sesi server-side dan role-based access control.',
      work_result: 'Endpoint autentikasi berjalan normal.',
      progress_update: 75,
      duration_minutes: 240,
      blocker: '',
      next_plan: 'Integrasi dengan modul laporan.',
      submission_status: 'Submitted'
    });
    DB.insert('Worklogs', {
      user_id: uInka.user_id,
      project_id: p1.project_id,
      task_id: t2.task_id,
      activity_date: today,
      activity_title: 'Finalisasi UI Dashboard & Light/Dark Theme',
      activity_description: 'Menyelesaikan sistem tema Light/Dark mode dan layout Kanban tanpa horizontal scroll.',
      work_result: 'UI siap direview oleh Imam (PM).',
      progress_update: 100,
      duration_minutes: 210,
      blocker: '',
      next_plan: 'Lanjut ke desain halaman HRIS.',
      submission_status: 'Reviewed',
      reviewed_by: uImam.user_id,
      review_notes: 'Tampilan bersih dan responsif.',
      reviewed_at: nowIsoJakarta()
    });

    // 8. Settings
    DB.insert('Settings', {
      setting_key: 'allow_quick_login',
      setting_value: 'true',
      description: 'Izinkan pemilihan akun demo saat berjalan dalam mode anonymous/testing'
    });

    AuditService.log(uImam, 'SEED', 'System', 'INIT', { message: 'Team Project (9 anggota, PM: Imam) initialized' });
  }
};
