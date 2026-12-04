# PROJECT KNOWLEDGE BASE — LEN HCS Project Hub

> Dokumen hasil analisis menyeluruh terhadap seluruh file proyek (`.gs`, `.html`, konfigurasi, `local-server.js`, `local-db.json`, dan dokumen SRS).
> Tujuan: menjadi **sumber konteks utama** agar perubahan/pertanyaan berikutnya tidak perlu membaca ulang seluruh kode.
>
> **Terakhir dianalisis:** 4 Desember 2026
> **Status kode saat analisis:** branch `main`, working tree bersih, commit terakhir `a10b8de feat: add copyright footer to login screen`
> **Catatan:** Dokumen ini tidak mengubah kode apa pun. Jika kode berubah, perbarui bagian yang relevan.

---

## 0. Cara Menggunakan Dokumen Ini

| Kebutuhan | Lihat bagian |
|---|---|
| Cepat paham proyek | §1–§4 |
| Cari file/fungsi | §4, §7, §8, §19 |
| Ubah data / tambah kolom | §6, §17 |
| Ubah izin / role | §11, §17 |
| Ubah tampilan / halaman | §9, §10, §17 |
| Jalankan lokal | §3, §14 |
| Deploy | §15 |
| Cari bug/risiko yang sudah diketahui | §16 |
| Cari arti status | §18 |

---

## 1. Ringkasan Proyek

**Nama:** LEN HCS Project Hub
**Tagline:** *One Team. One Workspace. Every Progress Matters.*
**Pemilik proses:** Divisi Human Capital Services (HCS), PT Len Industri (Persero)
**Jenis:** Aplikasi web internal (project management + task tracking + daily worklog + team monitoring)

**Stack aktual:**

- **Backend:** Google Apps Script (V8), JavaScript server-side
- **Frontend:** HTML Service (file `.html` yang di-include), Vanilla JS, CSS, SVG pixel-art, Chart.js 4.4.3 (CDN)
- **Database:** Google Sheets (satu spreadsheet, 12 sheet)
- **Auth:** identitas email Google Workspace (opsional) + token sesi di `CacheService`
- **Local dev:** `local-server.js` (Node.js, tanpa dependency) + `local-db.json` sebagai pengganti Google Sheets
- **Deploy tool:** `clasp` (`.clasp.json`)

**Inti fungsi yang sudah berjalan:**

1. Login berbasis email terdaftar (dengan Google identity check bila tersedia).
2. Dashboard KPI (proyek, task, worklog, blocker, deadline, aktivitas).
3. Manajemen proyek + anggota proyek + milestone.
4. Manajemen task: Kanban drag-and-drop, list, calendar, komentar, progres, overdue.
5. Daily worklog: form, draft/submit, review Team Leader, lock, status harian.
6. Team workspace: tabel tim + **Virtual Office** pixel (drag antar ruangan).
7. Issue/blocker management.
8. Chat tim (grup + DM) dengan reply, forward, delete, polling.
9. Laporan: 9 jenis + grafik + export CSV + print/PDF.
10. Pengaturan: profil, pixel character, tema, reduced motion, user management (admin), audit log, info database.

**Yang belum ada / masih dorman:** lihat §16.

---

## 2. Cheat Sheet Fakta Kunci

| Item | Nilai |
|---|---|
| Nama spreadsheet DB | `LEN HCS Project Hub - Database` |
| Timezone | `Asia/Jakarta` (WIB, UTC+7) |
| Cache TTL | 120 detik |
| Session TTL | 21600 detik (6 jam) |
| Seed version | `v2_team_project_9` |
| Jumlah sheet | 12 |
| Jumlah API backend (`api*`) | 26 + 1 trigger function |
| Halaman frontend | 9 (dashboard, my-tasks, projects, worklogs, team, chat, issues, reports, settings) |
| Script ID clasp | `1jDYBkOTFOL0fXIejzb8iG283N33qpYuvNfKiV8DVQmjg6XoHjNigjUa6` |
| Web app access | `ANYONE_ANONYMOUS`, execute as `USER_DEPLOYING` |
| Local dev URL | `http://localhost:3000` |
| Local DB dump | `http://localhost:3000/local-db` |
| Login lokal | Pilih akun demo (tanpa password) |
| Admin seed | email pemilik script / `admin.hcs@len.co.id` |
| PM seed | Imam (`imam@len.co.id`, role Team Leader) |

---

## 3. Cara Menjalankan

### 3.1 Lokal (paling cepat)

Prasyarat: Node.js terpasang.

```powershell
cd "C:\laragon\www\PKL\Team Project Task"
node local-server.js
```

Buka `http://localhost:3000`.

- `GET /` → merender `Index.html` + semua include + menyuntik shim `google.script.run`.
- `POST /_gas_rpc` → memanggil fungsi global `.gs` di sandbox VM.
- `GET /local-db` → dump seluruh isi database lokal.
- Database tersimpan di `local-db.json` (ditulis ulang setiap operasi tulis).
- Cache sesi hanya di memori; restart server = semua token hilang.
- Login: klik **“Lihat Daftar Akun”** → pilih akun (tidak ada password).

### 3.2 Google Apps Script

```powershell
clasp login
clasp push
clasp deploy   # atau deploy manual dari editor Apps Script
```

- `doGet(e)` di `Code.gs` adalah entry point web app.
- Saat pertama dibuka, `SeedService.ensureInitialized()` membuat sheet + data demo jika versi seed berbeda.
- Sheet DB dibuat otomatis; ID disimpan di `ScriptProperties.SPREADSHEET_ID`.

### 3.3 File yang tidak ikut deploy

`.claspignore` mengecualikan: `docs/**`, `img/**`, `.git/**`, `.gitignore`, `*.md`, `local-server.js`, `local-db.json`.

> Artinya `PROJECT_ANALYSIS.md` ini **tidak** ter-push ke Apps Script.

---

## 4. Peta File & Tanggung Jawab

### 4.1 Backend (`.gs`)

| File | Baris | Tanggung jawab |
|---|---:|---|
| `Code.gs` | 232 | Entry point `doGet`, `include`, wrapper `withErrorHandling`, seluruh API `api*` |
| `Config.gs` | 287 | Konstanta global, role, status, schema sheet, resolusi spreadsheet, kategori dinamis |
| `DatabaseService.gs` | 257 | `DB` singleton: baca/tulis batch Google Sheets, cache, lock |
| `AuthService.gs` | 140 | Login email, token sesi, resolve user, bootstrap auth |
| `PermissionService.gs` | 76 | RBAC (`isAdmin`, `canManageProjects`, `canUpdateTask`, dll.) |
| `ValidationService.gs` | 98 | `Validator`: sanitasi, validasi email/URL, clamp progress, validasi input entitas |
| `AuditService.gs` | 34 | Tulis & baca audit trail |
| `NotificationService.gs` | 77 | Notifikasi in-app + pengingat worklog harian |
| `UserService.gs` | 130 | CRUD user, tim, profil, presence |
| `ProjectService.gs` | 180 | CRUD proyek, member proyek, milestone |
| `TaskService.gs` | 196 | CRUD task, komentar, overdue, checklist JSON |
| `WorklogService.gs` | 178 | CRUD worklog, review, ringkasan submit harian |
| `IssueService.gs` | 96 | CRUD issue/blocker |
| `ChatService.gs` | 97 | Pesan grup/DM, reply, forward, delete |
| `ReportService.gs` | 164 | Bundle dashboard + generator 9 laporan |
| `SeedService.gs` | 273 | Inisialisasi sheet + data demo 9 anggota |

**Urutan load di local server (penting):**
`Config → DatabaseService → ValidationService → AuditService → PermissionService → NotificationService → UserService → ProjectService → TaskService → WorklogService → IssueService → ChatService → ReportService → SeedService → AuthService → Code`

### 4.2 Frontend (`.html`)

| File | Baris | Tanggung jawab |
|---|---:|---|
| `Index.html` | 271 | Shell: loading, login, sidebar, topbar, modal, toast, include semua halaman |
| `Styles.html` | 1492 | Seluruh CSS, design token, tema dark/light, animasi, responsif, print |
| `Scripts.html` | 399 | `App`: state, auth flow, router, `google.script.run` wrapper, search, tema, tour |
| `Components.html` | 673 | `UI`: pixel avatar, ikon, badge, toast, confirm/prompt, modal, date picker, select, tour |
| `Dashboard.html` | 145 | `DashboardView` |
| `Projects.html` | 314 | `ProjectsView` (list + filter status + detail 4 tab) |
| `Tasks.html` | 279 | `TasksView` (kanban/list/kalender + modal detail) |
| `Worklogs.html` | 203 | `WorklogsView` (form + 3 tab) |
| `Team.html` | 186 | `TeamView` (virtual office + tabel) |
| `Chat.html` | 254 | `ChatView` (grup/DM, polling) |
| `Issues.html` | 135 | `IssuesView` |
| `Reports.html` | 183 | `ReportsView` (Chart.js, 9 laporan, CSV, print) |
| `Settings.html` | 248 | `SettingsView` (profil, preferensi, admin, audit) |
| `Logo.html` | 1 | `<img>` base64 logo HCS (inline, ±28 KB) |
| `PartnerLogos.html` | 1 | Base64 logo Danantara, DEFEND ID, LEN (±62 KB) |

### 4.3 Aset, dokumen, konfigurasi

| File | Isi |
|---|---|
| `SOFTWARE REQUIREMENTS & SYSTEM DESIGN DOCUMENT.md` | SRS/SDD lengkap (desain, role, aturan bisnis, roadmap). Bukan dokumentasi implementasi. |
| `docs/Roster_HCS_Maintenance_2026-12-04.csv` | Roster 25 nama HCS (Maintenance/HC/Project/IN/Out). Tidak dipakai aplikasi. |
| `img/*.png` | Logo LEN, DEFEND ID, Danantara. Tidak direferensikan kode (kode pakai base64). |
| `HCS Tech Team Logo.webp` | Aset logo mentah. Tidak direferensikan kode. |
| `local-db.json` | Database lokal (property + 12 sheet). |
| `local-server.js` | Dev server Node + polyfill GAS. |
| `appsscript.json` | Manifest GAS (timezone, V8, webapp access). |
| `.clasp.json` | scriptId + rootDir + ekstensi. |
| `.claspignore` | File yang tidak di-push. |
| `.gitignore` | `docs/`, `node_modules/`, `local-db.json`, `.DS_Store`, `Thumbs.db`. |

---

## 5. Arsitektur Runtime

### 5.1 Alur request (production)

