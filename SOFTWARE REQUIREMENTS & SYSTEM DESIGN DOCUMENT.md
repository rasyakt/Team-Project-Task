# **SOFTWARE REQUIREMENTS & SYSTEM DESIGN DOCUMENT**

## **LEN HCS — PROJECT & TASK MANAGEMENT SYSTEM**

**Project Name:** LEN HCS Project Hub  
**Product Concept:** Project Management, Task Tracking & Daily Activity Monitoring  
**Target Division:** Human Capital Services (HCS) — PT Len Industri (Persero)  
**Target Users:** Team Project, Software Engineer, Project Manager, Team Leader, Supervisor, dan Administrator  
**Platform:** Web Application  
**Technology:** Google Apps Script, HTML5, CSS3, JavaScript, Google Sheets  
**Document Version:** 1.0 — Initial System Design  
**Status:** Proposed System Design

---

# **1\. EXECUTIVE SUMMARY**

## **1.1 Latar Belakang**

Dalam aktivitas pengembangan software, setiap anggota tim memiliki tanggung jawab, task, dan aktivitas pekerjaan yang berbeda-beda. Sebuah project biasanya melibatkan beberapa orang dengan pembagian pekerjaan yang saling berkaitan.

Tanpa sistem monitoring terpusat, informasi mengenai pekerjaan yang sedang dilakukan, progres penyelesaian task, kendala, dan hasil pekerjaan berpotensi tersebar di berbagai media komunikasi seperti WhatsApp, Google Sheets, maupun laporan manual.

Kondisi tersebut dapat menyulitkan proses monitoring, terutama bagi Project Manager atau Team Leader yang perlu mengetahui:

* Siapa saja yang sedang mengerjakan task tertentu?  
* Apa saja aktivitas yang dilakukan setiap anggota hari ini?  
* Berapa progres setiap project?  
* Task mana yang sudah selesai, sedang berjalan, atau terlambat?  
* Siapa yang memiliki pekerjaan terlalu banyak?  
* Apa saja kendala yang sedang dihadapi?  
* Apakah setiap anggota rutin mengisi laporan aktivitas harian?

Untuk menjawab kebutuhan tersebut, diusulkan sebuah aplikasi web internal bernama **LEN HCS Project Hub**.

Aplikasi ini dirancang sebagai pusat informasi dan monitoring aktivitas kerja yang menggabungkan konsep Project Management, Task Management, dan Daily Worklog dalam satu platform.

## **1.2 Tujuan Pengembangan**

1. Menyediakan sistem pencatatan aktivitas harian bagi setiap anggota tim.  
2. Memudahkan pembagian, penugasan, dan monitoring pekerjaan.  
3. Menampilkan progres project secara terpusat dan real-time setelah data diperbarui.  
4. Memudahkan Team Leader dalam memantau produktivitas dan distribusi pekerjaan.  
5. Mendokumentasikan riwayat pekerjaan sebagai arsip aktivitas tim.  
6. Mengidentifikasi hambatan dan keterlambatan pekerjaan lebih awal.  
7. Meningkatkan transparansi dan koordinasi antaranggota Team Project.

## **1.3 Ruang Lingkup Sistem**

Sistem mencakup:

* User & Role Management.  
* Project Management.  
* Task Management.  
* Daily Activity / Worklog.  
* Team Monitoring.  
* Progress Tracking.  
* Issue & Blocker Reporting.  
* Notification & Reminder.  
* Dashboard & Analytics.  
* Activity History & Audit Trail.

Sistem ini bukan aplikasi untuk mengukur aktivitas komputer, melakukan screen monitoring, atau menghitung produktivitas hanya berdasarkan durasi online. Fokus utamanya adalah transparansi pekerjaan berdasarkan task, hasil, progres, dan laporan aktivitas yang dicatat oleh anggota tim.

---

# **2\. PRODUCT CONCEPT & DESIGN DIRECTION**

## **2.1 Nama Produk**

**LEN HCS Project Hub**

Tagline:

*One Team. One Workspace. Every Progress Matters.*

Alternatif nama:

* HCS Workstation  
* LEN Project Space  
* HCS Pixel Workspace  
* LEN Taskboard

## **2.2 Konsep Utama**

Aplikasi mengadopsi konsep workspace digital yang terinspirasi dari ClickUp, Linear, Notion, dan dashboard AI Agent Monitoring.

Namun, sistem ini memiliki fokus yang lebih spesifik, yaitu monitoring aktivitas manusia dalam lingkungan kerja tim software development.

Tiga konsep utama:

**1\. Project Management**

Mengelola project, milestone, timeline, anggota, dan target penyelesaian.

**2\. Task & Work Management**

Mengelola pembagian pekerjaan, status, prioritas, deadline, dan penanggung jawab.

**3\. Daily Worklog**

Mencatat pekerjaan yang dilakukan setiap anggota setiap hari, termasuk hasil pekerjaan, kendala, dan rencana berikutnya.

## **2.3 Visual Design Direction**

Gaya desain yang direkomendasikan adalah:

**Modern Productivity Dashboard \+ Pixel Art / Roblox-inspired Workspace.**

Karakteristik visual:

* Minimalist dan modern.  
* Dashboard dengan layout profesional.  
* Dark mode sebagai tema utama.  
* Pixel-art sebagai elemen dekoratif dan identitas produk.  
* Animasi ringan pada karakter, status, dan transisi.  
* Komponen UI berbentuk rounded cards.  
* Informasi tetap mudah dibaca dan tidak terlalu ramai.

Palet warna yang direkomendasikan:

| Elemen | Warna |
| ----- | ----- |
| Main Background | \#10131A |
| Secondary Background | \#181D27 |
| Card Background | \#202735 |
| Primary Accent | \#3B82F6 |
| Success | \#22C55E |
| Warning | \#F59E0B |
| Danger | \#EF4444 |
| Text Primary | \#F8FAFC |
| Text Secondary | \#94A3B8 |

## **2.4 Pixel / Roblox-inspired Animation**

