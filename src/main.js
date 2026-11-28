import { supabase } from './supabase.js'
import { createLocalDemoBackup, downloadLocalDemoBackup } from './localBackup.js'

let requests = []
let loginActivity = []
let currentUser = null
let backupBusy = false
let backupMessage = ''
let backupMessageType = 'info'

const demoAccounts = {
  'admin@divinsa.com': {
    password: 'admin123',
    id: 'demo-admin',
    fullName: 'Administrator',
    role: 'admin',
  },
  'pengurus@divinsa.com': {
    password: 'pengurus123',
    id: 'demo-pengurus',
    fullName: 'Pengurus',
    role: 'pengurus',
  },
  'osis@divinsa.com': {
    password: 'osis123',
    id: 'demo-osis',
    fullName: 'Ketua OSIS',
    role: 'osis',
  },
  'asatidzah@divinsa.com': {
    password: 'asatidzah123',
    id: 'demo-asatidzah',
    fullName: 'Pembina OSIS',
    role: 'asatidzah',
  },
}
const demoStorageKey = 'divinsa-demo-data-v1'

const divisions = [
  ['BPH', 'Laptop administrasi', 'Printer sekretariat'],
  ['Keamanan', 'Radio komunikasi', 'CCTV gerbang rusak'],
  ['Kebersihan', 'Mesin penyedot debu', 'Tempat sampah roda'],
  ['Kesehatan', 'Kotak P3K', 'Tensimeter rusak'],
  ['Lingkungan Hidup', 'Bibit tanaman', 'Selang penyiram bocor'],
  ['Pengajaran', 'Spidol dan papan tulis', 'Proyektor tidak menyala'],
  ["Ta'mirul Qo'ah", 'Karpet masjid', 'Mikrofon serak'],
  ['Kesenian', 'Kostum pentas', 'Speaker panggung rusak'],
  ['Koperasi', 'Rak display barang', 'Mesin kasir bermasalah'],
  ['Bela Negara', 'Bendera dan tiang', 'Peluit upacara rusak'],
  ['Dauratul Miyyah', 'Kitab kajian', 'Lemari kitab lapuk'],
  ['Kedapuran', 'Kompor gas', 'Panci besar bocor'],
  ['Olahraga', 'Bola dan net voli', 'Matras robek'],
  ['Penerimaan Tamu', 'Buku tamu digital', 'Meja penerima tamu rusak'],
  ['Logistik', 'Troli angkut barang', 'Timbangan tidak akurat'],
  ['Bahasa', 'Kartu kosakata', 'Pengeras suara kegiatan rusak'],
  ['Perpustakaan', 'Rak buku', 'Komputer katalog rusak'],
  ['MPK', 'Papan informasi konsulat', 'Kursi rapat patah'],
  ['Multimedia', 'Kamera dokumentasi', 'Tripod patah'],
  ['Informasi', 'Papan pengumuman', 'Printer informasi macet'],
]

const roleConfig = {
  admin: {
    label: 'Admin',
    subtitle: 'Sistem utama',
    initials: 'AD',
    theme: 'role-admin',
    period: 'HARI INI',
    description: 'Pantau seluruh proses pengajuan dan kondisi inventaris OSIS secara menyeluruh.',
    action: 'Pantau aktivitas login',
    metrics: [
      { title: 'Total Inventaris', value: '248', trend: '↗ 12,5%', note: 'dari bulan lalu', type: 'featured' },
      { title: 'Pengajuan Aktif', value: '18 pengajuan', trend: '↗ 5 baru', note: 'minggu ini', type: 'normal' },
      { title: 'Menunggu Persetujuan', value: '8', trend: '3 prioritas tinggi', note: 'perlu ditinjau', type: 'warning' },
    ],
  },
  pengurus: {
    label: 'Pengurus',
    subtitle: 'Koordinasi aset',
    initials: 'PG',
    theme: 'role-pengurus',
    period: 'MINGGU INI',
    description: 'Mengawasi kebutuhan operasional divisi dan validasi pengadaan berskala kecil.',
    action: 'Tambah inventaris',
    metrics: [
      { title: 'Kebutuhan divisi', value: '12', trend: '↗ 4 baru', note: 'dalam 7 hari', type: 'featured' },
      { title: 'Anggaran cair', value: 'Rp 84 jt', trend: '↗ 9%', note: 'siap dialokasikan', type: 'normal' },
      { title: 'Rapat wajib', value: '3 agenda', trend: '2 disiapkan', note: 'butuh review', type: 'warning' },
    ],
  },
  osis: {
    label: 'Ketua OSIS',
    subtitle: 'Kegiatan siswa',
    initials: 'OS',
    theme: 'role-osis',
    period: 'AGENDA OSIS',
    description: 'Memantau kebutuhan kegiatan siswa, perlengkapan program, dan pendukung organisasi.',
    action: 'Pantau pengajuan',
    metrics: [
      { title: 'Agenda aktif', value: '9', trend: '↗ 2 baru', note: 'bulan ini', type: 'featured' },
      { title: 'Kebutuhan siswa', value: '14 item', trend: '↗ 5 prioritas', note: 'sedang dinilai', type: 'normal' },
      { title: 'Kegiatan urgent', value: '3', trend: '1 revisi', note: 'perlu tindak lanjut', type: 'warning' },
    ],
  },
  asatidzah: {
    label: 'Pembina OSIS',
    subtitle: 'Pembinaan organisasi',
    initials: 'AS',
    theme: 'role-asatidzah',
    period: 'PEMBINAAN OSIS',
    description: 'Memantau kebutuhan divisi, kegiatan organisasi, dan sarana pendukung OSIS.',
    action: 'Tinjau pengajuan',
    metrics: [
      { title: 'Divisi aktif', value: '20', trend: '↗ 4 divisi', note: 'terpantau', type: 'featured' },
      { title: 'Program OSIS', value: '12 kegiatan', trend: '↗ 3 baru', note: 'sedang berjalan', type: 'normal' },
      { title: 'Catatan pembinaan', value: '4', trend: '1 tindak lanjut', note: 'perlu ditinjau', type: 'warning' },
    ],
  },
}

