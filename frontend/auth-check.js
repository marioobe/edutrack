(function () {
  const token = localStorage.getItem('token');
  const currentPath = window.location.pathname;

  // Cek cerdas: Apakah ini halaman publik?
  // Menggunakan endsWith dan includes agar aman dari masalah trailing slash (/)
  const isPublicPage = currentPath.endsWith('index.html') || currentPath.endsWith('login.html') || currentPath.endsWith('register.html') || currentPath.endsWith('/') || !currentPath.includes('.html'); // Tangkap kalau buka /frontend tanpa slash

  // Kalau halaman saat ini adalah halaman publik, STOP eksekusi guard ini.
  if (isPublicPage) {
    return;
  }

  // ── Fungsi decode JWT (tanpa library) ──────────────────────────────
  function decodeToken(t) {
    try {
      const payload = t.split('.')[1];
      const padded = payload + '==='.slice((payload.length + 3) % 4);
      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }

  // ── Cek 1: Token tidak ada sama sekali ─────────────────────────────
  if (!token) {
    window.location.href = 'login.html';
    throw new Error('AUTH_REDIRECT');
  }

  // ── Cek 2: Token ada tapi formatnya rusak / tidak bisa di-decode ───
  const decoded = decodeToken(token);
  if (!decoded) {
    localStorage.clear();
    window.location.href = 'login.html';
    throw new Error('AUTH_REDIRECT');
  }

  // ── Cek 3: Token sudah expired (exp = Unix timestamp dalam detik) ──
  const now = Math.floor(Date.now() / 1000);
  if (decoded.exp && decoded.exp < now) {
    localStorage.clear();
    window.location.href = 'login.html?expired=1';
    throw new Error('AUTH_REDIRECT');
  }

  // ── Token valid: simpan data user ke localStorage buat navbar ──────
  if (decoded.name) {
    localStorage.setItem('userName', decoded.name);
  }

  // ── Auto-isi navbar setelah DOM siap ──────────────────────────────
  document.addEventListener('DOMContentLoaded', function () {
    const navName = document.getElementById('navUserName');
    if (navName) {
      navName.textContent = localStorage.getItem('userName') || decoded.name || 'User';
    }

    // Pasang logout handler
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
      const newBtn = btnLogout.cloneNode(true);
      btnLogout.parentNode.replaceChild(newBtn, btnLogout);
      newBtn.addEventListener('click', function () {
        localStorage.clear();
        window.location.href = 'index.html'; // Balik ke beranda
      });
    }
  });
})();
