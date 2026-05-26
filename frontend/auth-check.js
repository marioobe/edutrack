/**
 * auth-check.js — Route Guard terpusat EduTrack
 * Pasang di SEMUA halaman protected dengan:
 *   <script src="auth-check.js"></script>   ← taruh di <head> atau sebelum script lain
 *
 * Yang dilakukan:
 *  1. Cek apakah token ada di localStorage
 *  2. Decode JWT dan cek apakah sudah expired
 *  3. Kalau tidak valid → redirect ke login.html?expired=1
 *  4. Kalau valid → isi nama user di navbar otomatis
 */

(function () {
  const token = localStorage.getItem('token');

  // ── Fungsi decode JWT (tanpa library) ──────────────────────────────
  function decodeToken(t) {
    try {
      const payload = t.split('.')[1];
      // Tambah padding base64 kalau perlu
      const padded = payload + '==='.slice((payload.length + 3) % 4);
      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }

  // ── Cek 1: Token tidak ada sama sekali ─────────────────────────────
  if (!token) {
    window.location.href = 'login.html';
    // Hentikan eksekusi script di bawahnya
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
  // Pakai DOMContentLoaded supaya elemen navUserName sudah ada
  document.addEventListener('DOMContentLoaded', function () {
    const navName = document.getElementById('navUserName');
    if (navName) {
      navName.textContent = localStorage.getItem('userName') || decoded.name || 'User';
    }

    // Pasang logout handler kalau ada tombolnya
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
      // Hapus listener lama dulu supaya tidak dobel
      const newBtn = btnLogout.cloneNode(true);
      btnLogout.parentNode.replaceChild(newBtn, btnLogout);
      newBtn.addEventListener('click', function () {
        localStorage.clear();
        window.location.href = 'index.html'; // kembali ke landing page, bukan login
      });
    }
  });
})();