const icon = (name, size = 18) => {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    box: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v8l9 5 9-5V8"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8 10h8M8 14h6"/>',
    chart: '<path d="M4 19V5M4 19h17"/><path d="m7 15 3-4 3 2 5-7"/>',
    settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="m19.4 15 .1.1a2 2 0 0 1-2.8 2.8l-.1-.1a2 2 0 0 0-3.4 1.4v.3a2 2 0 0 1-4 0v-.2A2 2 0 0 0 5.8 18l-.2.1a2 2 0 1 1-2.8-2.8l.1-.1A2 2 0 0 0 1.5 12a2 2 0 0 1 0-4h.2a2 2 0 0 0 1.4-3.4L3 4.5A2 2 0 1 1 5.8 1.7l.2.1A2 2 0 0 0 9.5.4V.2a2 2 0 0 1 4 0v.2a2 2 0 0 0 3.4 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A2 2 0 0 0 21 8h.2a2 2 0 0 1 0 4H21a2 2 0 0 0-1.6 3Z" transform="scale(.75) translate(4 4)"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 16V4m0 0L7 9m5-5 5 5M4 20h16"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    laptop: '<rect x="5" y="4" width="14" height="10" rx="1"/><path d="M3 18h18l-2 2H5l-2-2Z"/>',
    projector: '<rect x="3" y="7" width="15" height="10" rx="2"/><path d="m18 10 3-2v8l-3-2M7 11h7"/>',
    desk: '<path d="M4 7h16v7H4zM7 14v6M17 14v6M3 20h18"/>',
    camera: '<path d="M4 7h4l1.5-2h5L16 7h4v12H4V7Z"/><circle cx="12" cy="13" r="3.5"/>',
    chair: '<path d="M6 4h12v8H6zM8 12v8M16 12v8M5 20h14"/>'
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.box}</svg>`
}

const app = document.querySelector('#app')
let currentRole = 'admin'
let currentView = 'dashboard'

const roleTabs = {
  admin: [
    { id: 'dashboard', label: 'Ringkasan', icon: 'grid' },
    { id: 'monitoring', label: 'Riwayat akses', icon: 'bell' },
    { id: 'requests', label: 'Semua pengajuan', icon: 'clipboard' },
    { id: 'reports', label: 'Laporan', icon: 'chart' },
    { id: 'backup', label: 'Backup Data', icon: 'database' },
  ],
  pengurus: [
    { id: 'dashboard', label: 'Ringkasan', icon: 'grid' },
    { id: 'assets', label: 'Inventaris & dokumentasi', icon: 'box' },
    { id: 'requests', label: 'Pengajuan barang', icon: 'clipboard' },
  ],
  osis: [
    { id: 'dashboard', label: 'Ringkasan', icon: 'grid' },
    { id: 'monitoring', label: 'Pemantauan', icon: 'bell' },
    { id: 'requests', label: 'Status pengajuan', icon: 'clipboard' },
  ],
  asatidzah: [
    { id: 'dashboard', label: 'Ringkasan', icon: 'grid' },
    { id: 'approvals', label: 'Keputusan pengajuan', icon: 'clipboard' },
    { id: 'requests', label: 'Riwayat pengajuan', icon: 'chart' },
  ],
}

let inventoryDocumentation = []

const formatNumber = (value) => new Intl.NumberFormat('id-ID').format(value)
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
const requestStatusClass = (status) => String(status).toLowerCase().replaceAll(' ', '-')
const formatDateTime = (value) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
const mapRequest = (row) => ({
  id: row.id,
  code: row.code,
  name: row.name,
  category: row.category,
  location: row.location,
  submittedBy: row.submitted_by,
  condition: row.condition,
  value: row.value,
  updated: formatDateTime(row.updated_at),
  icon: row.icon,
  color: row.color,
  rejectionReason: row.rejection_reason,
})
const mapInventory = (row) => ({
  id: row.id,
  name: row.name,
  code: row.code,
  location: row.location,
  condition: row.condition,
  owner: row.owner,
  note: row.note,
  photo: row.photo,
})
function isDemoSession() {
  return currentUser?.id.startsWith('demo-') || false
}

function loadDemoData() {
  const saved = localStorage.getItem(demoStorageKey)
  if (!saved) return null

  let data
  try {
    data = JSON.parse(saved)
  } catch {
    throw new Error('Data demo tersimpan rusak. Hapus data situs DIVINSA lalu coba lagi.')
  }
  if (!Array.isArray(data.requests) || !Array.isArray(data.inventoryDocumentation) || !Array.isArray(data.loginActivity)) {
    throw new Error('Format data demo tidak valid. Hapus data situs DIVINSA lalu coba lagi.')
  }
  return data
}

function saveDemoData() {
  if (!isDemoSession()) return true
  try {
    localStorage.setItem(demoStorageKey, JSON.stringify({ requests, inventoryDocumentation, loginActivity }))
    return true
  } catch (error) {
    showToast(`Gagal menyimpan data demo di browser: ${error.message}`)
    return false
  }
}

async function persistRequest(request, changes, failureMessage) {
  const update = {}
  if (changes.condition !== undefined) update.condition = changes.condition
  if (changes.rejectionReason !== undefined) update.rejection_reason = changes.rejectionReason
  update.updated_at = new Date().toISOString()

  if (!supabase || isDemoSession()) {
    const previous = {
      condition: request.condition,
      rejectionReason: request.rejectionReason,
      updated: request.updated,
    }
    if (changes.condition !== undefined) request.condition = changes.condition
    if (changes.rejectionReason !== undefined) request.rejectionReason = changes.rejectionReason
    request.updated = formatDateTime(update.updated_at)
    if (!saveDemoData()) {
      Object.assign(request, previous)
      return false
    }
    return true
  }

  try {
    const { data, error } = await supabase.from('requests').update(update).eq('id', request.id).select('*').single()
    if (error) {
      showToast(`${failureMessage}: ${error.message}`)
      return false
    }

    Object.assign(request, mapRequest(data))
    return true
  } catch (error) {
    showToast(`${failureMessage}: ${error.message}`)
    return false
  }
}

function renderSidebar(roleKey = currentRole) {
  const role = roleConfig[roleKey]
  return `
    <aside class="sidebar ${role.theme}">
      <div class="brand">
        <div class="brand-mark">D</div>
        <div><strong>DIVINSA</strong><span>inventaris dan pengajuan</span></div>
      </div>
      <div class="workspace-label">RUANG KERJA</div>
      <nav class="nav-list" style="--mobile-nav-count: ${roleTabs[roleKey].length}">
        ${roleTabs[roleKey].map((tab) => `
          <button class="nav-item ${tab.id === currentView ? 'active' : ''}" data-view="${tab.id}">
            ${icon(tab.icon)}
            <span>${tab.label}</span>
            ${tab.badge ? `<b class="${tab.id === 'requests' ? 'alert-badge' : ''}">${tab.badge}</b>` : ''}
          </button>
        `).join('')}
      </nav>
      <div class="sidebar-bottom">
        <div class="help-card">
          <span class="help-icon">?</span>
          <strong>Butuh bantuan?</strong>
          <p>Pelajari cara menggunakan DIVINSA</p>
          <button>Mulai tur ${icon('arrow', 14)}</button>
        </div>
        <div class="user-mini">
          <div class="avatar">${role.initials}</div>
          <div><strong>${role.label}</strong><span>${role.subtitle}</span></div>
          ${icon('more')}
        </div>
      </div>
    </aside>
  `
}

function renderTopbar(roleKey = currentRole, title = 'Ringkasan') {
  const role = roleConfig[roleKey]
  return `
    <header class="topbar ${role.theme}">
      <div class="breadcrumbs">
        <span>Ruang kerja</span>
        <b>/</b>
        <strong>${title}</strong>
      </div>
      <div class="top-actions">
        <button class="icon-button" aria-label="Notifikasi">${icon('bell')}</button>
        <button class="logout-button" id="logoutBtn">Keluar</button>
      </div>
    </header>
  `
}

function renderDashboardContent(roleKey = currentRole) {
  const role = roleConfig[roleKey]
  const metrics = role.metrics.map((metric) => ({ ...metric }))
  const activeRequests = requests.filter((request) => !['Disetujui', 'Ditolak'].includes(request.condition)).length
  const waitingRequests = requests.filter((request) => ['Menunggu', 'Diverifikasi'].includes(request.condition)).length
  const metricValues = {
    'Total Inventaris': inventoryDocumentation.length,
    'Pengajuan Aktif': `${activeRequests} pengajuan`,
    'Menunggu Persetujuan': String(waitingRequests),
    'Kebutuhan divisi': String(requests.length),
    'Agenda aktif': String(requests.filter((request) => request.category === 'OSIS').length),
    'Kebutuhan siswa': `${requests.filter((request) => request.category === 'OSIS').length} item`,
  }
  metrics.forEach((metric) => {
    if (metricValues[metric.title] !== undefined) metric.value = metricValues[metric.title]
  })

  const cards = metrics.map((stat) => {
    const featured = stat.type === 'featured'
    const trendClass = stat.trend.includes('prioritas') || stat.trend.includes('revisi') ? 'down' : 'up'
    const statIcon = stat.type === 'warning' ? '!' : stat.type === 'normal' ? '◈' : icon('box')

    return `
      <article class="stat-card ${featured ? 'featured' : ''}">
        <div class="stat-top">
          <span>${stat.title}</span>
          <span class="stat-icon ${stat.type === 'normal' ? 'soft-blue' : stat.type === 'warning' ? 'soft-amber' : ''}">${statIcon}</span>
        </div>
        <div class="stat-value ${stat.value.toString().includes('pengajuan') || stat.value.toString().includes('item') ? 'compact' : ''}">${stat.value}</div>
        <div class="stat-foot">
          <span class="trend ${trendClass}">${stat.trend}</span>
          <span>${stat.note}</span>
        </div>
        <div class="${featured ? 'sparkline' : stat.type === 'normal' ? 'mini-bars' : 'attention-dots'}">
          ${Array.from({ length: 10 }).map(() => '<i></i>').join('')}
        </div>
      </article>
    `
  }).join('')

  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <div class="eyebrow">${role.period}</div>
          <h1>Selamat datang</h1>
          <p>${role.description}</p>
        </div>
          <button class="primary-button" id="dashboardAction">${icon(roleKey === 'pengurus' ? 'plus' : 'arrow')} ${role.action}</button>
      </div>

      <div class="stat-grid">
        ${cards}
      </div>

      <section class="panel division-panel">
        <div class="panel-heading">
          <div>
            <h2>Ringkasan kebutuhan</h2>
            <p>Daftar kebutuhan utama untuk ${role.label.toLowerCase()}.</p>
          </div>
          <button class="filter-button">${icon('filter')} Semua divisi</button>
        </div>
        <div class="division-grid" id="divisionGrid"></div>
      </section>

      <div class="section-grid">
        <section class="panel activity-panel">
          <div class="panel-heading">
            <div>
              <h2>Aktivitas terkini</h2>
              <p>Catatan terbaru dari sistem DIVINSA</p>
            </div>
            <button class="text-button" data-view="requests">Lihat semua ${icon('arrow', 15)}</button>
          </div>
          <div class="activity-list">
            <div class="activity-item"><div class="activity-icon mint">${icon('plus')}</div><div><strong>Pengajuan baru masuk</strong><p>Laptop administrasi <span>•</span> Sekretariat</p></div><time>2 jam lalu</time></div>
            <div class="activity-item"><div class="activity-icon blue">${icon('clipboard')}</div><div><strong>Rekap divisi</strong><p>Proyektor kegiatan <span>•</span> Divisi Multimedia</p></div><time>4 jam lalu</time></div>
            <div class="activity-item"><div class="activity-icon amber">${icon('settings')}</div><div><strong>Pengecekan gudang</strong><p>15 kursi rapat <span>•</span> Sekretariat OSIS</p></div><time>kemarin</time></div>
          </div>
        </section>

        <section class="panel quick-panel">
          <div class="panel-heading"><div><h2>Aksi cepat</h2><p>Jalankan proses utama DIVINSA</p></div></div>
          <div class="quick-actions">
            ${roleKey === 'pengurus' ? `<button class="quick-action" id="quickAdd"><span class="quick-symbol mint">${icon('clipboard')}</span><span><strong>Buat pengajuan barang</strong><small>Ajukan kebutuhan baru untuk divisi</small></span>${icon('arrow', 15)}</button><button class="quick-action" id="quickInventory"><span class="quick-symbol blue">${icon('box')}</span><span><strong>Catat inventaris</strong><small>Tambah barang dan dokumentasi</small></span>${icon('arrow', 15)}</button>` : ''}
            ${roleKey === 'admin' ? `<button class="quick-action" data-quick-view="monitoring"><span class="quick-symbol mint">${icon('bell')}</span><span><strong>Pantau aktivitas akses</strong><small>Lihat sesi setiap peran</small></span>${icon('arrow', 15)}</button><button class="quick-action" data-quick-view="requests"><span class="quick-symbol blue">${icon('clipboard')}</span><span><strong>Lihat semua pengajuan</strong><small>Pantau status kebutuhan</small></span>${icon('arrow', 15)}</button><button class="quick-action" data-quick-view="backup"><span class="quick-symbol amber">${icon('database')}</span><span><strong>Backup Data</strong><small>Unduh salinan data aplikasi</small></span>${icon('arrow', 15)}</button>` : ''}
            ${roleKey === 'osis' ? `<button class="quick-action" data-quick-view="requests"><span class="quick-symbol mint">${icon('chart')}</span><span><strong>Pantau status pengajuan</strong><small>Lihat pengajuan yang disetujui atau ditolak</small></span>${icon('arrow', 15)}</button>` : ''}
            ${roleKey === 'asatidzah' ? `<button class="quick-action" data-quick-view="approvals"><span class="quick-symbol amber">${icon('clipboard')}</span><span><strong>Berikan keputusan</strong><small>Terima atau tolak pengajuan</small></span>${icon('arrow', 15)}</button>` : ''}
          </div>
        </section>
      </div>

      <section class="panel inventory-panel">
        <div class="panel-heading inventory-heading">
          <div>
            <h2>Pengajuan kebutuhan terbaru</h2>
            <p>Daftar kebutuhan yang diajukan oleh unit organisasi.</p>
          </div>
          <div class="table-actions">
            <label class="search-box">${icon('search')}<input id="searchInput" placeholder="Cari pengajuan..." /></label>
            <select class="filter-button" id="filterBtn" aria-label="Filter status pengajuan">
              <option value="">Semua status</option>
              <option>Menunggu</option>
              <option>Diverifikasi</option>
              <option>Diproses</option>
              <option>Disetujui</option>
              <option>Ditolak</option>
              <option>Revisi</option>
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kebutuhan</th>
                <th>Divisi</th>
                <th>Tahap proses</th>
                <th>Status</th>
                <th>Estimasi</th>
                <th>Diajukan</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="assetRows"></tbody>
          </table>
        </div>
        <div class="table-footer">
          <span><strong id="rowCount">0</strong> pengajuan ditemukan</span>
          <button class="text-button" data-view="requests">Lihat semua pengajuan ${icon('arrow', 15)}</button>
        </div>
      </section>
    </section>
  `
}

