/**
 * ValidationService.gs
 * Validasi input, sanitasi XSS, dan validasi aturan bisnis (Section 9).
 */

const Validator = {
  sanitizeText: function(value) {
    if (value === undefined || value === null) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .trim();
  },

  cleanString: function(value, maxLen) {
    if (value === undefined || value === null) return '';
    let str = String(value).trim();
    if (maxLen && str.length > maxLen) {
      str = str.substring(0, maxLen);
    }
    return str;
  },

  isValidEmail: function(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  },

  isValidUrl: function(url) {
    if (!url) return true;
    const str = String(url).trim();
    return /^https?:\/\/.+/i.test(str);
  },

  clampProgress: function(val) {
    const num = Number(val);
    if (isNaN(num)) return 0;
    return Math.max(0, Math.min(100, Math.round(num)));
  },

  validateProjectInput: function(payload, isUpdate) {
    if (!isUpdate && !this.cleanString(payload.project_name)) {
      return 'Nama project wajib diisi.';
    }
    if (payload.status && getCategoryValues('project_statuses').indexOf(payload.status) === -1) {
      return 'Status project tidak valid.';
    }
    if (payload.priority && getCategoryValues('priorities').indexOf(payload.priority) === -1) {
      return 'Prioritas project tidak valid.';
    }
    return null;
  },

  validateTaskInput: function(payload, isUpdate) {
    if (!isUpdate) {
      if (!this.cleanString(payload.project_id)) return 'Task wajib memiliki project.';
      if (!this.cleanString(payload.title)) return 'Judul task wajib diisi.';
      if (!this.cleanString(payload.assignee_id)) return 'Task wajib memiliki penanggung jawab (assignee).';
    }
    if (payload.status && getCategoryValues('task_statuses').indexOf(payload.status) === -1) {
      return 'Status task tidak valid.';
    }
    if (payload.priority && getCategoryValues('priorities').indexOf(payload.priority) === -1) {
      return 'Prioritas task tidak valid.';
    }
    if (payload.status === 'Done' && !this.cleanString(payload.work_result)) {
      return 'Task yang berstatus Done wajib memiliki keterangan hasil pekerjaan (work_result).';
    }
    if (payload.attachment_url && !this.isValidUrl(payload.attachment_url)) {
      return 'URL lampiran harus diawali http:// atau https://';
    }
    return null;
  },

  validateWorklogInput: function(payload, isUpdate) {
    if (!isUpdate) {
      if (!this.cleanString(payload.activity_date)) return 'Tanggal aktivitas wajib diisi.';
      if (!this.cleanString(payload.activity_title)) return 'Judul aktivitas wajib diisi.';
      if (!this.cleanString(payload.activity_description)) return 'Deskripsi aktivitas wajib diisi (laporan kosong tidak valid).';
    } else {
      if (payload.activity_description !== undefined && !this.cleanString(payload.activity_description)) {
        return 'Deskripsi aktivitas tidak boleh kosong.';
      }
    }
    if (payload.attachment_url && !this.isValidUrl(payload.attachment_url)) {
      return 'URL bukti pekerjaan harus diawali http:// atau https://';
    }
    return null;
  },

  validateIssueInput: function(payload, isUpdate) {
    if (!isUpdate) {
      if (!this.cleanString(payload.title)) return 'Judul kendala wajib diisi.';
      if (!this.cleanString(payload.description)) return 'Deskripsi kendala wajib diisi.';
      if (!this.cleanString(payload.project_id)) return 'Project terkait wajib dipilih.';
    }
    if (payload.urgency && getCategoryValues('priorities').indexOf(payload.urgency) === -1) {
      return 'Tingkat urgensi tidak valid.';
    }
    if (payload.status && getCategoryValues('issue_statuses').indexOf(payload.status) === -1) {
      return 'Status penanganan kendala tidak valid.';
    }
    return null;
  }
};
