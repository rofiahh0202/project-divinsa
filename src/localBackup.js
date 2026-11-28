export function createLocalDemoBackup({ inventory, requests, loginActivity }, createdAt = new Date()) {
  if (!Array.isArray(inventory) || !Array.isArray(requests) || !Array.isArray(loginActivity)) {
    throw new Error('Data inventaris, pengajuan, atau riwayat login tidak tersedia.')
  }
  if (!(createdAt instanceof Date) || Number.isNaN(createdAt.getTime())) {
    throw new Error('Waktu pembuatan backup tidak valid.')
  }

  const tables = {
    inventory,
    requests,
    login_activity: loginActivity,
  }

  return {
    format: 'divinsa-local-demo-backup',
    version: 1,
    project: 'DIVINSA',
    source: 'browser-local-demo',
    created_at: createdAt.toISOString(),
    tables,
    row_counts: Object.fromEntries(
      Object.entries(tables).map(([table, rows]) => [table, rows.length]),
    ),
  }
}

export function downloadLocalDemoBackup(backup) {
  const createdAt = new Date(backup.created_at)
  const date = [
    createdAt.getFullYear(),
    String(createdAt.getMonth() + 1).padStart(2, '0'),
    String(createdAt.getDate()).padStart(2, '0'),
  ].join('-')
  const fileName = `backup_divinsa_${date}.json`
  const json = `${JSON.stringify(backup, null, 2)}\n`
  const objectUrl = URL.createObjectURL(new Blob([json], { type: 'application/json;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  return fileName
}