function renderDatabaseBackupPage() {
  let lastBackupDate = 'Belum ada file backup yang dibuat.'
  let lastBackupStatus = 'Belum ada'
  try {
    const saved = localStorage.getItem('divinsa-last-local-backup-v1')
    if (saved) {
      const metadata = JSON.parse(saved)
      if (!metadata || typeof metadata.created_at !== 'string' || Number.isNaN(Date.parse(metadata.created_at))) {
        throw new Error('Metadata backup tidak valid.')
      }
      lastBackupDate = formatDateTime(metadata.created_at)
      lastBackupStatus = 'Berhasil'
    }
  } catch (error) {
    lastBackupDate = `Metadata backup tidak dapat dibaca: ${error.message}`
    lastBackupStatus = 'Perlu diperiksa'
  }

  return `
    <section class="page-content simple-page backup-page">
      <div class="page-heading compact-heading">
        <div>
          <div class="eyebrow">DATA APLIKASI</div>
          <h1>Backup Data</h1>
          <p>Unduh salinan data demo DIVINSA yang tersimpan di browser ini.</p>
        </div>
      </div>

      <section class="panel backup-status-card" aria-label="Status backup terakhir">
        <span class="backup-status-icon">${icon('database')}</span>
        <div class="backup-status-copy">
          <span class="mini-label">FILE BACKUP TERAKHIR</span>
          <strong>${escapeHtml(lastBackupStatus)}</strong>
          <p>${escapeHtml(lastBackupDate)}</p>
        </div>
        <span class="backup-project"><span class="status-dot"></span> Data lokal</span>
      </section>

      ${backupMessage ? `<p class="backup-inline-message ${backupMessageType}" role="status" aria-live="polite">${escapeHtml(backupMessage)}</p>` : ''}

      <section class="panel backup-feature-card">
        <div class="backup-section-heading">
          <span class="backup-section-icon">${icon('download')}</span>
          <div><h2>Unduh Backup JSON</h2><p>Salinan data aplikasi yang sedang tersimpan di browser ini.</p></div>
        </div>
        <ul class="backup-table-list">
          <li>Inventaris: ${inventoryDocumentation.length}</li>
          <li>Pengajuan: ${requests.length}</li>
          <li>Riwayat login: ${loginActivity.length}</li>
        </ul>
        <button type="button" class="primary-button" id="backupNow" ${backupBusy ? 'disabled' : ''}>
          ${icon('download')} ${backupBusy ? 'Menyiapkan file...' : 'Backup Sekarang'}
        </button>
        <small class="backup-helper">File akan diunduh sebagai JSON. Ini hanya backup data demo lokal, bukan database Supabase.</small>
      </section>
    </section>
  `
}

