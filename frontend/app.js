const API = 'http://localhost:3000';
const token = localStorage.getItem('token');

// Token diambil dari localStorage (expiry sudah dicek auth-check.js)
// auth-check.js wajib di-load sebelum app.js di setiap halaman

// Tampilkan nama user di navbar (hanya jika di halaman protected)
const navUserNameEl = document.getElementById('navUserName');
const isLandingPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname === '';
if (navUserNameEl && !isLandingPage) {
  navUserNameEl.textContent = localStorage.getItem('userName') || 'User';
}

// Logout (hanya jika di halaman protected)
const btnLogout = document.getElementById('btnLogout');
if (btnLogout && !isLandingPage) {
  btnLogout.addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'login.html';
  });
}

// =====================
// GLOBAL STATE
// =====================
let allTasks = [];
let allMatkul = [];

// =====================
// HELPER FUNCTIONS
// =====================

function priorityBadge(p) {
  if (p === 'tinggi') return '<span class="badge bg-danger">🔴 Tinggi</span>';
  if (p === 'sedang') return '<span class="badge bg-warning text-dark">🟡 Sedang</span>';
  return '<span class="badge bg-success">🟢 Rendah</span>';
}

function deadlineInfo(deadline) {
  if (!deadline) return '';
  // Parse sebagai local date bukan UTC (fix timezone WIB UTC+7)
  const datePart = deadline.split('T')[0];
  const [y, m, d] = datePart.split('-').map(Number);
  const due = new Date(y, m - 1, d); // local midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
  const fmt = due.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  if (diff < 0) return `<small class="text-danger fw-semibold"><i class="fas fa-clock me-1"></i>⚠ Lewat ${Math.abs(diff)} hari · ${fmt}</small>`;
  if (diff === 0) return `<small class="text-warning fw-semibold"><i class="fas fa-exclamation-triangle me-1"></i>⏰ Hari ini! · ${fmt}</small>`;
  if (diff <= 3) return `<small class="text-warning fw-semibold"><i class="fas fa-exclamation-triangle me-1"></i>⏳ ${diff} hari lagi · ${fmt}</small>`;
  return `<small class="text-muted"><i class="fas fa-calendar me-1"></i>${fmt}</small>`;
}

function updateProgress(tasks) {
  const total = tasks.length;
  const selesai = tasks.filter((t) => t.is_done).length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lewat = tasks.filter((t) => !t.is_done && t.deadline && new Date(t.deadline) < today).length;
  const belum = total - selesai - lewat;
  const pct = total > 0 ? Math.round((selesai / total) * 100) : 0;

  const safe = (id, fn) => {
    const el = document.getElementById(id);
    if (el) fn(el);
  };

  safe('progressPct', (el) => (el.textContent = pct + '%'));
  safe('progressBarPct', (el) => (el.textContent = pct + '%'));
  safe('progressBar', (el) => (el.style.width = pct + '%'));
  safe('statSelesai', (el) => (el.textContent = selesai));
  safe('statBelum', (el) => (el.textContent = belum));
  safe('statLewat', (el) => (el.textContent = lewat));
  safe('taskCount', (el) => (el.textContent = total + ' tugas'));
  safe('progressDesc', (el) => (el.textContent = total === 0 ? 'Belum ada tugas' : `${selesai} dari ${total} tugas selesai${lewat > 0 ? ` — ${lewat} lewat deadline` : ''}`));

  const ringFg = document.getElementById('ringFg');
  if (ringFg) {
    const circumference = 226;
    ringFg.style.strokeDashoffset = circumference - (pct / 100) * circumference;
  }
}

