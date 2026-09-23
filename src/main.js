let requests = [
  { code: 'PGJ-2024-018', name: 'Laptop untuk administrasi', category: 'Sekretariat', location: 'Menunggu persetujuan', condition: 'Menunggu', value: 'Rp 12.500.000', updated: '12 Sep 2024', icon: 'laptop', color: 'mint' },
  { code: 'PGJ-2024-017', name: 'Proyektor ruang kajian', category: 'Divisi Pendidikan', location: 'Diverifikasi admin', condition: 'Diverifikasi', value: 'Rp 7.250.000', updated: '12 Sep 2024', icon: 'projector', color: 'blue' },
  { code: 'PGJ-2024-016', name: 'Rak kitab perpustakaan', category: 'Divisi Perpustakaan', location: 'Dalam pengadaan', condition: 'Diproses', value: 'Rp 4.800.000', updated: '11 Sep 2024', icon: 'desk', color: 'amber' },
  { code: 'PGJ-2024-015', name: 'Kamera dokumentasi kegiatan', category: 'Divisi Humas', location: 'Disetujui pimpinan', condition: 'Disetujui', value: 'Rp 9.800.000', updated: '10 Sep 2024', icon: 'camera', color: 'coral' },
  { code: 'PGJ-2024-014', name: 'Kursi ruang musyawarah', category: 'Divisi Umum', location: 'Perlu revisi anggaran', condition: 'Revisi', value: 'Rp 3.500.000', updated: '09 Sep 2024', icon: 'chair', color: 'rose' },
]

try {
  const savedRequests = JSON.parse(localStorage.getItem('divinsa-requests') || '[]')
  if (Array.isArray(savedRequests)) requests = [...savedRequests, ...requests]
} catch {
  // The demo remains available when browser storage is disabled.
}

const saveRequests = () => localStorage.setItem('divinsa-requests', JSON.stringify(requests.slice(0, 30)))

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
    password: 'admin123',
    initials: 'AD',
    theme: 'role-admin',
    period: 'HARI INI',
    description: 'Pantau seluruh proses pengajuan dan kondisi inventaris sekolah secara menyeluruh.',
    action: 'Ajukan kebutuhan',
    metrics: [
      { title: 'Total Inventaris', value: '248', trend: '↗ 12,5%', note: 'dari bulan lalu', type: 'featured' },
      { title: 'Pengajuan Aktif', value: '18 pengajuan', trend: '↗ 5 baru', note: 'minggu ini', type: 'normal' },
      { title: 'Menunggu Persetujuan', value: '8', trend: '3 prioritas tinggi', note: 'perlu ditinjau', type: 'warning' },
    ],
  },
  pengurus: {
    label: 'Pengurus',
    subtitle: 'Koordinasi aset',
    password: 'pengurus123',
    initials: 'PG',
    theme: 'role-pengurus',
    period: 'MINGGU INI',
    description: 'Mengawasi kebutuhan operasional divisi dan validasi pengadaan berskala kecil.',
    action: 'Lihat kebutuhan',
    metrics: [
      { title: 'Kebutuhan divisi', value: '12', trend: '↗ 4 baru', note: 'dalam 7 hari', type: 'featured' },
      { title: 'Anggaran cair', value: 'Rp 84 jt', trend: '↗ 9%', note: 'siap dialokasikan', type: 'normal' },
      { title: 'Rapat wajib', value: '3 agenda', trend: '2 disiapkan', note: 'butuh review', type: 'warning' },
    ],
  },
  osis: {
    label: 'Ketua OSIS',
    subtitle: 'Kegiatan siswa',
    password: 'osis123',
    initials: 'OS',
    theme: 'role-osis',
    period: 'AGENDA OSIS',
    description: 'Memantau kebutuhan kegiatan siswa, perlengkapan program, dan pendukung organisasi.',
    action: 'Lihat agenda',
    metrics: [
      { title: 'Agenda aktif', value: '9', trend: '↗ 2 baru', note: 'bulan ini', type: 'featured' },
      { title: 'Kebutuhan siswa', value: '14 item', trend: '↗ 5 prioritas', note: 'sedang dinilai', type: 'normal' },
      { title: 'Kegiatan urgent', value: '3', trend: '1 revisi', note: 'perlu tindak lanjut', type: 'warning' },
    ],
  },
  asatidzah: {
    label: 'Asatidzah',
    subtitle: 'Pembelajaran',
    password: 'asatidzah123',
    initials: 'AS',
    theme: 'role-asatidzah',
    period: 'PEMBELAJARAN',
    description: 'Memastikan kebutuhan kelas, media belajar, dan sarana pembelajaran tercukupi.',
    action: 'Catat kebutuhan',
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

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'requests', label: 'Pengajuan', icon: 'clipboard', badge: '8' },
  { id: 'assets', label: 'Inventaris OSIS', icon: 'box', badge: '46' },
  { id: 'approvals', label: 'Persetujuan', icon: 'chart' },
  { id: 'reports', label: 'Laporan', icon: 'chart' },
  { id: 'monitoring', label: 'Monitoring', icon: 'bell' },
  { id: 'settings', label: 'Pengaturan', icon: 'settings' },
]