function renderRoleContent(roleKey = currentRole, viewName = currentView) {
  if (!roleTabs[roleKey].some((tab) => tab.id === viewName)) viewName = 'dashboard'
  currentView = viewName
  const titleMap = {
    dashboard: 'Ringkasan',
    requests: 'Pengajuan',
    assets: 'Inventaris',
    approvals: 'Persetujuan',
    reports: 'Laporan',
    monitoring: 'Pemantauan',
    settings: 'Pengaturan',
    backup: 'Backup Data',
  }

  const contents = {
    dashboard: renderDashboardContent(roleKey),
    requests: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading">
          <div><div class="eyebrow">PENGAJUAN</div><h1>Daftar Pengajuan</h1></div>
          ${roleKey === 'pengurus' ? `<button class="primary-button" id="addAsset">${icon('plus')} Buat Pengajuan</button>` : ''}
        </div>
        <div class="info-grid">
          <article class="mini-box success-box"><span class="mini-label">Disetujui</span><strong>${requests.filter((request) => request.condition === 'Disetujui').length}</strong><small>pengajuan</small></article>
          <article class="mini-box warning-box"><span class="mini-label">Menunggu</span><strong>${requests.filter((request) => ['Menunggu', 'Diverifikasi'].includes(request.condition)).length}</strong><small>pengajuan</small></article>
          <article class="mini-box danger-box"><span class="mini-label">Ditolak</span><strong>${requests.filter((request) => request.condition === 'Ditolak').length}</strong><small>pengajuan</small></article>
        </div>
        <div class="panel table-panel">
          <div class="panel-heading inventory-heading">
            <div><h2>Ringkasan pengajuan aktif</h2></div>
            <div class="table-actions"><label class="search-box">${icon('search')}<input id="requestSearch" placeholder="Cari kebutuhan..." /></label></div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Kebutuhan</th><th>Divisi</th><th>Lokasi</th><th>Status</th><th>Nilai</th><th>Update</th></tr></thead><tbody id="requestRows"></tbody></table></div>
        </div>
      </section>` ,
    assets: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading">
          <div><div class="eyebrow">INVENTARIS OSIS</div><h1>Data Inventaris OSIS</h1><p>Kelola aset milik organisasi siswa, kegiatan, dan setiap divisi OSIS.</p></div>
          <button class="primary-button" id="addInventory">${icon('plus')} Tambah inventaris</button>
        </div>
        <div class="asset-grid">
          ${[['BPH OSIS', 18, '94% siap pakai'], ['Multimedia', 12, '83% terawat'], ['Kesenian', 9, '78% siap pakai'], ['Humas', 7, '86% terdata']].map(([name, total, status]) => `
            <article class="asset-box"><div class="asset-box-top"><strong>${name}</strong><span>${status}</span></div><div class="asset-number">${formatNumber(total)}</div><div class="asset-unit">aset terdata</div><div class="progress"><i style="width: ${Math.min(total / 2, 100)}%"></i></div></article>
          `).join('')}
        </div>
        <section class="panel documentation-panel">
          <div class="panel-heading">
            <div><h2>Dokumentasi aset OSIS</h2><p>Foto terakhir dan informasi penting perlengkapan organisasi.</p></div>
            <button class="filter-button">${icon('filter')} Semua kondisi</button>
          </div>
          <div class="documentation-grid">
            ${inventoryDocumentation.map((asset) => `
              <article class="documentation-card">
                <img src="${escapeHtml(asset.photo)}" alt="Dokumentasi ${escapeHtml(asset.name)}" loading="lazy" />
                <div class="documentation-body">
                  <div class="documentation-title"><div><strong>${escapeHtml(asset.name)}</strong><small>${escapeHtml(asset.code)}</small></div><span class="status ${requestStatusClass(asset.condition)}"><i></i>${escapeHtml(asset.condition)}</span></div>
                  <dl><div><dt>Lokasi</dt><dd>${escapeHtml(asset.location)}</dd></div><div><dt>Penanggung jawab</dt><dd>${escapeHtml(asset.owner)}</dd></div></dl>
                  <p>${escapeHtml(asset.note)}</p>
                  <button class="text-button">Lihat dokumentasi ${icon('arrow', 15)}</button>
                </div>
              </article>
            `).join('') || '<p class="empty-state">Belum ada dokumentasi inventaris. Tambahkan inventaris untuk memulai.</p>'}
          </div>
        </section>
        <div class="panel table-panel"><div class="panel-heading"><div><h2>Catatan aset kritis OSIS</h2><p>Aset organisasi yang membutuhkan perhatian atau pemeriksaan lanjutan.</p></div></div><div class="table-wrap"><table><thead><tr><th>Barang</th><th>Lokasi</th><th>Kondisi</th><th>Penanggung jawab</th></tr></thead><tbody><tr><td>Proyektor agenda OSIS</td><td>Sekretariat OSIS</td><td><span class="status revisi"><i></i>Perlu perbaikan</span></td><td>Divisi Multimedia</td></tr><tr><td>Printer surat organisasi</td><td>Sekretariat OSIS</td><td><span class="status diproses"><i></i>Diproses</span></td><td>BPH OSIS</td></tr><tr><td>Speaker kegiatan siswa</td><td>Gudang OSIS</td><td><span class="status menunggu"><i></i>Menunggu</span></td><td>Divisi Kesenian</td></tr></tbody></table></div></div>
      </section>`,
    approvals: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading"><div><div class="eyebrow">PERSETUJUAN</div><h1>Persetujuan & Validasi</h1></div></div>
        <div class="approval-stack">
          ${requests.filter((request) => ['Menunggu', 'Diverifikasi', 'Disetujui', 'Ditolak'].includes(request.condition)).map((request) => `
            <article class="approval-card">
              <div class="approval-head">
                <div><strong>${escapeHtml(request.name)}</strong><small>${escapeHtml(request.code)} • ${escapeHtml(request.category)}</small></div>
                <span class="status ${requestStatusClass(request.condition)}"><i></i>${escapeHtml(request.condition)}</span>
              </div>
              <div class="approval-meta"><span>Nilai: ${escapeHtml(request.value)}</span><span>Update: ${escapeHtml(request.updated)}</span></div>
              ${request.condition === 'Ditolak' && request.rejectionReason ? `<div class="approval-reason"><strong>Alasan penolakan</strong><p>${escapeHtml(request.rejectionReason)}</p></div>` : ''}
              ${['Menunggu', 'Diverifikasi'].includes(request.condition) ? `<div class="approval-actions"><button class="action accept" data-code="${escapeHtml(request.code)}">Setujui</button><button class="action reject" data-code="${escapeHtml(request.code)}">Tolak</button></div>` : '<div class="approval-meta"><strong>Keputusan sudah diberikan</strong></div>'}
            </article>
          `).join('')}
        </div>
      </section>`,
    reports: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading"><div><div class="eyebrow">LAPORAN</div><h1>Ringkasan Kinerja</h1></div><button class="primary-button" id="exportReport">${icon('download')} Unduh laporan</button></div>
        <div class="report-grid">
          <article class="report-panel"><h3>Penggunaan Sarana</h3><div class="bars"><span style="height: 64%"></span><span style="height: 52%"></span><span style="height: 78%"></span><span style="height: 72%"></span><span style="height: 90%"></span></div></article>
          <article class="report-panel"><h3>Persetujuan</h3><ul class="metric-list"><li><span>Disetujui</span><strong>64%</strong></li><li><span>Diproses</span><strong>22%</strong></li><li><span>Revisi</span><strong>14%</strong></li></ul></article>
          <article class="report-panel wide-panel"><h3>Target Bulanan</h3><div class="target-track"><i style="width: 76%"></i></div><p>Target pengadaan tercapai 76% dari rencana.</p></article>
        </div>
      </section>`,
    backup: renderDatabaseBackupPage(),
    monitoring: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading"><div><div class="eyebrow">PEMANTAUAN</div><h1>${roleKey === 'admin' ? 'Riwayat akses pengguna' : 'Pemantauan pengajuan'}</h1><p>${roleKey === 'admin' ? 'Catatan waktu masuk dan status sesi setiap peran.' : 'Pantau status pengajuan dan kebutuhan organisasi.'}</p></div></div>
        <div class="monitor-grid">
          ${roleKey === 'admin' ? `
            <article class="mini-box success-box"><span class="mini-label">Sesi aktif</span><strong>${loginActivity.filter((entry) => !entry.loggedOutAt).length}</strong><small>belum keluar</small></article>
            <article class="mini-box warning-box"><span class="mini-label">Total login</span><strong>${loginActivity.length}</strong><small>riwayat tercatat</small></article>
            <article class="mini-box danger-box"><span class="mini-label">Peran dipantau</span><strong>3</strong><small>Pengurus, Ketua OSIS, dan Pembina OSIS</small></article>
          ` : `
            <article class="mini-box success-box"><span class="mini-label">Disetujui</span><strong>${requests.filter((request) => request.condition === 'Disetujui').length}</strong><small>pengajuan</small></article>
            <article class="mini-box warning-box"><span class="mini-label">Menunggu</span><strong>${requests.filter((request) => ['Menunggu', 'Diverifikasi'].includes(request.condition)).length}</strong><small>pengajuan</small></article>
            <article class="mini-box danger-box"><span class="mini-label">Ditolak</span><strong>${requests.filter((request) => request.condition === 'Ditolak').length}</strong><small>pengajuan</small></article>
          `}
        </div>
        <div class="panel table-panel"><div class="panel-heading"><div><h2>${roleKey === 'admin' ? 'Riwayat pengguna masuk' : 'Ringkasan pengajuan'}</h2></div></div><div class="table-wrap"><table><thead><tr>${roleKey === 'admin' ? '<th>Role</th><th>Waktu masuk</th><th>Waktu keluar</th><th>Status sesi</th>' : '<th>Barang</th><th>Divisi</th><th>Status</th><th>Update</th>'}</tr></thead><tbody>${roleKey === 'admin' ? loginActivity.map((entry) => `<tr><td>${escapeHtml(roleConfig[entry.role]?.label || entry.role)}</td><td>${formatDateTime(entry.loggedInAt)}</td><td>${entry.loggedOutAt ? formatDateTime(entry.loggedOutAt) : '-'}</td><td><span class="status ${entry.loggedOutAt ? 'ditolak' : 'diterima'}"><i></i>${entry.loggedOutAt ? 'Selesai' : 'Aktif'}</span></td></tr>`).join('') || '<tr><td colspan="4">Belum ada aktivitas login tercatat.</td></tr>' : requests.map((request) => `<tr><td>${escapeHtml(request.name)}</td><td>${escapeHtml(request.category)}</td><td><span class="status ${requestStatusClass(request.condition)}"><i></i>${escapeHtml(request.condition)}</span></td><td>${escapeHtml(request.updated)}</td></tr>`).join('')}</tbody></table></div></div>
      </section>`,
    settings: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading"><div><div class="eyebrow">PENGATURAN</div><h1>Pengaturan Sistem</h1></div></div>
        <div class="settings-grid">
          <div class="panel settings-box"><h3>Umum</h3><div class="toggle-row"><span>Notifikasi pengajuan</span><button class="toggle on"></button></div><div class="toggle-row"><span>Log aktivitas otomatis</span><button class="toggle on"></button></div><div class="toggle-row"><span>Persetujuan multi-level</span><button class="toggle"></button></div></div>
          <div class="panel settings-box"><h3>Akses</h3><div class="toggle-row"><span>Hak akses admin</span><button class="toggle on"></button></div><div class="toggle-row"><span>Manajer divisi</span><button class="toggle on"></button></div><div class="toggle-row"><span>Pengguna umum</span><button class="toggle"></button></div></div>
        </div>
      </section>`,
  }

  app.innerHTML = `
    <div class="app-shell ${roleConfig[roleKey].theme}">
      ${renderSidebar(roleKey)}
      <main class="main-content">
        ${renderTopbar(roleKey, titleMap[viewName] || 'Ringkasan')}
        ${contents[viewName] || contents.dashboard}
      </main>
    </div>
    <div class="toast" id="toast"><span>✓</span><div><strong>Siap digunakan</strong><small>Data berhasil diperbarui.</small></div></div>
  `

  if (document.querySelector('#divisionGrid')) {
    document.querySelector('#divisionGrid').innerHTML = divisions.map(([division, requested, damaged], index) => `
      <article class="division-card"><div class="division-number">${String(index + 1).padStart(2, '0')}</div><div class="division-info"><strong>${division}</strong><span>${requested}</span></div><div class="division-damaged"><small>RUSAK</small><span>${damaged}</span></div></article>
    `).join('')
  }

  const rows = document.querySelector('#assetRows')
  if (rows) renderRows()
  if (document.querySelector('#requestRows')) renderRequestRows()

  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', () => {
      currentView = item.dataset.view
      renderRoleContent(roleKey, currentView)
      showToast(`${item.querySelector('span').textContent} dipilih`)
    })
  })

  document.querySelector('#logoutBtn')?.addEventListener('click', async () => {
    let demoSaveFailed = false
    if (isDemoSession()) {
      const activeEntry = loginActivity.find((entry) => entry.userId === currentUser.id && !entry.loggedOutAt)
      if (activeEntry) activeEntry.loggedOutAt = new Date().toISOString()
      demoSaveFailed = !saveDemoData()
    }
    currentUser = null
    renderLoginScreen()
    if (demoSaveFailed) showToast('Anda sudah keluar, tetapi riwayat demo gagal disimpan di browser.')
  })
  document.querySelector('#addAsset')?.addEventListener('click', () => {
    if (roleKey === 'pengurus') openRequestModal()
  })
  document.querySelector('#addInventory')?.addEventListener('click', () => {
    if (roleKey === 'pengurus') openInventoryModal()
  })
  document.querySelector('#quickAdd')?.addEventListener('click', () => {
    if (roleKey === 'pengurus') openRequestModal()
    else showToast('Fitur pengajuan hanya tersedia untuk Pengurus')
  })
  document.querySelector('#quickInventory')?.addEventListener('click', () => openInventoryModal())
  document.querySelectorAll('[data-quick-view]').forEach((button) => button.addEventListener('click', () => {
    currentView = button.dataset.quickView
    renderRoleContent(roleKey, currentView)
  }))
  document.querySelectorAll('.text-button[data-view]').forEach((button) => button.addEventListener('click', () => {
    renderRoleContent(roleKey, button.dataset.view)
  }))
  document.querySelector('#dashboardAction')?.addEventListener('click', () => {
    if (roleKey === 'pengurus') {
      currentView = 'assets'
      renderRoleContent(roleKey, currentView)
    } else {
      currentView = roleKey === 'admin' || roleKey === 'osis' ? (roleKey === 'admin' ? 'monitoring' : 'requests') : 'approvals'
      renderRoleContent(roleKey, currentView)
    }
  })
  document.querySelector('#filterBtn')?.addEventListener('change', (event) => {
    renderRows(document.querySelector('#searchInput')?.value || '', event.target.value)
  })
  document.querySelector('#searchInput')?.addEventListener('input', (event) => {
    renderRows(event.target.value, document.querySelector('#filterBtn')?.value || '')
  })
  document.querySelector('#requestSearch')?.addEventListener('input', (event) => renderRequestRows(event.target.value))
  document.querySelector('#exportReport')?.addEventListener('click', downloadReport)
  document.querySelector('#backupNow')?.addEventListener('click', backupLocalData)
  document.querySelectorAll('.text-button:not([data-view])').forEach((button) => button.addEventListener('click', () => showToast('Menampilkan data lengkap')))
  document.querySelectorAll('.icon-button[aria-label="Notifikasi"]').forEach((button) => button.addEventListener('click', () => showToast('Tidak ada notifikasi baru.')))
  document.querySelectorAll('.action').forEach((button) => button.addEventListener('click', async () => {
    if (roleKey !== 'asatidzah') return
    const request = requests.find((item) => item.code === button.dataset.code)
    if (!request || !['Menunggu', 'Diverifikasi'].includes(request.condition)) return
    const accepted = button.classList.contains('accept')
    if (!accepted) {
      openRejectionModal(request)
      return
    }
    const saved = await persistRequest(request, { condition: 'Disetujui' }, 'Gagal menyimpan persetujuan')
    if (!saved) return
    renderRoleContent(roleKey, currentView)
    showToast('Pengajuan disetujui')
  }))
  document.querySelectorAll('.toggle').forEach((button) => button.addEventListener('click', () => {
    button.classList.toggle('on')
    showToast(button.classList.contains('on') ? 'Pengaturan diaktifkan' : 'Pengaturan dinonaktifkan')
  }))
}

