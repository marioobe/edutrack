🎓 EduTrack — Platform Monitoring MahasiswaEduTrack adalah platform monitoring akademik terintegrasi yang dirancang khusus untuk membantu mahasiswa mengelola aktivitas perkuliahan mereka secara lebih cerdas dan terstruktur. Dengan EduTrack, mahasiswa dapat memantau tugas, mengatur jadwal perkuliahan, serta melihat tren nilai akademik dalam satu dashboard yang bersih dan responsif.✨ Fitur Unggulan📊 Monitoring Nilai: Lacak nilai mata kuliah secara real-time dan analisis grafik tren IPK per semester.📅 Jadwal Kuliah: Kelola jadwal kelas, praktikum, dan bimbingan agar tidak ada jadwal yang bentrok.✅ Manajemen Tugas (Task Manager): Atur daftar tugas kuliah berdasarkan skala prioritas (Tinggi, Sedang, Rendah) beserta pelacak tenggat waktu (deadline tracker).🔒 Keamanan JWT: Proteksi akun mahasiswa dan rute halaman (route guarding) menggunakan JSON Web Token (JWT).🛠️ Teknologi yang DigunakanFrontend (Sisi Klien)HTML5 & CSS3Bootstrap 5.3.3 (UI Framework)Font Awesome 6.4.0 (Ikon)Vanilla JavaScript (DOM Manipulation, Fetch API, & JWT Authentication)Backend (Sisi Server)Node.js & Express.js (Runtime & Framework)JWT (JSON Web Token) (Autentikasi & Otorisasi)Multer (Penanganan upload foto profil)📁 Struktur FolderProyek ini menggunakan pemisahan yang jelas antara sisi Client (frontend) dan Server (backend):edutrack/
├── backend/                  # Kode server (Express.js)
│   ├── controllers/          # Logika bisnis API
│   ├── middleware/           # Auth & upload middleware
│   ├── routes/               # Definisi API Endpoint (e.g., auth.js)
│   ├── package.json          # Dependensi server
│   └── server.js             # Entry point backend
└── frontend/                 # Kode antarmuka (Client-side)
    ├── css/                  # Custom CSS (style.css)
    ├── js/                   # Logika routing & interaksi (auth-check.js, app.js)
    ├── index.html            # Landing Page utama (Publik)
    ├── login.html            # Halaman Masuk
    ├── register.html         # Halaman Daftar
    ├── profile.html          # Halaman Profil (Protected)
    └── taskmanager.html      # Halaman Task Manager (Protected)
🚀 Cara Menjalankan Proyek di LokalIkuti langkah-langkah di bawah ini untuk memasang dan menjalankan EduTrack di komputer lokal kamu.Prasyarat (Prerequisites)Pastikan kamu sudah memasang:Node.js (Versi LTS direkomendasikan)Web Server lokal (seperti XAMPP, Laragon, atau Live Server di VS Code) jika ingin membuka folder frontend via HTTP local server.1. Pengaturan Backend (Server)Buka terminal dan masuk ke folder backend:cd backend
Instal semua dependensi Node.js yang diperlukan:npm install
Buat file konfigurasi lingkungan .env di dalam folder backend dan isi variabel yang dibutuhkan (contoh):PORT=5000
JWT_SECRET=rahasia_super_kuat_kamu
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=edutrack_db
Jalankan server backend:npm start
Server backend sekarang berjalan di http://localhost:5000.2. Pengaturan Frontend (Client)Pastikan server backend kamu sudah menyala.Letakkan seluruh folder edutrack di dalam direktori web server kamu (misalnya folder htdocs jika menggunakan XAMPP, atau www jika menggunakan Laragon).Buka browser dan akses alamat berikut:http://localhost/PengembanganWEB/edutrack/frontend/
Selesai! Kamu sekarang bisa menjelajahi Landing Page EduTrack secara offline.🔌 API Endpoints (Backend)Sistem autentikasi dan profil diakses melalui endpoint berikut:MethodEndpointDeskripsiKeteranganPOST/api/auth/registerMendaftarkan pengguna baruPublikPOST/api/auth/loginMelakukan login & mendapatkan JWTPublikGET/api/auth/profileMengambil data profil userProtected (Butuh Token)PUT/api/auth/profileMemperbarui data profilProtected (Butuh Token)PUT/api/auth/passwordMengubah kata sandiProtected (Butuh Token)POST/api/auth/upload-photoMengunggah foto profil baruProtected (Butuh Token)👥 Anggota Kelompok (Kelompok 3)Proyek ini dikembangkan dengan penuh ❤️ oleh:[Nama Anggota 1] - [NIM/Peran][Nama Anggota 2] - [NIM/Peran][Nama Anggota 3] - [NIM/Peran]📄 LisensiProyek ini dilisensikan di bawah MIT License.eof

### Cara Menggunakannya di Proyek Kamu:
1. Buat file baru bernama `README.md` (pastikan ekstensinya `.md`) tepat di **root folder proyek** kamu (sejajar dengan folder `frontend` dan `backend`).
2. Salin seluruh isi kode markdown di atas ke dalam file tersebut.
3. Sesuaikan beberapa informasi yang diberi tanda kurung siku `[...]`, seperti **Nama Anggota Kelompok** dan detail variabel `.env` jika ada perbedaan konfigurasi.
4. *Commit* dan *Push* file `README.md` tersebut ke repositori GitHub kamu. 

Tampilan repositori kamu di GitHub dijamin akan langsung terlihat profesional, rapi, dan mudah dinilai oleh dosen! Apakah ada bagian dari panduan instalasi atau struktur folder di atas yang ingin kamu sesuaikan lagi?