// Progress per Mata Kuliah
function updateMatkulProgress(tasks, matkulList) {
  const el = document.getElementById('matkulProgress');
  if (!el) return;
  if (matkulList.length === 0) {
    el.innerHTML = '<div class="text-center text-muted py-2 small">Belum ada mata kuliah</div>';
    return;
  }
  const colors = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];
  el.innerHTML = matkulList
    .map((m, i) => {
      const mkTasks = tasks.filter((t) => t.mata_kuliah === m.nama);
      const total = mkTasks.length;
      const selesai = mkTasks.filter((t) => t.is_done).length;
      const pct = total > 0 ? Math.round((selesai / total) * 100) : 0;
      const color = colors[i % colors.length];
      return `
      <div class="${i < matkulList.length - 1 ? 'mb-3' : ''}">
        <div class="d-flex justify-content-between mb-1">
          <span class="fw-semibold small">${m.nama}</span>
          <span class="text-muted small">${selesai}/${total} — ${pct}%</span>
        </div>
        <div class="progress rounded-pill" style="height: 8px">
          <div class="progress-bar ${color} rounded-pill" style="width: ${pct}%"></div>
        </div>
      </div>`;
    })
    .join('');
}

// =====================
// MATA KULIAH
// =====================

async function fetchMatkul() {
  try {
    const res = await fetch(`${API}/api/matkul`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    allMatkul = await res.json();
    renderMatkulDropdown(allMatkul);
    renderMatkulList(allMatkul);
    renderFilterMatkul(allMatkul);
    updateMatkulProgress(allTasks, allMatkul);
  } catch {
    /* silent fail */
  }
}

function renderMatkulDropdown(list) {
  const select = document.getElementById('taskMatkul');
  if (!select) return;
  const current = select.value;
  select.innerHTML = list.length === 0 ? '<option value="">-- Belum ada mata kuliah --</option>' : list.map((m) => `<option value="${m.nama}">${m.nama}</option>`).join('');
  if (current) select.value = current;
}

function renderMatkulList(list) {
  const el = document.getElementById('matkulList');
  if (!el) return;
  if (list.length === 0) {
    el.innerHTML = '<small class="text-muted">Belum ada mata kuliah.</small>';
    return;
  }
  el.innerHTML = list
    .map(
      (m) => `
    <div class="d-flex justify-content-between align-items-center py-1 border-bottom">
      <small>${m.nama}</small>
      <button class="btn btn-sm text-danger p-0 ms-2" onclick="deleteMatkul(${m.id})">
        <i class="fas fa-times"></i>
      </button>
    </div>`
    )
    .join('');
}

// Guard: hanya pasang listener kalau elemen ada
const btnSimpanMatkul = document.getElementById('btnSimpanMatkul');
if (btnSimpanMatkul) {
  btnSimpanMatkul.addEventListener('click', async () => {
    const nama = document.getElementById('inputMatkul').value.trim();
    const alertEl = document.getElementById('matkulAlert');

    if (!nama) {
      alertEl.textContent = 'Nama mata kuliah wajib diisi!';
      alertEl.style.display = 'block';
      return;
    }
    alertEl.style.display = 'none';

    try {
      const res = await fetch(`${API}/api/matkul`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nama }),
      });
      if (res.ok) {
        document.getElementById('inputMatkul').value = '';
        fetchMatkul();
      }
    } catch {
      alertEl.textContent = 'Gagal menambah mata kuliah!';
      alertEl.style.display = 'block';
    }
  });
}

async function deleteMatkul(id) {
  if (!confirm('Hapus mata kuliah ini?')) return;
  const res = await fetch(`${API}/api/matkul/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.ok) fetchMatkul();
}

const modalAddCategory = document.getElementById('modalAddCategory');
if (modalAddCategory) {
  modalAddCategory.addEventListener('show.bs.modal', () => fetchMatkul());
}

// =====================
// RENDER TASK LIST
// =====================

function renderTasks(tasks) {
  const list = document.getElementById('taskList');
  if (!list) return;
  if (tasks.length === 0) {
    list.innerHTML = '<div class="text-center text-muted py-4"><i class="fas fa-inbox me-2"></i>Belum ada tugas. Tambah tugas pertamamu!</div>';
    return;
  }
  list.innerHTML = tasks
    .map(
      (t, i) => `
    <div class="d-flex gap-3 py-3 ${i < tasks.length - 1 ? 'border-bottom' : ''} align-items-start">
      <input type="checkbox" class="form-check-input mt-1 flex-shrink-0"
        ${t.is_done ? 'checked' : ''}
        onchange="toggleDone(${t.id}, this.checked)" />
      <div class="flex-grow-1">
        <div class="fw-semibold ${t.is_done ? 'text-muted' : ''}">
          ${t.is_done ? `<s>${t.title}</s>` : t.title}
        </div>
        <div class="d-flex flex-wrap gap-2 align-items-center mt-1">
          ${priorityBadge(t.priority)}
          ${t.mata_kuliah ? `<span class="badge rounded-pill bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25">${t.mata_kuliah}</span>` : ''}
          ${t.is_done ? '<small class="text-success"><i class="fas fa-check-circle me-1"></i>Selesai</small>' : ''}
          ${deadlineInfo(t.deadline)}
        </div>
      </div>
      <div class="d-flex gap-1 flex-shrink-0">
        <button class="btn btn-sm btn-outline-secondary" onclick="openEditModal(${t.id})">
          <i class="fas fa-pen"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${t.id})">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>`
    )
    .join('');
}