function renderRows(query = '', condition = '') {
  const rows = document.querySelector('#assetRows')
  if (!rows) return

  const filtered = requests.filter((request) => (
    (!condition || request.condition === condition) &&
    `${request.name} ${request.code} ${request.category} ${request.location} ${request.condition}`.toLowerCase().includes(query.toLowerCase())
  ))
  rows.innerHTML = filtered.map((request) => `
    <tr>
      <td><div class="asset-name"><span class="asset-thumb ${request.color}">${icon(request.icon, 20)}</span><span><strong>${escapeHtml(request.name)}</strong><small>${escapeHtml(request.code)}</small></span></div></td>
      <td>${escapeHtml(request.category)}</td>
      <td>${escapeHtml(request.location)}</td>
      <td><span class="status ${requestStatusClass(request.condition)}"><i></i>${escapeHtml(request.condition)}</span></td>
      <td class="value-cell">${escapeHtml(request.value)}</td>
      <td>${escapeHtml(request.updated)}</td>
      <td><button class="row-more">${icon('more')}</button></td>
    </tr>
  `).join('') || '<tr><td colspan="7">Tidak ada pengajuan yang cocok dengan pencarian.</td></tr>'

  const count = document.querySelector('#rowCount')
  if (count) count.textContent = filtered.length
}