```
Browser (HTML+JS)
   │  google.script.run.apiX(token, ...)
   ▼
Code.gs  withErrorHandling()
   │  AuthService.requireAuth(token)  → user
   ▼
XService.method(user, payload)
   │  PermissionService.* , Validator.*
   ▼
DB (Google Sheets)
   │  readAll / insert / updateById / deleteById
   ▼
makeResponse(true|false, message, data)
   │
   ▼
Browser: App.callServer → toast + refreshData()
```

- **Semua** akses data lewat backend. Frontend tidak pernah membuka Spreadsheet.
- Setiap API mengembalikan envelope seragam:

```js
{ success: Boolean, message: String, data: any|null }
```

- `App.callServerRaw` menampilkan toast error bila `success=false`; `App.callServer` menambah toast sukses dan otomatis `refreshData()`.
- **Tidak ada API list terpisah untuk proyek/task/worklog.** Semua data dikirim sekaligus oleh `apiGetDashboardBundle` (lihat §8.2). Ini keputusan arsitektur penting: setiap aksi tulis biasanya diikuti satu pengambilan bundle penuh.

### 5.2 Alur request (lokal)

```
GET /  → renderIndexHtml() → inline include → inject gasClientShim
POST /_gas_rpc {fn,args} → sandbox[fn](...args) → {result} | {error}
```

`gasClientShim` memalsukan `google.script.run` dengan `Proxy` + `fetch`.

### 5.3 Render halaman

- `Index.html` memuat semua file view sekaligus (bukan lazy load file).
- `App.renderCurrentPage()` memilih view dan menulis `innerHTML` ke `#main-content`.
- Setelah render, `UI.initDatePickers(container)` dan `UI.initSelects(container)` mengubah `<input type=date>` dan `<select>` native menjadi komponen custom.
- Modal memakai `#modal-backdrop` global; konten modal di-set lewat `UI.openModal(title, html)`.

---

## 6. Model Data

### 6.1 Spreadsheet

Satu spreadsheet berisi 12 sheet. Setiap sheet punya header di baris 1 (dibuat otomatis dari `SHEET_SCHEMAS`). Baris data mulai baris 2.

Sheet: `Users`, `Teams`, `Projects`, `ProjectMembers`, `Tasks`, `Worklogs`, `Comments`, `Issues`, `Notifications`, `Messages`, `Milestones`, `AuditLogs`, `Settings`.

> Catatan: daftar di atas 13 nama, tetapi `SHEET_SCHEMAS` berisi 13 entri. (SRS menyebut 12; implementasi menambah `Messages` untuk chat.) Total aktual = **13 sheet**.

### 6.2 Skema Kolom (persis, sesuai urutan)

```text
Users:
  user_id, full_name, email, role, team_id, position,
  avatar_url, character_id, work_status, current_room,
  account_status, institution, intern_start, intern_end,
  supervisor_id, created_at, updated_at

Teams:
  team_id, team_name, description, lead_id, created_at, updated_at

Projects:
  project_id, project_name, project_code, description, manager_id,
  start_date, due_date, status, priority, progress,
  created_at, updated_at

ProjectMembers:
  id, project_id, user_id, project_role, joined_at, created_at, updated_at

Tasks:
  task_id, project_id, title, description, assignee_id, reporter_id,
  status, priority, start_date, due_date, progress,
  estimated_hours, actual_hours, work_result, checklist_json,
  attachment_url, created_at, updated_at

Worklogs:
  worklog_id, user_id, project_id, task_id, activity_date,
  activity_title, activity_description, work_result, progress_update,
  duration_minutes, blocker, next_plan, attachment_url,
  submission_status, reviewed_by, review_notes, reviewed_at,
  created_at, updated_at

Comments:
  comment_id, task_id, user_id, content, created_at, updated_at

Issues:
  issue_id, title, description, project_id, task_id,
  reporter_id, urgency, status, resolver_id, resolution_notes,
  created_at, updated_at

Notifications:
  notification_id, user_id, type, title, message,
  entity_type, entity_id, is_read, created_at, updated_at

Messages:
  message_id, sender_id, receiver_id, channel, content,
  created_at, updated_at, reply_to_id

Milestones:
  milestone_id, project_id, title, description, due_date,
  status, order_index, created_at, updated_at

AuditLogs:
  audit_id, user_id, user_email, action, entity_type,
  entity_id, details, created_at, updated_at

Settings:
  setting_key, setting_value, description, created_at, updated_at
```

**Konvensi:**
- Kolom pertama tiap sheet = primary key. `DB.findById` memakai kolom pertama.
- `ProjectMembers` memakai `id` (bukan `project_member_id`); frontend memanggil `m.id`.
- Semua nilai dibaca sebagai **string** oleh `DB.readAll` (kecuali Date diformat `yyyy-MM-dd`).
- ID default = UUID v4 (`Utilities.getUuid()`), kecuali seed/record yang menentukan ID sendiri.
- `created_at`/`updated_at` = string ISO dengan offset (`yyyy-MM-dd'T'HH:mm:ss+07:00`).
- `is_read` disimpan sebagai string `'true'`/`'false'`.
- `checklist_json` = string JSON array (mis. `[{"text":"...","done":false}]`).

### 6.3 Relasi Logis (tidak ada foreign key fisik)

```
Teams 1 ── N Users (team_id)
Users 1 ── N Users (supervisor_id)
Users 1 ── N Teams (lead_id)

Projects 1 ── N ProjectMembers ── N Users     (many-to-many)
Projects 1 ── N Tasks
Projects 1 ── N Worklogs
Projects 1 ── N Milestones
Projects 1 ── N Issues

Users 1 ── N Tasks (assignee_id, reporter_id)
Users 1 ── N Worklogs
Users 1 ── N Comments
Users 1 ── N Issues (reporter_id, resolver_id)
Users 1 ── N Notifications
Users 1 ── N Messages (sender_id, receiver_id)
Users 1 ── N AuditLogs

Tasks 1 ── N Comments
Tasks 1 ── N Worklogs
Tasks 1 ── N Issues

Messages 1 ── N Messages (reply_to_id)
```

Tidak ada validasi integritas referensial otomatis. Penghapusan user/project tidak meng-cascade; data anak bisa menjadi yatim.

### 6.4 Aturan Layer `DB` (`DatabaseService.gs`)

- **Cache berlapis:** `DB._mem` (per eksekusi) → `CacheService` key `HCS_SHEET_<sheet>` (TTL 120 s) → Google Sheets.
- Cache hanya disimpan bila JSON < 95.000 karakter (batas aman item CacheService 100 KB).
- `readAll(sheet, skipCache)`:
  - memvalidasi schema;
  - memformat Date → `yyyy-MM-dd`;
  - mengubah semua nilai → `String`;
  - membuang baris yang kolom pertamanya kosong.
- `insert`: LockService 15 s; isi UUID/created_at/updated_at bila kosong; `appendRow`; invalidasi cache.
- `insertBatch`: tulis satu range sekaligus.
- `updateById`: baca seluruh range, cari baris berdasarkan kolom pertama, update field yang diizinkan (tidak boleh `id` & `created_at`), set `updated_at`, tulis satu baris, invalidasi cache.
- `deleteById`: cari dari bawah, `deleteRow`.
- `clearSheetData`: hapus semua baris data (header tetap).
- `ensureSheet`: buat sheet + header + freeze baris 1 bila belum ada.
- `ensureAllSheets`: ensure semua schema; hapus `Sheet1` default bila kosong.

---

## 7. Backend per Service

### 7.1 `Config.gs`

**Konstanta:**
- `APP_CONFIG`: nama, tagline, timezone, `CACHE_TTL_SECONDS: 120`, `WORKLOG_EDIT_LIMIT_HOURS: 24` (tidak dipakai), nama spreadsheet.
- `ROLES`: `Admin`, `Manager`, `Team Leader`, `Member`, `Intern`, `PKL`, `KP`, `MagangHub`.
- `WORK_STATUSES`, `PROJECT_STATUSES`, `TASK_STATUSES`, `TASK_PRIORITIES`, `WORKLOG_STATUSES`, `ISSUE_STATUSES`, `ISSUE_URGENCIES`.
- `CHARACTER_PRESETS`: 6 karakter pixel (id, nama, warna, accent, room).
- `SHEET_SCHEMAS`: sumber kebenaran struktur sheet.
- `DEFAULT_CATEGORIES`: kategori dinamis berlabel Indonesia (`roles`, `project_statuses`, `task_statuses`, `priorities`, `work_statuses`, `rooms`, `issue_statuses`).

**Fungsi:**
- `getAppSpreadsheet()`: `getActiveSpreadsheet()` → `ScriptProperties.SPREADSHEET_ID` → buat baru + simpan ID.
- `nowIsoJakarta()`, `todayDateJakarta()`.
- `makeResponse(success, message, data)`.
- `getCategories()`: salin default, lalu overlay `Settings.app_categories` (JSON) bila ada; normalisasi ke `{value,label}`.
- `getCategoryValues(key)`.
- `saveCategories(currentUser, payload)`: **admin only**; tulis `Settings.app_categories`; audit.

> `getCategories()` dipakai untuk validasi status/priority/role. Jadi nilai valid = nilai di `Settings.app_categories` bila ada, jika tidak default.

### 7.2 `DatabaseService.gs`

Lihat §6.4. Objek global `DB` dengan method: `getSpreadsheet`, `getCacheKey`, `invalidateCache`, `ensureSheet`, `ensureAllSheets`, `readAll`, `findById`, `insert`, `insertBatch`, `updateById`, `deleteById`, `clearSheetData`.

### 7.3 `ValidationService.gs` (`Validator`)

| Fungsi | Perilaku |
|---|---|
| `sanitizeText` | Escape `& < > " '` + trim |
| `cleanString(val, maxLen)` | trim + potong panjang |
| `isValidEmail` | regex sederhana |
| `isValidUrl` | harus `http://` / `https://`; kosong = valid |
| `clampProgress` | 0–100, dibulatkan |
| `validateProjectInput` | nama wajib (create), status & priority harus ada di kategori |
| `validateTaskInput` | create: project, title, assignee wajib; status/priority valid; `Done` wajib `work_result`; URL valid |
| `validateWorklogInput` | create: tanggal, judul, deskripsi wajib; update: deskripsi tidak boleh kosong; URL valid |
| `validateIssueInput` | create: title, description, project wajib; urgency & status valid |

Catatan: `sanitizeText` **tidak dipakai** di service; service memakai `cleanString` (tidak escape). Escaping HTML dilakukan di frontend (`UI.escapeHtml`).

### 7.4 `AuthService.gs`

