/**
 * Config.gs
 * Konfigurasi global, konstanta sheet, role, status, dan resolusi Spreadsheet.
 */

const APP_CONFIG = {
  APP_NAME: 'LEN HCS Project Hub',
  TAGLINE: 'One Team. One Workspace. Every Progress Matters.',
  TIMEZONE: 'Asia/Jakarta',
  CACHE_TTL_SECONDS: 120,
  WORKLOG_EDIT_LIMIT_HOURS: 24,
  SPREADSHEET_NAME: 'LEN HCS Project Hub - Database'
};

const ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  TEAM_LEADER: 'Team Leader',
  MEMBER: 'Member',
  INTERN: 'Intern',
  PKL: 'PKL',
  KP: 'KP',
  MAGANGHUB: 'MagangHub'
};

const WORK_STATUSES = [
  'Online / Available',
  'Working',
  'In Meeting',
  'On Break',
  'Blocked',
  'Completed'
];

const PROJECT_STATUSES = [
  'Planning',
  'Active',
  'On Hold',
  'Completed',
  'Cancelled'
];

const TASK_STATUSES = [
  'Backlog',
  'To Do',
  'In Progress',
  'In Review',
  'Blocked',
  'Done',
  'Cancelled'
];

const TASK_PRIORITIES = [
  'Critical',
  'High',
  'Medium',
  'Low'
];

const WORKLOG_STATUSES = [
  'Not Submitted',
  'Draft',
  'Submitted',
  'Reviewed',
  'Returned for Revision',
  'Locked'
];

const ISSUE_STATUSES = [
  'Open',
  'Investigating',
  'In Progress',
  'Resolved',
  'Closed'
];

const ISSUE_URGENCIES = [
  'Critical',
  'High',
  'Medium',
  'Low'
];

const CHARACTER_PRESETS = [
  { id: 'char-dev-blue', name: 'Byte (Blue Dev)', color: '#3B82F6', accent: '#60A5FA', room: 'Development Room' },
  { id: 'char-lead-purple', name: 'Nova (Lead)', color: '#8B5CF6', accent: '#A78BFA', room: 'Project Room' },
  { id: 'char-qa-green', name: 'Pixel (QA)', color: '#22C55E', accent: '#4ADE80', room: 'Testing Room' },
  { id: 'char-ui-amber', name: 'Spark (UI/UX)', color: '#F59E0B', accent: '#FBBF24', room: 'Meeting Room' },
  { id: 'char-ops-rose', name: 'Atlas (Ops)', color: '#EF4444', accent: '#F87171', room: 'Development Room' },
  { id: 'char-intern-cyan', name: 'Echo (Intern)', color: '#06B6D4', accent: '#22D3EE', room: 'Break Area' }
];

const SHEET_SCHEMAS = {
  Users: [
    'user_id', 'full_name', 'email', 'role', 'team_id', 'position',
    'avatar_url', 'character_id', 'work_status', 'current_room',
    'account_status', 'institution', 'intern_start', 'intern_end',
    'supervisor_id', 'created_at', 'updated_at'
  ],
  Teams: [
    'team_id', 'team_name', 'description', 'lead_id', 'created_at', 'updated_at'
  ],
  Projects: [
    'project_id', 'project_name', 'project_code', 'description', 'manager_id',
    'start_date', 'due_date', 'status', 'priority', 'progress',
    'created_at', 'updated_at'
  ],
  ProjectMembers: [
    'id', 'project_id', 'user_id', 'project_role', 'joined_at', 'created_at', 'updated_at'
  ],
  Tasks: [
    'task_id', 'project_id', 'title', 'description', 'assignee_id', 'reporter_id',
    'status', 'priority', 'start_date', 'due_date', 'progress',
    'estimated_hours', 'actual_hours', 'work_result', 'checklist_json',
    'attachment_url', 'created_at', 'updated_at'
  ],
  Worklogs: [
    'worklog_id', 'user_id', 'project_id', 'task_id', 'activity_date',
    'activity_title', 'activity_description', 'work_result', 'progress_update',
    'duration_minutes', 'blocker', 'next_plan', 'attachment_url',
    'submission_status', 'reviewed_by', 'review_notes', 'reviewed_at',
    'created_at', 'updated_at'
  ],
  Comments: [
    'comment_id', 'task_id', 'user_id', 'content', 'created_at', 'updated_at'
  ],
  Issues: [
    'issue_id', 'title', 'description', 'project_id', 'task_id',
    'reporter_id', 'urgency', 'status', 'resolver_id', 'resolution_notes',
    'created_at', 'updated_at'
  ],
  Notifications: [
    'notification_id', 'user_id', 'type', 'title', 'message',
    'entity_type', 'entity_id', 'is_read', 'created_at', 'updated_at'
  ],
  Messages: [
    'message_id', 'sender_id', 'receiver_id', 'channel', 'content',
    'created_at', 'updated_at', 'reply_to_id'
  ],
  Milestones: [
    'milestone_id', 'project_id', 'title', 'description', 'due_date',
    'status', 'order_index', 'created_at', 'updated_at'
  ],
  AuditLogs: [
    'audit_id', 'user_id', 'user_email', 'action', 'entity_type',
    'entity_id', 'details', 'created_at', 'updated_at'
  ],
  Settings: [
    'setting_key', 'setting_value', 'description', 'created_at', 'updated_at'
  ]
};