// =====================
// FETCH TASKS
// =====================

async function fetchTasks() {
  const taskListEl = document.getElementById('taskList');
  try {
    const res = await fetch(`${API}/api/tasks`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 || res.status === 403) {
      localStorage.clear();
      window.location.href = 'login.html';
      return;
    }
    allTasks = await res.json();
    applyFilter();
    updateProgress(allTasks);
    updateMatkulProgress(allTasks, allMatkul);
  } catch {
    if (taskListEl) {
      taskListEl.innerHTML = '<div class="text-center text-danger py-4"><i class="fas fa-triangle-exclamation me-2"></i>Gagal memuat tugas. Pastikan server backend jalan!</div>';
    }
  }
}

// =====================
// TAMBAH TUGAS
// =====================

const btnTambahTugas = document.getElementById('btnTambahTugas');
if (btnTambahTugas) {
  btnTambahTugas.addEventListener('click', async () => {
    const title = document.getElementById('taskTitle').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const deadline = document.getElementById('taskDeadline').value;
    const mata_kuliah = document.getElementById('taskMatkul').value;
    const alertEl = document.getElementById('formAlert');

    if (!title) {
      alertEl.textContent = 'Nama tugas wajib diisi!';
      alertEl.style.display = 'block';
      return;
    }
    alertEl.style.display = 'none';

    const btn = document.getElementById('btnTambahTugas');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Menyimpan...';

    try {
      const res = await fetch(`${API}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, priority, deadline, mata_kuliah }),
      });
      if (res.ok) {
        document.getElementById('taskTitle').value = '';
        document.getElementById('taskDeadline').value = '';
        fetchTasks();
      }
    } catch {
      alertEl.textContent = 'Gagal menambah tugas. Cek koneksi ke server!';
      alertEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-plus me-1"></i>Tambah Tugas';
    }
  });
}

// =====================
// TOGGLE SELESAI
// =====================

async function toggleDone(id, isDone) {
  const task = allTasks.find((t) => t.id === id);
  if (!task) return;

  // Update lokal dulu, render langsung tanpa re-fetch dari server
  task.is_done = isDone;
  applyFilter();
  updateProgress(allTasks);
  updateMatkulProgress(allTasks, allMatkul);

  // Sync ke server di background
  try {
    await fetch(`${API}/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: task.title,
        priority: task.priority,
        deadline: task.deadline || null,
        mata_kuliah: task.mata_kuliah || null,
        is_done: isDone,
      }),
    });
  } catch (e) {
    // Kalau gagal, rollback state lokal
    task.is_done = !isDone;
    applyFilter();
    updateProgress(allTasks);
    updateMatkulProgress(allTasks, allMatkul);
  }
}

// =====================
// HAPUS TUGAS
// =====================