- `SESSION_TTL = 21600` (6 jam; batas maksimum CacheService).
- `getGoogleEmail()` → `Session.getActiveUser().getEmail()` lowercase/trim; kosong bila gagal.
- `createSessionToken(userId)` → UUID disimpan di cache `HCS_SESSION_<token>`.
- `resolveUser(token)`:
  1. `SeedService.ensureInitialized()`
  2. token → cache → cari user
  3. fallback: email Google aktif → cari user
  4. bila user `account_status !== 'Active'` → throw
  5. tidak ketemu → `null`
- `requireAuth(token)` → throw bila tidak ada user.
- `loginByEmail(email)`:
  - validasi format email;
  - bila email Google tersedia dan berbeda → tolak;
  - cari user; tolak bila tidak terdaftar / inactive;
  - buat token, audit `LOGIN`, return `{token, user}`.
- `logout(token)` → hapus cache.
- `getAuthBootstrap(token)`:
  - resolve user; buat token baru bila user valid tapi token kosong;
  - baca `Settings.allow_quick_login`;
  - `allowQuickLogin = !googleEmail || setting === 'true'`;
  - bila belum login & quick login diizinkan → kirim `demoAccounts` (user aktif, data terbatas);
  - return `{authenticated, token, user, googleEmail, demoAccounts}`.

**Penting:** tidak ada password. Otorisasi bergantung pada email Google (jika ada) + allowlist user + token cache.

### 7.5 `PermissionService.gs` (implementasi RBAC aktual)

| Method | Aturan |
|---|---|
| `isAdmin` | role `Admin` |
| `isManager` | role `Manager` |
| `isTeamLeader` | role `Team Leader` |
| `isMemberOrIntern` | bukan Admin/Manager/Team Leader |
| `canManageUsers` | Admin |
| `canViewUsers` | semua user login |
| `canManageProjects` | Admin / Team Leader |
| `canCreateOrAssignTasks` | Admin / Team Leader |
| `canDeleteTasks` | Admin / Team Leader |
| `canUpdateTask(user, task)` | Admin/TL selalu; Member/Intern hanya jika `assignee_id === user_id` |
| `canReviewWorklog` | Admin / Team Leader |
| `canViewWorklog` | Admin/Manager/TL semua; lainnya hanya milik sendiri |
| `canEditWorklog` | `Locked` hanya Admin; Admin semua; owner hanya status `Draft`, `Submitted`, `Returned for Revision` |
| `canManageIssues` | Admin / Team Leader |
| `canViewAudit` | semua login (tapi Member/Intern difilter ke log sendiri di `AuditService`) |
| `getUserProjectIds(userId)` | daftar `project_id` dari `ProjectMembers` |
| `canAccessProject(user, projectId)` | Admin/Manager/TL true; manager proyek true; member proyek true |

> **Catatan:** role `Manager` hanya bisa **melihat** (tidak manage), sesuai SRS. Role `Intern`, `PKL`, `KP`, `MagangHub` diperlakukan sebagai “member/intern”.

### 7.6 `UserService.gs`

- `listUsers(currentUser)`: semua login boleh; menambahkan `team_name` (fallback `'HCS Engineering'`).
- `createUser`: **Admin**; validasi nama/email/role; cek email duplikat; default work status/room/character; audit.
- `updateUser`: Admin **atau** diri sendiri. Field umum: nama, posisi, avatar, character, work_status (harus valid), room. Field admin-only: email, role, team_id, account_status, institution, intern_start/end, supervisor_id. Audit.
- `deleteUser`: **Admin**; tidak boleh hapus diri sendiri; audit.
- `listTeams`: baca Teams (tanpa cek izin; tidak diekspos API).
- `createTeam`: Admin (tidak diekspos API/UI).

### 7.7 `ProjectService.gs`

- `listProjects(currentUser)`:
  - Admin/Manager/TL melihat semua; Member/Intern hanya proyek yang diikuti atau `manager_id` dirinya.
  - `progress` **dihitung** dari task non-Cancelled: `round(done / total * 100)`; bila tidak ada task → pakai `progress` tersimpan.
  - menambahkan `manager_name`, `member_count`, `total_tasks`, `completed_tasks`, `remaining_tasks`, `members[]` (data user), `milestones[]` (urut `order_index`).
- `createProject`: Admin/TL; validasi; default kode `HCS-###`, manager = current user, start = hari ini, status `Active`, priority `Medium`, progress 0; **otomatis** menambahkan manager + pembuat ke `ProjectMembers`; audit.
- `updateProject`: Admin/TL; validasi; update field; progress di-clamp; audit.
- `addProjectMember`: Admin/TL; cek duplikat; kirim notifikasi ke anggota; audit.
- `removeProjectMember`: Admin/TL; hapus berdasarkan `ProjectMembers.id`; audit.
- `addMilestone`: Admin/TL; `order_index` otomatis; audit.
- `updateMilestoneStatus`: Admin/TL; bila `Completed` → notifikasi ke manager proyek; audit.

### 7.8 `TaskService.gs`

- `isOverdue(task, today)`: `due_date` ada, status bukan Done/Cancelled, `due_date < today` (perbandingan string `yyyy-MM-dd`).
- `listTasks(currentUser, filters)`:
  - Member/Intern: hanya task yang di-assign ke dirinya **atau** berada di proyek yang diikuti.
  - Filter: `project_id`, `assignee_id`, `status`, `priority`, `only_mine`.
  - Enrich: `project_name`, `project_code`, `assignee_name`, `assignee_character`, `reporter_name`, `is_overdue`, `checklist` (parse JSON), `comments[]` (+ nama & character komentator).
- `createTask`: Admin/TL; validasi; proyek harus ada; default status `To Do`, priority `Medium`, start hari ini; notifikasi assignee (jika bukan diri sendiri); audit.
- `updateTask`:
  - permission `canUpdateTask`;
  - validasi memakai **merge** `existing + payload`;
  - field editable: title, description, status, priority, start/due, work_result, attachment;
  - Admin/TL dapat mengubah project, assignee, estimated_hours;
  - semua boleh mengubah actual_hours, progress;
  - status `Done` memaksa progress = 100;
  - checklist disimpan sebagai `checklist_json`;
  - perubahan status → audit `STATUS_CHANGE` + notifikasi ke reporter; selain itu audit `UPDATE`.
- `deleteTask`: Admin/TL; audit.
- `addComment`: boleh jika punya akses proyek **atau** assignee task; isi wajib; notifikasi ke assignee (jika bukan diri sendiri); audit `COMMENT`.

### 7.9 `WorklogService.gs`

- `listWorklogs(currentUser, filters)`:
  - filter visibilitas `canViewWorklog`;
  - filter: user, project, `activity_date`, `start_date`, `end_date`, `submission_status`;
  - sort tanggal aktivitas desc, lalu `created_at` desc;
  - enrich: nama/role/character user, nama proyek, judul task, nama reviewer.
- `createWorklog`:
  - validasi;
  - status hanya `Draft`/`Submitted`, default `Submitted`;
  - simpan worklog;
  - **sinkronisasi task**: jika `task_id` terhubung dan user boleh update task → set `progress`; jika progress 100 + `work_result` diisi + task belum Done → set task `In Review` + `work_result`;
  - audit.
- `updateWorklog`: cek `canEditWorklog`; validasi; field; status hanya Draft/Submitted; audit.
- `reviewWorklog`: Admin/TL; decision hanya `Reviewed`, `Returned for Revision`, `Locked`; set reviewer/notes/time; notifikasi ke pemilik; audit.
- `getDailySubmissionSummary(currentUser, date)`:
  - semua user aktif;
  - hitung worklog tanggal itu;
  - status prioritas: `Locked` > `Reviewed` > `Returned for Revision` > `Submitted` > `Draft` > `Not Submitted`;
  - return `{user_id, full_name, role, position, character_id, count, status, latest_title}`.
  - `latest_title` memakai elemen terakhir array (urutan sheet), bukan sort.

> `WORKLOG_EDIT_LIMIT_HOURS` (24 jam) **tidak diterapkan** di mana pun.

### 7.10 `IssueService.gs`

- `listIssues`: Member/Intern hanya issue di proyek yang diakses atau yang dilaporkannya; filter project/status/urgency; sort `created_at` desc; enrich nama proyek, task, reporter, resolver.
- `createIssue`: semua user; validasi; status awal `Open`; notifikasi ke Project Manager (jika bukan pelapor); audit.
- `updateIssue`: Admin/TL **atau** reporter/resolver; validasi; update title/description/urgency/status/resolution_notes; `resolver_id` hanya Admin/TL; audit.

### 7.11 `NotificationService.gs`

- `notify(userId, type, title, message, entityType, entityId)` → insert `Notifications`, `is_read='false'`; error ditelan.
- `listForUser(currentUser, limit)` → milik sendiri, sort terbaru, default 30.
- `markAsRead(currentUser, id)` → `'ALL'` (loop update per baris) atau satu notifikasi milik sendiri.
- `sendDailyWorklogReminders()` → user aktif yang wajib lapor (member/intern/TL) tanpa worklog status `Submitted`/`Reviewed`/`Locked` hari ini → kirim notifikasi; return jumlah.
- Diekspos sebagai `triggerDailyWorklogReminders()` (siap dipasang time-driven trigger; **belum ada trigger** di repo).

### 7.12 `ReportService.gs`

#### `getDashboardBundle(currentUser)`

Memanggil:
`ProjectService.listProjects`, `TaskService.listTasks`, `UserService.listUsers`, `WorklogService.listWorklogs`, `IssueService.listIssues`, `NotificationService.listForUser`, `WorklogService.getDailySubmissionSummary`.

KPI:
- `totalProjects`, `activeProjects`
- `totalTasks` (non-Cancelled), `completedTasks`, `inProgressTasks`, `overdueTasks`, `blockedTasks`
- `taskCompletionRate = round(completed / applicable * 100)`
- `activeMembers`
- `submittedTodayCount` (jumlah user dengan status Submitted/Reviewed/Locked)
- `dailySubmissionRate = round(submittedTodayCount / activeMembers * 100)`
- `activeBlockersCount` (status bukan Resolved/Closed)

Tambahan:
- `upcomingDeadlines`: task non-Done dengan due_date, sort naik, 8 teratas (termasuk yang sudah lewat).
- `recentActivities`: 10 audit log terbaru (**tanpa filter permission**).
- `teamSnapshot`: per user aktif: task aktif (prioritas In Progress), jumlah task aktif/overdue/high, worklog terbaru, status worklog hari ini, presence.
- `worklogs` dipotong 60, `notifications` dipotong 15.
- `categories` ikut dikirim.

#### `generateReport(currentUser, params)`

Jenis laporan dan output:

| `report_type` | Kolom |
|---|---|
| `Project Progress Report` | Kode, Nama Project, PM, Status, Prioritas, Total Task, Selesai, Progress, Deadline |
| `Task Completion Report` | Judul, Project, Assignee, Status, Prioritas, Progress, Deadline, Overdue |
| `Overdue Task Report` | sama, hanya task overdue |
| `Team Workload Report` | Nama, Role, Posisi, Task Aktif, Prioritas Tinggi, Overdue, Status Kerja |
| `Blocker & Issue Report` | Judul Kendala, Project, Pelapor, Urgensi, Status, Resolver, Tanggal |
| selain itu (Daily/Weekly/Monthly/Worklog Submission) | Tanggal, Anggota, Project, Task, Aktivitas, Hasil, Progress, Status |

Catatan:
- Filter `project_id` berlaku ke proyek/task/worklog/issue.
- Filter `user_id` berlaku ke task/worklog/user.
- Filter tanggal **hanya** memfilter worklog; laporan task/issue tidak terpengaruh tanggal.
- Return `{report_type, generated_at, columns[], rows[][]}`.

### 7.13 `ChatService.gs`

- `listMessages(currentUser, targetId)`:
  - `TEAM`/kosong → channel `TEAM`;
  - selain itu → DM antara current user dan target;
  - sort `created_at` naik, ambil 100 terakhir;
  - enrich nama/role/character pengirim dan data reply;
  - guard `hasReply` mengabaikan `reply_to_id` lama yang berisi timestamp (bug data historis).
- `sendMessage`:
  - isi wajib;
  - DM: penerima harus ada;
  - simpan `receiver_id='TEAM'` + `channel='TEAM'` untuk grup;
  - notifikasi penerima untuk DM (bukan diri sendiri);
  - enrich hasil.
- `forwardMessage`: boleh jika pesan grup atau peserta DM; prefix `[Diteruskan dari <nama>]\n`; panggil `sendMessage`.
- `deleteMessage`: hanya pengirim atau Admin; audit.

### 7.14 `AuditService.gs`

- `log(user, action, entityType, entityId, details)`: insert; error tidak menggagalkan operasi utama.
- `listLogs(currentUser, limit)`: semua login; Member/Intern hanya log sendiri; sort `created_at` desc; default 100.

### 7.15 `SeedService.gs`

- `SEED_VERSION = 'v2_team_project_9'`.
- `ensureInitialized()`:
  - cek `ScriptProperties.HCS_SEED_VERSION`; jika sama → return.
  - lock 20 s; cek ulang;
  - `DB.ensureAllSheets()`;
  - `resetAndSeedDemoData()`;
  - simpan `HCS_INITIALIZED` + `HCS_SEED_VERSION`.
- `resetAndSeedDemoData()`: **menghapus data** sheet `Teams, Users, Projects, ProjectMembers, Milestones, Tasks, Worklogs, Comments, Issues, Notifications, Settings` (bukan `AuditLogs`, bukan `Messages`) lalu seed ulang.
- Seed berisi: 1 tim, 9 anggota + 1 admin, 2 proyek, 18 project member, 3 milestone, 5 task, 2 worklog, 1 setting `allow_quick_login=true`, 1 audit `SEED`.

---

## 8. API Surface (`Code.gs`)

Semua fungsi `api*` memakai `withErrorHandling` dan `AuthService.requireAuth(token)` kecuali auth sendiri.

### 8.1 Auth

| API | Service | Keterangan |
|---|---|---|
| `apiGetAuthBootstrap(token)` | `AuthService.getAuthBootstrap` | bootstrap login + demo accounts |
| `apiLoginByEmail(email)` | `AuthService.loginByEmail` | login email |
| `apiLogout(token)` | `AuthService.logout` | hapus sesi |

### 8.2 Data utama

| API | Service | Keterangan |
|---|---|---|
| `apiGetDashboardBundle(token)` | `ReportService.getDashboardBundle` | **satu-satunya sumber data baca untuk seluruh UI** |

### 8.3 User & Team

| API | Service | Izin |
|---|---|---|
| `apiCreateUser` | `UserService.createUser` | Admin |
| `apiUpdateUser` | `UserService.updateUser` | Admin / self |
| `apiDeleteUser` | `UserService.deleteUser` | Admin |
| `apiCreateTeam` | `UserService.createTeam` | Admin (belum ada UI) |

### 8.4 Project & Milestone

| API | Service | Izin |
|---|---|---|
| `apiCreateProject` | `ProjectService.createProject` | Admin/TL |
| `apiUpdateProject` | `ProjectService.updateProject` | Admin/TL |
| `apiAddProjectMember` | `ProjectService.addProjectMember` | Admin/TL |
| `apiRemoveProjectMember` | `ProjectService.removeProjectMember` | Admin/TL |
| `apiAddMilestone` | `ProjectService.addMilestone` | Admin/TL |
| `apiUpdateMilestoneStatus` | `ProjectService.updateMilestoneStatus` | Admin/TL |

### 8.5 Task & Komentar

| API | Service | Izin |
|---|---|---|
| `apiCreateTask` | `TaskService.createTask` | Admin/TL |
| `apiUpdateTask` | `TaskService.updateTask` | Admin/TL atau assignee |
| `apiDeleteTask` | `TaskService.deleteTask` | Admin/TL |
| `apiAddTaskComment` | `TaskService.addComment` | akses proyek / assignee |

### 8.6 Worklog

| API | Service | Izin |
|---|---|---|
| `apiCreateWorklog` | `WorklogService.createWorklog` | semua login |
| `apiUpdateWorklog` | `WorklogService.updateWorklog` | `canEditWorklog` (belum ada UI edit) |
| `apiReviewWorklog` | `WorklogService.reviewWorklog` | Admin/TL |

### 8.7 Issue

| API | Service | Izin |
|---|---|---|
| `apiCreateIssue` | `IssueService.createIssue` | semua login |
| `apiUpdateIssue` | `IssueService.updateIssue` | Admin/TL atau reporter/resolver |

### 8.8 Notifikasi, Laporan, Audit, Sistem

| API | Service | Izin |
|---|---|---|
| `apiMarkNotificationRead(token, id)` | `NotificationService.markAsRead` | pemilik notifikasi |
| `apiGenerateReport(token, params)` | `ReportService.generateReport` | semua login |
| `apiListAuditLogs(token, limit)` | `AuditService.listLogs` | semua login (member = sendiri) |
| `apiGetDatabaseInfo(token)` | inline di `Code.gs` | Admin |
| `apiSaveCategories(token, categories)` | `Config.saveCategories` | Admin (belum ada UI) |

### 8.9 Chat

| API | Service | Izin |
|---|---|---|
| `apiListMessages(token, targetId)` | `ChatService.listMessages` | peserta/anggota tim |
| `apiSendMessage(token, targetId, content, replyToId)` | `ChatService.sendMessage` | semua login |
| `apiForwardMessage(token, messageId, targetId)` | `ChatService.forwardMessage` | yang boleh membaca pesan |
| `apiDeleteMessage(token, messageId)` | `ChatService.deleteMessage` | pengirim/Admin |

### 8.10 Trigger

| Fungsi | Keterangan |
|---|---|
| `triggerDailyWorklogReminders()` | Mengirim reminder; return jumlah. **Bukan** envelope response. |

### 8.11 Yang tidak diekspos sebagai API

`listUsers`, `listTeams`, `listProjects`, `listTasks`, `listWorklogs`, `listIssues`, `listForUser`, `getDailySubmissionSummary`, `getCategories` — hanya dipakai internal/di dalam bundle.

---

## 9. Frontend

### 9.1 `Index.html` — Shell

**Struktur DOM penting:**

| ID / selector | Fungsi |
|---|---|
| `#loading-overlay`, `#loading-text` | overlay loading global |
| `#login-screen`, `#login-form`, `#login-email` | layar login (layout dua panel: hero kiri, form kanan) |
| `.login-hero`, `.login-hero-illustration`, `.login-form-pane` | panel branding + ilustrasi pixel / panel form |
| `.login-partner-logos` | logo Danantara / DEFEND ID / LEN di panel form |
| `#demo-accounts-box`, `#demo-accounts-count` | tombol daftar akun demo (modal) |
| `#app-shell` | shell aplikasi |
| `#sidebar`, `#sidebar-overlay` | sidebar + overlay mobile |
| `.nav-item[data-page]` | menu: dashboard, my-tasks, projects, worklogs, team, chat, issues, reports, settings |
| `#sidebar-user-name`, `#sidebar-user-role` | info user sidebar |
| `#page-title` | judul halaman topbar |
| `#global-search`, `#global-search-results` | pencarian global |
| `#topbar-date` | jam live WIB |
| `#tour-help-btn`, `#theme-toggle-btn` | panduan & tema |
| `#notif-badge`, `#notif-dropdown`, `#notif-list` | notifikasi |
| `#topbar-avatar`, `#topbar-user-short` | profil topbar |
| `#main-content` | konten halaman dinamis |
| `#modal-backdrop`, `#modal-title`, `#modal-body` | modal global |
| `#toast-container` | toast |

**Include (urutan):** `Styles`, `PartnerLogos`, `Logo`, `Components`, `Dashboard`, `Projects`, `Tasks`, `Worklogs`, `Team`, `Chat`, `Issues`, `Reports`, `Settings`, `Scripts`.

> **Temuan:** CSS `.top-progress-bar` dan JS `App.setTopLoading()` merujuk `#top-progress-bar`, tetapi elemen tersebut **tidak ada** di `Index.html`. Akibatnya indikator progress atas tidak pernah muncul (no-op).

### 9.2 `Scripts.html` — `App`

**State:**
```js
App = {
  token,                 // dari localStorage 'HCS_TOKEN'
  user,                  // user aktif
  bundle,                // hasil apiGetDashboardBundle
  currentPage,           // default 'dashboard'
  searchQuery,
  demoAccounts,
  _clockTimer, _chartPromise
}
```

**Alur init:**
1. Terapkan preferensi localStorage: `HCS_REDUCED_MOTION`, `HCS_THEME`, `HCS_SIDEBAR_COLLAPSED`.
2. `syncThemeButton()`, `startLiveClock()`.
3. `apiGetAuthBootstrap(token)`.
4. Bila authenticated → simpan token, set user, `enterApp()`; selain itu `showLogin()`.