Elemen visual yang dapat diterapkan:

* Pixel character sebagai representasi anggota tim.  
* Karakter memiliki animasi idle, walking, working, dan celebration.  
* Virtual office sebagai area visual yang menampilkan anggota tim.  
* Karakter dapat menampilkan status aktivitas berdasarkan laporan terbaru.  
* Progress bar dengan animasi pixel-style.  
* Loading screen berupa karakter yang sedang berjalan atau bekerja.  
* Animasi penyelesaian task ketika status berubah menjadi Completed.  
* Achievement badge untuk milestone atau pencapaian project.

Contoh status karakter:

| Status | Visual |
| ----- | ----- |
| Online / Available | Karakter idle |
| Working | Karakter di depan komputer |
| In Meeting | Karakter berada di ruang meeting |
| On Break | Karakter sedang beristirahat |
| Blocked | Karakter dengan ikon tanda peringatan |
| Completed | Karakter dengan animasi celebration |

**Catatan penting:** Status tersebut harus merepresentasikan status yang dipilih atau dilaporkan pengguna, bukan hasil pengawasan aktivitas perangkat secara otomatis.

Animasi sebaiknya dibuat menggunakan CSS, SVG, sprite sheet, atau aset pixel-art. Hindari menggunakan animasi berlebihan yang dapat mengganggu pekerjaan dan keterbacaan informasi. Sediakan opsi reduced motion.

---

# **3\. USER ROLES & ACCESS CONTROL**

Sistem menggunakan Role-Based Access Control (RBAC).

## **3.1 Administrator**

Bertanggung jawab terhadap konfigurasi sistem.

Hak akses:

* Mengelola akun pengguna.  
* Mengelola role dan permission.  
* Mengelola struktur tim.  
* Mengelola data project.  
* Mengatur konfigurasi aplikasi.  
* Melihat seluruh data.  
* Melihat audit log.  
* Mengaktifkan atau menonaktifkan akun.

## **3.2 Supervisor / Manager**

Memiliki akses monitoring secara menyeluruh sesuai cakupan kewenangannya.

Hak akses:

* Melihat seluruh project yang berada dalam kewenangannya.  
* Memantau progres project.  
* Melihat aktivitas anggota tim.  
* Melihat laporan harian dan mingguan.  
* Memantau keterlambatan task.  
* Melihat distribusi pekerjaan.  
* Melihat laporan performa project.  
* Memberikan evaluasi atau catatan.

## **3.3 Project Manager / Team Leader**

Bertanggung jawab terhadap pengelolaan project dan pembagian pekerjaan.

Hak akses:

* Membuat project.  
* Menambahkan anggota project.  
* Membuat dan membagikan task.  
* Menentukan prioritas dan deadline.  
* Mengubah status task.  
* Memantau worklog anggota.  
* Meninjau hasil pekerjaan.  
* Memberikan komentar.  
* Mengidentifikasi blocker.  
* Melihat progres project.

## **3.4 Team Member / Software Engineer**

Pengguna utama dalam sistem.

Hak akses:

* Melihat project yang diikuti.  
* Melihat task yang diberikan.  
* Memperbarui status task miliknya.  
* Mengisi daily worklog.  
* Melaporkan progres pekerjaan.  
* Menambahkan hasil pekerjaan.  
* Melaporkan kendala.  
* Melihat riwayat aktivitas pribadi.  
* Memberikan komentar pada task yang dapat diakses.

## **3.5 Intern / Peserta Magang**

Secara sistem, role ini dapat menggunakan permission yang mirip dengan Team Member, tetapi dengan atribut tambahan seperti:

* Institusi asal.  
* Tanggal mulai magang.  
* Tanggal selesai magang.  
* Pembimbing.  
* Status keanggotaan.

Aksesnya dibatasi pada project dan task yang memang diberikan kepadanya.

## **3.6 Matriks Hak Akses**

| Fitur | Admin | Manager | Team Leader | Member / Intern |
| ----- | ----- | ----- | ----- | ----- |
| User Management | Full | View | \- | \- |
| Project Management | Full | View | Manage | View |
| Task Management | Full | View | Manage | Assigned Tasks |
| Daily Worklog | View All | View Scope | View Team | Own |
| Progress Monitoring | Full | Full Scope | Team Scope | Own / Project |
| Issue Reporting | Full | View | Manage | Create / Update |
| Analytics | Full | Full Scope | Team Scope | Personal |
| Audit Log | Full | Limited | Limited | Own History |

Kewenangan aktual perlu dikonfirmasi kepada pihak HCS dan pengelola sistem sebelum implementasi.

---

# **4\. SYSTEM MODULES & FUNCTIONAL REQUIREMENTS**

## **4.1 Authentication & User Management**

Fitur:

* Login menggunakan akun Google yang diizinkan.  
* Identifikasi email pengguna.  
* Pengelolaan profil.  
* Pengelolaan role.  
* Pengelolaan status akun.  
* Pembatasan akses berdasarkan role.

Data profil:

| Field | Description |
| ----- | ----- |
| user\_id | Unique identifier |
| full\_name | Nama pengguna |
| email | Email Google Workspace |
| role | Role pengguna |
| team\_id | Tim pengguna |
| position | Jabatan / posisi |
| avatar\_url | Foto profil |
| character\_id | Pixel character |
| account\_status | Active / Inactive |
| created\_at | Tanggal pembuatan |

## **4.2 Main Dashboard**

Dashboard merupakan halaman utama yang menampilkan gambaran aktivitas dan progres pekerjaan.

Informasi utama:

* Total Active Projects.  
* Total Tasks.  
* Completed Tasks.  
* In Progress Tasks.  
* Overdue Tasks.  
* Active Team Members.  
* Daily Worklog Completion.  
* Recent Activities.  
* Upcoming Deadlines.  
* Active Blockers.

Contoh struktur dashboard:

**Overview Cards**

| Metric | Example |
| ----- | ----- |
| Active Projects | 06 |
| Total Tasks | 48 |
| Completed | 31 |
| In Progress | 12 |
| Overdue | 05 |
| Active Members | 10 |

