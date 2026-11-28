# Akun demo DIVINSA

Gunakan halaman login demo dengan memilih peran dan memasukkan kata sandinya:

| Peran | Kata sandi |
| --- | --- |
| Admin | `admin123` |
| Pengurus | `pengurus123` |
| Ketua OSIS | `osis123` |
| Pembina OSIS | `asatidzah123` |

Aplikasi utama menggunakan login demo. Data demo hanya tersimpan di browser
yang sedang digunakan dan tidak disinkronkan dengan Supabase atau browser lain.

## Backup data lokal

Buka **Admin → Backup Data**, lalu pilih **Backup Sekarang** untuk mengunduh
file `backup_divinsa_YYYY-MM-DD.json`. File ini berisi data inventaris,
pengajuan, dan riwayat login demo dari browser saat ini. Fitur ini tidak
mencakup database Supabase dan tidak menyediakan pemulihan data.