**Method penting:**
- `runGas(fn, args)` → Promise wrapper `google.script.run`.
- `callServerRaw(fn, args)` → set loading, toast error bila gagal.
- `callServer(fn, args, successMsg)` → toast sukses + `refreshData()`.
- `enterApp()` → tampilkan shell, pakai bundle cache `HCS_BUNDLE_CACHE_<userId>` bila ada, lalu refresh.
- `refreshData()` → `apiGetDashboardBundle`, simpan cache localStorage, render notifikasi + halaman.
- `navigate(page)` → set halaman, update menu & judul, render.
- `renderCurrentPage()` → dispatch ke `DashboardView/TasksView/ProjectsView/WorklogsView/TeamView/ChatView/IssuesView/ReportsView/SettingsView`.
- `handleGlobalSearch(q)` → cari proyek/task/user, tampilkan dropdown.
- `toggleTheme`, `toggleReducedMotion`, `toggleSidebar`, `toggleSidebarCollapse`, `toggleNotifications`, `markAllNotificationsRead`.
- `startTour(force)` → tour onboarding; disimpan per user `HCS_TOUR_SEEN_<userId>`.
- `canManageProjects()`, `canManageTasks()`, `canReviewWorklog()` → cek role client-side.

**Cache localStorage:**
- `HCS_TOKEN`
- `HCS_BUNDLE_CACHE_<userId>`
- `HCS_TOUR_SEEN_<userId>`
- `HCS_THEME` (`light`/`dark`)
- `HCS_REDUCED_MOTION`
- `HCS_SIDEBAR_COLLAPSED`

### 9.3 `Components.html` — `UI`

- `CHARACTER_COLORS`: 6 palette (body, visor, hair).
- `escapeHtml(str)` → escape 5 karakter.
- `getAnimClass(status)`:
  - `Working` → `anim-working`
  - `Completed` → `anim-celebrate`
  - `Blocked` → `anim-blocked`
  - lainnya → `anim-idle`
- `renderPixelAvatar(characterId, workStatus, size)` → SVG 16×16: rambut, kepala, mata, badan, tangan, kaki; komputer saat Working; badge `!` saat Blocked; bintang saat Completed.
- `ICONS` + `icon(name, size)`.
- `STATUS_LABELS`, `PRIORITY_LABELS` (terjemahan Indonesia).
- `getCategoryItems(key)` → `App.bundle.categories[key]`.
- `getCategoryLabel(key, val)`, `findDynamicLabel(val)`.
- `statusBadge(status)` → kelas `badge-*` + label dinamis.
- `priorityBadge(priority)`.
- `toast(message, type)` → 3.6 detik.
- `confirm(opts)` / `prompt(opts)` → Promise + modal.
- `openModal(title, html)` / `closeModal()`.
- `actionMenu(itemsHtml)`, `toggleActionMenu(btn, e)`, `closeAllActionMenus()`.
- `renderSkeleton()`.
- **Date picker custom:** `initDatePickers(root)` mengubah `input[type=date]` → hidden input + trigger; popup kalender Indonesia (`MONTHS_ID`, `WEEKDAYS_ID`), tombol Hapus/Hari Ini; event `change` dipancarkan.
- **Select custom:** `initSelects(root)` menyembunyikan `<select>` native, membuat trigger + popup; guard `data-cs-init`.
- `Tour`: 6 langkah (welcome, dashboard, tugas, worklog, ruang tim, tombol bantuan).
- Global click menutup menu/date picker/select/search.

### 9.4 Views

#### `DashboardView`
- Sapaan + tombol “Isi Laporan Harian”, “Muat Ulang”.
- 5 KPI card: proyek aktif, total tugas, tugas selesai, tugas terlambat, % laporan hari ini.
- Grid kartu proyek (progress, PM, anggota, deadline) → klik buka detail.
- 3 panel: deadline terdekat, kendala aktif, aktivitas terbaru.

#### `ProjectsView`
- Mode list (grid kartu) + detail.
- Detail tab: **Ringkasan**, **Daftar Tugas**, **Anggota**, **Tahapan (milestone)**.
- Create/Edit proyek (Admin/TL). Edit tersedia lewat menu aksi di kartu dan tombol di tab Ringkasan.
- Form edit lengkap: nama, kode, manajer, tanggal mulai, target selesai, prioritas, status, deskripsi.
- Filter status di daftar proyek (`Semua Status`, Planning, Active, On Hold, Completed, Cancelled).
- Tambah/hapus anggota; tambah milestone; tandai milestone selesai.
- **Belum ada fitur hapus/arsip proyek** — lifecycle memakai perubahan status.
- Progress dihitung backend.

#### `TasksView`
- Default `onlyMine = true`; tombol “Tugas Saya” / “Semua Tugas”.
- Filter proyek; view mode: **ToDoList (Kanban)**, **Daftar**, **Kalender**.
- Kanban: 6 kolom (semua `task_statuses` kecuali `Cancelled`), drag-and-drop.
  - Drop ke `Done` ditolak bila `work_result` kosong → buka detail dengan status terpaksa Done.
- List: tabel.
- Calendar: dikelompokkan per `due_date`.
- Modal detail: status, progress, work_result, attachment, komentar; tombol hapus (Admin/TL).
- Create modal (Admin/TL).
- Komentar langsung dari modal.

#### `WorklogsView`
- Form lengkap: tanggal, proyek, task, judul, progress, durasi, deskripsi, hasil, blocker, next plan, attachment.
- Tombol “Kirim Laporan” (`Submitted`) / “Simpan Draf” (`Draft`) mengisi `_submitMode` saat klik.
- Tab: **Laporan Saya**, **Laporan Tim** (jika reviewer/Manager), **Status Lapor Hari Ini**.
- Filter tanggal; “Muat Lebih Banyak” (+10).
- Aksi review: Reviewed / Kembalikan Revisi (dengan catatan) / Lock.
- Tidak ada UI edit worklog (meski API tersedia).

#### `TeamView`
- Kartu “Status Saya” + select work status & room + tombol perbarui.
- Mode **Kantor Virtual** (grid ruangan) / **Tabel Tim**.
- Ruangan dari kategori `rooms`.
- Avatar bisa di-drag ke ruangan lain: hanya diri sendiri atau Admin.
- Klik avatar → modal detail (project/task aktif, jumlah task, overdue, worklog terbaru).

#### `ChatView`
- Target: `TEAM` atau user lain (DM).
- Sidebar channel + daftar anggota aktif.
- Bubble chat; menu hover: balas, teruskan, hapus.
- Reply preview; forward modal pilih target.
- Polling 6 detik hanya saat halaman chat aktif; berhenti saat pindah halaman.
- `loadMessages` memakai `App.runGas` (tanpa loading global).

#### `IssuesView`
- Tabel issue + filter status.
- Create modal: judul, proyek, task opsional, urgensi, deskripsi.
- Update modal: status, resolver (hanya Admin/TL), resolution notes.

#### `ReportsView`
- 2 grafik Chart.js: bar progress proyek; doughnut status task (`To Do`, `In Progress`, `In Review`, `Blocked`, `Done`).
- Form: 9 jenis laporan, filter proyek, anggota, tanggal.
- Tombol Tampilkan / Unduh CSV / Cetak-PDF.
- `exportCsv` membuat Blob + link download.
- `window.print()` + CSS `@media print`.

#### `SettingsView`
- Profil: nama, posisi, pixel character (6 pilihan).
- Preferensi: tema, reduced motion, buka panduan.
- Admin: info spreadsheet DB, kelola pengguna (tambah/edit/nonaktifkan/hapus), audit log.
- Riwayat aktivitas (semua user).
- Manajemen kategori dinamis **sudah dihapus** dari UI (meski backend masih mendukung).

---

## 10. Design System (`Styles.html`)

**Token utama (`:root`):**

| Token | Dark | Light |
|---|---|---|
| `--bg-main` | `#10131A` | `#F1F5F9` |
| `--bg-secondary` | `#181D27` | `#FFFFFF` |
| `--bg-card` | `#202735` | `#FFFFFF` |
| `--bg-card-hover` | `#262F40` | `#F8FAFC` |
| `--border-color` | `rgba(148,163,184,.14)` | `rgba(15,23,42,.12)` |
| `--text-primary` | `#F8FAFC` | `#0F172A` |
| `--text-secondary` | `#94A3B8` | `#475569` |
| `--accent` | `#3B82F6` | sama |
| `--success` | `#22C55E` | sama |
| `--warning` | `#F59E0B` | sama |
| `--danger` | `#EF4444` | sama |
| `--purple` | `#8B5CF6` | sama |
| `--radius-sm/md/lg` | 8/12/16 px | sama |
| `--sidebar-width` | 256 px | sama |
| `--sidebar-collapsed-width` | 72 px | sama |
| `--topbar-height` | 68 px | sama |

**Kelas penting:**
- Utility: `.hidden`, `.flex`, `.items-center`, `.justify-between`, `.gap-2/3/4`, `.mt-2/3/4`, `.mb-3/4`, `.text-muted`, `.text-sm`, `.text-xs`, `.font-semibold`, `.font-bold`, `.w-full`.
- Tombol: `.btn`, `.btn-primary`, `.btn-success`, `.btn-warning`, `.btn-danger`, `.btn-ghost`, `.btn-sm`.
- Form: `.form-group`, `.form-label`, `.form-control`.
- Layout: `.card`, `.card-header`, `.card-title`, `.grid-kpi`, `.grid-2`, `.grid-3`.
- Badge: `.badge-{blue,green,amber,red,purple,gray}`.
- Progress: `.pixel-progress`, `.pixel-progress-fill` (+ `.success`).
- Login: `.login-screen`, `.login-card`, `.login-hero`, `.login-form-pane`, `.demo-accounts-grid`, `.demo-account-btn`.
- Shell: `.app-shell`, `.sidebar`, `.sidebar-brand`, `.brand-logo`, `.nav-item`, `.topbar`, `.main-wrapper`, `.main-content`.
- Tabel: `.table-wrap`.
- Kanban: `.kanban-board`, `.kanban-col`, `.kanban-card`, `.drag-over`.
- Virtual office: `.virtual-office-grid`, `.office-room`, `.office-avatars`, `.pixel-agent-tile`, `.is-self`, `.is-draggable`, `.self-badge`.
- Animasi: `.anim-idle`, `.anim-working`, `.anim-celebrate`, `.anim-blocked` + keyframes pixel*.
- Modal/toast: `.modal-backdrop`, `.modal-box`, `.toast-container`, `.toast`, `.dialog-box`, `.dialog-icon`.
- Menu aksi: `.action-menu-wrap`, `.action-menu-dropdown`, `.action-menu-item` (+ `.danger`).
- Date picker: `.dp-trigger`, `.dp-popup`, `.dp-grid`, `.dp-day`, `.dp-footer`.
- Select: `.cs-trigger`, `.cs-popup`, `.cs-option`.
- Tour: `.tour-backdrop`, `.tour-spotlight`, `.tour-popover`.
- Chat: `.chat-layout`, `.chat-sidebar`, `.chat-main`, `.chat-messages`, `.chat-bubble`, `.chat-bubble-row.mine`, `.chat-input-bar`, `.chat-reply-preview`, `.chat-reply-quote`.
- Tabs: `.tabs`, `.tab-btn`.
- Skeleton: `.skeleton`, `.skeleton-line`, `.skeleton-title`, `.top-progress-bar` (elemennya tidak ada).
- Print: `@media print` menyembunyikan sidebar/topbar/`.no-print`, memaksa background putih.