Angka tersebut hanya contoh tampilan, bukan data aktual perusahaan.

**Activity Feed**

Menampilkan aktivitas terbaru:

* Rasya menyelesaikan task API Authentication.  
* Andi memperbarui progres UI Dashboard menjadi 70%.  
* Budi melaporkan blocker pada integrasi API.  
* Sinta menambahkan daily worklog.

**Project Overview**

Setiap project ditampilkan dalam bentuk card berisi:

* Nama project.  
* Project manager.  
* Jumlah anggota.  
* Progress percentage.  
* Status.  
* Deadline.  
* Jumlah task selesai dan tersisa.

## **4.3 Project Management**

Modul ini digunakan untuk mengelola project yang sedang berjalan.

Fitur:

* Create Project.  
* Edit Project.  
* Archive Project.  
* Project Detail.  
* Assign Project Manager.  
* Add Project Members.  
* Define Project Timeline.  
* Manage Milestones.  
* Project Progress Tracking.

Data project:

| Field | Description |
| ----- | ----- |
| project\_id | Unique ID |
| project\_name | Nama project |
| project\_code | Kode project |
| description | Deskripsi |
| manager\_id | Project manager |
| start\_date | Tanggal mulai |
| due\_date | Target selesai |
| status | Project status |
| priority | Priority |
| progress | Persentase progres |
| created\_at | Tanggal dibuat |

Status project:

* Planning.  
* Active.  
* On Hold.  
* Completed.  
* Cancelled.

Setiap project dapat memiliki beberapa milestone.

Contoh:

Project: Internal HR Management System

1. Requirement Analysis.  
2. UI/UX Design.  
3. Database Design.  
4. Backend Development.  
5. Frontend Development.  
6. Integration & Testing.  
7. Deployment.

## **4.4 Task Management**

Ini merupakan modul inti untuk pembagian dan monitoring pekerjaan.

Fitur:

* Create Task.  
* Assign Task.  
* Edit Task.  
* Delete Task dengan pembatasan permission.  
* Update Task Status.  
* Set Priority.  
* Set Due Date.  
* Add Description.  
* Add Checklist.  
* Add Attachment Link.  
* Add Comment.  
* Task History.  
* Task Filtering.  
* Task Search.

Data task:

| Field | Description |
| ----- | ----- |
| task\_id | Unique ID |
| project\_id | Relasi project |
| title | Judul task |
| description | Deskripsi |
| assignee\_id | Penanggung jawab |
| reporter\_id | Pembuat task |
| status | Status task |
| priority | Prioritas |
| start\_date | Tanggal mulai |
| due\_date | Deadline |
| progress | Persentase |
| estimated\_hours | Estimasi jam |
| actual\_hours | Aktual jam, jika diperlukan |
| created\_at | Tanggal dibuat |
| updated\_at | Pembaruan terakhir |

Status task:

* Backlog.  
* To Do.  
* In Progress.  
* In Review.  
* Blocked.  
* Done.  
* Cancelled.

Prioritas:

* Critical.  
* High.  
* Medium.  
* Low.

### **Task Views**

Sistem menyediakan tiga tampilan utama:

**A. Kanban Board**

Kolom berdasarkan status pekerjaan. Pengguna dapat memindahkan task melalui drag-and-drop apabila implementasi memungkinkan.

**B. List View**

Menampilkan task dalam tabel yang dapat difilter berdasarkan assignee, project, status, prioritas, dan deadline.

**C. Calendar View**

Menampilkan deadline task berdasarkan kalender.

## **4.5 Daily Worklog / Daily Activity**

Ini merupakan fitur yang paling penting dalam sistem.

Setiap anggota tim diwajibkan mencatat aktivitas pekerjaan hariannya sesuai kebijakan yang disepakati.

Tujuannya agar setiap hari terdapat dokumentasi pekerjaan yang jelas.

### **Format Daily Worklog**

| Field | Description |
| ----- | ----- |
| worklog\_id | Unique ID |
| user\_id | Pemilik laporan |
| project\_id | Project terkait |
| task\_id | Task terkait |
| activity\_date | Tanggal aktivitas |
| activity\_title | Judul aktivitas |
| activity\_description | Detail pekerjaan |
| work\_result | Hasil pekerjaan |
| progress\_update | Persentase progres |
| duration\_minutes | Durasi aktual jika diperlukan |
| blocker | Kendala |
| next\_plan | Rencana berikutnya |
| attachment\_url | Link bukti pekerjaan |
| created\_at | Waktu dibuat |
| updated\_at | Waktu diperbarui |

### **Contoh Pengisian**

**Daily Worklog — Rasya Syahreza Maulana Zen**

Tanggal: 4 Desember 2026

Project: Internal HR Management System

Task: Implementasi Authentication API

Aktivitas:

* Melakukan analisis struktur authentication.  
* Mengimplementasikan endpoint login.  
* Mengembangkan validasi request.  
* Melakukan pengujian endpoint menggunakan Postman.

Hasil:

* Endpoint login berhasil dibuat.  
* Validasi input berhasil diterapkan.  
* Pengujian beberapa skenario berhasil.

Progress: 75%

Kendala:

* Masih terdapat penyesuaian pada response API.

Rencana Berikutnya:

* Menyelesaikan refresh token.  
* Melakukan pengujian integrasi dengan frontend.

Durasi: 5 jam (opsional sesuai kebijakan).

### **Aturan Worklog**

1. Satu pengguna dapat membuat beberapa worklog dalam satu hari.  
2. Satu worklog sebaiknya terhubung dengan project.  
3. Task dapat dihubungkan jika aktivitas berkaitan dengan task tertentu.  
4. Pengguna dapat memperbarui laporan dalam batas waktu yang ditentukan.  
5. Worklog yang sudah dikunci tidak dapat diedit tanpa izin.  
6. Sistem menyimpan waktu pembuatan dan perubahan.  
7. Worklog tidak boleh dihapus sembarangan.  
8. Laporan kosong tidak dihitung sebagai laporan valid.

