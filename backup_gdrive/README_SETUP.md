# Setup Auto-Backup ERPNext → Google Drive (Terpisah dari Web Form Produksi)

Karena di Frappe Cloud site produksi (`sistem-spbu-arjuna.j.frappe.cloud`) fitur bawaan `/desk/google-drive` **tidak tersedia (HTTP 404)**, skrip ini menjadi solusi otomatis harian paling simpel & aman:
- Jalan 100% di server Google (PC tidak perlu menyala).
- Terpisah dari proyek Web Form Produksi `@9` (zero risiko mengganggu input harian).
- Hanya mengunduh file `.sql.gz` terbaru (idempoten, tidak duplikat) + otomatis hapus file > 90 hari ke Trash Google Drive.

## Langkah Pasang (±3 menit)
1. Buka Google Drive akun utama → buat folder **private** bernama `Backups_SPBU_ERPNext` *(jangan di-share publik!)*. Salin **Folder ID** dari URL (`https://drive.google.com/drive/folders/<FOLDER_ID>`).
2. Buka https://script.google.com → **New Project** → beri nama `SPBU-ERP-Backup-GDrive`.
3. Paste seluruh isi [Backup_ERPNext_to_GDrive.gs](./Backup_ERPNext_to_GDrive.gs) ke `Code.gs`, lalu **Save**.
4. Buka **Project Settings** (ikon gerigi) → **Script Properties** → tambahkan:
   - `ERPNEXT_URL` = `https://sistem-spbu-arjuna.j.frappe.cloud`
   - `ERPNEXT_API_KEY` = *(API Key user System Manager / Admin — jangan disimpan di Git)*
   - `ERPNEXT_API_SECRET` = *(API Secret)*
   - `BACKUP_FOLDER_ID` = `<FOLDER_ID>`
   - `RETENTION_DAYS` = `90` *(opsional)*
   - `ALERT_EMAIL` = `sistemspbuarjuna@gmail.com` *(opsional, email hanya dikirim bila gagal)*
5. Di editor Apps Script:
   - Pilih **`testBackupConnection`** → **Run** *(cek log apakah nama file `.sql.gz` terbaru muncul)*.
   - Pilih **`runDailyBackupToDrive`** → **Run** *(cek file `.sql.gz` masuk ke folder Drive)*.
   - Pilih **`installDailyTrigger`** → **Run** *(aktif otomatis tiap hari ±08:30 WIB)*.

## Catatan Keamanan
- Pastikan folder `Backups_SPBU_ERPNext` hanya bisa diakses akun pemilik (private).
- Jangan pernah menaruh API Key/Secret maupun file `.sql.gz` ke repositori GitHub.