**Responsif:** breakpoint utama 1280, 1120, 1024, 960, 820, 780, 768, 640, 520 px.
**Reduced motion:** `body.reduced-motion` + `prefers-reduced-motion`.

---

## 11. Auth & RBAC Aktual vs SRS

### 11.1 Ringkasan izin implementasi

| Fitur | Admin | Manager | Team Leader | Member/Intern |
|---|---|---|---|---|
| Lihat user | ✅ | ✅ | ✅ | ✅ |
| Buat/ubah/hapus user | ✅ | ❌ | ❌ | ❌ |
| Buat/edit proyek | ✅ | ❌ | ✅ | ❌ |
| Tambah/hapus member proyek | ✅ | ❌ | ✅ | ❌ |
| Buat task | ✅ | ❌ | ✅ | ❌ |
| Update task | ✅ | ❌ | ✅ | hanya task sendiri |
| Hapus task | ✅ | ❌ | ✅ | ❌ |
| Review worklog | ✅ | ❌ | ✅ | ❌ |
| Lihat semua worklog | ✅ | ✅ | ✅ | ❌ (hanya sendiri) |
| Edit worklog sendiri | ✅ | ❌ (bukan miliknya) | ✅ | status Draft/Submitted/Returned |
| Lock worklog | ✅ | ❌ | ✅ | ❌ |
| Buat issue | ✅ | ✅ | ✅ | ✅ |
| Update issue | ✅ | ❌ | ✅ | reporter/resolver |
| Lihat audit | ✅ | ✅ | ✅ | hanya sendiri |
| Info database | ✅ | ❌ | ❌ | ❌ |

### 11.2 Perbedaan dengan SRS

- SRS: Manager punya “View” untuk project/task/worklog — implementasi memungkinkan Manager melihat data (karena `listProjects`/`listTasks` hanya membatasi member, dan `canViewWorklog` Manager true).
- SRS: Member boleh “Create/Update issue” — implementasi membatasi update ke reporter/resolver atau Admin/TL.
- SRS: “Audit Log — Member: Own History” — implementasi `AuditService.listLogs` memfilter member ke log sendiri, **tetapi** `getDashboardBundle().recentActivities` mengambil 10 audit log terbaru tanpa filter, sehingga member bisa melihat aktivitas user lain di dashboard.
- SRS menyarankan **tidak** mengaktifkan akses anonim; `appsscript.json` justru `ANYONE_ANONYMOUS` + `executeAs: USER_DEPLOYING`.

---

## 12. Business Rules yang Benar-Benar Diterapkan

Sesuai SRS §9, status implementasi:

| # | Aturan | Status | Lokasi |
|---|---|---|---|
| 1 | Akun harus aktif | ✅ | `AuthService.resolveUser` |
| 2 | Task wajib punya project & assignee | ✅ | `Validator.validateTaskInput` |
| 3 | Task Done wajib `work_result` | ✅ | `validateTaskInput` + UI drop handler |
| 4 | Worklog wajib tanggal & deskripsi | ✅ | `validateWorklogInput` |
| 5 | Boleh banyak worklog per hari | ✅ | tidak ada batasan unik |
| 6 | Worklog bisa terhubung project & task | ✅ | schema + service |
| 7 | Perubahan status task tercatat | ✅ | `TaskService.updateTask` → audit `STATUS_CHANGE` |
| 8 | Overdue dihitung otomatis | ✅ (dihitung saat baca, tidak disimpan) | `TaskService.isOverdue` |
| 9 | Draft bukan submitted | ✅ | `getDailySubmissionSummary` |
| 10 | Reviewed hanya bisa diubah lewat revisi | ⚠️ Sebagian | owner diblokir; Admin bisa edit semua non-Locked |
| 11 | Tidak boleh ubah data user lain tanpa izin | ✅ | `UserService.updateUser` |
| 12 | Data historis tidak dihapus tanpa otorisasi | ⚠️ Sebagian | delete hanya Admin/TL; audit ada; tidak ada soft delete |
| 13 | Progress proyek dari task/milestone | ✅ (task saja) | `ProjectService.listProjects` |
| 14 | Semua waktu Asia/Jakarta | ✅ | `APP_CONFIG.TIMEZONE` |
| 15 | Durasi opsional | ✅ | tidak divalidasi wajib |

---

## 13. Seed & Data Demo

### 13.1 Isi seed

**Tim:** `HCS Team Project` — “Tim pengembangan aplikasi internal HCS (9 Anggota)”.

**Anggota (9):**

| Nama | Email | Role | Posisi | Character | Status | Room |
|---|---|---|---|---|---|---|
| Imam | `imam@len.co.id` | Team Leader | Project Manager | `char-lead-purple` | Working | Project Room |
| Farhan | `farhan@len.co.id` | Member | Team Project | `char-dev-blue` | Working | Development Room |
| Jihad Akbar | `jihad.akbar@len.co.id` | Member | Team Project | `char-qa-green` | Working | Development Room |
| Inka Aqila | `inka.aqila@len.co.id` | Member | Team Project | `char-ui-amber` | In Meeting | Project Room |
| Zidny | `zidny@len.co.id` | Member | Team Project | `char-ops-rose` | Working | Testing Room |
| Rasya Syahreza | `rasya.syahreza@len.co.id` | Member | Team Project | `char-dev-blue` | Working | Development Room |
| Al Azka | `al.azka@len.co.id` | Member | Team Project | `char-intern-cyan` | Online / Available | Development Room |
| Rifky | `rifky@len.co.id` | Member | Team Project | `char-qa-green` | Working | Testing Room |
| Syifa | `syifa@len.co.id` | Member | Team Project | `char-ui-amber` | Online / Available | Meeting Room |

**Admin (1):** `System Admin` — email pemilik script (`Session.getEffectiveUser()`), fallback `admin.hcs@len.co.id`, role `Admin`, posisi `Administrator`.

**Proyek (2):**
1. `LEN HCS Project Hub` (`HCS-HUB-01`) — Critical, Active, progress 55%, manager Imam.
2. `Internal HR Management System` (`HCS-HRIS-02`) — High, Active, progress 35%, manager Imam.

**ProjectMembers:** 9 user × 2 proyek = 18 baris (Admin tidak dimasukkan).

**Milestone (3, proyek 1):**
1. Requirement & System Design — Completed.
2. Core Backend & RBAC — In Progress.
3. UI/UX & UAT Team Project — Pending.

**Task (5):**

| Task | Proyek | Assignee | Status | Priority | Progress |
|---|---|---|---|---|---|
| Implementasi Authentication & RBAC | HUB | Rasya | In Progress | High | 75 |
| Desain UI Dashboard & Theme System | HUB | Inka | Done | Medium | 100 |
| Integrasi Google Sheets Batch Service | HUB | Farhan | In Review | Critical | 90 |
| Pengujian Modul Daily Worklog | HRIS | Zidny | To Do | Medium | 20 |
| Setup Struktur Database HRIS | HRIS | Jihad | In Progress | High | 50 |

**Worklog (2):** Rasya (Submitted), Inka (Reviewed oleh Imam).

**Settings (1):** `allow_quick_login = true`.

### 13.2 Kondisi `local-db.json` saat ini

| Sheet | Baris data |
|---|---:|
| Users | 10 |
| Teams | 1 |
| Projects | 2 |
| ProjectMembers | 18 |
| Tasks | 5 |
| Worklogs | 2 |
| Comments | 0 |
| Issues | 0 |
| Notifications | 4 |
| Milestones | 3 |
| AuditLogs | 15 |
| Settings | 1 |
| Messages | 1 |

`properties`: `HCS_INITIALIZED=true`, `HCS_SEED_VERSION=v2_team_project_9`.

### 13.3 Akun demo

Semua user aktif muncul di modal login saat quick login diizinkan. Tidak ada password; memilih akun = login sebagai akun itu (di lokal). Di production, bila email Google terdeteksi, `loginByEmail` menolak email yang berbeda.

---

## 14. Local Server (`local-server.js`) — Detail

- Port: `process.env.PORT || 3000`.
- Store: `local-db.json` `{ properties, sheets: { NamaSheet: [ [header], [row], ... ] } }`.
- Setiap operasi tulis memanggil `saveStore()` (tulis seluruh file).
- Cache: `Map` in-memory dengan TTL; hilang saat restart.
- Lock: no-op.
- Polyfill:
  - `PropertiesService.getScriptProperties()` → `store.properties`.
  - `CacheService.getScriptCache()` → `get/put/remove/removeAll`.
  - `SpreadsheetApp` → mock spreadsheet (`getSheetByName`, `insertSheet`, `getSheets`, `deleteSheet`, `create`).
  - `Session.getActiveUser().getEmail()` → `''` (selalu).
  - `Session.getEffectiveUser().getEmail()` → `admin.hcs@len.co.id`.
  - `Utilities.getUuid()` → `crypto.randomUUID()`.
  - `Utilities.formatDate(date, tz, fmt)` → konversi manual UTC+7; `yyyy-MM-dd` atau ISO.
- Rendering:
  - `renderIndexHtml()` membaca `Index.html`, mengganti regex `<?!= include('X'); ?>` dengan isi file, lalu menyuntik shim sebelum `</head>`.
- RPC:
  - `POST /_gas_rpc` body `{ fn, args }`; cek `typeof sandbox[fn] === 'function'`; panggil; return `{result}` atau `{error}`.
  - Shim `google.script.run` memakai `Proxy` sehingga `withSuccessHandler`/`withFailureHandler` dan pemanggilan fungsi apa pun didukung.
- Keterbatasan:
  - Tidak ada static file server (`/img/...` 404), tetapi aset sudah base64.
  - Chart.js tetap butuh internet.
  - Perilaku Google Sheets nyata (parsing tanggal, batas sel) tidak disimulasikan.
  - Tidak ada isolasi multi-user; semua request memakai `store` global yang sama.

---

## 15. Deployment & Konfigurasi

### 15.1 `appsscript.json`

```json
{
  "timeZone": "Asia/Jakarta",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
```

### 15.2 `.clasp.json`

