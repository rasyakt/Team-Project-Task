/**
 * AuthService.gs
 * Autentikasi Google Workspace / Internal Session dengan server-side validation.
 */

const AuthService = {
  SESSION_TTL: 21600, // 6 jam

  getGoogleEmail: function() {
    try {
      const email = Session.getActiveUser().getEmail();
      return email ? String(email).trim().toLowerCase() : '';
    } catch (e) {
      return '';
    }
  },

  createSessionToken: function(userId) {
    const token = Utilities.getUuid();
    const cache = CacheService.getScriptCache();
    cache.put('HCS_SESSION_' + token, userId, this.SESSION_TTL);
    return token;
  },

  resolveUser: function(token) {
    SeedService.ensureInitialized();

    const users = DB.readAll('Users');
    let user = null;

    if (token) {
      const cache = CacheService.getScriptCache();
      const userId = cache.get('HCS_SESSION_' + token);
      if (userId) {
        for (let i = 0; i < users.length; i++) {
          if (users[i].user_id === userId) {
            user = users[i];
            break;
          }
        }
      }
    }

    if (!user) {
      const googleEmail = this.getGoogleEmail();
      if (googleEmail) {
        for (let i = 0; i < users.length; i++) {
          if (users[i].email.toLowerCase() === googleEmail) {
            user = users[i];
            break;
          }
        }
      }
    }

    if (!user) return null;
    if (user.account_status !== 'Active') {
      throw new Error('Akun Anda tidak aktif. Hubungi Administrator.');
    }
    return user;
  },

  requireAuth: function(token) {
    const user = this.resolveUser(token);
    if (!user) {
      throw new Error('Sesi tidak valid atau pengguna belum terautentikasi. Silakan login terlebih dahulu.');
    }
    return user;
  },

  loginByEmail: function(email) {
    SeedService.ensureInitialized();
    const cleanEmail = Validator.cleanString(email).toLowerCase();
    if (!Validator.isValidEmail(cleanEmail)) {
      throw new Error('Format email tidak valid.');
    }

    const googleEmail = this.getGoogleEmail();
    // Jika domain mengembalikan email Google aktif, pastikan cocok
    if (googleEmail && googleEmail !== cleanEmail) {
      throw new Error('Email login harus sesuai dengan akun Google Workspace aktif (' + googleEmail + ').');
    }

    const users = DB.readAll('Users');
    let found = null;
    for (let i = 0; i < users.length; i++) {
      if (users[i].email.toLowerCase() === cleanEmail) {
        found = users[i];
        break;
      }
    }

    if (!found) {
      throw new Error('Email "' + cleanEmail + '" belum terdaftar pada LEN HCS Project Hub.');
    }
    if (found.account_status !== 'Active') {
      throw new Error('Akun Anda berstatus Inactive. Hubungi Administrator.');
    }

    const token = this.createSessionToken(found.user_id);
    AuditService.log(found, 'LOGIN', 'User', found.user_id, { email: found.email });

    return {
      token: token,
      user: found
    };
  },

  logout: function(token) {
    if (token) {
      try {
        CacheService.getScriptCache().remove('HCS_SESSION_' + token);
      } catch (e) {}
    }
    return true;
  },

  getAuthBootstrap: function(token) {
    SeedService.ensureInitialized();
    const googleEmail = this.getGoogleEmail();
    let currentUser = null;
    let activeToken = token || '';

    try {
      currentUser = this.resolveUser(token);
      if (currentUser && !activeToken) {
        activeToken = this.createSessionToken(currentUser.user_id);
      }
    } catch (e) {
      currentUser = null;
    }

    const settings = DB.readAll('Settings');
    const quickLoginSetting = settings.filter(function(s) { return s.setting_key === 'allow_quick_login'; })[0];
    const allowQuickLogin = !googleEmail || (quickLoginSetting && quickLoginSetting.setting_value === 'true');

    let demoAccounts = [];
    if (!currentUser && allowQuickLogin) {
      demoAccounts = DB.readAll('Users')
        .filter(function(u) { return u.account_status === 'Active'; })
        .map(function(u) {
          return {
            user_id: u.user_id,
            full_name: u.full_name,
            email: u.email,
            role: u.role,
            position: u.position,
            character_id: u.character_id
          };
        });
    }

    return {
      authenticated: Boolean(currentUser),
      token: activeToken,
      user: currentUser,
      googleEmail: googleEmail,
      demoAccounts: demoAccounts
    };
  }
};