/**
 * Mengambil Spreadsheet utama. Jika standalone dan belum ada SPREADSHEET_ID,
 * sistem akan membuat Spreadsheet baru dan menyimpan ID-nya di ScriptProperties.
 */
function getAppSpreadsheet() {
  let ss = null;
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    ss = null;
  }

  if (ss) return ss;

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('SPREADSHEET_ID');
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {
      // Fallback jika file lama terhapus
    }
  }

  ss = SpreadsheetApp.create(APP_CONFIG.SPREADSHEET_NAME);
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function nowIsoJakarta() {
  return Utilities.formatDate(new Date(), APP_CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function todayDateJakarta() {
  return Utilities.formatDate(new Date(), APP_CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

function makeResponse(success, message, data) {
  return {
    success: Boolean(success),
    message: message || '',
    data: data !== undefined ? data : null
  };
}

const DEFAULT_CATEGORIES = {
  roles: [
    { value: 'Member', label: 'Member' },
    { value: 'PKL', label: 'PKL' },
    { value: 'KP', label: 'KP' },
    { value: 'MagangHub', label: 'MagangHub' },
    { value: 'Team Leader', label: 'Team Leader (PM)' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Admin', label: 'Admin' }
  ],
  project_statuses: [
    { value: 'Planning', label: 'Perencanaan' },
    { value: 'Active', label: 'Aktif' },
    { value: 'On Hold', label: 'Ditunda' },
    { value: 'Completed', label: 'Selesai' },
    { value: 'Cancelled', label: 'Dibatalkan' }
  ],
  task_statuses: [
    { value: 'Backlog', label: 'Antrean' },
    { value: 'To Do', label: 'Belum Mulai' },
    { value: 'In Progress', label: 'Sedang Dikerjakan' },
    { value: 'In Review', label: 'Sedang Ditinjau' },
    { value: 'Blocked', label: 'Terhambat' },
    { value: 'Done', label: 'Selesai' },
    { value: 'Cancelled', label: 'Dibatalkan' }
  ],
  priorities: [
    { value: 'Critical', label: 'Sangat Penting' },
    { value: 'High', label: 'Tinggi' },
    { value: 'Medium', label: 'Sedang' },
    { value: 'Low', label: 'Rendah' }
  ],
  work_statuses: [
    { value: 'Online / Available', label: 'Siap / Tersedia' },
    { value: 'Working', label: 'Sedang Bekerja' },
    { value: 'In Meeting', label: 'Sedang Rapat' },
    { value: 'On Break', label: 'Sedang Istirahat' },
    { value: 'Blocked', label: 'Terhambat' },
    { value: 'Completed', label: 'Selesai' }
  ],
  rooms: [
    { value: 'Development Room', label: 'Ruang Pengembangan' },
    { value: 'Project Room', label: 'Ruang Proyek' },
    { value: 'Meeting Room', label: 'Ruang Rapat' },
    { value: 'Testing Room', label: 'Ruang Pengujian' },
    { value: 'Break Area', label: 'Area Istirahat' }
  ],
  issue_statuses: [
    { value: 'Open', label: 'Terbuka' },
    { value: 'Investigating', label: 'Sedang Dicek' },
    { value: 'In Progress', label: 'Sedang Ditangani' },
    { value: 'Resolved', label: 'Teratasi' },
    { value: 'Closed', label: 'Ditutup' }
  ]
};

function getCategories() {
  const result = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
  try {
    const settings = DB.readAll('Settings');
    const found = settings.filter(function(s) { return s.setting_key === 'app_categories'; })[0];
    if (found && found.setting_value) {
      const parsed = JSON.parse(found.setting_value);
      Object.keys(DEFAULT_CATEGORIES).forEach(function(key) {
        if (Array.isArray(parsed[key]) && parsed[key].length > 0) {
          result[key] = parsed[key].map(function(item) {
            if (typeof item === 'string') return { value: item, label: item };
            return { value: String(item.value || item.label || ''), label: String(item.label || item.value || '') };
          }).filter(function(item) { return item.value !== ''; });
        }
      });
    }
  } catch (e) {}
  return result;
}

function getCategoryValues(key) {
  const cats = getCategories();
  return (cats[key] || []).map(function(item) { return item.value; });
}

function saveCategories(currentUser, payload) {
  if (!PermissionService.isAdmin(currentUser)) {
    throw new Error('Hanya Administrator yang dapat mengubah kategori sistem.');
  }
  const current = getCategories();
  Object.keys(DEFAULT_CATEGORIES).forEach(function(key) {
    if (Array.isArray(payload[key]) && payload[key].length > 0) {
      const cleaned = payload[key]
        .map(function(item) {
          const val = Validator.cleanString(item && (item.value || item.label || item), 80);
          const lbl = Validator.cleanString(item && (item.label || item.value || item), 80);
          return { value: val, label: lbl || val };
        })
        .filter(function(item) { return item.value !== ''; });
      if (cleaned.length > 0) current[key] = cleaned;
    }
  });

  const serialized = JSON.stringify(current);
  const existing = DB.readAll('Settings').filter(function(s) { return s.setting_key === 'app_categories'; })[0];
  if (existing) {
    DB.updateById('Settings', 'app_categories', { setting_value: serialized });
  } else {
    DB.insert('Settings', {
      setting_key: 'app_categories',
      setting_value: serialized,
      description: 'Kategori dinamis yang dikelola Administrator'
    });
  }
  AuditService.log(currentUser, 'UPDATE', 'Categories', 'app_categories', { keys: Object.keys(payload || {}) });
  return current;
}