- `scriptId`: `1jDYBkOTFOL0fXIejzb8iG283N33qpYuvNfKiV8DVQmjg6XoHjNigjUa6`
- `rootDir`: `""`
- Ekstensi: `.js`, `.gs`, `.html`, `.json`
- `skipSubdirectories: false`

### 15.3 Alur deploy yang disarankan

1. `clasp login`
2. `clasp push`
3. Buka editor Apps Script → Deploy → New deployment → Web app.
4. Pastikan akses & eksekusi sesuai kebijakan IT.
5. Pasang trigger harian untuk `triggerDailyWorklogReminders` bila reminder ingin aktif (Triggers → Add Trigger → Time-driven → Day timer).

### 15.4 Catatan deployment penting

- `doGet` memanggil `SeedService.ensureInitialized()` pada setiap pembukaan. Jika `SEED_VERSION` diubah, **data akan di-reset** pada pembukaan berikutnya.
- Admin otomatis = email yang men-deploy (effective user) saat seed pertama.
- Spreadsheet DB disimpan di akun deployer; ID di `ScriptProperties`.
- Tidak ada `package.json`, test suite, linter, atau README.

---

## 16. Temuan, Bug, dan Risiko (Known Issues)

### 16.1 Keamanan / akses

1. **Akses anonim + execute as deployer.** `ANYONE_ANONYMOUS` + `USER_DEPLOYING` bertentangan dengan SRS §11.4. Siapa pun yang punya URL dapat membuka aplikasi; jika `Session.getActiveUser().getEmail()` kosong, login hanya butuh email terdaftar (tanpa password).
2. **Demo accounts mengekspos email.** `getAuthBootstrap` mengirim seluruh user aktif + email saat quick login aktif (seed: aktif).
3. **Token disimpan di localStorage** dan hanya dipetakan ke `user_id` di cache; tidak diikat ke identitas Google. Token berlaku 6 jam.
4. **`recentActivities` di dashboard tidak difilter.** Member dapat melihat 10 audit log terbaru semua user, meskipun endpoint `apiListAuditLogs` membatasi.
5. **`listUsers` mengirim seluruh profil** (email, institusi, supervisor) ke semua user login melalui bundle.
6. **`apiUpdateUser` untuk self** masih mengizinkan `work_status`/`current_room`/`position`/`character` — sesuai desain, tetapi tidak ada validasi karakter terhadap preset.
7. **`apiGetDatabaseInfo`** hanya Admin; tetapi bundle tidak menyertakan info spreadsheet — aman.

### 16.2 Data / konsistensi

