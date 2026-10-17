import { supabase, supabaseConfigError } from './supabase.js'

let requests = []
let loginActivity = []
let currentUser = null
let activeLoginId = null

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
  ['Bahasa', 'Kartu kosakata', 'Pengeras suara kelas rusak'],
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
    description: 'Pantau seluruh proses pengajuan dan kondisi inventaris sekolah secara menyeluruh.',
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
    label: 'Asatidzah',
    subtitle: 'Pembelajaran',
    initials: 'AS',
    theme: 'role-asatidzah',
    period: 'PEMBELAJARAN',
    description: 'Memastikan kebutuhan kelas, media belajar, dan sarana pembelajaran tercukupi.',
    action: 'Tinjau pengajuan',
    metrics: [
      { title: 'Kelas aktif', value: '16', trend: '↗ 3 ruang', note: 'siap dipakai', type: 'featured' },
      { title: 'Media ajar', value: '22 alat', trend: '↗ 7 siap', note: 'butuh cek', type: 'normal' },
      { title: 'Catatan evaluasi', value: '4', trend: '1 revisi', note: 'perlu tindak lanjut', type: 'warning' },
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
const mapLoginActivity = (row) => ({
  id: row.id,
  userId: row.user_id,
  role: row.role,
  loggedInAt: row.logged_in_at,
  loggedOutAt: row.logged_out_at,
})

async function initializeSession(user, isNewLogin = false) {
  const profileResult = await supabase.from('profiles').select('id, full_name, role').eq('id', user.id).maybeSingle()
  if (profileResult.error) throw profileResult.error
  if (!profileResult.data || !Object.hasOwn(roleConfig, profileResult.data.role)) {
    throw new Error('Profil akun belum tersedia atau perannya belum dikonfigurasi. Hubungi administrator.')
  }

  currentUser = {
    id: user.id,
    email: user.email,
    fullName: profileResult.data.full_name,
  }
  currentRole = profileResult.data.role

  const [requestsResult, inventoryResult, activityResult] = await Promise.all([
    supabase.from('requests').select('*').order('updated_at', { ascending: false }),
    supabase.from('inventory').select('*').order('created_at', { ascending: false }),
    supabase.from('login_activity').select('*').order('logged_in_at', { ascending: false }).limit(100),
  ])
  for (const result of [requestsResult, inventoryResult, activityResult]) {
    if (result.error) throw result.error
  }

  requests = requestsResult.data.map(mapRequest)
  inventoryDocumentation = inventoryResult.data.map(mapInventory)
  loginActivity = activityResult.data.map(mapLoginActivity)

  const savedActivityId = sessionStorage.getItem('divinsa-active-login-id')
  if (savedActivityId) {
    const { data, error } = await supabase
      .from('login_activity')
      .select('*')
      .eq('id', savedActivityId)
      .eq('user_id', user.id)
      .maybeSingle()
    if (error) throw error
    if (data && !data.logged_out_at) {
      activeLoginId = data.id
      if (!loginActivity.some((entry) => entry.id === data.id)) loginActivity.unshift(mapLoginActivity(data))
    } else {
      sessionStorage.removeItem('divinsa-active-login-id')
      activeLoginId = null
    }
  }

  if (!activeLoginId && isNewLogin) {
    const activityInsert = await supabase
      .from('login_activity')
      .insert({ user_id: user.id, role: currentRole })
      .select('*')
      .single()
    if (activityInsert.error) {
      showToast(`Sesi masuk tercatat tanpa riwayat aktivitas: ${activityInsert.error.message}`)
    } else {
      activeLoginId = activityInsert.data.id
      sessionStorage.setItem('divinsa-active-login-id', activeLoginId)
      loginActivity.unshift(mapLoginActivity(activityInsert.data))
    }
  }

  currentView = 'dashboard'
  renderRoleContent(currentRole, currentView)
}

async function persistRequest(request, changes, failureMessage) {
  const update = {}
  if (changes.condition !== undefined) update.condition = changes.condition
  if (changes.rejectionReason !== undefined) update.rejection_reason = changes.rejectionReason
  update.updated_at = new Date().toISOString()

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
      <nav class="nav-list">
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
            <button class="text-button">Lihat semua ${icon('arrow', 15)}</button>
          </div>
          <div class="activity-list">
            <div class="activity-item"><div class="activity-icon mint">${icon('plus')}</div><div><strong>Pengajuan baru masuk</strong><p>Laptop administrasi <span>•</span> Sekretariat</p></div><time>2 jam lalu</time></div>
            <div class="activity-item"><div class="activity-icon blue">${icon('clipboard')}</div><div><strong>Rekap divisi</strong><p>Proyektor ruang kajian <span>•</span> Divisi Pendidikan</p></div><time>4 jam lalu</time></div>
            <div class="activity-item"><div class="activity-icon amber">${icon('settings')}</div><div><strong>Pengecekan gudang</strong><p>15 kursi ruang musyawarah <span>•</span> Divisi Umum</p></div><time>kemarin</time></div>
          </div>
        </section>

        <section class="panel quick-panel">
          <div class="panel-heading"><div><h2>Aksi cepat</h2><p>Jalankan proses utama DIVINSA</p></div></div>
          <div class="quick-actions">
            ${roleKey === 'pengurus' ? `<button class="quick-action" id="quickAdd"><span class="quick-symbol mint">${icon('clipboard')}</span><span><strong>Buat pengajuan barang</strong><small>Ajukan kebutuhan baru untuk divisi</small></span>${icon('arrow', 15)}</button><button class="quick-action" id="quickInventory"><span class="quick-symbol blue">${icon('box')}</span><span><strong>Catat inventaris</strong><small>Tambah barang dan dokumentasi</small></span>${icon('arrow', 15)}</button>` : ''}
            ${roleKey === 'admin' ? `<button class="quick-action" data-quick-view="monitoring"><span class="quick-symbol mint">${icon('bell')}</span><span><strong>Pantau aktivitas akses</strong><small>Lihat sesi setiap peran</small></span>${icon('arrow', 15)}</button><button class="quick-action" data-quick-view="requests"><span class="quick-symbol blue">${icon('clipboard')}</span><span><strong>Lihat semua pengajuan</strong><small>Pantau status kebutuhan</small></span>${icon('arrow', 15)}</button>` : ''}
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
            <button class="filter-button" id="filterBtn">${icon('filter')} Filter</button>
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
          <button class="text-button">Lihat semua pengajuan ${icon('arrow', 15)}</button>
        </div>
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
            `).join('')}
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
        <div class="page-heading compact-heading"><div><div class="eyebrow">LAPORAN</div><h1>Ringkasan Kinerja</h1></div><button class="primary-button">${icon('download')} Unduh laporan</button></div>
        <div class="report-grid">
          <article class="report-panel"><h3>Penggunaan Sarana</h3><div class="bars"><span style="height: 64%"></span><span style="height: 52%"></span><span style="height: 78%"></span><span style="height: 72%"></span><span style="height: 90%"></span></div></article>
          <article class="report-panel"><h3>Persetujuan</h3><ul class="metric-list"><li><span>Disetujui</span><strong>64%</strong></li><li><span>Diproses</span><strong>22%</strong></li><li><span>Revisi</span><strong>14%</strong></li></ul></article>
          <article class="report-panel wide-panel"><h3>Target Bulanan</h3><div class="target-track"><i style="width: 76%"></i></div><p>Target pengadaan tercapai 76% dari rencana.</p></article>
        </div>
      </section>`,
    monitoring: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading"><div><div class="eyebrow">PEMANTAUAN</div><h1>${roleKey === 'admin' ? 'Riwayat akses pengguna' : 'Pemantauan pengajuan'}</h1><p>${roleKey === 'admin' ? 'Catatan waktu masuk dan status sesi setiap peran.' : 'Pantau status pengajuan dan kebutuhan organisasi.'}</p></div></div>
        <div class="monitor-grid">
          ${roleKey === 'admin' ? `
            <article class="mini-box success-box"><span class="mini-label">Sesi aktif</span><strong>${loginActivity.filter((entry) => !entry.loggedOutAt).length}</strong><small>belum keluar</small></article>
            <article class="mini-box warning-box"><span class="mini-label">Total login</span><strong>${loginActivity.length}</strong><small>riwayat tercatat</small></article>
            <article class="mini-box danger-box"><span class="mini-label">Peran dipantau</span><strong>3</strong><small>Pengurus, Ketua OSIS, dan Asatidzah</small></article>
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
    if (activeLoginId) {
      const loggedOutAt = new Date().toISOString()
      try {
        const { error } = await supabase
          .from('login_activity')
          .update({ logged_out_at: loggedOutAt })
          .eq('id', activeLoginId)
          .select('id')
          .single()
        if (error) showToast(`Gagal menyimpan waktu keluar: ${error.message}`)
      } catch (error) {
        showToast(`Gagal menyimpan waktu keluar: ${error.message}`)
      }
    }

    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        showToast(`Gagal keluar dari akun: ${error.message}`)
        return
      }
    } catch (error) {
      showToast(`Gagal keluar dari akun: ${error.message}`)
      return
    }
    activeLoginId = null
    currentUser = null
    sessionStorage.removeItem('divinsa-active-login-id')
    renderLoginScreen()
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
  document.querySelector('#dashboardAction')?.addEventListener('click', () => {
    if (roleKey === 'pengurus') {
      currentView = 'assets'
      renderRoleContent(roleKey, currentView)
    } else {
      currentView = roleKey === 'admin' || roleKey === 'osis' ? (roleKey === 'admin' ? 'monitoring' : 'requests') : 'approvals'
      renderRoleContent(roleKey, currentView)
    }
  })
  document.querySelector('#filterBtn')?.addEventListener('click', () => showToast('Filter kategori siap digunakan'))
  document.querySelector('#searchInput')?.addEventListener('input', (event) => renderRows(event.target.value))
  document.querySelector('#requestSearch')?.addEventListener('input', (event) => renderRequestRows(event.target.value))
  document.querySelectorAll('.text-button').forEach((button) => button.addEventListener('click', () => showToast('Menampilkan data lengkap')))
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

function renderRows(query = '') {
  const rows = document.querySelector('#assetRows')
  if (!rows) return

  const filtered = requests.filter((request) => `${request.name} ${request.code} ${request.category} ${request.location} ${request.condition}`.toLowerCase().includes(query.toLowerCase()))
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
          <label>Divisi<select name="category"><option>Sekretariat</option><option>Divisi Pendidikan</option><option>Divisi Perpustakaan</option><option>Divisi Umum</option><option>OSIS</option></select></label>
          <label>Lokasi<input name="location" required placeholder="Contoh: Ruang BPH" /></label>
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
          <label>Nama barang<input name="name" required placeholder="Contoh: Proyektor kelas" /></label>
          <label>Kode inventaris<input name="code" required placeholder="Contoh: INV-2026-001" /></label>
          <label>Lokasi<input name="location" required placeholder="Contoh: Ruang kelas 2" /></label>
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

        <p class="auth-subtitle">Masuk menggunakan akun yang telah didaftarkan oleh administrator DIVINSA.</p>

        <form class="login-box" id="loginForm">
          <label for="loginEmail">Email</label>
          <input id="loginEmail" type="email" autocomplete="username" required placeholder="nama@contoh.com" />
          <label for="loginPassword">Kata sandi</label>
          <input id="loginPassword" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi" />
          <button id="loginBtn" type="submit" class="primary-button login-button">Masuk ke sistem</button>
        </form>

        <div class="role-hint">
          <strong>Akun dikelola administrator</strong>
          <p>Peran akun ditentukan melalui profil Supabase dan tidak dapat dipilih dari halaman login.</p>
        </div>
      </div>
    </div>
    <div class="toast" id="toast"><span>✓</span><div><strong>Siap digunakan</strong><small>Silakan pilih role dan login.</small></div></div>
  `

  document.querySelector('#loginForm')?.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (!supabase) {
      showToast(supabaseConfigError)
      return
    }

    const email = document.querySelector('#loginEmail').value.trim()
    const password = document.querySelector('#loginPassword').value
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        showToast(`Gagal masuk: ${error.message}`)
        return
      }
      await openUserWorkspace(data.user, true)
    } catch (error) {
      showToast(`Gagal masuk: ${error.message}`)
      return
    }
  })
}

async function openUserWorkspace(user, isNewLogin = false) {
  try {
    await initializeSession(user, isNewLogin)
  } catch (error) {
    const { error: signOutError } = await supabase.auth.signOut()
    currentUser = null
    activeLoginId = null
    renderLoginScreen()
    const signOutMessage = signOutError ? ` Gagal mengakhiri sesi: ${signOutError.message}` : ''
    showToast(`Gagal memuat data akun: ${error.message}.${signOutMessage}`)
  }
}

async function restoreSession() {
  if (!supabase) {
    if (supabaseConfigError) showToast(supabaseConfigError)
    return
  }

  try {
    const { data, error } = await supabase.auth.getSession()
    if (error) {
      showToast(`Gagal memeriksa sesi: ${error.message}`)
      return
    }
    if (data.session) await openUserWorkspace(data.session.user)
  } catch (error) {
    showToast(`Gagal memeriksa sesi: ${error.message}`)
  }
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
restoreSession()