const dashboardRows = requests.slice(0, 5)

const inventoryDocumentation = [
  { name: 'Proyektor agenda OSIS', code: 'OSIS-MUL-024', location: 'Ruang Sekretariat OSIS', condition: 'Perlu perbaikan', owner: 'Divisi Multimedia', note: 'Lampu proyektor mulai redup.', photo: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=640&q=80' },
  { name: 'Kamera dokumentasi kegiatan', code: 'OSIS-HUM-018', location: 'Ruang Multimedia OSIS', condition: 'Baik', owner: 'Divisi Humas', note: 'Terakhir digunakan untuk agenda organisasi.', photo: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=640&q=80' },
  { name: 'Speaker kegiatan siswa', code: 'OSIS-KES-011', location: 'Gudang Perlengkapan OSIS', condition: 'Baik', owner: 'Divisi Kesenian', note: 'Siap digunakan untuk acara OSIS.', photo: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=640&q=80' },
  { name: 'Laptop administrasi OSIS', code: 'OSIS-BPH-007', location: 'Sekretariat OSIS', condition: 'Siap pakai', owner: 'BPH OSIS', note: 'Dipakai untuk arsip dan surat organisasi.', photo: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=640&q=80' },
]

const formatNumber = (value) => new Intl.NumberFormat('id-ID').format(value)

function renderSidebar(roleKey = currentRole) {
  const role = roleConfig[roleKey]
  return `
    <aside class="sidebar ${role.theme}">
      <div class="brand">
        <div class="brand-mark">D</div>
        <div><strong>DIVINSA</strong><span>inventaris & pengajuan</span></div>
      </div>
      <div class="workspace-label">WORKSPACE</div>
      <nav class="nav-list">
        ${tabs.map((tab) => `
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

function renderTopbar(roleKey = currentRole, title = 'Dashboard') {
  const role = roleConfig[roleKey]
  return `
    <header class="topbar ${role.theme}">
      <div class="breadcrumbs">
        <span>Workspace</span>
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
  const metrics = role.metrics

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
        <button class="primary-button" id="addAsset">${icon('plus')} ${role.action}</button>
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
            <button class="quick-action" id="quickAdd"><span class="quick-symbol mint">${icon('plus')}</span><span><strong>Ajukan kebutuhan</strong><small>Buat pengajuan divisi baru</small></span>${icon('arrow', 15)}</button>
            <button class="quick-action"><span class="quick-symbol blue">${icon('clipboard')}</span><span><strong>Review pengajuan</strong><small>Verifikasi dan setujui kebutuhan</small></span>${icon('arrow', 15)}</button>
            <button class="quick-action"><span class="quick-symbol amber">${icon('download')}</span><span><strong>Unduh laporan</strong><small>Rekap inventaris dan pengajuan</small></span>${icon('arrow', 15)}</button>
          </div>
        </section>
      </div>

      <section class="panel inventory-panel">
        <div class="panel-heading inventory-heading">
          <div>
            <h2>Pengajuan kebutuhan terbaru</h2>
            <p>Daftar pengajuan dari divisi pesantren</p>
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
          <span>Menampilkan <strong id="rowCount">5</strong> dari 18 pengajuan</span>
          <button class="text-button">Lihat semua pengajuan ${icon('arrow', 15)}</button>
        </div>
      </section>
    </section>
  `
}

function renderRoleContent(roleKey = currentRole, viewName = currentView) {
  const titleMap = {
    dashboard: 'Dashboard',
    requests: 'Pengajuan',
    assets: 'Inventaris',
    approvals: 'Persetujuan',
    reports: 'Laporan',
    monitoring: 'Monitoring',
    settings: 'Pengaturan',
  }

  const contents = {
    dashboard: renderDashboardContent(roleKey),
    requests: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading">
          <div><div class="eyebrow">PENGAJUAN</div><h1>Daftar Pengajuan</h1></div>
          <button class="primary-button" id="addAsset">${icon('plus')} Buat Pengajuan</button>
        </div>
        <div class="info-grid">
          <article class="mini-box success-box"><span class="mini-label">Disetujui</span><strong>6</strong><small>barang</small></article>
          <article class="mini-box warning-box"><span class="mini-label">Menunggu</span><strong>8</strong><small>pengajuan</small></article>
          <article class="mini-box danger-box"><span class="mini-label">Revisi</span><strong>2</strong><small>butuh review</small></article>
        </div>
        <div class="panel table-panel">
          <div class="panel-heading inventory-heading">
            <div><h2>Ringkasan pengajuan aktif</h2></div>
            <div class="table-actions"><label class="search-box">${icon('search')}<input id="requestSearch" placeholder="Cari kebutuhan..." /></label></div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Kebutuhan</th><th>Divisi</th><th>Lokasi</th><th>Status</th><th>Nilai</th><th>Update</th></tr></thead><tbody id="requestRows">${requests.slice(0, 5).map((request) => `
            <tr><td><div class="asset-name"><span class="asset-thumb ${request.color}">${icon(request.icon, 20)}</span><span><strong>${request.name}</strong><small>${request.code}</small></span></div></td><td>${request.category}</td><td>${request.location}</td><td><span class="status ${request.condition.toLowerCase()}"><i></i>${request.condition}</span></td><td>${request.value}</td><td>${request.updated}</td></tr>
          `).join('')}</tbody></table></div>
        </div>
      </section>` ,
    assets: `
      <section class="page-content simple-page">
        <div class="page-heading compact-heading">
          <div><div class="eyebrow">INVENTARIS OSIS</div><h1>Data Inventaris OSIS</h1><p>Kelola aset milik organisasi siswa, kegiatan, dan setiap divisi OSIS.</p></div>
          <button class="primary-button" id="addAsset">${icon('plus')} Tambah aset</button>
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
                <img src="${asset.photo}" alt="Dokumentasi ${asset.name}" loading="lazy" />
                <div class="documentation-body">
                  <div class="documentation-title"><div><strong>${asset.name}</strong><small>${asset.code}</small></div><span class="status ${asset.condition.toLowerCase().replaceAll(' ', '-')}"><i></i>${asset.condition}</span></div>
                  <dl><div><dt>Lokasi</dt><dd>${asset.location}</dd></div><div><dt>Penanggung jawab</dt><dd>${asset.owner}</dd></div></dl>
                  <p>${asset.note}</p>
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
          ${requests.slice(0, 4).map((request) => `
            <article class="approval-card">
              <div class="approval-head">
                <div><strong>${request.name}</strong><small>${request.code} • ${request.category}</small></div>
                <span class="status ${request.condition.toLowerCase()}"><i></i>${request.condition}</span>
              </div>
              <div class="approval-meta"><span>Nilai: ${request.value}</span><span>Update: ${request.updated}</span></div>
              <div class="approval-actions"><button class="action accept">Setujui</button><button class="action reject">Revisi</button></div>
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
        <div class="page-heading compact-heading"><div><div class="eyebrow">MONITORING</div><h1>Monitoring Real-time</h1></div></div>
        <div class="monitor-grid">
          <article class="mini-box success-box"><span class="mini-label">Inventaris aktif</span><strong>214</strong><small>aset siap pakai</small></article>
          <article class="mini-box warning-box"><span class="mini-label">Dalam pengecekan</span><strong>19</strong><small>aset butuh review</small></article>
          <article class="mini-box danger-box"><span class="mini-label">Kondisi kritis</span><strong>7</strong><small>barang prioritas</small></article>
        </div>
        <div class="panel table-panel"><div class="panel-heading"><div><h2>Log pemantauan terakhir</h2></div></div><div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Proses</th><th>Status</th><th>Catatan</th></tr></thead><tbody><tr><td>08:45</td><td>Verifikasi pengajuan</td><td><span class="status diverifikasi"><i></i>Diverifikasi</span></td><td>Dokumen lengkap</td></tr><tr><td>09:10</td><td>Pengecekan aset</td><td><span class="status diproses"><i></i>Diproses</span></td><td>Menunggu teknisi</td></tr></tbody></table></div></div>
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
        ${renderTopbar(roleKey, titleMap[viewName] || 'Dashboard')}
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

  document.querySelector('#logoutBtn')?.addEventListener('click', () => renderLoginScreen())
  document.querySelector('#addAsset')?.addEventListener('click', openRequestModal)
  document.querySelector('#quickAdd')?.addEventListener('click', openRequestModal)
  document.querySelector('#filterBtn')?.addEventListener('click', () => showToast('Filter kategori siap digunakan'))
  document.querySelector('#searchInput')?.addEventListener('input', (event) => renderRows(event.target.value))
  document.querySelector('#requestSearch')?.addEventListener('input', (event) => renderRequestRows(event.target.value))
  document.querySelectorAll('.text-button').forEach((button) => button.addEventListener('click', () => showToast('Menampilkan data lengkap')))
  document.querySelectorAll('.action').forEach((button) => button.addEventListener('click', () => {
    const card = button.closest('.approval-card')
    const status = card?.querySelector('.status')
    if (!status) return
    const approved = button.classList.contains('accept')
    status.className = `status ${approved ? 'disetujui' : 'revisi'}`
    status.innerHTML = `<i></i>${approved ? 'Disetujui' : 'Revisi'}`
    showToast(approved ? 'Pengajuan disetujui' : 'Pengajuan dikirim untuk revisi')
  }))
  document.querySelectorAll('.toggle').forEach((button) => button.addEventListener('click', () => {
    button.classList.toggle('on')
    showToast(button.classList.contains('on') ? 'Pengaturan diaktifkan' : 'Pengaturan dinonaktifkan')
  }))
}

function renderRows(query = '') {
  const rows = document.querySelector('#assetRows')
  if (!rows) return

  const filtered = requests.filter((request) => `${request.name} ${request.code} ${request.category} ${request.location}`.toLowerCase().includes(query.toLowerCase()))
  rows.innerHTML = filtered.map((request) => `
    <tr>
      <td><div class="asset-name"><span class="asset-thumb ${request.color}">${icon(request.icon, 20)}</span><span><strong>${request.name}</strong><small>${request.code}</small></span></div></td>
      <td>${request.category}</td>
      <td>${request.location}</td>
      <td><span class="status ${request.condition.toLowerCase()}"><i></i>${request.condition}</span></td>
      <td class="value-cell">${request.value}</td>
      <td>${request.updated}</td>
      <td><button class="row-more">${icon('more')}</button></td>
    </tr>
  `).join('')

  const count = document.querySelector('#rowCount')
  if (count) count.textContent = filtered.length
}

function renderRequestRows(query = '') {
  const rows = document.querySelector('#requestRows')
  if (!rows) return

  const filtered = requests.filter((request) => `${request.name} ${request.code} ${request.category} ${request.location}`.toLowerCase().includes(query.toLowerCase()))
  rows.innerHTML = filtered.slice(0, 30).map((request) => `
    <tr><td><div class="asset-name"><span class="asset-thumb ${request.color}">${icon(request.icon, 20)}</span><span><strong>${request.name}</strong><small>${request.code}</small></span></div></td><td>${request.category}</td><td>${request.location}</td><td><span class="status ${request.condition.toLowerCase()}"><i></i>${request.condition}</span></td><td>${request.value}</td><td>${request.updated}</td></tr>
  `).join('')
}

function openRequestModal() {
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
  document.querySelector('#requestForm')?.addEventListener('submit', (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newRequest = {
      code: `PGJ-2024-${String(requests.length + 19).padStart(3, '0')}`,
      name: formData.get('name'),
      category: formData.get('category'),
      location: formData.get('location'),
      condition: 'Menunggu',
      value: formData.get('value'),
      updated: 'Hari ini',
      icon: 'box',
      color: 'mint',
    }
    requests.unshift(newRequest)
    saveRequests()
    closeModal()
    currentView = 'requests'
    renderRoleContent(currentRole, currentView)
    showToast('Pengajuan berhasil disimpan')
  })
}

function renderLoginScreen() {
  let selectedRole = currentRole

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

        <p class="auth-subtitle">Pilih peran Anda untuk masuk ke sistem inventaris dan pengajuan kebutuhan pesantren.</p>

        <div class="role-tabs">
          ${Object.entries(roleConfig).map(([key, role]) => `
            <button type="button" class="role-tab ${key === selectedRole ? 'selected' : ''}" data-role="${key}">
              <span>${role.label}</span>
              <small>${role.subtitle}</small>
            </button>
          `).join('')}
        </div>

        <div class="login-box">
          <label>Role aktif</label>
          <div class="selected-role">${roleConfig[selectedRole].label}</div>
          <input id="rolePassword" type="password" placeholder="Masukkan password" />
          <button id="loginBtn" class="primary-button login-button">Masuk ke dashboard</button>
        </div>

        <div class="role-hint">
          <strong>Informasi akses</strong>
          <ul>
            <li>Admin: admin123</li>
            <li>Pengurus: pengurus123</li>
            <li>Ketua OSIS: osis123</li>
            <li>Asatidzah: asatidzah123</li>
          </ul>
        </div>
      </div>
    </div>
    <div class="toast" id="toast"><span>✓</span><div><strong>Siap digunakan</strong><small>Silakan pilih role dan login.</small></div></div>
  `

  const updateSelection = (roleKey) => {
    selectedRole = roleKey
    document.querySelectorAll('.role-tab').forEach((button) => {
      button.classList.toggle('selected', button.dataset.role === roleKey)
    })
    const selected = document.querySelector('.selected-role')
    if (selected) selected.textContent = roleConfig[roleKey].label
  }

  document.querySelectorAll('.role-tab').forEach((button) => {
    button.addEventListener('click', () => updateSelection(button.dataset.role))
  })

  document.querySelector('#loginBtn')?.addEventListener('click', () => {
    const password = document.querySelector('#rolePassword')?.value.trim() || ''
    const expected = roleConfig[selectedRole].password

    if (password === expected) {
      currentRole = selectedRole
      currentView = 'dashboard'
      renderRoleContent(currentRole, currentView)
    } else {
      showToast('Password salah untuk role ' + roleConfig[selectedRole].label)
    }
  })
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