function renderRequestRows(query = '') {
  const rows = document.querySelector('#requestRows')
  if (!rows) return

  const filtered = requests.filter((request) => `${request.name} ${request.code} ${request.category} ${request.location} ${request.condition}`.toLowerCase().includes(query.toLowerCase()))
  rows.innerHTML = filtered.slice(0, 30).map((request) => `
    <tr><td><div class="asset-name"><span class="asset-thumb ${request.color}">${icon(request.icon, 20)}</span><span><strong>${escapeHtml(request.name)}</strong><small>${escapeHtml(request.code)}</small></span></div></td><td>${escapeHtml(request.category)}</td><td>${escapeHtml(request.location)}</td><td><span class="status ${requestStatusClass(request.condition)}"><i></i>${escapeHtml(request.condition)}</span></td><td>${escapeHtml(request.value)}</td><td>${escapeHtml(request.updated)}</td></tr>
  `).join('') || '<tr><td colspan="6">Tidak ada pengajuan yang cocok dengan pencarian.</td></tr>'
}

function downloadReport() {
  const csvCell = (value) => {
    const text = String(value ?? '')
    const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text
    return `"${safeText.replaceAll('"', '""')}"`
  }
  const rows = [
    ['Kode', 'Barang', 'Divisi', 'Lokasi', 'Pengaju', 'Status', 'Estimasi', 'Terakhir diperbarui'],
    ...requests.map((request) => [
      request.code,
      request.name,
      request.category,
      request.location,
      request.submittedBy,
      request.condition,
      request.value,
      request.updated,
    ]),
  ]
  try {
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`
    const downloadUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = `DIVINSA-laporan-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
    showToast('Laporan pengajuan berhasil diunduh')
  } catch (error) {
    showToast(`Gagal mengunduh laporan: ${error.message}`)
  }
}