8. **Reseed destruktif.** Mengubah `SEED_VERSION` menghapus Users/Projects/Tasks/Worklogs/dll. `Messages` dan `AuditLogs` **tidak** dihapus → data yatim dan audit lama bercampur.
9. **`Messages`/`AuditLogs` tidak dibersihkan saat reset** (lihat #8).
10. **Risiko parsing tanggal Google Sheets.** `created_at`/`updated_at` disimpan sebagai string ISO dengan offset. Google Sheets dapat mengubahnya menjadi nilai Date; `DB.readAll` lalu memformatnya menjadi `yyyy-MM-dd` sehingga **jam/menit hilang**. Ini memengaruhi sort `created_at`, waktu chat (`substring(11,16)`), dan tampilan audit. Perlu diverifikasi di spreadsheet nyata.
11. **Tidak ada foreign key/cascade.** Hapus user/project/task meninggalkan referensi yatim (member, worklog, comment, notifikasi).
12. **Cache 120 detik** dapat menampilkan data lama setelah update dari sesi lain; `invalidateCache` hanya membersihkan cache sheet yang ditulis, bukan turunannya.
13. **`DB.insert`/`updateById` per baris**; `markAsRead('ALL')` melakukan N update; `createProject` memakai batch (baik), tetapi banyak operasi lain tidak.
14. **`updateById` menulis ulang seluruh baris** dan mengubah semua nilai menjadi string.
15. **`getDailySubmissionSummary.latest_title`** memakai urutan sheet, bukan worklog terbaru.
16. **`teamSnapshot.latest_worklog`** untuk member hanya berisi worklog sendiri, karena `listWorklogs` memfilter visibilitas. Jadi worklog terbaru anggota lain tampil kosong di modal detail (kecuali Admin/TL).
17. **Progress proyek** dihitung dari task; jika semua task Cancelled → fallback ke `progress` tersimpan yang bisa stale. Milestone tidak memengaruhi progress.
18. **Upcoming deadlines** memasukkan deadline yang sudah lewat dan hanya mengambil 8 teratas setelah sort naik; bisa didominasi task lama.
19. **`Notifications.is_read`** string; konsisten `'true'`/`'false'`, tetapi data lama/import bisa berbeda.

### 16.3 Validasi / logika

20. **`Validator.validateTaskInput` tidak memastikan assignee/project benar-benar ada** (hanya non-kosong). `createTask` memeriksa project, tetapi tidak assignee. `createProject` tidak memeriksa `manager_id`.
21. **`TaskService.updateTask`** mengizinkan assignee (Member) mengubah `status` menjadi Done selama `work_result` ada; sesuai aturan.
22. **`reviewWorklog` tidak memvalidasi transisi status.** Draft bisa langsung di-Lock; Locked bisa diubah ke Returned oleh Admin/TL.
23. **`canEditWorklog`:** Admin dapat mengedit worklog berstatus `Reviewed`; aturan SRS “hanya lewat revisi” tidak sepenuhnya ditegakkan.
24. **`WORKLOG_EDIT_LIMIT_HOURS = 24` tidak dipakai.**
25. **`addComment`** mengirim notifikasi ke assignee meskipun yang berkomentar adalah assignee? Sudah dicek `!== currentUser.user_id`.
26. **`forwardMessage`** memakai `sendMessage` sehingga membuat notifikasi DM baru; tidak ada penanda “forward” di schema.
27. **`ChatService.deleteMessage`** hard delete; tidak ada tombstone, jadi reply ke pesan terhapus menampilkan “Pesan dihapus” (sudah ditangani di `listMessages`).
28. **`getCategories`** bisa mengembalikan array kosong jika `Settings.app_categories` berisi array kosong untuk key tertentu? Kode hanya overlay jika `parsed[key].length > 0`, jadi default dipertahankan.
29. **Role `Intern`** ada di `ROLES` tetapi tidak ada di `DEFAULT_CATEGORIES.roles` dan tidak ada di dropdown Settings. Membuat user role Intern lewat API akan ditolak validasi role.
30. **`Milestones.status`** tidak punya enum; nilai seed `Pending` tidak punya label Indonesia di `STATUS_LABELS` (tampil “Pending”).
31. **`checklist_json`** didukung service tetapi tidak ada UI untuk mengelola checklist.
32. **`estimated_hours`/`actual_hours`** hanya sebagian UI (estimasi saat create); actual tidak ada input.
33. **`avatar_url`, `supervisor_id`, `intern_start/end`** didukung backend, minim/tidak ada UI.
34. **`createTeam`/`updateWorklog`/`apiSaveCategories`** tidak punya UI.
35. **Manager** bisa membuka tab “Laporan Tim” tetapi tombol review tidak muncul (sesuai server).
36. **`SettingsView` hardcode daftar role** (`Member`,`PKL`,`KP`,`MagangHub`,`Team Leader`,`Manager`,`Admin`) — duplikasi dengan `DEFAULT_CATEGORIES`, rawan tidak sinkron.
37. **`statusBadge` untuk `account_status`** (`Active`/`Inactive`) memakai map status; `Inactive` ada, `Active` ada.

### 16.4 Frontend / UX

38. **`#top-progress-bar` tidak ada** → `setTopLoading` no-op.
39. **`TasksView._submitMode` bersifat state global.** Urutan klik tombol menentukan status; jika user menekan Enter di form, nilai terakhir yang dipakai bisa tidak sesuai harapan.
40. **`ChatView` polling** berjalan tiap 6 detik dan memanggil `apiListMessages`; jika tab dibiarkan terbuka lama, ini menambah beban Apps Script.
41. **Seluruh bundle dikirim ulang** setiap aksi; pada data besar ini mahal.
42. **`App.user` tidak diperbarui dari bundle** saat refresh; perubahan profil/presence orang lain tidak memengaruhi `App.user`, dan status sendiri baru disinkronkan manual setelah update.
43. **Global search** hanya mencakup proyek/task/user, tidak worklog/issue.
44. **Kanban `Cancelled` tidak ditampilkan**, sehingga task berstatus Cancelled hanya terlihat di List/Kalender (kalender mengelompokkan berdasarkan due date, semua status).
45. **Grafik doughnut** hanya menghitung 5 status; `Backlog` dan `Cancelled` tidak masuk chart.
46. **`window.print()`** mencetak seluruh halaman; CSS print menyembunyikan sidebar/topbar, tetapi kartu grafik tetap ikut tercetak.
47. **Login screen** tidak menampilkan pesan error inline; error muncul sebagai toast.
48. **Tidak ada konfirmasi** pada beberapa aksi berisiko: hapus member proyek, lock worklog, nonaktifkan user (langsung eksekusi).
49. **`UI.initSelects`** mengabaikan `<select disabled>`; select yang di-enable belakangan tidak otomatis diinisialisasi.
50. **`confirm`/`prompt`** memakai `id` tetap (`dlg-cancel`, `dlg-ok`) di dalam backdrop masing-masing; aman karena scope query di backdrop.

### 16.5 Kode / maintainability

51. **Duplikasi label status** di `Config.DEFAULT_CATEGORIES`, `UI.STATUS_LABELS`, `UI.PRIORITY_LABELS`, dan `UI.statusBadge` map.
52. **`ReportService`** mengulang pemanggilan list service (yang membaca ulang sheet) untuk bundle dan report.
53. **Tidak ada logging error server**; `withErrorHandling` hanya mengembalikan pesan.
54. **`AuditService.log`** memakai `DB.insert` (lock + appendRow) untuk setiap event; bisa memperlambat operasi berantai.
55. **`local-db.json`** tidak di-ignore dari git tracking saat ini (file ada di repo meski `.gitignore` mencantumkannya; `.gitignore` hanya berlaku untuk file untracked).
56. **Tidak ada test** untuk aturan bisnis/RBAC.
57. **`docs/` di `.gitignore`** tetapi CSV sudah ter-track; perubahan berikutnya tidak akan terlihat di status.

### 16.6 Potensi deadlock LockService (perlu verifikasi)

`SeedService.ensureInitialized()` mengambil `LockService.getScriptLock()` lalu memanggil `DB.clearSheetData`/`DB.insert` yang juga memanggil `waitLock()` pada lock yang sama. Di Apps Script, perilaku re-entrant lock perlu dipastikan; jika tidak re-entrant, seed dapat menunggu hingga timeout. Di local server tidak terlihat karena lock no-op.

---

## 17. Resep Perubahan Umum (“Kalau saya minta X, sentuh apa?”)

### 17.1 Menambah field/kolom baru pada entitas

1. Tambah nama kolom di `SHEET_SCHEMAS` (`Config.gs`) **pada posisi yang diinginkan**.
2. Update service terkait (`insert`/`updateById` dan validasi).
3. Update UI form & render.
4. **Migrasi manual:** `ensureSheet` hanya menulis header untuk sheet kosong. Untuk sheet yang sudah berisi data, tambahkan header baru di spreadsheet (dan isi default) atau buat migrasi. Menyisipkan kolom di tengah akan menggeser data lama.

### 17.2 Menambah status/prioritas

1. `Config.gs`: array status + `DEFAULT_CATEGORIES`.
2. `UI.STATUS_LABELS` / `PRIORITY_LABELS` + map warna di `UI.statusBadge`.
3. Kanban otomatis mengikuti `task_statuses` (kecuali Cancelled).
4. Cek validasi (`getCategoryValues`) dan report.

### 17.3 Menambah halaman baru

1. Buat file `NamaView.html` dengan objek `NamaView = { render(bundle) {...} }`.
2. Tambah `<button class="nav-item" data-page="nama">` di `Index.html`.
3. Tambah `<?!= include('NamaView'); ?>` sebelum `Scripts`.
4. Tambah judul di `App.navigate` (`titles`) dan cabang di `App.renderCurrentPage`.
5. Jika perlu data baru → tambahkan ke `ReportService.getDashboardBundle` (bundle) atau buat API baru.

### 17.4 Menambah API baru

1. Tulis `function apiXxx(token, ...) { return withErrorHandling(function(){ const user = AuthService.requireAuth(token); return XService.xxx(user, ...); }); }` di `Code.gs`.
2. Panggil dari frontend: `await App.callServer('apiXxx', [App.token, ...], 'Pesan sukses')`.
3. Pastikan otorisasi di service (`PermissionService`), bukan hanya di UI.
4. Bila aksi mengubah data dan UI butuh data terbaru, `callServer` sudah memanggil `refreshData()`.

### 17.5 Mengubah izin/role

1. `PermissionService.gs` untuk aturan server.
2. `App.canManageProjects/Tasks/ReviewWorklog` untuk tampilan tombol.
3. Cek juga filter data di `listProjects`/`listTasks`/`listWorklogs`/`listIssues`.
4. Ingat: menyembunyikan tombol saja tidak cukup.

### 17.6 Menambah jenis notifikasi

Panggil `NotificationService.notify(userId, type, title, message, entityType, entityId)` dari service terkait. Tipe yang sudah dipakai: `task`, `comment`, `worklog`, `blocker`, `chat`, `milestone`, `reminder`, `project`, `info`.

### 17.7 Menambah jenis laporan

1. `ReportService.generateReport` → tambah cabang `type` + kolom/baris.
2. `ReportsView.render` → tambah opsi di `reportTypes`.
3. Filter tanggal hanya memengaruhi worklog; tambahkan sendiri bila perlu untuk task/issue.

### 17.8 Mengubah tampilan/tema

1. Token warna di `Styles.html` `:root` dan `body.light-mode`.
2. Kelas komponen yang sudah ada; hindari inline style baru bila bisa memakai kelas.
3. Aset logo: ganti base64 di `Logo.html` / `PartnerLogos.html` (bukan `img/`).

### 17.9 Mengubah seed/demo

1. Edit `SeedService.seedDemoData`.
2. **Naikkan `SEED_VERSION`** agar dijalankan ulang — pahami risiko reset data (§16.2).
3. Untuk data lokal, hapus `local-db.json` atau ubah `HCS_SEED_VERSION` di `properties` agar seed ulang.

### 17.10 Menjalankan ulang dari nol (lokal)

```powershell
Remove-Item local-db.json
node local-server.js
# buka http://localhost:3000 → seed otomatis
```

### 17.11 Menambah trigger pengingat harian

1. Deploy.
2. Apps Script → Triggers → Add Trigger.
3. Function: `triggerDailyWorklogReminders`; Event source: Time-driven; Day timer; jam sesuai kebijakan (mis. 16:30 WIB).

---

## 18. Glosarium Status & Label

### 18.1 Project

| Nilai | Label UI |
|---|---|
| Planning | Perencanaan |
| Active | Aktif |
| On Hold | Ditunda |
| Completed | Selesai |
| Cancelled | Dibatalkan |

### 18.2 Task

| Nilai | Label UI | Warna badge |
|---|---|---|
| Backlog | Antrean | gray |
| To Do | Belum Mulai | gray |
| In Progress | Sedang Dikerjakan | blue |
| In Review | Sedang Ditinjau | purple |
| Blocked | Terhambat | red |
| Done | Selesai | green |
| Cancelled | Dibatalkan | gray |

### 18.3 Priority

| Nilai | Label |
|---|---|
| Critical | Sangat Penting |
| High | Tinggi |
| Medium | Sedang |
| Low | Rendah |

### 18.4 Worklog Submission

| Nilai | Label |
|---|---|
| Not Submitted | Belum Lapor |
| Draft | Draf |
| Submitted | Terkirim |
| Reviewed | Disetujui |
| Returned for Revision | Perlu Revisi |
| Locked | Terkunci |

### 18.5 Issue

| Nilai | Label |
|---|---|
| Open | Terbuka |
| Investigating | Sedang Dicek |
| In Progress | Sedang Ditangani |
| Resolved | Teratasi |
| Closed | Ditutup |

### 18.6 Work Status

| Nilai | Label |
|---|---|
| Online / Available | Siap / Tersedia |
| Working | Sedang Bekerja |
| In Meeting | Sedang Rapat |
| On Break | Sedang Istirahat |
| Blocked | Terhambat |
| Completed | Selesai |

### 18.7 Room

`Development Room` (Ruang Pengembangan), `Project Room` (Ruang Proyek), `Meeting Room` (Ruang Rapat), `Testing Room` (Ruang Pengujian), `Break Area` (Area Istirahat).

### 18.8 Character

| ID | Nama |
|---|---|
| `char-dev-blue` | Byte (Blue Dev) |
| `char-lead-purple` | Nova (Lead) |
| `char-qa-green` | Pixel (QA) |
| `char-ui-amber` | Spark (UI/UX) |
| `char-ops-rose` | Atlas (Ops) |
| `char-intern-cyan` | Echo (Intern) |

---

## 19. Indeks Fungsi → File (Quick Lookup)

| Fungsi / Objek | File |
|---|---|
| `doGet`, `include`, `withErrorHandling`, semua `api*` | `Code.gs` |
| `APP_CONFIG`, `ROLES`, `SHEET_SCHEMAS`, `DEFAULT_CATEGORIES`, `getCategories`, `saveCategories`, `getAppSpreadsheet`, `nowIsoJakarta`, `todayDateJakarta`, `makeResponse` | `Config.gs` |
| `DB.*` | `DatabaseService.gs` |
| `Validator.*` | `ValidationService.gs` |
| `AuthService.*` | `AuthService.gs` |
| `PermissionService.*` | `PermissionService.gs` |
| `UserService.*` | `UserService.gs` |
| `ProjectService.*` | `ProjectService.gs` |
| `TaskService.*` | `TaskService.gs` |
| `WorklogService.*` | `WorklogService.gs` |
| `IssueService.*` | `IssueService.gs` |
| `NotificationService.*` | `NotificationService.gs` |
| `ReportService.*` | `ReportService.gs` |
| `ChatService.*` | `ChatService.gs` |
| `AuditService.*` | `AuditService.gs` |
| `SeedService.*` | `SeedService.gs` |
| `App.*` | `Scripts.html` |
| `UI.*`, `UI.Tour` | `Components.html` |
| `DashboardView` | `Dashboard.html` |
| `ProjectsView` | `Projects.html` |
| `TasksView` | `Tasks.html` |
| `WorklogsView` | `Worklogs.html` |
| `TeamView` | `Team.html` |
| `ChatView` | `Chat.html` |
| `IssuesView` | `Issues.html` |
| `ReportsView` | `Reports.html` |
| `SettingsView` | `Settings.html` |
| CSS tokens & komponen | `Styles.html` |

---

## 20. Checklist Verifikasi Sebelum Perubahan Besar

- [ ] Apakah perubahan menyentuh `SHEET_SCHEMAS`? Siapkan migrasi header.
- [ ] Apakah perubahan mengubah `SEED_VERSION`? Pahami risiko reset data.
- [ ] Apakah akses data baru sudah dibatasi di **server** (`PermissionService`), bukan hanya UI?
- [ ] Apakah semua nilai dari user di-escape saat dirender (`UI.escapeHtml`)?
- [ ] Apakah field baru ikut dikirim di `getDashboardBundle`?
- [ ] Apakah status baru ditambahkan ke validasi, label, badge, Kanban, dan report?
- [ ] Apakah aksi tulis memanggil `refreshData()` (via `App.callServer`)?
- [ ] Apakah perubahan kompatibel dengan data lama (string kosong, `null`, tanggal)?
- [ ] Apakah perlu menambah audit log / notifikasi?
- [ ] Apakah diuji di local server (`node local-server.js`) sebelum `clasp push`?
- [ ] Apakah perubahan konfigurasi webapp (`appsscript.json`) sesuai kebijakan IT?

---

## 21. Ringkasan Satu Paragraf

**LEN HCS Project Hub** adalah web app Google Apps Script + Google Sheets untuk mengelola proyek, task, worklog harian, tim, blocker, chat, dan laporan Divisi HCS PT Len Industri. Backend terdiri dari service per domain (`Auth`, `User`, `Project`, `Task`, `Worklog`, `Issue`, `Chat`, `Report`, `Notification`, `Audit`) di atas layer `DB` yang membaca/menulis sheet dengan cache 120 detik dan lock. Frontend adalah SPA vanilla JS yang dirender dari `Index.html` + include HTML, memakai satu endpoint data besar (`apiGetDashboardBundle`) dan API aksi per fitur; state disimpan di `App`, token di `localStorage`, serta tema/bahasa Indonesia. Pengembangan lokal memakai `local-server.js` yang mem-polyfill GAS dan menyimpan data di `local-db.json`. Kekuatan utamanya: alur Project → Task → Worklog → Review → Monitoring sudah lengkap dan UI konsisten; kelemahan utama: model keamanan (akses anonim + login email tanpa password), bundle data besar, beberapa fitur backend tanpa UI, dan risiko reset data saat seed version berubah.