### **Daily Submission Status**

* Not Submitted.  
* Draft.  
* Submitted.  
* Reviewed.  
* Returned for Revision.  
* Locked.

Dashboard dapat menampilkan siapa saja yang sudah dan belum mengirimkan laporan harian.

## **4.6 Team Monitoring**

Modul ini menjadi pembeda utama dibandingkan aplikasi task management biasa.

Menampilkan daftar anggota tim dan aktivitas mereka dalam satu halaman.

Informasi setiap anggota:

* Nama.  
* Foto atau pixel avatar.  
* Posisi.  
* Project aktif.  
* Task yang sedang dikerjakan.  
* Status pekerjaan.  
* Progres task.  
* Laporan terakhir.  
* Status pengiriman worklog.

### **Pixel Team Workspace**

Disediakan tampilan visual bernama **Virtual Office**.

Anggota tim ditampilkan sebagai karakter pixel di dalam ruang kerja virtual.

Contoh area:

* Development Room.  
* Project Room.  
* Meeting Room.  
* Testing Room.  
* Break Area.

Karakter dapat memiliki animasi sesuai status yang dilaporkan.

Saat karakter diklik, sistem menampilkan detail:

* Nama anggota.  
* Role.  
* Project aktif.  
* Task saat ini.  
* Status.  
* Worklog terbaru.

Tampilan ini hanya merupakan visualisasi status kerja, bukan indikator kehadiran fisik atau pelacakan real-time.

## **4.7 Issue & Blocker Management**

Fitur untuk mendokumentasikan hambatan pekerjaan.

Informasi:

* Judul kendala.  
* Deskripsi.  
* Project terkait.  
* Task terkait.  
* Pelapor.  
* Tingkat urgensi.  
* Status penanganan.  
* Assigned resolver.  
* Waktu pelaporan.  
* Resolution notes.

Status:

* Open.  
* Investigating.  
* In Progress.  
* Resolved.  
* Closed.

Tujuannya agar kendala tidak hanya dicatat dalam daily worklog, tetapi dapat ditindaklanjuti secara terstruktur.

## **4.8 Notification & Reminder**

Sistem memberikan notifikasi terkait:

* Task baru diberikan.  
* Deadline mendekat.  
* Task terlambat.  
* Status task berubah.  
* Worklog belum dikirim.  
* Worklog perlu direvisi.  
* Blocker baru dilaporkan.  
* Project mencapai milestone.

Notifikasi dapat menggunakan:

* In-app notification.  
* Email melalui Gmail/Google Workspace jika diizinkan.  
* Reminder otomatis menggunakan time-driven trigger.

## **4.9 Reports & Analytics**

Modul ini ditujukan untuk kebutuhan monitoring dan evaluasi.

Laporan yang tersedia:

1. Daily Activity Report.  
2. Weekly Activity Report.  
3. Monthly Activity Report.  
4. Project Progress Report.  
5. Task Completion Report.  
6. Overdue Task Report.  
7. Worklog Submission Report.  
8. Team Workload Report.  
9. Blocker & Issue Report.

Filter laporan:

* Periode tanggal.  
* Project.  
* Anggota tim.  
* Status task.  
* Prioritas.  
* Status worklog.

Output:

* Tampilan dashboard.  
* Tabel laporan.  
* Export CSV.  
* Export PDF, jika diperlukan.

---

# **5\. SYSTEM WORKFLOW**

## **5.1 Alur Kerja Harian Anggota Tim**

1. Pengguna membuka aplikasi.  
2. Sistem melakukan autentikasi.  
3. Pengguna masuk ke dashboard.  
4. Pengguna melihat task yang ditugaskan.  
5. Pengguna memilih task yang sedang dikerjakan.  
6. Pengguna memperbarui status dan progres task.  
7. Pengguna mencatat aktivitas melalui Daily Worklog.  
8. Pengguna mengisi hasil pekerjaan.  
9. Pengguna mencatat kendala jika ada.  
10. Pengguna mengirimkan laporan.  
11. Sistem menyimpan data dan memperbarui dashboard.  
12. Team Leader dapat melihat laporan tersebut.

## **5.2 Alur Kerja Project Manager**

1. Membuat project.  
2. Menambahkan anggota project.  
3. Menentukan milestone.  
4. Membuat task.  
5. Menentukan assignee.  
6. Menetapkan prioritas dan deadline.  
7. Memantau progres.  
8. Memeriksa worklog.  
9. Menindaklanjuti blocker.  
10. Menyusun laporan perkembangan project.

## **5.3 Alur Review Worklog**

1. Anggota mengirimkan worklog.  
2. Worklog masuk ke daftar laporan.  
3. Team Leader memeriksa isi laporan.  
4. Jika sesuai, laporan diberi status Reviewed.  
5. Jika kurang lengkap, laporan dikembalikan untuk revisi.  
6. Setelah periode berakhir, laporan dapat dikunci sesuai kebijakan.

---

# **6\. DATABASE DESIGN**

## **6.1 Rekomendasi Database**

Untuk tahap awal, Google Sheets digunakan sebagai penyimpanan data utama.

Google Sheets dipilih karena:

* Mudah diintegrasikan dengan Google Apps Script.  
* Tidak membutuhkan server database terpisah.  
* Mudah dikelola oleh administrator.  
* Memungkinkan prototyping dengan biaya infrastruktur rendah.

Namun, Google Sheets harus diperlakukan sebagai database sederhana, bukan sebagai pengganti database relasional untuk sistem berskala besar.

## **6.2 Struktur Spreadsheet**

Disarankan satu Google Spreadsheet sebagai database utama dengan beberapa sheet.

| Sheet | Fungsi |
| ----- | ----- |
| Users | Data pengguna |
| Teams | Data tim |
| Projects | Data project |
| ProjectMembers | Relasi project dan anggota |
| Tasks | Data task |
| Worklogs | Data laporan harian |
| Comments | Komentar task |
| Issues | Data blocker |
| Notifications | Data notifikasi |
| Milestones | Data milestone |
| AuditLogs | Riwayat perubahan |
| Settings | Konfigurasi sistem |