async function deleteTask(id) {
  if (!confirm('Yakin mau hapus tugas ini?')) return;
  const res = await fetch(`${API}/api/tasks/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.ok) fetchTasks();
}

// =====================
// FILTER TUGAS
// =====================

const activeFilter = { status: 'semua', priority: 'semua', matkul: 'semua' };

function applyFilter() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const result = allTasks.filter((t) => {
    if (activeFilter.status === 'selesai' && !t.is_done) return false;
    if (activeFilter.status === 'belum' && (t.is_done || (t.deadline && new Date(t.deadline) < today))) return false;
    if (activeFilter.status === 'lewat' && !(t.deadline && new Date(t.deadline) < today && !t.is_done)) return false;
    if (activeFilter.priority !== 'semua' && t.priority !== activeFilter.priority) return false;
    if (activeFilter.matkul !== 'semua' && t.mata_kuliah !== activeFilter.matkul) return false;
    return true;
  });
  renderTasks(result);
}

function setFilterActive(groupClass, value) {
  document.querySelectorAll('.' + groupClass).forEach((btn) => {
    const isActive = btn.dataset.value === value;
    btn.classList.toggle('btn-primary', isActive);
    btn.classList.toggle('btn-outline-secondary', !isActive);
  });
}

document.querySelectorAll('.filter-status').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFilter.status = btn.dataset.value;
    setFilterActive('filter-status', btn.dataset.value);
    applyFilter();
  });
});

document.querySelectorAll('.filter-priority').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFilter.priority = btn.dataset.value;
    setFilterActive('filter-priority', btn.dataset.value);
    applyFilter();
  });
});

function renderFilterMatkul(list) {
  const row = document.getElementById('filterMatkulRow');
  if (!row) return;
  row.querySelectorAll('.filter-matkul:not([data-value="semua"])').forEach((b) => b.remove());

  list.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-outline-secondary rounded-pill filter-matkul';
    btn.dataset.value = m.nama;
    btn.textContent = m.nama;
    btn.addEventListener('click', () => {
      activeFilter.matkul = m.nama;
      setFilterActive('filter-matkul', m.nama);
      applyFilter();
    });
    row.appendChild(btn);
  });

  const semuaBtn = row.querySelector('.filter-matkul[data-value="semua"]');
  if (semuaBtn) {
    // Hapus listener lama supaya tidak dobel
    const newBtn = semuaBtn.cloneNode(true);
    semuaBtn.replaceWith(newBtn);
    newBtn.addEventListener('click', () => {
      activeFilter.matkul = 'semua';
      setFilterActive('filter-matkul', 'semua');
      applyFilter();
    });
  }

  if (!list.find((m) => m.nama === activeFilter.matkul)) {
    activeFilter.matkul = 'semua';
    setFilterActive('filter-matkul', 'semua');
  }
}

// =====================
// EDIT TUGAS
// =====================

function openEditModal(id) {
  const task = allTasks.find((t) => t.id === id);
  if (!task) return;

  document.getElementById('editTaskId').value = task.id;
  document.getElementById('editTaskTitle').value = task.title;
  document.getElementById('editTaskPriority').value = task.priority;
  document.getElementById('editTaskDeadline').value = task.deadline ? task.deadline.split('T')[0] : '';
  document.getElementById('editAlert').style.display = 'none';

  const sel = document.getElementById('editTaskMatkul');
  sel.innerHTML = '<option value="">-- Pilih Mata Kuliah --</option>' + allMatkul.map((m) => `<option value="${m.nama}" ${m.nama === task.mata_kuliah ? 'selected' : ''}>${m.nama}</option>`).join('');
  if (task.mata_kuliah && !allMatkul.find((m) => m.nama === task.mata_kuliah)) {
    sel.innerHTML += `<option value="${task.mata_kuliah}" selected>${task.mata_kuliah}</option>`;
  }

  new bootstrap.Modal(document.getElementById('modalEditTask')).show();
}

const btnSimpanEdit = document.getElementById('btnSimpanEdit');
if (btnSimpanEdit) {
  btnSimpanEdit.addEventListener('click', async () => {
    const id = document.getElementById('editTaskId').value;
    const title = document.getElementById('editTaskTitle').value.trim();
    const priority = document.getElementById('editTaskPriority').value;
    const deadline = document.getElementById('editTaskDeadline').value;
    const mata_kuliah = document.getElementById('editTaskMatkul').value;
    const alertEl = document.getElementById('editAlert');

    if (!title) {
      alertEl.textContent = 'Nama tugas wajib diisi!';
      alertEl.style.display = 'block';
      return;
    }
    alertEl.style.display = 'none';

    const btn = document.getElementById('btnSimpanEdit');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Menyimpan...';

    const existing = allTasks.find((t) => t.id == id);

    try {
      const res = await fetch(`${API}/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title,
          priority,
          deadline: deadline || null,
          mata_kuliah: mata_kuliah || null,
          is_done: existing ? existing.is_done : false,
        }),
      });

      if (res.ok) {
        bootstrap.Modal.getInstance(document.getElementById('modalEditTask')).hide();
        fetchTasks();
      } else {
        const data = await res.json();
        alertEl.textContent = data.message || 'Gagal menyimpan perubahan.';
        alertEl.style.display = 'block';
      }
    } catch {
      alertEl.textContent = 'Gagal terhubung ke server!';
      alertEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-save me-1"></i>Simpan';
    }
  });
}

