/**
 * UserService.gs
 * Pengelolaan Pengguna, Tim, Profil, Pixel Character, dan Status Aktivitas.
 */

const UserService = {
  listUsers: function(currentUser) {
    if (!PermissionService.canViewUsers(currentUser)) {
      throw new Error('Tidak memiliki izin melihat daftar pengguna.');
    }
    const users = DB.readAll('Users');
    const teams = DB.readAll('Teams');
    const teamMap = {};
    teams.forEach(function(t) { teamMap[t.team_id] = t.team_name; });

    return users.map(function(u) {
      return Object.assign({}, u, {
        team_name: teamMap[u.team_id] || 'HCS Engineering'
      });
    });
  },

  createUser: function(currentUser, payload) {
    if (!PermissionService.canManageUsers(currentUser)) {
      throw new Error('Hanya Administrator yang dapat menambah pengguna.');
    }
    const fullName = Validator.cleanString(payload.full_name, 120);
    const email = Validator.cleanString(payload.email, 150).toLowerCase();
    const role = payload.role || ROLES.MEMBER;

    if (!fullName) throw new Error('Nama lengkap wajib diisi.');
    if (!Validator.isValidEmail(email)) throw new Error('Format email tidak valid.');
    if (getCategoryValues('roles').indexOf(role) === -1) throw new Error('Role tidak valid.');

    const existing = DB.readAll('Users').filter(function(u) {
      return u.email.toLowerCase() === email;
    });
    if (existing.length > 0) {
      throw new Error('Email sudah terdaftar.');
    }

    const created = DB.insert('Users', {
      full_name: fullName,
      email: email,
      role: role,
      team_id: Validator.cleanString(payload.team_id),
      position: Validator.cleanString(payload.position, 100) || role,
      avatar_url: Validator.cleanString(payload.avatar_url, 300),
      character_id: payload.character_id || CHARACTER_PRESETS[0].id,
      work_status: 'Online / Available',
      current_room: payload.current_room || 'Development Room',
      account_status: payload.account_status || 'Active',
      institution: Validator.cleanString(payload.institution, 150),
      intern_start: Validator.cleanString(payload.intern_start, 20),
      intern_end: Validator.cleanString(payload.intern_end, 20),
      supervisor_id: Validator.cleanString(payload.supervisor_id)
    });

    AuditService.log(currentUser, 'CREATE', 'User', created.user_id, { email: email, role: role });
    return created;
  },

  updateUser: function(currentUser, userId, payload) {
    const isSelf = currentUser.user_id === userId;
    const isAdmin = PermissionService.isAdmin(currentUser);
    if (!isAdmin && !isSelf) {
      throw new Error('Anda tidak memiliki izin mengubah profil pengguna lain.');
    }

    const target = DB.findById('Users', userId);
    if (!target) throw new Error('Pengguna tidak ditemukan.');

    const updates = {};
    if (payload.full_name !== undefined) updates.full_name = Validator.cleanString(payload.full_name, 120);
    if (payload.position !== undefined) updates.position = Validator.cleanString(payload.position, 100);
    if (payload.avatar_url !== undefined) updates.avatar_url = Validator.cleanString(payload.avatar_url, 300);
    if (payload.character_id !== undefined) updates.character_id = Validator.cleanString(payload.character_id, 60);
    if (payload.work_status !== undefined && getCategoryValues('work_statuses').indexOf(payload.work_status) !== -1) {
      updates.work_status = payload.work_status;
    }
    if (payload.current_room !== undefined) {
      updates.current_room = Validator.cleanString(payload.current_room, 60);
    }

    if (isAdmin) {
      if (payload.email !== undefined) {
        const cleanEmail = Validator.cleanString(payload.email, 150).toLowerCase();
        if (!Validator.isValidEmail(cleanEmail)) throw new Error('Format email tidak valid.');
        const dup = DB.readAll('Users').filter(function(u) {
          return u.email.toLowerCase() === cleanEmail && u.user_id !== userId;
        });
        if (dup.length > 0) throw new Error('Email sudah digunakan pengguna lain.');
        updates.email = cleanEmail;
      }
      if (payload.role !== undefined && getCategoryValues('roles').indexOf(payload.role) !== -1) {
        updates.role = payload.role;
      }
      if (payload.team_id !== undefined) updates.team_id = Validator.cleanString(payload.team_id);
      if (payload.account_status !== undefined && ['Active', 'Inactive'].indexOf(payload.account_status) !== -1) {
        updates.account_status = payload.account_status;
      }
      if (payload.institution !== undefined) updates.institution = Validator.cleanString(payload.institution, 150);
      if (payload.intern_start !== undefined) updates.intern_start = Validator.cleanString(payload.intern_start, 20);
      if (payload.intern_end !== undefined) updates.intern_end = Validator.cleanString(payload.intern_end, 20);
      if (payload.supervisor_id !== undefined) updates.supervisor_id = Validator.cleanString(payload.supervisor_id);
    }

    const updated = DB.updateById('Users', userId, updates);
    AuditService.log(currentUser, 'UPDATE', 'User', userId, updates);
    return updated;
  },

  deleteUser: function(currentUser, userId) {
    if (!PermissionService.canManageUsers(currentUser)) {
      throw new Error('Hanya Administrator yang dapat menghapus pengguna.');
    }
    if (currentUser.user_id === userId) {
      throw new Error('Anda tidak dapat menghapus akun Anda sendiri.');
    }
    const existing = DB.findById('Users', userId);
    if (!existing) throw new Error('Pengguna tidak ditemukan.');
    DB.deleteById('Users', userId);
    AuditService.log(currentUser, 'DELETE', 'User', userId, { email: existing.email, full_name: existing.full_name });
    return true;
  },

  listTeams: function() {
    return DB.readAll('Teams');
  },

  createTeam: function(currentUser, payload) {
    if (!PermissionService.canManageUsers(currentUser)) {
      throw new Error('Hanya Administrator yang dapat membuat tim.');
    }
    const name = Validator.cleanString(payload.team_name, 100);
    if (!name) throw new Error('Nama tim wajib diisi.');
    const created = DB.insert('Teams', {
      team_name: name,
      description: Validator.cleanString(payload.description, 300),
      lead_id: Validator.cleanString(payload.lead_id)
    });
    AuditService.log(currentUser, 'CREATE', 'Team', created.team_id, { team_name: name });
    return created;
  }
};