## **6.3 Entity Relationship**

Relasi utama:

* Users memiliki banyak Tasks.  
* Users memiliki banyak Worklogs.  
* Projects memiliki banyak Tasks.  
* Projects memiliki banyak Worklogs.  
* Projects memiliki banyak ProjectMembers.  
* Users dapat bergabung dengan banyak Projects.  
* Tasks memiliki banyak Comments.  
* Tasks dapat memiliki banyak Worklogs.  
* Projects memiliki banyak Milestones.  
* Users dapat membuat banyak Issues.

ProjectMembers digunakan sebagai tabel penghubung many-to-many antara Users dan Projects.

## **6.4 ERD Ringkas**

USERS (1) —— (N) TASKS

USERS (1) —— (N) WORKLOGS

PROJECTS (1) —— (N) TASKS

PROJECTS (1) —— (N) WORKLOGS

USERS (N) —— (N) PROJECTS  
Melalui PROJECT\_MEMBERS.

TASKS (1) —— (N) COMMENTS

TASKS (1) —— (N) WORKLOGS

PROJECTS (1) —— (N) MILESTONES

USERS (1) —— (N) ISSUES

## **6.5 Standar Data**

Setiap entitas wajib memiliki:

* Primary ID unik.  
* Created At.  
* Updated At.

Gunakan UUID sebagai ID agar identitas data tidak bergantung pada nomor baris spreadsheet.

Jangan menjadikan nomor baris sebagai identitas permanen karena baris dapat dipindahkan atau dihapus.

---

# **7\. SYSTEM ARCHITECTURE**

## **7.1 Arsitektur Teknologi**

Sistem menggunakan pendekatan serverless dengan Google Apps Script.

**Frontend:**

* HTML5.  
* CSS3.  
* Vanilla JavaScript.  
* Chart.js.  
* CSS Animation.  
* SVG / Pixel Sprite Assets.

**Backend:**

* Google Apps Script.  
* Server-side JavaScript.  
* Google Apps Script Services.

**Database:**

* Google Sheets.

**File Storage:**

* Google Drive.

**Authentication:**

* Google Workspace Account, jika konfigurasi domain mendukung.

## **7.2 Arsitektur Sistem**

User Browser  
↓  
HTML / CSS / JavaScript  
↓  
Google Apps Script HTML Service  
↓  
Server-side Business Logic  
↓  
Authorization & Validation  
↓  
Google Sheets / Google Drive  
↓  
Response ke Frontend

Frontend memanggil fungsi server melalui google.script.run.

Semua proses validasi, pemeriksaan role, dan operasi database tetap dilakukan di sisi server.

## **7.3 Struktur File Apps Script**

Disarankan membagi file berdasarkan tanggung jawab.

**Backend (.gs)**

* Code.gs — Entry point aplikasi.  
* Config.gs — Konfigurasi.  
* AuthService.gs — Autentikasi.  
* UserService.gs — Pengelolaan pengguna.  
* ProjectService.gs — Project management.  
* TaskService.gs — Task management.  
* WorklogService.gs — Daily worklog.  
* IssueService.gs — Blocker management.  
* ReportService.gs — Analytics dan laporan.  
* NotificationService.gs — Notifikasi.  
* DatabaseService.gs — Operasi Google Sheets.  
* PermissionService.gs — Pemeriksaan hak akses.  
* AuditService.gs — Audit trail.  
* ValidationService.gs — Validasi data.

**Frontend (.html)**

* Index.html — Main application.  
* Styles.html — Global styling.  
* Scripts.html — Frontend logic.  
* Components.html — Komponen UI.  
* Dashboard.html — Dashboard.  
* Projects.html — Project pages.  
* Tasks.html — Task board.  
* Worklogs.html — Daily worklog.  
* Team.html — Team monitoring.  
* Reports.html — Reporting.  
* Settings.html — Settings.

Struktur tersebut merupakan pemisahan logis; file HTML dapat menggunakan template include sesuai kebutuhan.

## **7.4 Standar Komunikasi Frontend dan Backend**

Contoh pemanggilan:

google.script.run  
.withSuccessHandler(handleResponse)  
.withFailureHandler(handleError)  
.getDashboardData();

Setiap fungsi backend sebaiknya mengembalikan struktur response yang konsisten:

{  
success: true,  
message: "Data berhasil diambil",  
data: {}  
}

Frontend tidak boleh mengakses Spreadsheet secara langsung.

---

# **8\. UI/UX STRUCTURE**

## **8.1 Main Layout**

Layout aplikasi terdiri dari:

**Sidebar**

* Dashboard  
* My Tasks  
* Projects  
* Worklogs  
* Team Workspace  
* Issues  
* Reports  
* Settings

**Top Navigation**

* Page Title.  
* Search.  
* Notification.  
* Current Date.  
* User Avatar.  
* Profile Menu.

**Main Content**

* KPI Cards.  
* Charts.  
* Tables.  
* Task Boards.  
* Activity Timeline.

## **8.2 Halaman Utama**

### **A. Login Page**

* Logo LEN HCS Project Hub.  
* Google Account Authentication.  
* Minimalist background.  
* Pixel character animation.  
* Informasi akses internal.

### **B. Dashboard Page**

* Ringkasan statistik.  
* Project progress.  
* Task overview.  
* Team activity.  
* Recent worklogs.  
* Upcoming deadlines.

### **C. Project Detail Page**

Tab:

* Overview.  
* Tasks.  
* Members.  
* Milestones.  
* Activity.  
* Reports.

### **D. My Tasks Page**

* Assigned Tasks.  
* Priority.  
* Deadline.  
* Status.  
* Progress.  
* Filter dan search.

### **E. Daily Worklog Page**

* Form pengisian aktivitas.  
* Daftar worklog hari ini.  
* Riwayat laporan.  
* Submission status.  
* Filter tanggal.

### **F. Team Workspace Page**