// =====================
// NEWSLETTER (hanya di index.html)
// =====================

const btnSubscribe = document.getElementById('btnSubscribe');
if (btnSubscribe) {
  btnSubscribe.addEventListener('click', async () => {
    const email = document.getElementById('newsletterEmail').value.trim();
    const alertEl = document.getElementById('newsletterAlert');
    const btn = btnSubscribe;

    if (!email) {
      alertEl.className = 'alert alert-danger py-2 small mt-2';
      alertEl.textContent = 'Email wajib diisi!';
      alertEl.style.display = 'block';
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Memproses...';

    try {
      const res = await fetch(`${API}/api/newsletter/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      alertEl.className = res.ok ? 'alert alert-success py-2 small mt-2' : 'alert alert-warning py-2 small mt-2';
      alertEl.textContent = res.ok ? '🎉 Berhasil! Kamu akan mendapat update terbaru EduTrack.' : data.message || 'Gagal subscribe.';
      if (res.ok) document.getElementById('newsletterEmail').value = '';
      alertEl.style.display = 'block';
    } catch {
      alertEl.className = 'alert alert-danger py-2 small mt-2';
      alertEl.textContent = 'Gagal terhubung ke server.';
      alertEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.innerHTML = 'Subscribe <i class="fas fa-paper-plane ms-1"></i>';
    }
  });
}

// =====================
// CONTACT FORM (hanya di index.html)
// =====================

const btnKirimPesan = document.getElementById('btnKirimPesan');
if (btnKirimPesan) {
  btnKirimPesan.addEventListener('click', async () => {
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    const alertEl = document.getElementById('contactAlert');
    const btn = btnKirimPesan;

    if (!name || !email || !message) {
      alertEl.className = 'alert alert-danger py-2 small mt-2';
      alertEl.textContent = 'Semua kolom wajib diisi!';
      alertEl.style.display = 'block';
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Mengirim...';

    try {
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();

      if (res.ok) {
        alertEl.className = 'alert alert-success py-2 small mt-2';
        alertEl.textContent = '✅ Pesan berhasil dikirim! Kami akan merespons dalam 1×24 jam.';
        ['contactName', 'contactEmail', 'contactMessage'].forEach((id) => {
          document.getElementById(id).value = '';
        });
      } else {
        alertEl.className = 'alert alert-danger py-2 small mt-2';
        alertEl.textContent = data.message || 'Gagal mengirim pesan.';
      }
      alertEl.style.display = 'block';
    } catch {
      alertEl.className = 'alert alert-danger py-2 small mt-2';
      alertEl.textContent = 'Gagal terhubung ke server.';
      alertEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.innerHTML = 'Kirim Pesan <i class="fas fa-paper-plane ms-1"></i>';
    }
  });
}

// =====================
// INIT
// =====================
// Hanya panggil fetch jika berada di halaman tugas (memiliki taskList)
if (document.getElementById('taskList')) {
  fetchMatkul();
  fetchTasks();
}