function openRejectionModal(request) {
  if (document.querySelector('#rejectionModal')) return

  app.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="rejectionModal">
      <form class="request-modal" id="rejectionForm">
        <div class="modal-heading"><div><div class="eyebrow">KEPUTUSAN PENGAJUAN</div><h2>Tolak pengajuan</h2><p>${escapeHtml(request.name)}</p></div><button type="button" class="modal-close" id="closeRejectionModal" aria-label="Tutup">×</button></div>
        <label class="rejection-field" for="rejectionReason">Alasan penolakan
          <textarea id="rejectionReason" name="reason" rows="4" maxlength="500" required placeholder="Jelaskan alasan penolakan dan hal yang perlu diperbaiki."></textarea>
        </label>
        <div class="modal-actions"><button type="button" class="secondary-button" id="cancelRejection">Batal</button><button type="submit" class="primary-button">Konfirmasi penolakan</button></div>
      </form>
    </div>
  `)

  const modal = document.querySelector('#rejectionModal')
  const form = document.querySelector('#rejectionForm')
  const closeModal = () => modal?.remove()
  document.querySelector('#closeRejectionModal')?.addEventListener('click', closeModal)
  document.querySelector('#cancelRejection')?.addEventListener('click', closeModal)
  form?.elements.namedItem('reason')?.addEventListener('input', (event) => event.currentTarget.setCustomValidity(''))
  form?.addEventListener('submit', async (event) => {
    event.preventDefault()
    const reasonField = form.elements.namedItem('reason')
    const reason = reasonField.value.trim()
    if (!reason) {
      reasonField.setCustomValidity('Tuliskan alasan penolakan.')
      reasonField.reportValidity()
      return
    }

    const saved = await persistRequest(request, { condition: 'Ditolak', rejectionReason: reason }, 'Gagal menyimpan penolakan')
    if (!saved) return
    closeModal()
    renderRoleContent(currentRole, currentView)
    showToast('Pengajuan ditolak dan alasannya disimpan')
  })
}

function setBackupMessage(message, type = 'info') {
  backupMessage = message
  backupMessageType = type
}

function backupLocalData() {
  if (backupBusy) return
  backupBusy = true
  setBackupMessage('Menyiapkan salinan data lokal...', 'info')
  renderRoleContent(currentRole, currentView)
  let notificationMessage = ''
  try {
    const backup = createLocalDemoBackup({
      inventory: inventoryDocumentation,
      requests,
      loginActivity,
    })
    const fileName = downloadLocalDemoBackup(backup)

    try {
      localStorage.setItem('divinsa-last-local-backup-v1', JSON.stringify({
        created_at: backup.created_at,
        row_counts: backup.row_counts,
      }))
      setBackupMessage(`Backup berhasil diunduh: ${fileName}`, 'success')
      notificationMessage = 'Backup data berhasil diunduh'
    } catch (error) {
      setBackupMessage(`File backup berhasil diunduh, tetapi tanggal backup terakhir tidak dapat disimpan: ${error.message}`, 'warning')
      notificationMessage = 'File backup diunduh'
    }
  } catch (error) {
    setBackupMessage(`Backup gagal; tidak ada file yang diunduh. ${error.message}`, 'error')
    notificationMessage = 'Backup data gagal'
  } finally {
    backupBusy = false
    renderRoleContent(currentRole, currentView)
    showToast(notificationMessage)
  }
}

function openRequestModal() {
  if (currentRole !== 'pengurus') {
    showToast('Pengajuan barang hanya dapat dibuat oleh Pengurus')
    return
  }
  if (document.querySelector('#requestModal')) return

  document.querySelector('#app').insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="requestModal">
      <form class="request-modal" id="requestForm">
        <div class="modal-heading"><div><div class="eyebrow">FORMULIR BARU</div><h2>Ajukan kebutuhan</h2><p>Isi data barang yang dibutuhkan oleh divisi.</p></div><button type="button" class="modal-close" id="closeRequestModal">×</button></div>
        <div class="form-grid">
          <label>Nama barang<input name="name" required placeholder="Contoh: Printer sekretariat" /></label>
          <label>Divisi<select name="category">${divisions.map(([division]) => `<option>${escapeHtml(division)}</option>`).join('')}</select></label>
          <label>Lokasi<input name="location" required placeholder="Contoh: Sekretariat OSIS" /></label>
          <label>Estimasi biaya<input name="value" required placeholder="Rp 2.500.000" /></label>
        </div>
        <div class="modal-actions"><button type="button" class="secondary-button" id="cancelRequest">Batal</button><button type="submit" class="primary-button">${icon('plus')} Simpan pengajuan</button></div>
      </form>
    </div>
  `)

  const closeModal = () => document.querySelector('#requestModal')?.remove()
  document.querySelector('#closeRequestModal')?.addEventListener('click', closeModal)
  document.querySelector('#cancelRequest')?.addEventListener('click', closeModal)
  document.querySelector('#requestForm')?.addEventListener('submit', async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newRequest = {
      name: formData.get('name'),
      category: formData.get('category'),
      location: formData.get('location'),
      submitted_by: currentUser.fullName,
      created_by: currentUser.id,
      condition: 'Menunggu',
      value: formData.get('value'),
      icon: 'box',
      color: 'mint',
    }
    if (isDemoSession() || !supabase) {
      const now = new Date()
      const localRequest = {
        id: `demo-request-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
        code: `P-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`,
        name: newRequest.name,
        category: newRequest.category,
        location: newRequest.location,
        submittedBy: newRequest.submitted_by,
        condition: newRequest.condition,
        value: newRequest.value,
        updated: formatDateTime(now.toISOString()),
        icon: newRequest.icon,
        color: newRequest.color,
        rejectionReason: null,
      }
      requests.unshift(localRequest)
      if (!saveDemoData()) {
        requests.shift()
        return
      }
      closeModal()
      currentView = 'requests'
      renderRoleContent(currentRole, currentView)
      showToast('Pengajuan demo tersimpan di browser ini')
      return
    }

    try {
      const { data, error } = await supabase.from('requests').insert(newRequest).select('*').single()
      if (error) {
        showToast(`Gagal menyimpan pengajuan: ${error.message}`)
        return
      }
      requests.unshift(mapRequest(data))
    } catch (error) {
      showToast(`Gagal menyimpan pengajuan: ${error.message}`)
      return
    }
    closeModal()
    currentView = 'requests'
    renderRoleContent(currentRole, currentView)
    showToast('Pengajuan berhasil disimpan ke Supabase')
  })
}

function openInventoryModal() {
  if (currentRole !== 'pengurus') {
    showToast('Inventaris hanya dapat ditambahkan oleh Pengurus')
    return
  }
  if (document.querySelector('#inventoryModal')) return

  app.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop" id="inventoryModal">
      <form class="request-modal" id="inventoryForm">
        <div class="modal-heading"><div><div class="eyebrow">INVENTARIS BARU</div><h2>Tambah dan dokumentasikan barang</h2><p>Catat kondisi, lokasi, penanggung jawab, dan foto barang.</p></div><button type="button" class="modal-close" id="closeInventoryModal">×</button></div>
        <div class="form-grid">
          <label>Nama barang<input name="name" required placeholder="Contoh: Kamera kegiatan OSIS" /></label>
          <label>Kode inventaris<input name="code" required placeholder="Contoh: INV-2026-001" /></label>
          <label>Lokasi<input name="location" required placeholder="Contoh: Sekretariat OSIS" /></label>
          <label>Kondisi<select name="condition"><option>Baik</option><option>Siap pakai</option><option>Perlu perbaikan</option></select></label>
          <label>Penanggung jawab<input name="owner" required placeholder="Nama divisi atau petugas" /></label>
          <label>Foto dokumentasi (URL)<input name="photo" type="url" placeholder="https://..." /></label>
          <label>Catatan<input name="note" placeholder="Catatan kondisi atau penggunaan" /></label>
        </div>
        <div class="modal-actions"><button type="button" class="secondary-button" id="cancelInventory">Batal</button><button type="submit" class="primary-button">${icon('plus')} Simpan inventaris</button></div>
      </form>
    </div>
  `)

  const closeModal = () => document.querySelector('#inventoryModal')?.remove()
  document.querySelector('#closeInventoryModal')?.addEventListener('click', closeModal)
  document.querySelector('#cancelInventory')?.addEventListener('click', closeModal)
  document.querySelector('#inventoryForm')?.addEventListener('submit', async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newAsset = {
      name: formData.get('name'),
      code: formData.get('code'),
      location: formData.get('location'),
      condition: formData.get('condition'),
      owner: formData.get('owner'),
      note: formData.get('note') || 'Belum ada catatan tambahan.',
      photo: formData.get('photo') || 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=640&q=80',
      created_by: currentUser.id,
    }
    if (isDemoSession() || !supabase) {
      const localAsset = {
        id: `demo-inventory-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: newAsset.name,
        code: newAsset.code,
        location: newAsset.location,
        condition: newAsset.condition,
        owner: newAsset.owner,
        note: newAsset.note,
        photo: newAsset.photo,
      }
      inventoryDocumentation.unshift(localAsset)
      if (!saveDemoData()) {
        inventoryDocumentation.shift()
        return
      }
      closeModal()
      renderRoleContent(currentRole, 'assets')
      showToast('Inventaris demo tersimpan di browser ini')
      return
    }

    try {
      const { data, error } = await supabase.from('inventory').insert(newAsset).select('*').single()
      if (error) {
        showToast(`Gagal menyimpan inventaris: ${error.message}`)
        return
      }
      inventoryDocumentation.unshift(mapInventory(data))
    } catch (error) {
      showToast(`Gagal menyimpan inventaris: ${error.message}`)
      return
    }
    closeModal()
    renderRoleContent(currentRole, 'assets')
    showToast('Inventaris dan dokumentasi berhasil disimpan ke Supabase')
  })
}

function renderLoginScreen() {
  app.innerHTML = `
    <div class="auth-shell">
      <div class="auth-panel">
        <div class="auth-header">
          <div class="brand-mark">D</div>
          <div>
            <div class="eyebrow">DIVINSA</div>
            <h1>Selamat datang</h1>
          </div>
        </div>

        <p class="auth-subtitle">Pilih peran dan masukkan kata sandi akun demo DIVINSA.</p>

        <div class="role-tabs" id="demoRoleTabs" aria-label="Pilih peran demo">
          <button type="button" class="role-tab selected" data-email="admin@divinsa.com">
            <span>Admin</span>
            <small>Pengelola sistem</small>
          </button>
          <button type="button" class="role-tab" data-email="pengurus@divinsa.com">
            <span>Pengurus</span>
            <small>Inventaris & pengajuan</small>
          </button>
          <button type="button" class="role-tab" data-email="osis@divinsa.com">
            <span>Ketua OSIS</span>
            <small>Kegiatan siswa</small>
          </button>
          <button type="button" class="role-tab" data-email="asatidzah@divinsa.com">
            <span>Pembina OSIS</span>
            <small>Pembinaan organisasi</small>
          </button>
        </div>

        <form class="login-box" id="loginForm">
          <div class="selected-role" id="selectedRole">Peran: Admin</div>
          <label for="loginPassword">Kata sandi</label>
          <input id="loginPassword" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi" />
          <button id="loginBtn" type="submit" class="primary-button login-button">Masuk ke sistem</button>
        </form>

      </div>
    </div>
    <div class="toast" id="toast"><span>✓</span><div><strong>Siap digunakan</strong><small>Silakan pilih role dan login.</small></div></div>
  `

  const roleLabels = {
    'admin@divinsa.com': 'Admin',
    'pengurus@divinsa.com': 'Pengurus',
    'osis@divinsa.com': 'Ketua OSIS',
    'asatidzah@divinsa.com': 'Pembina OSIS',
  }
  let selectedDemoEmail = 'admin@divinsa.com'

  document.querySelectorAll('.role-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.role-tab').forEach((item) => item.classList.remove('selected'))
      tab.classList.add('selected')
      selectedDemoEmail = tab.dataset.email
      document.querySelector('#loginPassword').value = ''
      document.querySelector('#selectedRole').textContent = `Peran: ${roleLabels[selectedDemoEmail]}`
    })
  })

  document.querySelector('#loginForm')?.addEventListener('submit', (event) => {
    event.preventDefault()
    const password = document.querySelector('#loginPassword').value
    const email = selectedDemoEmail
    const demoAccount = demoAccounts[email]

    if (demoAccount && password === demoAccount.password) {
      try {
        openDemoWorkspace(email, demoAccount)
      } catch (error) {
        currentUser = null
        showToast(`Gagal memuat data demo: ${error.message}`)
      }
      return
    }
    if (demoAccount) {
      showToast('Kata sandi salah')
      return
    }
  })
}

function openDemoWorkspace(email, account) {
  currentUser = {
    id: account.id,
    email,
    fullName: account.fullName,
  }
  currentRole = account.role
  currentView = 'dashboard'
  const demoNow = new Date()
  const savedDemoData = loadDemoData()
  requests = savedDemoData?.requests || [
    {
      id: 'demo-request-1',
      code: 'P-2026-001',
      name: 'Proyektor kegiatan OSIS',
      category: 'Multimedia',
      location: 'Sekretariat OSIS',
      submittedBy: 'Pengurus Divisi',
      condition: 'Menunggu',
      value: 'Rp 8.500.000',
      updated: formatDateTime(demoNow.toISOString()),
      icon: 'projector',
      color: 'blue',
      rejectionReason: null,
    },
    {
      id: 'demo-request-2',
      code: 'P-2026-002',
      name: 'Meja dan kursi perpustakaan',
      category: 'Perpustakaan',
      location: 'Perpustakaan',
      submittedBy: 'Pengurus Divisi',
      condition: 'Diverifikasi',
      value: 'Rp 12.000.000',
      updated: formatDateTime(demoNow.toISOString()),
      icon: 'desk',
      color: 'mint',
      rejectionReason: null,
    },
    {
      id: 'demo-request-3',
      code: 'P-2026-003',
      name: 'Printer administrasi OSIS',
      category: 'BPH',
      location: 'Sekretariat OSIS',
      submittedBy: 'Pengurus Divisi',
      condition: 'Disetujui',
      value: 'Rp 4.250.000',
      updated: formatDateTime(demoNow.toISOString()),
      icon: 'laptop',
      color: 'amber',
      rejectionReason: null,
    },
    {
      id: 'demo-request-4',
      code: 'P-2026-004',
      name: 'Pengeras suara kegiatan',
      category: 'Kesenian',
      location: 'Aula kegiatan',
      submittedBy: 'Pengurus Divisi',
      condition: 'Ditolak',
      value: 'Rp 3.750.000',
      updated: formatDateTime(demoNow.toISOString()),
      icon: 'box',
      color: 'coral',
      rejectionReason: 'Kebutuhan perlu dikaji ulang karena ruang tersebut sudah memiliki fasilitas serupa.',
    },
  ]
  inventoryDocumentation = savedDemoData?.inventoryDocumentation || []
  loginActivity = savedDemoData?.loginActivity || []
  loginActivity.unshift({
    id: `demo-login-${Date.now()}`,
    userId: account.id,
    role: account.role,
    loggedInAt: demoNow.toISOString(),
    loggedOutAt: null,
  })
  loginActivity = loginActivity.slice(0, 100)
  const saved = saveDemoData()
  renderRoleContent(account.role, 'dashboard')
  showToast(saved ? `Masuk sebagai ${account.fullName} demo` : 'Masuk demo, tetapi data tidak dapat disimpan di browser.')
}

let toastTimeout
function showToast(message) {
  const toast = document.querySelector('#toast')
  if (!toast) return
  toast.querySelector('strong').textContent = message
  toast.classList.add('visible')
  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 2600)
}

renderLoginScreen()