* Pixel character grid.  
* Anggota tim.  
* Status aktivitas.  
* Project aktif.  
* Task aktif.  
* Last worklog.

### **G. Reports Page**

* Grafik progres project.  
* Grafik penyelesaian task.  
* Laporan aktivitas.  
* Rekap pengiriman worklog.  
* Export laporan.

## **8.3 Responsive Design**

Aplikasi harus mendukung:

* Desktop: 1440px.  
* Laptop: 1366px.  
* Tablet: 768px.  
* Mobile: 375px dan 412px.

Desktop menjadi target utama karena digunakan dalam lingkungan kerja, tetapi pencatatan worklog sebaiknya tetap nyaman dilakukan melalui smartphone.

---

# **9\. BUSINESS RULES**

Berikut aturan bisnis awal yang direkomendasikan:

1. Setiap pengguna harus memiliki akun aktif untuk mengakses sistem.  
2. Setiap task harus memiliki project dan penanggung jawab.  
3. Task yang sudah selesai harus memiliki keterangan hasil pekerjaan.  
4. Worklog harus memiliki tanggal dan deskripsi aktivitas.  
5. Worklog dapat berisi lebih dari satu aktivitas per hari.  
6. Satu aktivitas dapat dikaitkan dengan satu project dan task.  
7. Setiap perubahan status task harus tercatat.  
8. Task yang melewati deadline otomatis masuk kategori overdue selama belum selesai atau dibatalkan.  
9. Worklog yang belum dikirim tidak dihitung sebagai laporan submitted.  
10. Worklog yang sudah direview hanya dapat diubah melalui mekanisme revisi.  
11. Pengguna tidak boleh mengubah data pengguna lain tanpa permission.  
12. Data historis tidak boleh dihapus tanpa otorisasi.  
13. Progres project dihitung berdasarkan task atau milestone yang telah disepakati.  
14. Semua waktu disimpan dan ditampilkan menggunakan zona waktu Asia/Jakarta.  
15. Durasi kerja bersifat opsional dan tidak menjadi satu-satunya indikator produktivitas.

---

# **10\. DASHBOARD ANALYTICS & KPI**

## **10.1 Project Metrics**

* Total Project.  
* Active Project.  
* Completed Project.  
* Delayed Project.  
* Average Project Progress.

## **10.2 Task Metrics**

* Total Task.  
* Completed Task.  
* In Progress Task.  
* Overdue Task.  
* Blocked Task.  
* Task Completion Rate.

Formula:

Task Completion Rate \= (Completed Tasks / Total Applicable Tasks) × 100%

## **10.3 Worklog Metrics**

* Total Submitted Worklogs.  
* Pending Worklogs.  
* Reviewed Worklogs.  
* Daily Submission Rate.  
* Weekly Submission Rate.

Formula:

Daily Submission Rate \= (Jumlah anggota dengan worklog valid / Jumlah anggota yang wajib melapor) × 100%

## **10.4 Team Workload**

Menampilkan distribusi pekerjaan setiap anggota berdasarkan:

* Task aktif.  
* Task prioritas tinggi.  
* Task terlambat.  
* Estimasi jam jika digunakan.

Indikator workload tidak boleh disamakan langsung dengan tingkat produktivitas. Konteks kompleksitas pekerjaan tetap perlu diperhatikan.

---

# **11\. SECURITY & DATA GOVERNANCE**

Karena aplikasi direncanakan untuk lingkungan kerja PT Len Industri, keamanan menjadi bagian penting dari rancangan.

## **11.1 Authentication**

Rekomendasi:

* Gunakan akun Google Workspace yang disetujui perusahaan.  
* Batasi pengguna berdasarkan daftar email yang diizinkan.  
* Jangan menyediakan akses anonim.  
* Validasi identitas di server.  
* Jangan mengandalkan email atau role yang dikirim frontend.

## **11.2 Authorization**

Setiap fungsi backend harus melakukan:

* Validasi pengguna.  
* Validasi role.  
* Validasi cakupan akses project.  
* Validasi kepemilikan data.  
* Validasi permission terhadap operasi.

Menyembunyikan menu di frontend tidak cukup untuk melindungi data.

## **11.3 Data Protection**

* Batasi akses Spreadsheet database.  
* Jangan membagikan database kepada seluruh pengguna.  
* Hindari menampilkan informasi sensitif di frontend.  
* Validasi semua input.  
* Hindari menyisipkan input pengguna langsung sebagai HTML tanpa sanitasi.  
* Jangan menyimpan token atau kredensial rahasia di kode frontend.  
* Gunakan audit trail.  
* Atur backup dan retensi data.

## **11.4 Deployment Recommendation**

Pilihan identitas eksekusi Apps Script harus dibahas dengan administrator Google Workspace.

Mode Execute as User Accessing lebih sesuai apabila kebijakan domain dan izin akses memungkinkan setiap pengguna menjalankan operasi dengan otoritas masing-masing.

Mode Execute as Me dapat dipertimbangkan untuk kebutuhan tertentu, tetapi harus disertai autentikasi dan authorization server-side yang ketat karena operasi Google Sheets dapat berjalan menggunakan otoritas akun penerbit.

Jangan memublikasikan aplikasi untuk akses anonim atau membagikan akses database kepada semua karyawan hanya demi mempermudah login.

## **11.5 Governance**

Sebelum digunakan dalam operasional:

* Minta persetujuan pemilik proses.  
* Tentukan data yang boleh disimpan.  
* Tentukan klasifikasi informasi.  
* Tetapkan administrator.  
* Tentukan periode retensi.  
* Tentukan mekanisme backup.  
* Lakukan security review.  
* Pastikan penggunaan Google Workspace dan Apps Script sesuai kebijakan IT perusahaan.

---

# **12\. PERFORMANCE & TECHNICAL LIMITATIONS**

Google Apps Script memiliki kuota penggunaan layanan dan batas waktu eksekusi. Karena itu, arsitektur harus dirancang secara efisien.

Strategi optimasi:

1. Gunakan batch read dan batch write Google Sheets.  
2. Hindari membaca seluruh spreadsheet untuk setiap permintaan.  
3. Gunakan CacheService untuk data yang sering dibaca dan tidak sering berubah.  
4. Gunakan pagination untuk tabel besar.  
5. Gunakan filter di backend.  
6. Batasi ukuran data yang dikirim ke frontend.  
7. Gunakan LockService untuk operasi tulis yang berpotensi bersamaan.  
8. Hindari penggunaan trigger yang tidak diperlukan.  
9. Pisahkan data arsip jika volume meningkat.  
10. Pantau penggunaan kuota dan waktu eksekusi.

**Batasan yang perlu diperhatikan:**

Google Sheets bukan database relasional dengan transaksi dan constraint seperti MySQL atau PostgreSQL. Sistem perlu menangani validasi relasi, konsistensi data, dan konflik penulisan secara manual.

Apps Script cocok sebagai platform MVP atau sistem internal dengan volume penggunaan yang masih terukur. Jika jumlah pengguna, frekuensi transaksi, atau volume data meningkat secara signifikan, pertimbangkan migrasi backend dan database ke infrastruktur yang lebih sesuai.

---

# **13\. DEVELOPMENT ROADMAP**

Pengembangan disarankan menggunakan pendekatan bertahap agar fitur inti dapat diuji lebih dahulu.

## **Phase 1 — Foundation**

Fokus:

* Setup Google Apps Script.  
* Setup database Google Sheets.  
* Authentication.  
* User Management.  
* Role Management.  
* Main Layout.  
* Dashboard dasar.

Deliverable: Sistem dasar yang dapat diakses pengguna terdaftar.

## **Phase 2 — Core Project Management**

Fokus:

* Project Management.  
* Project Members.  
* Task Management.  
* Task Status.  
* Priority.  
* Deadline.  
* Kanban Board.  
* List View.

Deliverable: Sistem pengelolaan project dan pembagian task.

## **Phase 3 — Daily Worklog**

Fokus:

* Daily Worklog Form.  
* Worklog History.  
* Worklog Submission.  
* Worklog Review.  
* Daily Monitoring.  
* Activity Timeline.

Deliverable: Sistem pencatatan aktivitas harian.

## **Phase 4 — Team Monitoring**

Fokus:

* Team Workspace.  
* Member Activity.  
* Project Monitoring.  
* Workload Overview.  
* Blocker Management.  
* Notification.

Deliverable: Monitoring aktivitas dan pekerjaan tim.

## **Phase 5 — Pixel Experience & Analytics**

Fokus:

* Pixel Avatar.  
* Virtual Office.  
* Character Animation.  
* Dashboard Charts.  
* Report Generator.  
* Export PDF/CSV.  
* Achievement System.

Deliverable: Pengalaman visual dan reporting yang lebih lengkap.

## **Phase 6 — Testing & Deployment**

Fokus:

* Functional Testing.  
* Authorization Testing.  
* Security Testing.  
* Performance Testing.  
* User Acceptance Testing.  
* Documentation.  
* Production Deployment.

Deliverable: Aplikasi siap digunakan setelah memperoleh persetujuan pihak terkait.

---

# **14\. TESTING & ACCEPTANCE CRITERIA**

Beberapa skenario pengujian yang harus dipenuhi:

| ID | Test Scenario | Expected Result |
| ----- | ----- | ----- |
| TC-01 | Login menggunakan email terdaftar | Berhasil |
| TC-02 | Login menggunakan email tidak terdaftar | Ditolak |
| TC-03 | Member membuat worklog | Data tersimpan |
| TC-04 | Member melihat worklog orang lain di luar kewenangan | Ditolak |
| TC-05 | Team Leader membuat task | Task berhasil dibuat |
| TC-06 | Member memperbarui task miliknya | Status diperbarui |
| TC-07 | Task melewati deadline | Teridentifikasi overdue |
| TC-08 | Member mengirim worklog | Status Submitted |
| TC-09 | Team Leader melakukan review | Status berubah |
| TC-10 | User membuka halaman tanpa permission | Akses ditolak |
| TC-11 | Dua pengguna menyimpan data bersamaan | Data tetap konsisten |
| TC-12 | Dashboard mengambil data terbaru | Statistik diperbarui |

Kriteria keberhasilan MVP:

* Pengguna dapat login dengan aman.  
* Role dan permission berjalan.  
* Project dapat dibuat.  
* Task dapat dibagikan.  
* Worklog dapat dibuat dan dikirim.  
* Team Leader dapat melihat worklog tim.  
* Dashboard dapat menampilkan progres.  
* Data memiliki riwayat perubahan.  
* Sistem dapat digunakan pada desktop dan mobile.

---

# **15\. MVP PRIORITY**

Agar tidak terlalu kompleks di awal, fitur berikut harus menjadi prioritas.

| Feature | Priority |
| ----- | ----- |
| Google Authentication | Critical |
| User & Role Management | Critical |
| Dashboard | High |
| Project Management | Critical |
| Task Management | Critical |
| Daily Worklog | Critical |
| Team Monitoring | Critical |
| Worklog Review | High |
| Blocker Reporting | High |
| Reports | Medium |
| Notifications | Medium |
| Pixel Avatar | Medium |
| Virtual Office | Low |
| Achievement System | Low |

**Rekomendasi:** Jangan memulai dengan Virtual Office atau animasi Roblox terlebih dahulu. Pastikan alur Project → Task → Daily Worklog → Team Monitoring berfungsi dengan baik. Setelah itu, elemen pixel dapat menjadi lapisan visual tambahan.

---

# **16\. RISKS & MITIGATION**

