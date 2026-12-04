/**
 * ChatService.gs
 * Layanan Obrolan Grup Tim dan Pesan Pribadi (Direct Message) antar anggota & leader.
 */

const ChatService = {
  listMessages: function(currentUser, targetId) {
    const messages = DB.readAll('Messages');
    const users = DB.readAll('Users');
    const userMap = {};
    users.forEach(function(u) { userMap[u.user_id] = u; });
    const msgMap = {};
    messages.forEach(function(m) { msgMap[m.message_id] = m; });

    const isTeam = !targetId || targetId === 'TEAM';
    const filtered = messages.filter(function(m) {
      if (isTeam) return m.channel === 'TEAM';
      return m.channel === 'DM' && (
        (m.sender_id === currentUser.user_id && m.receiver_id === targetId) ||
        (m.sender_id === targetId && m.receiver_id === currentUser.user_id)
      );
    });

    filtered.sort(function(a, b) {
      return (a.created_at || '').localeCompare(b.created_at || '');
    });

    return filtered.slice(-100).map(function(m) {
      const s = userMap[m.sender_id] || {};
      const hasReply = Boolean(m.reply_to_id && !/^\d{4}-\d{2}-\d{2}T/.test(m.reply_to_id));
      const parent = hasReply ? msgMap[m.reply_to_id] : null;
      const parentSender = parent ? (userMap[parent.sender_id] || {}) : null;
      return Object.assign({}, m, {
        reply_to_id: hasReply ? m.reply_to_id : '',
        sender_name: s.full_name || 'Pengguna',
        sender_role: s.role || '',
        sender_character: s.character_id || 'char-dev-blue',
        reply_sender: hasReply ? (parent ? (parentSender.full_name || 'Pengguna') : 'Pesan dihapus') : '',
        reply_content: hasReply ? (parent ? parent.content : '') : ''
      });
    });
  },

  sendMessage: function(currentUser, targetId, content, replyToId) {
    const clean = Validator.cleanString(content, 1000);
    if (!clean) throw new Error('Pesan tidak boleh kosong.');

    const isTeam = !targetId || targetId === 'TEAM';
    if (!isTeam) {
      const receiver = DB.findById('Users', targetId);
      if (!receiver) throw new Error('Penerima pesan tidak ditemukan.');
    }

    const cleanReplyId = Validator.cleanString(replyToId);
    const parent = cleanReplyId ? DB.findById('Messages', cleanReplyId) : null;
    const parentSender = parent ? DB.findById('Users', parent.sender_id) : null;

    const created = DB.insert('Messages', {
      sender_id: currentUser.user_id,
      receiver_id: isTeam ? 'TEAM' : targetId,
      channel: isTeam ? 'TEAM' : 'DM',
      content: clean,
      reply_to_id: cleanReplyId
    });

    if (!isTeam && targetId !== currentUser.user_id) {
      NotificationService.notify(
        targetId,
        'chat',
        'Pesan Baru dari ' + currentUser.full_name,
        clean.length > 80 ? clean.substring(0, 80) + '...' : clean,
        'Chat',
        currentUser.user_id
      );
    }

    return Object.assign({}, created, {
      sender_name: currentUser.full_name,
      sender_role: currentUser.role,
      sender_character: currentUser.character_id || 'char-dev-blue',
      reply_sender: parent ? (parentSender ? parentSender.full_name : 'Pengguna') : '',
      reply_content: parent ? parent.content : ''
    });
  },

  forwardMessage: function(currentUser, messageId, targetId) {
    const orig = DB.findById('Messages', messageId);
    if (!orig) throw new Error('Pesan asal tidak ditemukan.');
    const canRead = orig.channel === 'TEAM' ||
      orig.sender_id === currentUser.user_id ||
      orig.receiver_id === currentUser.user_id;
    if (!canRead) throw new Error('Anda tidak memiliki akses ke pesan ini.');

    const origSender = DB.findById('Users', orig.sender_id);
    const senderName = origSender ? origSender.full_name : 'Anggota Tim';
    const forwardedText = '[Diteruskan dari ' + senderName + ']\n' + orig.content;
    return this.sendMessage(currentUser, targetId, forwardedText);
  },

  deleteMessage: function(currentUser, messageId) {
    const existing = DB.findById('Messages', messageId);
    if (!existing) throw new Error('Pesan tidak ditemukan.');
    if (existing.sender_id !== currentUser.user_id && !PermissionService.isAdmin(currentUser)) {
      throw new Error('Anda hanya dapat menghapus pesan Anda sendiri.');
    }
    DB.deleteById('Messages', messageId);
    AuditService.log(currentUser, 'DELETE', 'Message', messageId, {});
    return true;
  }
};