| Risiko | Dampak | Mitigasi |
| ----- | ----- | ----- |
| Google Sheets semakin besar | Performa menurun | Pagination, caching, archiving |
| Banyak pengguna bersamaan | Konflik penulisan | LockService, batch processing |
| Akses tidak sah | Kebocoran data | RBAC dan server-side validation |
| Laporan tidak lengkap | Monitoring kurang akurat | Validasi worklog |
| Anggota lupa melapor | Data harian kosong | Reminder |
| Data diubah tanpa jejak | Hilangnya histori | AuditLogs |
| Animasi berlebihan | UI lambat | Optimasi aset dan reduced motion |
| Kuota Apps Script habis | Aplikasi terganggu | Monitoring quota dan optimasi |
| Kebijakan IT tidak sesuai | Deployment ditolak | Persetujuan IT sebelum production |

---

# **17\. RECOMMENDED FUTURE ENHANCEMENTS**

Jika sistem berhasil digunakan, pengembangan berikut dapat dipertimbangkan:

1. Integrasi Google Calendar untuk deadline dan jadwal meeting.  
2. Integrasi Google Drive untuk dokumentasi project.  
3. Integrasi GitHub/GitLab untuk referensi commit dan pull request.  
4. Integrasi Google Chat untuk notifikasi.  
5. Automatic Weekly Report.  
6. Project Timeline / Gantt Chart.  
7. Sprint Management.  
8. Knowledge Base.  
9. Team Capacity Planning.  
10. Export laporan periodik.  
11. Dashboard lintas project.  
12. Migrasi database ke PostgreSQL apabila skala penggunaan meningkat.

Integrasi eksternal harus melalui persetujuan administrator dan kebijakan keamanan perusahaan.

---

# **18\. RECOMMENDED IMPLEMENTATION STRATEGY**

Urutan implementasi teknis yang disarankan:

**Step 1 — Database Foundation**

Buat spreadsheet dengan struktur tabel Users, Projects, ProjectMembers, Tasks, Worklogs, Issues, dan AuditLogs.

**Step 2 — Authentication & Authorization**

Bangun sistem login dan pembatasan akses.

**Step 3 — Core Backend**

Buat service untuk CRUD project, task, dan worklog.

**Step 4 — Main Frontend**

Bangun sidebar, dashboard, tabel, modal, dan komponen UI.

**Step 5 — Worklog Workflow**

Implementasikan pengisian, pengiriman, review, dan histori aktivitas.

**Step 6 — Team Monitoring**

Bangun tampilan anggota tim, task aktif, dan status laporan harian.

**Step 7 — Analytics**

Bangun KPI dan laporan berdasarkan data yang tersimpan.

**Step 8 — Pixel Experience**

Tambahkan avatar, animasi karakter, virtual office, dan elemen visual.

**Step 9 — Testing & Deployment**

Lakukan pengujian bersama calon pengguna dan administrator sebelum production.

---

# **19\. OPEN QUESTIONS & VALIDATION**

Sebelum implementasi, beberapa keputusan perlu dikonfirmasi dengan pihak HCS dan calon pengguna.

1. Apakah aplikasi hanya untuk Team Project / Software Engineer atau seluruh anggota HCS?  
2. Berapa jumlah pengguna yang diperkirakan akan menggunakan aplikasi?  
3. Apakah semua anggota sudah menggunakan akun Google Workspace perusahaan?  
4. Apakah daily worklog wajib dikirim setiap hari?  
5. Apakah worklog perlu diperiksa dan disetujui Team Leader?  
6. Apakah anggota boleh melihat seluruh aktivitas tim atau hanya aktivitas project yang diikuti?  
7. Apakah data disimpan di Google Sheets yang dikelola pribadi atau akun resmi perusahaan?  
8. Apakah pihak IT mengizinkan Google Apps Script sebagai platform aplikasi internal?  
9. Apakah diperlukan integrasi Google Drive, Calendar, atau GitHub?  
10. Apakah durasi pekerjaan perlu dicatat atau cukup aktivitas dan hasil pekerjaan?

Jawaban atas pertanyaan tersebut akan menentukan konfigurasi sistem, keamanan, dan ruang lingkup final.

---

# **20\. FINAL RECOMMENDATION**

**LEN HCS Project Hub** direkomendasikan sebagai aplikasi internal untuk mengintegrasikan pengelolaan project, pembagian task, pencatatan aktivitas harian, dan monitoring pekerjaan anggota Team Project.

Nilai utama aplikasi bukan hanya mengetahui siapa yang sedang bekerja, melainkan mengetahui:

* Apa yang sedang dikerjakan?  
* Mengapa pekerjaan tersebut dilakukan?  
* Bagaimana progresnya?  
* Apa hasil yang sudah dicapai?  
* Apa kendala yang dihadapi?  
* Apa langkah berikutnya?

Dengan pendekatan tersebut, aplikasi dapat membantu membangun dokumentasi pekerjaan yang lebih terstruktur, meningkatkan transparansi, dan memudahkan koordinasi antaranggota.

Penggunaan Google Apps Script dan Google Sheets memungkinkan pembuatan MVP dengan infrastruktur sederhana. Namun, penerapan pada lingkungan produksi perusahaan tetap membutuhkan persetujuan IT, pengaturan akses, pengujian keamanan, dan evaluasi kapasitas.

**Prinsip pengembangan:**

*Track the Work. Understand the Progress. Empower the Team.*

---

# **APPENDIX A — OFFICIAL TECHNICAL REFERENCES**

1. Google Apps Script — Web Apps: [https\://developers.google.com/apps-script/guides/web](https://developers.google.com/apps-script/guides/web)  
2. Google Apps Script — HTML Service: [https\://developers.google.com/apps-script/guides/html](https://developers.google.com/apps-script/guides/html)  
3. Google Apps Script — Best Practices: [https\://developers.google.com/apps-script/guides/support/best-practices](https://developers.google.com/apps-script/guides/support/best-practices)  
4. Google Apps Script — Quotas: [https\://developers.google.com/apps-script/guides/services/quotas](https://developers.google.com/apps-script/guides/services/quotas)  
5. Google Apps Script — Deployment Configuration: [https\://developers.google.com/apps-script/manifest/web-app-api-executable](https://developers.google.com/apps-script/manifest/web-app-api-executable)

**Document End — LEN HCS Project Hub System Design v1.0**

