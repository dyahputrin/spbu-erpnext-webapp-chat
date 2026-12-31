# Log Diskusi & Handoff Proyek (SPBU ERPNext / MYOB Replacement)

> **Catatan:** File ini selalu diperbarui oleh agen Antigravity setiap ada kemajuan/keputusan penting dan otomatis di-sinkronkan lewat GitHub. Urutan terbaru ada di paling atas.

---

## 2026-12-31 16:12 WIB — Koreksi Jam Kerja & Pola Shift per SPBU (`KJR`/`RKH` 2 Shift `05:00–23:00` vs `MLG` 3 Shift `08:00–08:00`)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Koreksi Penting:**
  - **SPBU Kenjeran (`KJR`) & Rangkah (`RKH`) — 2 Shift (tutup `23:00–05:00`):** Shift 1 `05:00–14:00`, Shift 2 `14:00–23:00`. Tidak lintas tengah malam — **cut-off 31 Des 2026** wajib **`31 Des 23:00 WIB`** atau **`01 Jan 05:00 WIB` sebelum buka** (**JANGAN tunggu `08:00 WIB`** agar omzet `05:00–08:00` tidak masuk ke 2026).
  - **SPBU Malang (`MLG`) — 3 Shift / 24 Jam:** Shift 1 `08:00–14:00`, Shift 2 `14:00–22:00`, Shift 3 `22:00–08:00 T+1`. Cut-off tetap **`01 Jan 2027 08:00 WIB`**.
- **Perubahan yang Dilakukan:**
  1. Banner aturan Hari Buku pada `webapp_gas/Index.html` & `webapp_gas_prod/Index.html` diperbarui agar membedakan `KJR`/`RKH` (`2 Shift 05:00–23:00`) vs `MLG` (`3 Shift 08:00–08:00`). *(Struktur ERPNext, COA, Price List, dan `Code.gs` tidak berubah.)*
  2. `Formulir_CutOff_Fisik_31_Des_2026.rtf` dikoreksi pada aturan umum & jam cut-off/roll-back `KJR` & `RKH` (`MLG` tetap `01 Jan 08:00 WIB`).
  3. Redeploy kedua Web Form (URL tetap sama) — **Demo `@21`** & **Produksi `@10`**.
  4. **Catatan backlog revisi PDF:** `Panduan_Transisi_GoLive_Bendahara_SPBU.pdf` & `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf` akan ikut diperbarui pada batch revisi SOP berikutnya (bersama Hapus Draft Tab 8).
- **File yang Diubah:** `webapp_gas/Index.html`, `webapp_gas_prod/Index.html`, `Formulir_CutOff_Fisik_31_Des_2026.rtf`, `LOG_DISKUSI.md`.
- **Langkah Sisa:**
  1. Uji cepat `Ctrl+F5` tangki **`RNG`** di Web Form Demo.
  2. **Cut-off fisik:** `KJR` & `RKH` **malam ini `31 Des 23:00 WIB` atau `01 Jan 05:00 WIB` (sebelum buka)**; `MLG` **`01 Jan 08:00 WIB`**. (+ revisi harga jika ada pengumuman resmi 1 Jan).
  3. `02 Jan 2027`: opname/roll-back Non-BBM & Kas → buka akses Web Form Produksi ke Bendahara **setelah 2 Jan**.

---

## 2026-12-31 15:52 WIB — Auto-Backup Harian ERPNext → Google Drive Resmi AKTIF (`~08:30 WIB`)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Hasil:**
  1. **Perbaikan URL Unduh Backup Frappe Cloud:** Diubah `Backup_ERPNext_to_GDrive.gs` (`a0a1b4d`) dari `/private/backups/` (HTTP 404) ke **`/backups/<filename>`** (dengan fallback `/api/method/frappe.desk.page.backups.backups.download_backup` & `/private/backups/`), dan disederhanakan auto-create folder di Drive pemilik script (`sistemspbuarjuna@gmail.com`).
  2. **API Key Khusus Backup:** Menggunakan key terpisah pada user **`Airlangga`** (`email.airlangga@gmail.com`) — user `Sistem SPBUArjuna` (Produksi `@9`) & `Dyah Putri Nariswari` (Demo `@20`) **tidak disentuh**.
  3. **Verifikasi Sukses Live di `SPBU-ERP-Backup-GDrive`:**
     - `testBackupConnection`: **`OK!`** membaca `20261231_152411-erpnext-npz-ocz_j_frappe_cloud-database.sql.gz`.
     - `runDailyBackupToDrive`: **`SUKSES: Tersimpan di Drive`** (`1.498.027` byte, ID `1yHDyD2Y4JRcfd_qsxNngNeZM5svrEHZz`) di folder private `Backups_SPBU_ERPNext` (`sistemspbuarjuna@gmail.com`).
     - `installDailyTrigger`: **Dikonfirmasi selesai dijalankan User** — jadwal otomatis harian **`~08:30 WIB`** (PC tidak perlu menyala, retensi 90 hari ke Trash).
- **File yang Diubah:** `LOG_DISKUSI.md`.
- **Langkah Sisa Menuju Go-Live (`1 Jan 2027`):**
  1. Cek cepat `Ctrl+F5` tangki **`RNG`** di Web Form Demo `@20` (pastikan tampil 2× Pertamax: `Pertamax 2 (T1)` & `Pertamax (T3)`).
  2. `01 Jan 2027 08:00 WIB`: foto ATG & totalisator (+ revisi harga jika ada perubahan resmi 1 Jan).
  3. `02 Jan 2027`: opname/roll-back Non-BBM & Kas → buka akses Web Form Produksi `@9` ke Bendahara **setelah 2 Jan**.

---

## 2026-12-31 15:29 WIB — Folder Google Drive `Backups_SPBU_ERPNext`, Upload 2 Snapshot Awal & Deploy Project Apps Script Auto-Backup
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Hasil:**
  1. **Folder Google Drive Private Dibuat (`email.airlangga@gmail.com`):** `Backups_SPBU_ERPNext` (`ID: 1SoCAJRDJ_mq3E6Qc8d3MIphlyNHGo2YL`).
  2. **2 Snapshot 31 Des 2026 Sudah Tersimpan Off-Site di Google Drive:**
     - `20261231_074522-erpnext-npz-ocz_j_frappe_cloud-database.sql.gz` (`ID: 1IDhHTAFC6Vc_WOdqwfFwab1NgDgKcX-E`, *Pre-Harga*)
     - `20261231_152411-erpnext-npz-ocz_j_frappe_cloud-database.sql.gz` (`ID: 1r3avPPfyWJ_uefJDdUrVjFoz5NLkDyeO`, *Post-Harga*)
  3. **Project Apps Script Standalone Dibuat & Di-push (`clasp`):**
     - `SPBU-ERP-Backup-GDrive`: `https://script.google.com/d/1x1ZtyE0hxvU9aHFfk3szBzR9GcfWSfCtYAdd3YXNEjB-NWDXfLdGa-Nc/edit`
     - Default `BACKUP_FOLDER_ID` sudah diarahkan ke `1SoCAJRDJ_mq3E6Qc8d3MIphlyNHGo2YL` (API Key/Secret tetap **tidak** disimpan di kode/Git).
- **File yang Dibuat/Diubah:** `backup_gdrive/Backup_ERPNext_to_GDrive.gs`, `backup_gdrive/appsscript.json`, `backup_gdrive/.claspignore`, `backup_gdrive/.clasp.json`, `LOG_DISKUSI.md`.
- **Langkah Sisa (1x saja oleh User di UI Apps Script):**
  1. Buka `SPBU-ERP-Backup-GDrive` → **Project Settings** → **Script Properties**, isi `ERPNEXT_API_KEY` & `ERPNEXT_API_SECRET` (dan opsional `ALERT_EMAIL`).
  2. Jalankan berurutan: `testBackupConnection` → `runDailyBackupToDrive` → `installDailyTrigger` (aktif otomatis harian `~08:30 WIB`).
  3. Cek cepat `Ctrl+F5` tangki **`RNG`** di Web Form Demo `@20`.

---

## 2026-12-31 15:26 WIB — Tes Tab 8 Lulus, Backup *Post-Harga* Selesai & Temuan Backup Onsite Frappe Cloud
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Hasil:**
  1. **Tes Tab 8 Demo (`Muat Dokumen Draft` & `Hapus Draft Terpilih`):** Dikonfirmasi User **sudah dilakukan dan berjalan baik**.
  2. **Backup *Post-Harga* Diamankan (Onsite Trigger via Frappe Cloud):**
     - Di-trigger dari `cloud.frappe.io` (tanpa klik `Update Available` agar aman H-1 Go-Live): **`20261231_152411-erpnext-npz-ocz_j_frappe_cloud-database.sql.gz`** (`Thu, Dec 31, 2026 3:24 PM`, **`1.498.027` byte / `1,43 MB`**, status `Success`; +`15,8 KB` dibanding *pre-harga* `1.482.205` byte).
     - Disimpan di luar repo GitHub: `D:\Antigravity Projects\Backups_SPBU\2026-12-31_PostHarga\`.
  3. **Temuan Penting Frappe Cloud Shared Bench (`$10/bln`):**
     - Frappe Cloud menampilkan catatan bahwa paket *shared bench* **hanya menyimpan backup *onsite*** (S3 offsite backup hanya tersedia di paket lebih tinggi). Karena itu, pemasangan `backup_gdrive/Backup_ERPNext_to_GDrive.gs` ke **Google Drive** menjadi solusi *off-site* gratis (**Rp 0**) yang sangat penting.
- **File yang Diubah:** `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Cek cepat `Ctrl+F5` tangki **`RNG`** di Web Form Demo `@20` (User sedang uji).
  2. Pasang `backup_gdrive/Backup_ERPNext_to_GDrive.gs` di Apps Script terpisah (`SPBU-ERP-Backup-GDrive`) untuk backup *off-site* harian otomatis ke Google Drive (`~08:30 WIB`).
  3. Foto ATG & totalisator `01 Jan 2027 08:00 WIB` (+ revisi harga jika ada perubahan resmi 1 Jan) → opname/roll-back Non-BBM & Kas `02 Jan 2027` → buka akses Web Form Produksi `@9` ke Bendahara setelah 2 Jan.

---

## 2026-12-31 15:17 WIB — Fix Tangki `RNG` Demo (`@20`) & Import Penuh Harga Awal 2027 (`6/6` Price List + `96/96` Item Price)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perubahan & Hasil:**
  1. **Audit & Fix Tangki `SPBU Rangkah (DEMO)` (`RNG`):**
     - **Produksi (`webapp_gas_prod/PT_Asli_Config.gs` & `Warehouses_PT_Asli.csv`):** Terverifikasi **sudah benar** sejak awal (`RKH`: `Tangki 1 Pertamax 2` & `Tangki 3 Pertamax`; `MLG`: `Tangki 1 Pertamax 2` & `Tangki 4 Pertamax`).
     - **Demo (`webapp_gas/Demo_Config.gs`):** Diperbaiki `RNG` dari sebelumnya 2 tangki Pertalite (`Pertalite (T1)`, `Pertalite (T2)`) menjadi **`Tangki 1 Pertamax 2 - RNG` (`BBM-PERTAMAX`, `Pertamax 2 (T1)`, 15 KL)**, `Tangki 2 Pertalite - RNG` (`Pertalite`, 30 KL), **`Tangki 3 Pertamax - RNG` (`BBM-PERTAMAX`, `Pertamax (T3)`, 15 KL)**, `Tangki 5 Dexlite - RNG` (`Dexlite`, 45 KL).
     - **ERPNext Demo:** Dibuat gudang baru **`Tangki 1 Pertamax 2 - RNG`** (`Parent: All Warehouses - RNG`, `Account: 1151 - Persediaan BBM - RNG`, aktif; *rename* tidak tersedia pada DocType `Warehouse`, sehingga gudang lama `Tangki 1 Pertalite - RNG` dibiarkan aman).
     - **Redeploy Web Form Demo `@20`:** Live di URL tetap `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC @20`.
  2. **Import Harga Awal 2027 (Valid per `2027-01-01`):**
     - Data final dari Excel upload User disalin ke `master_data/pt_asli/Template_Harga_Awal_2027.csv`, lalu dikonversi menjadi `Price_List_Import_2027.csv` & `Item_Price_Import_2027.csv` (divalidasi via `import_item_prices_2027.py --dry-run`).
     - Dieksekusi via **Data Import bawaan ERPNext** di browser (tanpa menyentuh API Key/Secret):
       - **Price List (`Price List Import on 2026-12-31 15:15:01.485836`):** **6/6 berhasil (`Keberhasilan`, 0 gagal, 0 dilewati)** — `Buying/Selling - KJR`, `Buying/Selling - RKH`, `Buying/Selling - MLG`.
       - **Item Price (`Item Price Import on 2026-12-31 15:16:15.202547`):** **96/96 berhasil (`Keberhasilan`, 0 gagal, 0 dilewati)**.
       - Price List Demo lama (`Standard Buying`, `Standard Selling`) tidak disentuh.
- **File yang Dibuat/Diubah:** `webapp_gas/Demo_Config.gs`, `master_data/pt_asli/Template_Harga_Awal_2027.csv`, `master_data/pt_asli/Price_List_Import_2027.csv`, `master_data/pt_asli/Item_Price_Import_2027.csv`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Trigger **backup *post-harga*** di dashboard Frappe Cloud + pasang `backup_gdrive/Backup_ERPNext_to_GDrive.gs` (agar backup otomatis tersimpan ke Google Drive harian `~08:30 WIB`).
  2. Muat ulang (`Ctrl+F5`) **Web Form Demo `@20`**: cek tampilan tangki **`RNG`** (`Pertamax 2 (T1)`, `Pertalite`, `Pertamax (T3)`, `Dexlite`) & tes Tab 8 (`Muat Dokumen Draft` & `Hapus Draft Terpilih`).
  3. Foto ATG & totalisator `01 Jan 2027 08:00 WIB` → opname/roll-back Non-BBM & Kas `02 Jan 2027` → buka akses Web Form Produksi `@9` ke Bendahara setelah 2 Jan.
  4. *(Jika ada perubahan harga BBM resmi 1 Jan 2027)* Cukup revisi item yang berubah saja.

---

## 2026-12-31 10:24 WIB — Backup Pre-Harga & Skrip Auto-Backup ERPNext → Google Drive (`backup_gdrive/`)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan & Hasil:**
  1. **Backup *Pre-Harga* Diamankan:** Diunduh snapshot otomatis pagi ini (`20261231_074522-erpnext-npz-ocz_j_frappe_cloud-database.sql.gz`, `1.482.205` byte / `~1,4 MB`) dari `/desk/build/backups` ke folder **di luar repo GitHub**: `D:\Antigravity Projects\Backups_SPBU\2026-12-31_PreHarga\`.
  2. **Temuan ERPNext / Frappe Cloud:**
     - Halaman `/desk/build/backups` tidak memiliki tombol *Take Backup* manual (on-demand hanya lewat dashboard Frappe Cloud; `Jumlah cadangan` = `3`, `Enkripsi cadangan` nonaktif).
     - DocType bawaan **`/desk/google-drive` tidak tersedia (`HTTP 404`)** di site produksi ini (`Pengaturan Google` hanya memiliki Kontak, Kalender, dan Pemilih Google Drive — seluruhnya nonaktif).
  3. **Solusi Dipilih (Auto-Backup Harian ke Google Drive):** Dibuat skrip Google Apps Script **standalone** (terpisah dari Web Form Produksi `@9`) di folder `backup_gdrive/`:
     - [Backup_ERPNext_to_GDrive.gs](backup_gdrive/Backup_ERPNext_to_GDrive.gs): menarik backup `.sql.gz` terbaru via API (`fetch_latest_backups`), idempoten (anti duplikat), validasi anti-HTML login, retensi 90 hari ke Trash, email alert opsional saat gagal, dan `installDailyTrigger()` setiap hari `~08:30 WIB`.
     - [README_SETUP.md](backup_gdrive/README_SETUP.md): panduan pasang ±3 menit (tanpa kredensial di repo).
- **File yang Dibuat/Diubah:** `backup_gdrive/Backup_ERPNext_to_GDrive.gs`, `backup_gdrive/README_SETUP.md`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Pasang `backup_gdrive/Backup_ERPNext_to_GDrive.gs` di project Apps Script terpisah (`SPBU-ERP-Backup-GDrive`), uji `testBackupConnection()` → `runDailyBackupToDrive()` → `installDailyTrigger()`.
  2. Setelah `Template_Harga_Awal_2027.xlsx` selesai diisi: konversi ke CSV → *dry-run* → `import_item_prices_2027.py --apply` → backup *post-harga*.
  3. Tes `Muat Dokumen Draft` & `Hapus Draft Terpilih` di Tab 8 Demo `@19`.
  4. Foto ATG & totalisator `01 Jan 2027 08:00 WIB` → opname/roll-back Non-BBM & Kas `02 Jan 2027` → buka akses Produksi Bendahara setelah 2 Jan.

---

## 2026-12-31 09:35 WIB — Panduan Transisi Go-Live Bendahara (PDF) & Kebijakan Pembukaan Akses Setelah 2 Jan 2027
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan & Hasil:**
  1. **Kebijakan Akses Produksi:** Bendahara **belum diberi akses Web Form Produksi `@9`** sampai **setelah 2 Jan 2027** agar Admin & Supervisor dapat menyelesaikan Harga Awal 2027, Backup Frappe Cloud, cut-off ATG/totalisator (`01 Jan 08:00 WIB`), dan opname Non-BBM/Kas (`02 Jan`).
  2. **Dokumen Siap Kirim/Cetak:** Dibuat **`Panduan_Transisi_GoLive_Bendahara_SPBU.pdf`** (147 KB, A4, tanpa nama PT, istilah `ERP`, tanpa PIN/link rahasia) berisi:
     - Aturan baku Hari Buku `08:00 → 08:00` (malam Tahun Baru `01 Jan 00:00–08:00` tetap `31/12/2026` MYOB).
     - Jadwal kerja Bendahara `31 Des`, `1 Jan`, dan `2 Jan 2027`.
     - Tabel checklist **pemisahan 3 map/folder arsip** (`31-12-2026`, `01-01-2027`, `02-01-2027`).
     - **Urutan input wajib berurutan** saat akses dibuka (`01/01` → posting Supervisor → `02/01` → posting → normal).
     - Pengingat koreksi salah input (lapor Supervisor untuk hapus Draft via Tab 8) & kolom tanda tangan.
  3. **Template Harga Excel Rapi:** Dibuat **`master_data/pt_asli/Template_Harga_Awal_2027.xlsx`** (25 item dikelompokkan BBM / Pelumas / LPG, warna per SPBU `KJR`/`RKH`/`MLG`, format `#,##0`, sel non-aktif abu-abu `-`, siap cetak A4 Landscape). **Koreksi aturan harga:** **BBM SAMA di semua SPBU** (cukup isi 1x di kolom kuning, kolom biru muda `RKH`/`MLG` otomatis ikut via rumus); **hanya Pelumas & LPG** yang harga `MLG` bisa berbeda dari `KJR`/`RKH`. Strategi tanggal 1: isi harga terakhir `31 Des` dulu, revisi hanya item yang berubah pada `1 Jan` sebelum input transaksi pertama dibuka.
  4. **Template Cut-Off Excel Multi-Sheet:** Dibuat **`master_data/pt_asli/Template_Cutoff_Fisik_31_Des_2026.xlsx`** (4 tab: `Ringkasan` otomatis, `Kenjeran (KJR)`, `Rangkah (RKH)`, `Malang (MLG)`). Tiap SPBU memuat bagian **A. Tangki BBM & Transit** (`01/01/2027 08:00 WIB`), **B. Non-BBM (rumus Roll-Back otomatis `2 Jan + Keluar - Masuk`)**, **C. Kas & Bank**, dan **D. Piutang** lengkap dengan subtotal & total gabungan.
- **File yang Dibuat/Diubah:** `Panduan_Transisi_GoLive_Bendahara_SPBU.pdf`, `master_data/pt_asli/Template_Harga_Awal_2027.xlsx`, `master_data/pt_asli/Template_Cutoff_Fisik_31_Des_2026.xlsx`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Isi `master_data/pt_asli/Template_Harga_Awal_2027.csv` → `import_item_prices_2027.py --apply`.
  2. Backup Frappe Cloud + unduh cadangan manual `/desk/build/backups` hari ini (`31 Des 2026`).
  3. Tes `Muat Dokumen Draft` & `Hapus Draft Terpilih` di Tab 8 Demo `@19`.
  4. Foto ATG & totalisator `01 Jan 2027 08:00 WIB` → opname/roll-back Non-BBM & Kas `02 Jan 2027` → buka akses Produksi Bendahara setelah 2 Jan.

---

## 2026-12-30 13:03 WIB — Web Form v1.2.4: Fitur `Hapus Draft` Tab 8 (Supervisor/Admin) + Fix `getDraftDocuments` + Backlog Revisi SOP
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perubahan:**
  1. **Konfirmasi Tes Demo `@18`:** User telah menguji ulang **Tebus SO** & **Penjualan BBM** di Web Form Demo `@18` — **lancar tanpa masalah**.
  2. **Fitur `Hapus Draft` (Opsi 3 — Khusus Supervisor & Admin di Tab 8):**
     - Ditambahkan fungsi `deleteDraftDocuments()` di `webapp_gas/Code.gs` & `webapp_gas_prod/Code.gs`: wajib role Supervisor/Admin, wajib alasan penghapusan (`>= 3` karakter), memverifikasi `docstatus === 0` (hanya Draft) sebelum `DELETE` ke ERPNext, dan mencatat jejak audit otomatis ke sheet **`Log_Hapus_Draft`**.
     - Ditambahkan tombol merah **`Hapus Draft Terpilih`** + modal input alasan wajib di **Tab 8** pada `webapp_gas/Index.html` & `webapp_gas_prod/Index.html`.
     - **Fix bug penyerta di `getDraftDocuments()`:** diselaraskan format output (`docs` + `postingDate`/`party`/`remark`/`amount`) dengan yang dibaca `Index.html` Tab 8 (sebelumnya mengembalikan `drafts` saja sehingga tabel Tab 8 selalu kosong), dan `erpRequest()` diperbarui agar menerima respons `DELETE` HTTP 2xx ERPNext.
  3. **Kedua Web Form Live Di-redeploy via `clasp.cmd` (URL tetap sama):**
     - **Demo `@19`:** `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC`
     - **Produksi `@9`:** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
  4. **Draf Perubahan SOP *(Disimpan untuk Batch Revisi Berikutnya — PDF v3.2 BELUM Diubah)*:**
     - **Aturan Umum:** Bendahara **tidak memiliki akses hapus draft**; jika salah input pada transaksi berstatus `Draft` (`docstatus = 0`), Bendahara wajib melapor ke Supervisor/Admin (sebut SPBU, tanggal, jenis transaksi, nomor/nominal, dan alasan salah).
     - **Prosedur Tab 8 — `Hapus Draft Terpilih` (Supervisor/Admin):** (1) Muat Dokumen Draft → (2) Centang **hanya** dokumen Draft yang salah → (3) Klik **`Hapus Draft Terpilih`** → (4) Isi **Alasan Penghapusan** (wajib, tercatat otomatis di tab `Log_Hapus_Draft`) → (5) Konfirmasi; setelah terhapus, Bendahara input ulang data yang benar.
     - **Catatan:** Dokumen yang **sudah di-Posting** (`docstatus = 1`) **tidak bisa dihapus** lewat Tab 8 — wajib pakai prosedur *Cancel & Amend* atau *Journal Entry* balik di ERP.
     - **Tangkapan Layar SOP Berikutnya:** Perlu perbarui gambar **Tab 8** (kini memiliki 3 tombol: `Muat Dokumen Draft`, `Posting Terpilih`, dan `Hapus Draft Terpilih`).
- **File yang Diubah:** `webapp_gas/Code.gs`, `webapp_gas/Index.html`, `webapp_gas_prod/Code.gs`, `webapp_gas_prod/Index.html`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Uji coba `Muat Dokumen Draft` & `Hapus Draft Terpilih` di **Tab 8 Demo `@19`** (login Supervisor/Admin).
  2. Isi `master_data/pt_asli/Template_Harga_Awal_2027.csv` → jalankan `import_item_prices_2027.py --apply`.
  3. Backup Frappe Cloud (31 Des 2026) → foto ATG & totalisator 1 Jan 2027 08:00 WIB → opname/roll-back Non-BBM & Kas 2 Jan 2027.

---

## 2026-12-30 12:20 WIB — Setup Penuh `SPBU Malang (DEMO)` (`DMLG`): 225 Akun COA + 6 Warehouse Selesai 100%
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan & Hasil:**
  1. Atas keputusan User, **`SPBU Malang (DEMO)` (`DMLG`)** tetap dilengkapi COA & tangki latihan karena Web Form Demo masih akan dipakai berlatih beberapa hari ke depan setelah Go-Live.
  2. Dibuat script idempoten `master_data/setup_dmlg_demo.py` (basis `COA_PT_Asli_MLG.csv` dengan nama bank `11201`/`11202`/`11203` versi DEMO tanpa nomor rekening asli PT, plus 6 Warehouse sesuai `webapp_gas/Demo_Config.gs`).
  3. Dieksekusi langsung melalui **Data Import bawaan ERPNext** di browser (dengan kolom `ID` untuk struktur pohon Tree DocType, tanpa membaca/menyimpan API Key/Secret):
     - **Account (`Account Import on 2026-12-30 12:15:44.224888`):** **225/225 berhasil (`Keberhasilan`, 0 gagal, 0 dilewati)**.
     - **Warehouse (`Warehouse Import on 2026-12-30 12:18:31.827715`):** **6/6 berhasil (`Keberhasilan`, 0 gagal, 0 dilewati)** — `Gudang Non-BBM - DMLG`, `Tangki 1 Pertamax 2 - DMLG`, `Tangki 2 Bio Solar - DMLG`, `Tangki 3 Pertalite - DMLG`, `Tangki 4 Pertamax - DMLG`, `Tangki 5 Pertamina Dex - DMLG`.
  4. Company lain (`KJR`, `RKH`, `MLG`, `DEMO`, `RNG`) tidak disentuh sama sekali.
- **File yang Dibuat/Diubah:** `master_data/setup_dmlg_demo.py`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Tes ulang **Tebus SO** & **Penjualan BBM** di **Web Form Demo `@18`** (termasuk `SPBU Malang (DEMO)` / `DMLG` yang kini sudah lengkap).
  2. Isi `master_data/pt_asli/Template_Harga_Awal_2027.csv` → jalankan `import_item_prices_2027.py --apply`.
  3. Backup Frappe Cloud (31 Des 2026) → foto ATG & totalisator 1 Jan 2027 08:00 WIB → opname/roll-back Non-BBM & Kas 2 Jan 2027.

---

## 2026-12-30 11:55 WIB — Fix Bug Tebus SO (`tebus_do`/`tebus_so`), Notifikasi Penjualan BBM, Redeploy Demo `@18` & Produksi `@8`, & SOP Lengkap Bergambar PDF v3.2
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perbaikan:**
  1. **Fix Bug Kritis Tebus SO (Demo & Produksi):** Di `Index.html`, dropdown Tab 1 mengirim `receiptType: 'tebus_do'`, sedangkan `submitFuelReceipt()` di `Code.gs` hanya memeriksa `'tebus_so'` sehingga semua transaksi Tebus SO gagal jatuh ke validasi *Bongkar ke Tangki*. Diperbaiki di `webapp_gas/Code.gs` & `webapp_gas_prod/Code.gs` agar menerima **`tebus_so` maupun `tebus_do`**.
  2. **Fix Teks Notifikasi Penjualan BBM (`undefined item, undefined L`):** `submitShiftSale()` kini mengembalikan `itemCount: validItems.length`, dan `Index.html` (Demo & Produksi) membaca `res.totalLiter` dengan fallback aman + mengganti label notifikasi menjadi `Status ERP:`.
  3. **Kedua Web Form Live Di-redeploy via `clasp.cmd` (URL tetap sama):**
     - **Demo `@18`:** `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC`
     - **Produksi `@8`:** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
  4. **Diagnosis `SPBU Malang (DEMO)` (`DMLG`):** Gagal `HTTP 417 LinkValidationError` (`5104`, `1111`, `Tangki 2 Bio Solar - DMLG`) karena company `DMLG` yang dibuat ulang pada `29/12` masih kosong (belum memiliki COA & gudang tangki SPBU). *(Perlu keputusan User apakah `DMLG` masih perlu diisi COA & tangki untuk latihan atau cukup fokus ke Produksi `MLG`.)*
  5. **SOP Lengkap Bergambar PDF v3.2 (897 KB, 1 Tab = 1 Halaman A4):**
     - `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf` diperbarui dengan **8 tangkapan layar asli** Web Form (`Tab 1A Tebus SO`, `Tab 1B Bongkar DO`, `Tab 2`, `Tab 3`, `Tab 4`, `Tab 5`, `Tab 6`, `Tab 8`) dan **tabel fungsi serta cara pengisian setiap kolom lengkap** (**Tab 7 Ubah PIN sengaja tidak dibahas**).
     - Seluruh penulisan prose/heading diubah menjadi **`ERP`** (hanya kode status sistem literal `DRAFT_ERPNEXT` yang dipertahankan) dan **0 nama PT**.
- **File yang Diubah:** `webapp_gas/Code.gs`, `webapp_gas/Index.html`, `webapp_gas_prod/Code.gs`, `webapp_gas_prod/Index.html`, `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Muat ulang (`Ctrl+F5`) **Web Form Demo `@18`** → tes 1× **Tebus SO** di **Kenjeran (`DEMO`)** (seharusnya langsung `DRAFT_ERPNEXT`) & cek pesan notifikasi **Penjualan BBM**.
  2. Tentukan apakah company Demo **`DMLG`** masih perlu diisi COA + tangki latihan (atau langsung fokus ke **Produksi `KJR`, `RKH`, `MLG`**).
  3. Isi `master_data/pt_asli/Template_Harga_Awal_2027.csv` → jalankan `import_item_prices_2027.py --apply`.
  4. Backup Frappe Cloud (31 Des 2026) → foto ATG & totalisator 1 Jan 2027 08:00 WIB → opname/roll-back Non-BBM & Kas 2 Jan 2027.

---

## 2026-12-30 11:13 WIB — Sinkronisasi Nama Warehouse Demo (`DEMO`/`RNG`) & Alias `DMLG`/`MLG` di Rekap Demo (`@17`)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Temuan & Perbaikan:**
  1. **Verifikasi Sukses Sebelumnya:** Di Web Form Demo `@16`, seluruh 6 kartu Rekap **Kenjeran (`DEMO`)** kini tampil lengkap (`Total Baris: 272`, `PPh 22: Rp 8.639.660`, `Mutasi: Rp 4.406.475.808`, `Biaya: Rp 22.990.408`) dan error `HTTP 401` pada submit baru `30/12/2026` sudah teratasi.
  2. **Fix `HTTP 417 LinkValidationError` (`Tangki 1 Pertamax Turbo - DEMO`):** Audit *read-only* di ERPNext menunjukkan company Demo `DEMO` & `RNG` masih memakai nama tangki lama (`Tangki 1..6`, bukan urutan PT Asli) dan `Goods In Transit - DEMO/RNG` (belum ada `BBM Dalam Perjalanan`). `webapp_gas/Demo_Config.gs` disinkronkan persis ke nama Warehouse yang ada di ERPNext (`Tangki 6 Pertamax Turbo - DEMO`, `Tangki 2 Pertalite - DEMO`, `Tangki 5 Dexlite - DEMO`, `Tangki 4 Bio Solar - DEMO`, `Tangki 3 Pertamax - DEMO`; serta `RNG` ke `Tangki 1/2/3/5` & `Goods In Transit - RNG`).
  3. **Alias Rekap `DMLG`/`MLG` (Khusus Demo):** `matchesCompanyAbbr()` di `webapp_gas/Code.gs` diperbarui agar `DMLG` juga membaca baris log Demo lama bertag `[SPBU: MLG]` / ` - MLG` (Web Form Produksi `webapp_gas_prod/` tidak diubah).
  4. **Temuan `DMLG` di ERPNext:** Company `SPBU Malang (DEMO)` (`DMLG`) saat ini baru memiliki 5 gudang default (`All Warehouses`, `Finished Goods`, `Goods In Transit`, `Stores`, `Work In Progress`) — belum memiliki `Tangki ... - DMLG` maupun `Gudang Non-BBM - DMLG`.
  5. **Catatan Preferensi SOP:** Untuk revisi SOP berikutnya (tidak dikerjakan sekarang), tulisan `ERPNext` diganti cukup menjadi **`ERP`**.
- **File yang Diubah:** `webapp_gas/Demo_Config.gs`, `webapp_gas/Code.gs`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  - Muat ulang Web Form Demo (`Ctrl+F5`, `@17`), lakukan 1× uji submit baru di Kenjeran (`DEMO`) untuk memastikan status **`DRAFT_ERPNEXT`**, serta cek ulang Tab 6 Malang (`DMLG`).
  - *(Opsional)* Buat 5 tangki + `Gudang Non-BBM - DMLG` di ERPNext jika masih ingin simulasi submit penuh di `DMLG`.
  - Isi `Template_Harga_Awal_2027.csv` → `import_item_prices_2027.py --apply`.

---

## 2026-12-30 10:40 WIB — Update Script Properties Demo (User Dyah Putri Nariswari)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan:** API Key & Secret baru di-generate khusus pada user ERPNext **Dyah Putri Nariswari** (`putri.nariswari@gmail.com`) tanpa menyentuh/regenerate `Sistem SPBUArjuna` maupun `Administrator`, lalu disimpan ke *Script Properties* Google Apps Script Demo (`ERPNEXT_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET`) dan diverifikasi tetap tersimpan setelah reload *(nilai kredensial tidak dicatat di repo)*.
- **Langkah Selanjutnya:** User melakukan 1× uji submit transaksi di Web Form Demo `@16` untuk memastikan status berubah dari `HTTP 401` menjadi `DRAFT_ERPNEXT` & cek ulang Tab 6; lanjut isi `Template_Harga_Awal_2027.csv` → `import_item_prices_2027.py --apply`.

---

## 2026-12-30 10:34 WIB — Perbaikan Rekap Tab 6 (PPh 22, Filter Jenis, `matchesCompanyAbbr`), Redeploy Demo `@16` & Produksi `@7`, & SOP Lengkap PDF Tanpa Nama PT
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perubahan:**
  1. **Perbaikan Bug Rekap Laporan Tab 6 (`getEntryReport()` di `webapp_gas/Code.gs` & `webapp_gas_prod/Code.gs`):**
     - **PPh 22 Penebusan:** ditambah helper `parseRupiahNumber()` dan dukungan parsing untuk **format lama** (`PPh 22: Rp ...`) maupun format baru (`[PPH22: ...]`).
     - **Filter SPBU (`matchesCompanyAbbr()`):** diperbaiki dari hanya mencocokkan ujung string (`slice(-n)`) menjadi regex batas kata agar baris lama dengan catatan tambahan tidak terbuang; cakupan pengecekan `Mutasi Kas/Bank` dan `Biaya & Kas` diperluas ke kolom `r[4]` (`keAkun`/`sumberDana`).
     - **Filter Jenis Transaksi (`txType`):** diaktifkan agar dropdown filter (`receipt`/`shift`/`non_bbm`/`transfer`/`expense`) benar-benar memfilter ringkasan & tabel.
     - **Status `ERROR: HTTP 401 AuthenticationError` (Demo):** berasal dari kredensial API Key/Secret ERPNext di *Script Properties* Apps Script Demo yang masih perlu diperbarui user (**Dyah Putri Nariswari**; jangan regenerate `Sistem SPBUArjuna`).
     - **Catatan kolom `Petugas: -`:** wajar untuk baris log `Pembelian` lama sebelum `@14` karena belum menyimpan tag `[OP: ...]`.
  2. **Kedua Web Form Live Di-redeploy via `clasp.cmd` (URL tetap sama):**
     - **Demo `@16`:** `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC`
     - **Produksi `@7`:** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
  3. **SOP Lengkap Bendahara & Supervisor (PDF v3.1, 6 halaman A4, 316 KB):**
     - `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf` dibuat ulang dengan panduan lengkap **pengisian Tab per Tab (Tab 1 s/d Tab 8)** untuk operasional harian, ditambah aturan Hari Buku `08:00–08:00` & pola 3 shift, koreksi `Draft`/`Cancel & Amend`/`Journal Entry` balik, opname hari libur & roll-back, checklist harian, dan troubleshooting.
  4. **Penghapusan Nama-Nama PT di Semua SOP & Dokumen Terkait:**
     - Dihapus seluruh pencantuman `CV. EKA PATRA`, `PT. ARJUNA TRI PATRA`, dan `PT. DUA PUTRI AIRLANGGA` dari `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf`, `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.rtf`, `SOP_Panduan_Bendahara_SPBU.rtf`, `Formulir_CutOff_Fisik_31_Des_2026.rtf`, dan `Checklist_GoLive_SPBU_1_Jan_2027.rtf` (diganti label lokasi `KJR / SPBU Kenjeran`, `RKH / SPBU Rangkah`, `MLG / SPBU Malang`). Terverifikasi `0` sisa nama PT.
- **File yang Diubah:** `webapp_gas/Code.gs`, `webapp_gas_prod/Code.gs`, `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf`, `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.rtf`, `SOP_Panduan_Bendahara_SPBU.rtf`, `Formulir_CutOff_Fisik_31_Des_2026.rtf`, `Checklist_GoLive_SPBU_1_Jan_2027.rtf`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:**
  1. Perbarui API Key/Secret ERPNext Demo (user **Dyah Putri Nariswari**) di *Script Properties* Apps Script Demo lalu tes submit hingga `DRAFT_ERPNEXT` & cek ulang Tab 6 (`Ctrl+F5`).
  2. Isi `master_data/pt_asli/Template_Harga_Awal_2027.csv` → jalankan `import_item_prices_2027.py --apply`.
  3. Aktifkan auto-backup di dashboard Frappe Cloud + unduh cadangan manual (`/desk/build/backups`) 31 Des 2026 → foto ATG & totalisator 1 Jan 2027 08:00 WIB → opname/roll-back Non-BBM & Kas 2 Jan 2027.

---

## 2026-12-30 08:24 WIB — Standarisasi Permanen Pola 3 Shift (Shift 3 22:00–08:00 H+1) di SOP PDF & Formulir Cut-Off RTF
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan:** Ditetapkan permanen di `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf` & `Formulir_CutOff_Fisik_31_Des_2026.rtf`: Shift 1 (`08:00–14:00`), Shift 2 (`14:00–22:00`), dan Shift 3 (`22:00 T – 08:00 T+1`) seluruhnya masuk Tanggal Hari Buku `T`. Malam Tahun Baru (`01 Jan 00:00–08:00`) tetap masuk `31/12/2026` (MYOB); Go-Live ERPNext dimulai dari Shift 1 `01 Jan 2027 08:00 WIB`. Tidak ada perubahan struktur ERPNext yang diperlukan.
- **File yang Diubah:** `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf`, `Formulir_CutOff_Fisik_31_Des_2026.rtf`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:** Perbarui API Key/Secret Demo (bila masih `HTTP 401`), isi `Template_Harga_Awal_2027.csv`, aktifkan Google Drive Auto-Backup di Frappe Cloud (31 Des 2026), lalu cut-off ATG 1 Jan 2027 08:00 WIB & opname/roll-back 2 Jan 2027.

---

## 2026-12-30 08:20 WIB — Penetapan Aturan Baku Hari Buku SPBU (08:00 → 08:00), Update SOP PDF, & Redeploy Produksi `@6` / Demo `@15`
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perubahan:**
  1. Ditambahkan banner pengingat **Aturan Hari Buku SPBU (`08:00 → 08:00`)** pada `webapp_gas/Index.html` dan `webapp_gas_prod/Index.html` (penjualan shift/ATG/totalisator pakai Tanggal Hari Buku `T`; Tebus DO & Mutasi Bank pakai tanggal kalender bukti bank/DO).
  2. Diperbarui `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf` (312 KB) dengan sub-bab **0. Aturan Baku Hari Buku SPBU (`08:00 → 08:00`)** & tabel pemetaan 30 Des, 31 Des, Foto ATG 1 Jan 08:00 (`2026-12-31`), dan 1 Jan 2027.
  3. **Kedua Web Form Live di-redeploy via `clasp` (URL tetap sama):**
     - **Produksi `@6`:** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
     - **Demo `@15`:** `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC`
- **File yang Diubah:** `webapp_gas/Index.html`, `webapp_gas_prod/Index.html`, `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:** Perbarui API Key/Secret ERPNext di *Script Properties* Demo (bila masih `HTTP 401`), isi `Template_Harga_Awal_2027.csv` → `import_item_prices_2027.py --apply`, aktifkan Google Drive Auto-Backup di Frappe Cloud (31 Des 2026), lalu cut-off ATG 1 Jan 2027 08:00 WIB & opname/roll-back 2 Jan 2027.

---

## 2026-12-30 08:12 WIB — Persiapan Cut-Off 31 Des 2026, Perbaikan Bug Web Form Demo & Produksi (Pertamina Dex, Tebus SO/PPh 22, Rekap), & SOP Gabungan PDF
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan & Perubahan:**
  1. **Pemisahan Harga Awal per PT (`KJR`, `RKH`, `MLG`):** Harga beli/jual Malang (`MLG`) biasanya berbeda dari `KJR`/`RKH`. `master_data/pt_asli/Template_Harga_Awal_2027.csv` di-upgrade ke 6 kolom harga per PT dan dibuat script idempoten `master_data/pt_asli/import_item_prices_2027.py` (membuat 6 Price List terpisah: `Buying/Selling - KJR/RKH/MLG`; lolos `py_compile` & `--dry-run`).
  2. **Paket Cut-Off Fisik 31 Des 2026 (Termasuk Skenario Libur 1 Jan → Hitung 2 Jan):**
     - `Formulir_CutOff_Fisik_31_Des_2026.rtf` (A4 WordPad, 4 halaman) memuat kolom **Tanggal/Jam Cut-Off (`01/01/2027 08:00 WIB`)**, **Tanggal/Jam Hitung Fisik Aktual (bila hari libur → `2 Jan`)**, serta tabel **Roll-Back Oli/LPG** (`Fisik 2 Jan + Keluar - Masuk = Posisi 1 Jan`).
     - `master_data/pt_asli/Template_Cutoff_Fisik_31_Des_2026.csv` siap isi untuk import saldo/stok awal ERPNext.
     - Rekomendasi backup: **aktifkan Google Drive Auto-Backup ERPNext di Frappe Cloud pada 31 Des 2026** (sebelum transaksi 1 Jan 2027 masuk).
  3. **Perbaikan Bug Web Form Demo (`webapp_gas/`) & Produksi (`webapp_gas_prod/`)** *(lolos `node --check`: `DEMO_CHECK=0`, `PROD_CHECK=0`; belum di-redeploy ke Apps Script live)*:
     - **Tangki 5 Pertamina Dex (`MLG`/`DMLG` 15 KL):** Dihapus filter *hardcode* `f.code !== 'BBM-PERTAMINA-DEX'` di `Index.html` (Demo & Produksi).
     - **Tebus SO Multi-Item & PPh 22 Final (`7101–7106`):** `submitFuelReceipt()` di `Code.gs` (Demo & Produksi) diperbaiki agar memproses `receiptType = 'tebus_so'`, array `data.items`, pembagian proporsional `pph22Total` (JE Dr `1141` + Dr `7101..7106` Cr Bank), serta tag `[SPBU: ...] [TEBUS_SO] [OP: ...] [PPH22: ...]`.
     - **Rekap Laporan (`getEntryReport()`):** Ditambahkan perhitungan `summary.pphRp`, kolom `operator` (`Petugas`), dan field `role`.
     - **Diagnosis `HTTP 401 AuthenticationError` (Demo):** API Key/Secret ERPNext di *Script Properties* Apps Script Demo perlu diperbarui dengan kredensial valid.
  4. **Manual SOP Gabungan Bendahara & Supervisor (Format PDF):** Dibuat `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf` (A4, 296 KB via Edge headless) mencakup Tab 1–8, **Prosedur Stock Opname / Cut-Off Tanggal 1 (skenario hari libur ATG + totalisator 08:00 WIB & Roll-Back tanggal 2)**, **Prosedur Kesalahan Posting & Mekanisme Jurnal Balik Supervisor (`Draft` vs `Cancel & Amend` vs `Journal Entry` koreksi)**, serta Troubleshooting.
- **File yang Dibuat/Diubah:**
  - `master_data/pt_asli/Template_Harga_Awal_2027.csv`, `import_item_prices_2027.py`, `Template_Cutoff_Fisik_31_Des_2026.csv`
  - `Formulir_CutOff_Fisik_31_Des_2026.rtf`
  - `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.pdf`
  - `webapp_gas/Code.gs`, `webapp_gas/Index.html`
  - `webapp_gas_prod/Code.gs`, `webapp_gas_prod/Index.html`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - *(Update 08:15 WIB)* **Kedua Web Form Live SELESAI DI-REDEPLOY via `clasp` (URL tetap sama):**
    - **Produksi `@5`:** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
    - **Demo `@14`:** `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC`
  - Perbarui `ERPNEXT_API_KEY` & `ERPNEXT_API_SECRET` di *Script Properties* Apps Script Demo (agar tidak `HTTP 401`).
  - Lengkapi `Template_Harga_Awal_2027.csv` (harga terpisah `KJR`, `RKH`, `MLG`) → jalankan `import_item_prices_2027.py --apply`.
  - Aktifkan Google Drive Auto-Backup di Frappe Cloud (31 Des 2026), lakukan cut-off foto ATG + totalisator 1 Jan 2027 08:00 WIB & opname/roll-back Non-BBM/Kas 2 Jan 2027.

---

## 2026-12-29 23:05 WIB — Koreksi Ulang Tangki 1 `MLG` & `RKH`: Dikembalikan ke `Pertamax 2` (Tanpa Pertamax Turbo) + Redeploy Produksi `@4` & Demo `@13`
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan & Perubahan:**
  1. **Tidak ada `Pertamax Turbo` di Malang & Rangkah** — hanya ada di **Kenjeran (`KJR` / `DEMO`)**:
     - `MLG` / `DMLG` Tangki 1 (24 KL): `Pertamax Turbo` → **`Pertamax 2`** (`BBM-PERTAMAX`).
     - `RKH` / `RNG` Tangki 1 (15 KL): `Pertamax Turbo` → **`Pertamax 2`** (`BBM-PERTAMAX`).
     - `KJR` / `DEMO` Tangki 1 (15 KL): tetap **`Pertamax Turbo`** (`BBM-PERTAMAX-TURBO`).
  2. **Master Data & Script Diperbarui:** `Warehouses_PT_Asli.csv`, `Items_PT_Asli.csv`, `Template_Harga_Awal_2027.csv`, `PT_Asli_Config.gs`, `Demo_Config.gs`, `sync_pt_asli_delta.py` (lolos syntax check `PROD=0 DEMO=0 PY=0`).
  3. **Kedua Web Form Live Di-redeploy via `clasp` (URL tetap sama):**
     - **Produksi `@4`:** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
     - **Demo `@13`:** `AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC`
- **File yang Diubah:**
  - `master_data/pt_asli/Warehouses_PT_Asli.csv`, `Items_PT_Asli.csv`, `Template_Harga_Awal_2027.csv`, `sync_pt_asli_delta.py`
  - `webapp_gas_prod/PT_Asli_Config.gs`, `webapp_gas/Demo_Config.gs`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - *(Update 23:06 WIB)* **Sinkronisasi ERPNext Produksi SELESAI 100%:** `Tangki 1 Pertamax Turbo - RKH` → **`Tangki 1 Pertamax 2 - RKH`** & `Tangki 1 Pertamax Turbo - MLG` → **`Tangki 1 Pertamax 2 - MLG`** (`0-SLE replace`), `11331–11333` & `1153` & `BBM Dalam Perjalanan` tetap utuh, deskripsi `BBM-PERTAMAX` & `BBM-PERTAMAX-TURBO` diperbarui.
  - Isi `Template_Harga_Awal_2027.csv` → input ke ERPNext → cut-off fisik 31 Des 2026 → Go-Live 1 Jan 2027.

---

## 2026-12-29 22:35 WIB — Sinkronisasi Web Form Demo (`webapp_gas/`) ke v1.2 (Tetap Terpisah dari PT Asli)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perubahan:**
  1. **`webapp_gas/` (Demo) di-upgrade penuh ke v1.2** agar identik dengan Web Form Produksi `@3` (Tab 1–8 baru, EDC vs QRIS per bank tanpa QRIS BI, opsi centang `BBM Dalam Perjalanan` `1153`, Tangki 1 `RNG` & `DMLG` = `Pertamax Turbo`, `DMLG` 5 tangki BBM, tombol Cetak PDF & CSV Rekap Laporan).
  2. **Isolasi Aman Demo vs PT Asli:** Ditambahkan `webapp_gas/Demo_Config.gs` khusus untuk `DEMO`, `RNG`, dan `DMLG` (PIN latihan `1111/2222/3333/8888/9999` + harga simulasi `DEMO_DEFAULT_PRICES`). Tidak ada referensi `KJR`/`RKH`/`MLG`/PT Asli di kode Demo (`companies.KJR` → `companies.DEMO`). Lolos `node --check` (`SYNTAX_CFG=0`, `SYNTAX_CODE=0`).
  3. **`webapp_gas_prod/` (PT Asli `@3`)** sudah v1.2 terbaru & tersinkron 100% dengan ERPNext Produksi.
- **File yang Dibuat/Diubah:**
  - `webapp_gas/Demo_Config.gs` (baru)
  - `webapp_gas/Code.gs` (di-upgrade ke v1.2 Demo)
  - `webapp_gas/Index.html` (disamakan ke v1.2)
  - `webapp_gas/README_SETUP_GAS.md`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - *(Update 22:50 WIB)* `setupDemoOperatorsAndPriceSheet` dijalankan (`Harga_Aktif` terisi 6 BBM `DEMO_SEED`). Tab `Master_Operator` Spreadsheet Demo di-upgrade dari **4 kolom lama → 5 kolom v1.2** (`Locked_Abbr`: `DEMO`, `DMLG`, `RNG`; `Aktif = YA`; PIN lama tidak diubah). Live Web App Demo **`@12`** terverifikasi visual HTTP 200: judul `SPBU DEMO — Input Harian v1.2`, semua 8 tab tampil tanpa error, 5 operator aktif muncul normal.
  - Isi `Template_Harga_Awal_2027.csv` & cut-off fisik 31 Des 2026 menuju Go-Live 1 Jan 2027.

---

## 2026-12-29 22:21 WIB — Pembuatan Checklist Go-Live 1 Jan 2027 (Format RTF)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan:** Disusun panduan & checklist siap cetak A4 (`Checklist_GoLive_SPBU_1_Jan_2027.rtf`, tanpa kredensial/PIN) mencakup langkah 30–31 Des 2026, Hari-H 1 Jan 2027, finalisasi saldo awal MYOB 2–7 Jan 2027, dan rutinitas/roadmap pasca 7 Jan 2027.
- **File yang Dibuat:** `Checklist_GoLive_SPBU_1_Jan_2027.rtf`, `LOG_DISKUSI.md`.
- **Langkah Selanjutnya:** Lengkapi `Template_Harga_Awal_2027.csv`, cut-off fisik 31 Des 2026, Go-Live 1 Jan 2027, dan input saldo awal final MYOB (2–7 Jan 2027).

---

## 2026-12-29 22:15 WIB — Delta-Sync ERPNext Produksi Selesai 100% (`11331–11333`, `BBM Dalam Perjalanan`, Tangki 1 `Pertamax Turbo`)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Eksekusi (Tanpa Menyentuh Data Demo / Tanpa Menyimpan Kredensial di Repo):**
  1. **Akun COA Baru (`KJR`, `RKH`, `MLG`):** Dibuat **9 akun baru**: `11331` (Piutang QRIS Mandiri), `11332` (Piutang QRIS BRI), `11333` (Piutang QRIS BNI) di ketiga PT Asli. Akun `1153` (Persediaan BBM Dalam Perjalanan) sudah ada & terverifikasi.
  2. **Koreksi Tangki 1 `RKH` & `MLG` (0 SLE):** ERPNext v16 menolak `rename_doc` untuk `Warehouse` (`Warehouse not allowed to be renamed`). `sync_pt_asli_delta.py` diperbarui dengan fallback aman *0-SLE replace* (`DELETE` lama hanya jika `Stock Ledger Entry = 0`, lalu `POST` baru):
     - `Tangki 1 Pertamax 2 - RKH` → **`Tangki 1 Pertamax Turbo - RKH`**
     - `Tangki 1 Pertamax 2 - MLG` → **`Tangki 1 Pertamax Turbo - MLG`**
  3. **Warehouse Transit Baru:** Dibuat **`BBM Dalam Perjalanan - KJR`**, **`BBM Dalam Perjalanan - RKH`**, dan **`BBM Dalam Perjalanan - MLG`** (terhubung ke akun `1153`).
  4. **Deskripsi Item:** Diperbarui `BBM-PERTAMAX` & `BBM-PERTAMAX-TURBO` (`Tangki 1 KJR 15 KL + RKH 15 KL + MLG 24 KL`).
- **File yang Diubah:**
  - `master_data/pt_asli/sync_pt_asli_delta.py` *(ditambah fallback aman 0-SLE replace untuk ERPNext v16)*
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Isi `master_data/pt_asli/Template_Harga_Awal_2027.csv` (harga beli & jual awal 25 SKU per 1 Jan 2027) → input ke ERPNext Produksi.
  - Finalisasi saldo awal tutup buku MYOB per 31 Des 2026 (2–7 Jan 2027).

---

## 2026-12-29 22:11 WIB — Script Delta-Sync ERPNext Produksi, Perbaikan `Items_PT_Asli.csv`, & Template Harga Awal 2027
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan & Hasil:**
  1. **Perbaikan `Items_PT_Asli.csv`:** `BBM-PERTAMAX-TURBO` diperbarui `spbu_aktif` dari `KJR` → **`KJR,RKH,MLG`** dan catatan lama `RKH & MLG punya 2 tangki Pertamax` pada `BBM-PERTAMAX` dihapus agar konsisten dengan koreksi Tangki 1.
  2. **Script Delta-Sync Siap-Pakai (`master_data/pt_asli/sync_pt_asli_delta.py`):** Lolos `py_compile` & `--dry-run`. Idempoten untuk:
     - Menambah akun `11331`, `11332`, `11333`, `1153` di `KJR`, `RKH`, `MLG`.
     - Me-*rename* aman `Tangki 1` lama (`RKH` & `MLG`) → `Tangki 1 Pertamax Turbo - RKH/MLG` via `frappe.client.rename_doc` (mencegah duplikat tangki lama).
     - Membuat gudang `BBM Dalam Perjalanan - KJR/RKH/MLG` (link ke akun `1153`).
     - Memperbarui deskripsi `BBM-PERTAMAX` & `BBM-PERTAMAX-TURBO`.
     - *(Belum dieksekusi ke server karena env var `ERPNEXT_API_KEY`/`ERPNEXT_API_SECRET` tidak tersedia di sesi ini.)*
  3. **Keputusan Web Form Demo (`webapp_gas/`):** **Ditunda / tidak di-redeploy** (kode 5 tangki `MLG` sudah diperbarui di repo; `clasp list` tidak menampilkan script Demo & prioritas Go-Live adalah Produksi `@3`).
  4. **Template Harga Awal 2027 (`master_data/pt_asli/Template_Harga_Awal_2027.csv`):** 25 SKU siap diisi harga beli & jual awal per `2027-01-01` oleh User/Admin.
- **File yang Diubah/Dibuat:**
  - `master_data/pt_asli/Items_PT_Asli.csv`
  - `master_data/pt_asli/sync_pt_asli_delta.py`
  - `master_data/pt_asli/Template_Harga_Awal_2027.csv`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - User/Admin menjalankan `sync_pt_asli_delta.py --apply` (dengan env var `ERPNEXT_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET`) untuk menyinkronkan ERPNext Produksi.
  - Isi `Template_Harga_Awal_2027.csv` → input harga beli & jual awal 25 SKU per 1 Jan 2027.
  - Finalisasi saldo awal tutup buku MYOB per 31 Des 2026 (2–7 Jan 2027).

---

## 2026-12-29 22:02 WIB — Eksekusi 6 Koreksi Trial Bendahara, Deploy Web Form Produksi `@3`, & 3 SOP Bergambar RTF
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Perubahan:**
  1. **Pemisahan Kanal Non-Tunai (EDC vs QRIS) & Hapus QRIS BI:**
     - `KJR` & `RKH`: `EDC Mandiri`, `QRIS Mandiri`, `EDC BRI`, `QRIS BRI`, `MyPertamina` *(tanpa BNI, tanpa QRIS BI)*.
     - `MLG`: `EDC BNI`, `QRIS BNI`, `EDC Mandiri`, `QRIS Mandiri`, `MyPertamina` *(tanpa BRI, tanpa QRIS BI)*.
     - Ditambahkan akun `11331 - Piutang QRIS Mandiri`, `11332 - Piutang QRIS BRI`, dan `11333 - Piutang QRIS BNI` di `COA_PT_Asli_KJR.csv`, `RKH`, `MLG`.
  2. **Koreksi Tangki `MLG`, `RKH`, & Demo (`webapp_gas/`):**
     - `MLG` Tangki 1 (24 KL): `Pertamax 2` → **`Pertamax Turbo`** (`BBM-PERTAMAX-TURBO`). *(Tangki 2–5 tetap: 30 KL Bio Solar, 30 KL Pertalite, 15 KL Pertamax, 15 KL Pertamina Dex).*
     - `RKH` Tangki 1 (15 KL): `Pertamax 2` → **`Pertamax Turbo`** (`BBM-PERTAMAX-TURBO`). *(Tangki 2–4 tetap: 30 KL Pertalite, 15 KL Pertamax, 45 KL Dexlite).*
     - Ditambahkan warehouse **`BBM Dalam Perjalanan - KJR/RKH/MLG`** (akun `1153`) di `Warehouses_PT_Asli.csv` & `PT_Asli_Config.gs`.
     - **Web Form Demo (`webapp_gas/Code.gs`):** daftar tangki `MLG` dirapikan dari 7 menjadi **5 tangki BBM** yang benar.
  3. **Urutan Tab Baru (`1–8`) & Rekap Laporan (`1→5`):**
     - `1. Pembelian (BBM & Non-BBM)` (default aktif), `2. Penjualan BBM`, `3. Penjualan Oli / Non-BBM`, `4. Mutasi Kas & Bank`, `5. Biaya & Kas`, `6. Rekap Laporan` (tetap bisa diakses Bendahara; urutan isi & filter disamakan `1→5`), `7. Kelola PIN` (Admin), `8. Posting Draft` (Supervisor & Admin).
  4. **Fitur `BBM Dalam Perjalanan` di Tab 1:**
     - Default 1 kolom tanggal; ditambah kotak centang **`Tanggal DO/LO Pertamina berbeda dengan Tanggal Bongkar (lewat jam 00.00 / tertahan di jalan)?`**.
     - Jika dicentang → muncul `Tanggal Bongkar / Terima Fisik` (`>= Tanggal DO/LO`); backend `submitFuelReceipt()` mencatat `Purchase Receipt` ke `BBM Dalam Perjalanan - <ABBR>` pada tanggal DO, lalu otomatis `Stock Entry (Material Transfer)` ke `Tangki Pendam` pada tanggal bongkar.
  5. **Deploy Web Form Produksi (`@3`):** Lolos `SYNTAX_OK`, di-push & di-deploy via `clasp` ke `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz` **`@3`** (URL tetap sama).
  6. **3 Manual Book RTF Bergambar (Pas Kertas A4, embedded JPEG, tanpa PIN/token):**
     - `SOP_Panduan_Bendahara_SPBU.rtf` (491 KB)
     - `SOP_Panduan_Supervisor_SPBU.rtf` (v3.0, 484 KB)
     - `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.rtf` (973 KB)
- **File yang Diubah/Dibuat:**
  - `master_data/pt_asli/COA_PT_Asli_KJR.csv`, `COA_PT_Asli_RKH.csv`, `COA_PT_Asli_MLG.csv`, `Warehouses_PT_Asli.csv`
  - `webapp_gas_prod/PT_Asli_Config.gs`, `webapp_gas_prod/Code.gs`, `webapp_gas_prod/Index.html`
  - `webapp_gas/Code.gs`
  - `SOP_Panduan_Bendahara_SPBU.rtf`, `SOP_Panduan_Supervisor_SPBU.rtf`, `SOP_Gabungan_Bendahara_dan_Supervisor_SPBU.rtf`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya (Sebelum Go-Live 1 Jan 2027):**
  - Sinkronkan 3 perubahan master data baru ke **server ERPNext Produksi**: (a) tambah akun `11331/11332/11333` & gudang `BBM Dalam Perjalanan` (`KJR`, `RKH`, `MLG`), (b) perbarui nama/item Tangki 1 `MLG` & `RKH` → `Pertamax Turbo`.
  - *(Opsional)* Deploy ulang Web Form Demo (`webapp_gas/`) agar tampilan 5 tangki `MLG` live.
  - Admin input **harga beli & jual awal 25 SKU per 1 Jan 2027**.
  - Finalisasi tutup buku **saldo awal MYOB per 31 Des 2026** (2–7 Jan 2027).

---

## 2026-12-29 20:27 WIB — Verifikasi Web Form Produksi `@2`, Tombol CSV MYOB, `DRIVE_FOLDER_ID`, & Temuan Backup ERPNext v16
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Hasil:**
  1. **Verifikasi `Master_Operator` & Web App Produksi:**
     - Seluruh 5 slot operator (`Bendahara SPBU Kenjeran` `KJR`, `Bendahara SPBU Rangkah` `RKH`, `Bendahara SPBU Malang` `MLG`, `Supervisor`, `Admin`) terverifikasi aktif (`Aktif = YA`) dengan PIN acak 6 digit *(tidak dicatat di repo demi keamanan)*.
     - Login `Admin` di Web App Produksi berjalan normal, tidak ada *"Akses Ditolak"*, dan dropdown 3 PT Asli (`KJR`, `RKH`, `MLG`) berfungsi tanpa error.
  2. **Perbaikan & Redeploy Web Form Produksi (`@2`):**
     - Di `webapp_gas_prod/Index.html`, ditambahkan tombol **Cetak / PDF** dan **Download CSV (MYOB)** langsung di Tab 6 (`6. Rekap Laporan`).
     - Fungsi `downloadMyobCsv()` diperbaiki agar membaca `#reportOutput table` (seluruh tabel hasil rekap, format UTF-8 BOM + nama file dinamis sesuai PT & rentang tanggal).
     - Push & update deployment yang sama (`AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz` `@2`) — URL tetap sama & terverifikasi visual di browser.
  3. **Google Drive Arsip Foto Bukti (`DRIVE_FOLDER_ID`):**
     - Folder baru **`SPBU PT Asli - Arsip Foto Bukti`** dibuat di Drive `sistemspbuarjuna@gmail.com` (`1lGX-0DKpIsj8V1kT6ZDW6pDu_P7UGioC`).
     - `DRIVE_FOLDER_ID` sudah disimpan & diverifikasi permanen di Script Properties Apps Script Produksi.
  4. **Temuan Penting Auto-Backup ERPNext v16.64.1:**
     - DocType bawaan **`Google Drive` (`/app/google-drive`) tidak tersedia** pada instance ERPNext v16 ini (`404`; di menu `Integrasi -> Layanan Google` hanya ada `Google Settings`, `Google Contacts`, dan `Google Calendar`).
     - `Google Settings` masih kosong/nonaktif (`enable = 0`). Backup bawaan di Desk hanya `Unduh Cadangan` (`/desk/build/backups`), sedangkan backup terjadwal harian tetap mengandalkan **Frappe Cloud**.
     - **Rekomendasi sementara (Opsi A):** andalkan auto-backup harian Frappe Cloud + unduh cadangan mingguan/bulanan manual ke Google Drive. *(Otomasi upload off-site ke Drive dapat dibuat terpisah pasca Go-Live 1 Jan 2027).*
  5. *(Update 20:35 WIB)* Dibuat **`SOP_Panduan_Supervisor_SPBU.rtf`** (manual book khusus Supervisor siap buka di WordPad Windows: peran *Maker-Checker*, login aman tanpa PIN/token, checklist harian, **Opsi A Posting 1-Klik Tab 8**, **Opsi B Verifikasi Mendalam ERPNext**, penanganan salah `Draft` vs `Submitted`, Rekap MYOB PDF/CSV Tab 6, verifikasi usulan harga `PENDING`, backup mingguan, dan lembar tanda tangan siap cetak).
  6. *(Update 20:46 WIB)* **`SOP_Panduan_Supervisor_SPBU.rtf` di-upgrade ke v2.0 Bergambar (A4, 4 halaman, 677 KB):** menyisipkan 3 tangkapan layar asli tampilan Web Form yang ter-embed langsung di dalam `.rtf` (`\pict\jpegblip`) lengkap dengan kotak & nomor langkah (Gambar 1 Login `1→3`, Gambar 2 Tab 6 Rekap & CSV MYOB `1→4`, Gambar 3 Tab 8 Posting Draft `1→4`). Sekalian memperbaiki ID `activePt` → `globalCompany` pada `downloadMyobCsv()` di `webapp_gas_prod/Index.html`.
- **File yang Diubah:**
  - `webapp_gas_prod/Index.html`
  - `SOP_Panduan_Supervisor_SPBU.rtf`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Siapkan & input **harga beli & jual awal 25 SKU per 1 Jan 2027** oleh Admin (sebelum 1 Jan).
  - Siapkan tutup buku **saldo awal MYOB 31 Des 2026** (finalisasi 2–7 Jan 2027).
  - *(Opsional)* Uji 1 transaksi latihan / cek backup di dashboard Frappe Cloud.

---

## 2026-12-29 19:28 WIB — Impor Penuh Master Data PT Asli (`KJR`, `RKH`, `MLG`) ke ERPNext v16 & Paket Deploy Web Form Produksi
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Eksekusi:**
  1. **API Key Produksi/Impor:** Dibuat API Key baru khusus pada user `sistemspbuarjuna@gmail.com` (**System Manager**) tanpa menyentuh `email.airlangga@gmail.com`, `Administrator`, maupun key Web Form Demo. *(Catatan: key di Script Properties Demo sempat gagal `401` saat dites dari luar; tidak diubah).*
  2. **Penanganan Benturan `MLG` (ERPNext v16.64.1):** Di ERPNext v16, `abbr` bersifat *read-only* dan `replace_abbr` telah dihapus. `SPBU Malang (DEMO)` (`MLG`) memiliki `0 GL Entry` dan hanya 18 draft latihan — atas persetujuan User (Opsi A), seluruh 18 draft & `SPBU Malang (DEMO)` dihapus agar `MLG` bersih untuk `PT. DUA PUTRI AIRLANGGA`. *(Demo `DEMO` & `RNG` tetap utuh).*
  3. **Impor PT Asli Berhasil 100% (`import_pt_asli_to_erpnext.py --apply`):**
     - **3 Company:** `CV. EKA PATRA` (`KJR`), `PT. ARJUNA TRI PATRA` (`RKH`), `PT. DUA PUTRI AIRLANGGA` (`MLG`).
     - **COA:** `KJR` (+222 akun), `RKH` (+223 akun), `MLG` (+222 akun) terpasang rapi di bawah root standar ERPNext (`1139 - Piutang EDC BNI` & seluruh rekening bank riil masuk).
     - **Warehouses:** `17` Warehouse (`Gudang Non-BBM` + `14` tangki pendam lintas `KJR`/`RKH`/`MLG`).
     - **Master Items & Customer:** `Item Group` (`LPG`, `Pelumas`), `UOM` (`Botol`, `Galon`), `19` Item Non-BBM baru (+ `6` BBM = **25 SKU seragam**), `Territory` (`Indonesia`), dan Customer **`BUS SUROBOYO`**.
  4. **Perbaikan Script Impor:** Otomatis mapping root `parent_account` ke root standar ERPNext + auto-create `Item Group`, `UOM`, dan `Territory` jika belum ada (idempoten).
  5. **Paket Web Form Produksi Lengkap (`webapp_gas_prod/`):** Terpisah 100% dari Demo (`webapp_gas/`), lolos cek sintaks (`SYNTAX_OK`): `PT_Asli_Config.gs`, `Code.gs`, `Index.html` (`EDC BNI 1139`, `BUS SUROBOYO`, tombol Cetak PDF A4 & Download CSV Rekap MYOB Tab 8), `appsscript.json`, `README_SETUP_PROD.md`.
- **File yang Dibuat/Diubah:**
  - `master_data/pt_asli/import_pt_asli_to_erpnext.py`
  - `webapp_gas_prod/Code.gs`, `webapp_gas_prod/Index.html`, `webapp_gas_prod/appsscript.json`, `webapp_gas_prod/README_SETUP_PROD.md`
  - `LOG_DISKUSI.md`
  - *(Update 19:33 WIB)* **`SPBU Malang (DEMO)` (`DMLG`)** sudah dibuat ulang di ERPNext agar tetap terpisah dari `PT. DUA PUTRI AIRLANGGA` (`MLG`).
  - *(Update 19:33 WIB)* **Google Sheet & Apps Script Produksi sudah dibuat & DEPLOYED v1 via `clasp`:**
    - Spreadsheet: `SPBU PT Asli - Log Produksi` (`1Fyiq0OJNXvTYCgtOI0jtIJV_hegzfpYrI8YWoA2IIJM`)
    - Apps Script: `SPBU PT Asli - Web Form Produksi` (`1lYYPDZICggNi1sNCI4k2REQKdV6n5y1BJDNJfFjZ8YvC0oEIqAGdVFk7`)
    - File terunggah via `clasp push --force`: `appsscript.json`, `PT_Asli_Config.gs`, `Code.gs`, `Index.html`.
    - **Deployment v1 (`@1`):** `AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz`
    - **Live Web App URL:** `https://script.google.com/macros/s/AKfycbzrJaQuQlhaUtM6yYKIebXlNwWp7fPvuz-h_ZIDJ9zi5YHCdn_4UGEa0wzPM2U43pAz/exec`
    - Script Properties sudah diisi (`ERPNEXT_URL`, `ERPNEXT_API_KEY` & `ERPNEXT_API_SECRET` milik `sistemspbuarjuna@gmail.com`, `ENABLE_MYOB_REKAP = true`, `ENV = PRODUCTION`).
- **Langkah Selanjutnya:**
  - Klik **Run** fungsi **`setupSheetsAndProperties`** sekali di editor Apps Script (izinkan akses Sheets/Drive) untuk membuat seluruh tab log, 5 slot operator PIN acak 6 digit, dan `DEVICE_TOKEN`.
  - Admin input harga jual & harga beli awal 25 SKU per **1 Jan 2027**.
  - Admin input harga jual & harga beli awal 25 SKU per **1 Jan 2027**.
  - *(Opsional)* Buat ulang `SPBU Malang (DEMO)` dengan singkatan `DMLG` jika masih diperlukan untuk latihan operator.

---

## 2026-12-29 10:08 WIB — Finalisasi Audit Data & Pembuatan Paket Master Data PT Asli (`KJR`, `RKH`, `MLG`) + Config Web Form Produksi
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Keputusan yang Dikunci:**
  1. **Badan Usaha & Tangki:** `KJR` = `CV. EKA PATRA` (5 tangki = **105 KL**), `RKH` = `PT. ARJUNA TRI PATRA` (4 tangki = **105 KL**), `MLG` = `PT. DUA PUTRI AIRLANGGA` (5 tangki = **114 KL**). Ketiganya **Non-PKP**.
  2. **Bank & Kanal Non-Tunai:** `RKH` No. 3 (`1400017927089`) terkoreksi ke **Bank Mandiri (MyPertamina)**. Ditambahkan **`1139 - Piutang EDC BNI - Belum Settlement`**. Kanal Tab 1 & Settlement dipisah: `QRIS`, `EDC Mandiri`, `EDC BRI`, `EDC BNI`, `MyPertamina`, dengan mapping ketat ke rekening penampung masing-masing.
  3. **Pelanggan Kontrak (`1131`):** `BUS SUROBOYO` di **`KJR` & `RKH`** (`MLG` kosong).
  4. **SKU Seragam & Mapping MYOB:** COA cukup per kategori (`4201/5201/1152` Pelumas, `4202/5202/1152` LPG); pembeda varian memakai **`Item Code` terpusat** (**25 SKU:** 6 BBM + 17 Pelumas + 2 LPG `5,5 Kg` & `12 Kg`). `2-83`/`2-91` digabung (`OLI-FASTRON-TECHNO-1L`), `2-84`/`2-81` digabung (`OLI-ENDURO-4T-1L`), `2-82` dipisah (`OLI-ENDURO-4T-RACING-1L`). Kode MYOB lama disimpan di catatan referensi.
  5. **User & Workflow Harga:** 5 slot login (`Bendahara KJR`, `Bendahara RKH`, `Bendahara MLG`, `Supervisor`, `Admin`) dengan **PIN acak 6 digit + `DEVICE_TOKEN`**. Harga awal diinput **Admin** setelah PT Asli aktif; perubahan harga lanjutan diajukan **Bendahara** (tanggal efektif, status `PENDING`) → diverifikasi **Supervisor**.
- **File yang Dibuat (Web Form Demo v11 & ERPNext Demo tidak diubah):**
  - `master_data/pt_asli/`: `Companies_PT_Asli.csv`, `Bank_Accounts_PT_Asli.csv`, `COA_PT_Asli_KJR.csv`, `COA_PT_Asli_RKH.csv`, `COA_PT_Asli_MLG.csv`, `Warehouses_PT_Asli.csv`, `Items_PT_Asli.csv`, `Customers_PT_Asli.csv`, `MAPPING_MYOB_Ke_ERPNext_PT_Asli.rtf`, `import_pt_asli_to_erpnext.py` *(lolos `--dry-run`)*.
  - `webapp_gas_prod/PT_Asli_Config.gs` *(terpisah dari Demo, `ENABLE_MYOB_REKAP = true`, `SYNTAX_OK`)*.
- **Langkah Selanjutnya:**
  - Eksekusi `import_pt_asli_to_erpnext.py --apply` menggunakan env var `ERPNEXT_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET` (termasuk pengecekan aman singkatan Demo `MLG` → `DMLG` sebelum Company `PT. DUA PUTRI AIRLANGGA` dibuat).
  - Deploy Google Sheet & Apps Script Web Form Produksi baru menggunakan `webapp_gas_prod/PT_Asli_Config.gs`.
  - Admin menginput harga jual awal BBM, Pelumas, dan LPG per 1 Jan 2027.

---

## 2026-12-29 07:06 WIB — Keputusan Arsitektur Jangka Panjang (Portal Pemilik MYOB, Konversi Dexlite→Pertamina Dex, & Transisi CV→PT)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity *(mode diskusi — belum mengubah kode aplikasi/ERPNext)*
- **Keputusan Desain yang Dikunci (Dibangun *Future-Proof* dari Awal):**
  1. **Web Portal Pemeriksa / Pemilik (Terpisah, *Read-Only*, Nuansa MYOB):**
     - Pemilik/pemeriksa akuntansi tidak perlu membuka ERPNext langsung. Akan dibuatkan deployment terpisah (*read-only*, PIN + kontrol akses) yang menarik angka jadi langsung dari *report engine*/`GL Entry` ERPNext (tidak hitung ulang manual).
     - Dibangun paralel mulai awal Januari 2027 setelah contoh tampilan & laporan MYOB dikirim (tidak menahan Go-Live 1 Jan).
  2. **Antisipasi Konversi Tangki (`Dexlite` → `Pertamina Dex`):**
     - Dilarang *rename* item/warehouse lama. Konversi memakai: *stop* jual & *dipping* akhir → penyesuaian *dead stock* (Berita Acara + foto) → *disable* warehouse lama saat stok `0 L` → buat warehouse baru (`Tangki 5 Pertamina Dex - <ABBR>`) → `Purchase Receipt` perdana ke akun `4106/5106/7106`.
     - Konfigurasi tangki & produk Web Form PT Asli dirancang mendukung flag **`aktif` + tanggal efektif** sejak awal.
  3. **Antisipasi Perubahan Badan Usaha (`CV` → `PT`):**
     - Dilarang *rename* Company `CV` menjadi `PT` (NPWP & subjek pajak berbeda menurut SAK/UU KUP/Coretax).
     - Alur resmi Multi-Company: buat Company `PT` baru (`abbr` baru) → *copy* master data bersih → tutup buku & *stock opname* `CV` per tanggal *cut-off* (+ akta pengalihan & konsultasi pajak) → input saldo awal `PT` → *freeze* & arsipkan `CV` (*read-only* 10 tahun) → alihkan target `COMPANY_CATALOG` Web Form ke `PT` baru.
- **File yang Diubah:**
  - `LOG_DISKUSI.md` *(kode aplikasi & ERPNext belum diubah)*
- **Langkah Selanjutnya:**
  - Menunggu data master **PT Asli** (`KJR`, `RKH`, `MLG`) + contoh tampilan/laporan MYOB untuk Portal Pemilik.

---

## 2026-12-26 22:36 WIB — Keputusan Rekap Harian Siap Entry MYOB (Opsi A: Layar + Cetak PDF/CSV)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Selama masa paralel run (MYOB masih berjalan berdampingan dengan ERPNext), **Supervisor ERP = orang yang sama dengan peng-entry MYOB**.
  - Diputuskan memakai **Opsi A**: **Rekap Harian Siap Entry MYOB** langsung di **Tab 8** (filter tanggal `DD/MM/YYYY` & SPBU, status `POSTED` vs `DRAFT`, total kontrol, tombol **Cetak / Simpan PDF** A4, dan **Download CSV**) — **tanpa** kirim email otomatis per transaksi maupun email ke diri sendiri.
  - Tidak perlu diterapkan mendadak di Demo sekarang (ditambahkan jika ada revisi Demo berikutnya), tetapi **wajib dimasukkan saat setup Web Form produksi PT Asli (`KJR`, `RKH`, `MLG`)** dengan *feature flag* `ENABLE_MYOB_REKAP`.
  - Dibuatkan file contoh format **`Contoh_Rekap_Harian_MYOB.docx`** (A4 landscape siap cetak/diskusi dengan Supervisor).
- **File yang Diubah:**
  - `Contoh_Rekap_Harian_MYOB.docx`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Menunggu data master **PT Asli** (`KJR`, `RKH`, `MLG`) untuk setup produksi mulai **27 Des 2026** menuju Go-Live **1 Jan 2027**.

---

## 2026-12-26 20:48 WIB — Revisi Demo Menuju Version 11 (DD/MM/YYYY, EDC Mandiri & BRI, Alur Final LPG/Pelumas) & Catatan Modul Tera Tahap 2
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  1. **Tera / Uji Takar Dispenser (Masuk Tahap 2):**
     - Seluruh BBM tera kembali ke tangki pendam — **tidak boleh** dicatat sebagai Penjualan Non-Tunai/Piutang.
     - Tahap 1/Go-Live 1 Jan: belum masuk form karena laporan manual sudah dipotong tera (liter bersih).
     - Tahap 2: dibuat **Modul Pencatatan Tera** (liter pengambilan + hasil uji takar per dispenser + foto/pengawas) yang tersinkronisasi dengan totalisator penjualan sebagai kontrol anti-manipulasi & arsip audit metrologi.
  2. **Alur Final Pembelian Non-BBM (Pelumas & LPG — tanpa menunggu foto LPG):**
     - Pesan (WA/telepon) $\rightarrow$ **Barang Datang** (`Purchase Receipt`, UoM `DOS × Isi`) $\rightarrow$ **Bayar Non-Tunai** (`Payment Entry`, cadangan Kas/Brankas) $\rightarrow$ **Terima Kuitansi / Invoice / Faktur Final** (`Purchase Invoice` Non-PKP, `update_stock: 0`, PPN melekat ke HPP).
  3. **Koreksi Lapangan SPBU Rangkah & Semua SPBU:**
     - **Format Tanggal `DD/MM/YYYY`** di seluruh tab input, pop-up konfirmasi, rekap laporan, daftar SO, dan Posting Draft.
     - **Tangki Pertamax `RNG`:** Hasil cek `Code.gs` menunjukkan `RNG` sudah hanya **1 tangki Pertamax** (`Tangki 3 Pertamax - RNG`; hanya `MLG` yang 2 tangki).
     - **EDC Bank Rangkah & Kenjeran:** Dipisah menjadi **`EDC Mandiri` (`1137`)** dan **`EDC BRI` (`1138`)**.
     - **Singkatan Resmi PT Asli:** Kenjeran = `KJR`, Rangkah = `RKH`, Malang = `MLG` (tidak ditimpa ke Demo agar histori latihan aman).
- **Implementasi Teknis yang Dikerjakan (Menuju Version 11):**
  - `master_data/COA_SPBU_Demo.csv`: tambah `1137 - Piutang EDC Mandiri - Belum Settlement` & `1138 - Piutang EDC BRI - Belum Settlement`.
  - `webapp_gas/Code.gs`: pisahkan `edcMandiriRp` (`1137`) & `edcBriRp` (`1138`) di `submitShiftSale()` + tambah `submitNonBbmPurchase()` (3 mode Non-BBM: `barang_datang`, `bayar`, `invoice`).
  - `webapp_gas/Index.html`: ubah 7 input tanggal & seluruh tampilan tanggal menjadi **`DD/MM/YYYY`** (dengan auto-slash), pisahkan kolom `EDC Mandiri` & `EDC BRI` di Tab 1 & Settlement Tab 4, serta tambah 3 mode Non-BBM di Tab 3.
  - *(Update 20:49 WIB)* Koreksi satuan **LPG / Bright Gas**: di Tab 3 mode `barang_datang`, satuan LPG memakai **`Botol`** langsung (bukan `DOS` × `Isi per DOS`; kolom `Isi per DOS` otomatis disembunyikan untuk LPG).
  - *(Update 20:51 WIB)* Pecah SKU **LPG** menjadi 3 ukuran botol: **`NBBM-LPG-3KG` (3 kg)**, **`NBBM-LPG-5KG` (5 kg)**, dan **`NBBM-LPG-12KG` (12 kg)** di `Code.gs`, `Index.html`, dan `Items_SPBU_Demo.csv`.
  - **Verifikasi:** `SYNTAX_OK` (`node` `vm.Script`).
- **Yang Masih Menunggu:**
  - *(Update 21:02 WIB)* **10/10 master data ERPNext Demo selesai dibuat & terverifikasi:** 6 akun (`1137 - Piutang EDC Mandiri` & `1138 - Piutang EDC BRI` di `DEMO`, `MLG`, `RNG`), Supplier `Supplier Non-BBM`, dan 3 item LPG (`NBBM-LPG-3KG`, `NBBM-LPG-5KG`, `NBBM-LPG-12KG`).
  - *(Update 21:16 WIB)* **Web Form Version 11 Live & Terdeploy** di Google Apps Script (URL tetap: `https://script.google.com/macros/s/AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC/exec`). **Modul Pencatatan Tera & Uji Takar Dispenser** sudah dicatat ke **Tahap 2** di `PROJECT_ROADMAP.md`.
  - Data master **PT Asli** (`KJR`, `RKH`, `MLG`) untuk setup mulai **27 Des 2026** menuju Go-Live **1 Jan 2027**.
- **File yang Diubah:**
  - `master_data/COA_SPBU_Demo.csv`
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`

---

## 2026-12-23 19:02 WIB — Implementasi Pelunasan Otomatis SO Saat Posting PR & Catatan Alur LPG
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan:**
  - User mengonfirmasi bahwa alur pembelian **LPG sama dengan Pelumas**: pesan $\rightarrow$ barang datang (`Purchase Receipt`) $\rightarrow$ salinan invoice (`Purchase Invoice`, Non-PKP) $\rightarrow$ bayar (`Payment Entry`) $\rightarrow$ terima kuitansi & faktur.
  - Menambahkan `autoSettlePurchaseReceiptSO()` di `webapp_gas/Code.gs`: saat Supervisor melakukan **1-Klik Posting** atas `Purchase Receipt` BBM Pertamina, sistem memastikan `Payment Entry` di-submit lebih dulu lalu otomatis membuat & men-submit `Purchase Invoice` yang memotong uang muka SO (`Payment Entry`) terkait.
  - Menunggu foto dokumen LPG & daftar SKU Pelumas/LPG untuk sekalian ditambahkan dan di-deploy sebagai **Version 11** (bersama update master PT Asli).
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`

---

## 2026-12-23 18:55 WIB — Catatan Singkatan Resmi SPBU (Untuk Setup / Perubahan Berikutnya)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity *(catatan saja, belum diterapkan ke kode/ERPNext)*
- **Catatan:**
  - Singkatan resmi SPBU yang akan dipakai pada perubahan/setup berikutnya (PT Asli):
    - **Kenjeran:** `KJR`
    - **Rangkah:** `RKH`
    - **Malang:** `MLG`
- **File yang Diubah:**
  - `LOG_DISKUSI.md`

---

## 2026-12-23 18:32 WIB — Audit Dataset Lanjutan, Keputusan Akuntansi Non-Tunai/Non-PKP/Pinjaman Pemilik, & Implementasi Menuju Version 10
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Audit & Keputusan Final:**
  1. **Audit Read-Only ERPNext (5 Dataset Lanjutan per 23 Des 2026):**
     - `RNG` paling aktif (`23` SINV, `22` PE, `107` JE s/d `23 Des`, termasuk 14 entri lanjutan 22–23 Des), tetapi `0` Purchase Receipt. `DEMO` (`24` SINV s/d 19 Des, 3 Draft identik tgl 2 Des) & `MLG` (`01 Des`) belum ada entri baru pasca-21 Des.
     - Seluruh dokumen `MLG` & `RNG` masih `Draft` sehingga saldo `Bin` di kedua SPBU masih `0`.
  2. **Konfirmasi Final Aturan Akuntansi & Pajak dari User:**
     - **HPP BBM:** PPN & PBBKB melekat ke HPP (`Total Bayar - PPh 22`).
     - **Status PKP:** **Non-PKP** (seluruh PPN Masukan Non-BBM melekat ke HPP/biaya, tidak dikreditkan ke `1161`, dan tidak memungut PPN Keluaran).
     - **Pelumas Tahap 1:** Dicatat **per SKU** (per varian produk) dengan *UoM Conversion* `DOS` $\rightarrow$ `Botol/Galon`.
     - **Foto Dokumen LPG:** Menyusul besok.
  3. **Keputusan Penjualan Non-Tunai & Pinjaman Modal Temporer Pemilik:**
     - **Non-Tunai 4 Kanal di Penjualan BBM:** `QRIS BI` (`1133`), `Kartu Kredit` (`1132`), `EDC MyPertamina` (`1136`), dan `Langganan / Piutang Usaha` (`1131`, misal `Bus Surabaya`) dapat diinput dalam 1 form shift (sisa otomatis Tunai ke `1111 - Brankas`). Settlement EDC/QRIS mendukung potongan MDR (`6402/6403`), dan pelunasan langganan memakai `Payment Entry Receive`.
     - **Pinjaman Modal Temporer Pemilik:** Dicatat di akun baru **`2180 - Hutang Kepada Pemilik / Pemegang Saham`** (bukan Modal Disetor/Pendapatan). Bendahara mengentri sebagai `Draft` + wajib foto bukti transfer; **Admin/Supervisor** memverifikasi & mem-posting (terutama saat pengembalian ke pemilik).
- **Implementasi Teknis yang Dikerjakan:**
  - **ERPNext (`sistem-spbu-arjuna.j.frappe.cloud`):** Menambahkan 6 akun baru (`1136 - Piutang EDC MyPertamina - Belum Settlement` & `2180 - Hutang Kepada Pemilik / Pemegang Saham` di `DEMO`, `MLG`, `RNG`) dan Customer `Bus Surabaya`.
  - **`master_data/COA_SPBU_Demo.csv`:** Menambahkan akun `1136` dan `2180`.
  - **`webapp_gas/Code.gs` & `webapp_gas/Index.html` (Siap Deploy Version 10):**
    - Tab 1: Blok Rincian Non-Tunai 4 kanal + reklasifikasi otomatis `Journal Entry` untuk penjualan campuran.
    - Tab 3: Dropdown **Pilih No. SO Terbuka** di mode Bongkar (*auto-fill* liter & harga beli, tetap bisa diedit).
    - Tab 4: Tambah 4 preset baru (`Settlement QRIS / EDC` + potongan MDR, `Pelunasan Langganan`, `Pinjaman Masuk Pemilik`, `Pengembalian ke Pemilik`).
    - Tab 8 (`8. Posting Draft`): Menu khusus **Supervisor & Admin** untuk melihat dokumen `Draft` ERPNext dan melakukan **1-Klik Posting Masal**.
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `master_data/COA_SPBU_Demo.csv`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - *(Update 18:53 WIB)* **Web Form Version 10 Live & Terdeploy** di Google Apps Script (URL tetap: `https://script.google.com/macros/s/AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC/exec`).
  - Menunggu foto dokumen LPG & data master **PT Asli** untuk setup produksi menjelang **1 Jan 2027**.

---

## 2026-12-23 08:45 WIB — Catatan Modul Admin Konversi Tangki & Penanganan Dead Stock (Tahap Lanjutan)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - User menanyakan kemungkinan modul Admin untuk mengganti fungsi/produk tangki (misal Pertamax 2 $\rightarrow$ Pertamax Turbo) dan memastikan akuntansinya ikut menyesuaikan.
  - Disepakati masuk ke **Tahap Lanjutan / Akhir (`PROJECT_ROADMAP.md`)** (tidak mendesak sebelum Go-Live 1 Jan 2027).
  - **Catatan Realitas Lapangan (*Dead Stock*):** Saldo tangki tidak mungkin `0 Liter` murni lewat penjualan karena selalu ada *dead stock* di dasar tangki. Maka modul konversi tangki nantinya wajib menyediakan **penyesuaian *dead stock*** (hapus buku/susut kuras tangki atau transfer sisa) sebelum produk baru diisi agar akun Penjualan/HPP/PPh 22 produk baru tetap bersih dan histori lama utuh.
- **File yang Diubah:**
  - `PROJECT_ROADMAP.md`
  - `LOG_DISKUSI.md`

---

## 2026-12-23 08:40 WIB — Audit 5 Dataset Latihan & Implementasi 5 Koreksi Web Form (Menuju Version 9) + Master ERPNext
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Audit & Koreksi:**
  - **Audit Read-Only ERPNext (5 Dataset Awal):** Rangkah (`RNG`) paling lengkap (`21` Sales Invoice, `20` Payment Entry, `97` Journal Entry, s/d `20–21 Des`), Kenjeran (`DEMO`) `24` Sales Invoice (`05–07 Des`), Malang (`MLG`) `3` Sales Invoice + `2` Purchase Receipt (`01 Des`). Seluruh dokumen masih berstatus `Draft`.
  - **5 Perbaikan yang Disetujui & Diterapkan (`webapp_gas/Code.gs`, `webapp_gas/Index.html`, & ERPNext):**
    1. **2 Angka di Belakang Koma di Semua Input & Tampilan:** Menambahkan `step="0.01"` pada `tNominal`, `eNominal`, `rHargaBeli`, `sPrice_*`, `rBuy_*`, mengganti `Math.round()` menjadi `round2()` pada Bongkar, Mutasi Kas/Bank, dan Biaya di `Code.gs` & `Index.html`, serta menampilkan `fmtRp()` (2 desimal) pada pop-up konfirmasi & notifikasi sukses.
    2. **2 Tangki Pertamax Khusus Malang (`MLG`) Saja:** Membuat Warehouse baru **`Tangki 7 Pertamax 2 - MLG`** di `SPBU Malang (DEMO)` (Account `1151 - Persediaan BBM - MLG`). Di `Code.gs` & `Index.html`, `MLG` kini memiliki 2 baris Pertamax di Penjualan BBM (`Pertamax (Tangki 1)` & `Pertamax (Tangki 2)`) dan 2 opsi tangki Pertamax saat Bongkar, sedangkan `RNG` dan `DEMO` tetap 1 tangki Pertamax.
    3. **Pembelian Menggunakan `No. SO` (Bukan `No. LO`):** Mengubah label tab, dropdown proses, placeholder, ringkasan, dan parameter `noSo` menjadi berbasis **`Nomor SO`** di seluruh SPBU.
    4. **Bank Mandiri Tersedia di Semua SPBU & Hapus Bank Bukopin:** Menambahkan akun **`11206 - Bank Mandiri - MLG`** dan **`11201 - Bank Mandiri - DEMO`** di ERPNext (`Account Type: Bank`) serta mendaftarkannya ke `COMPANY_CATALOG` di `Code.gs` (`RNG` sudah memiliki 4 akun Bank Mandiri). Menghapus permanen akun Bank Bukopin (`11201 - Bank Bukopin - MLG` & `11205 - Bank Bukopin CV Tri Patra - RNG`) di ERPNext dan `Code.gs`.
    5. **PPh 22 Global Otomatis Dibagi per Jenis BBM:** Mengganti input PPh 22 per baris menjadi **1 input `rPphTotal`** (sesuai struk bank), lalu `Code.gs` otomatis memecahnya secara proporsional ke akun `7101–7106 - PPh 22 Final - <BBM>` dengan total debit persis sama dengan total struk bank.
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`
  - *(ERPNext `sistem-spbu-arjuna.j.frappe.cloud`: tambah `11206 - Bank Mandiri - MLG`, `11201 - Bank Mandiri - DEMO`, `Tangki 7 Pertamax 2 - MLG`)*
- **Langkah Selanjutnya:**
  - User menempelkan `Code.gs` & `Index.html` terbaru ke Google Apps Script dan **Deploy Version 9** agar bendahara dapat melanjutkan uji coba **5 dataset berikutnya**.

---

## 2026-12-21 18:20 WIB — Bedah Dokumen Lapangan (BBM MS2/Kopra, BNI H2H Multi-SO, 2 Tangki Pertamax Malang, & Alur Pelumas)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity *(sesi diskusi & pencatatan tanpa mengubah aplikasi)*
- **Ringkasan Diskusi & Keputusan:**
  1. **Alur Pemesanan & Pembayaran BBM Normal (MS2 + Mandiri Kopra + Setor Tunai + Surat Pengantar):**
     - **Koreksi Kritis:** Bukti **Setor Tunai** (`Rp 112.510.000`, `10:57 WIB`) adalah setoran penjualan dari `1111 - Brankas` ke Giro Mandiri (masuk menu **Setoran ke Bank**), terpisah dari **Mandiri Kopra Bill Payment** (`Rp 77.292.414`, `11:38 WIB`) yang merupakan pembayaran SO ke `MyPertamina B2B` (masuk menu **Tebus SO**).
     - **Celah Kontrol `No. SO` vs `Kode Booking`:** Bukti bayar Mandiri Kopra hanya mencantumkan `Kode Booking` (`8918800005772880`), sedangkan `No. SO` (`4064789498`) hanya ada di **Detail Transaksi MS2** dan **Surat Pengantar Pengiriman** (`No. LO`). Form Tebus SO wajib mencatat `No. SO` + `Kode Booking` (opsional untuk BNI H2H) serta mengarsipkan pasangan foto MS2 + Bukti Bank.
     - **Mekanisme Bongkar Tahap 1 Disepakati:** Operator **tidak mengetik manual `No. SO` maupun angka liter dari nol**. Dropdown menampilkan daftar SO yang masih terbuka (`Belum Datang`), klik pilih SO langsung *auto-fill* jumlah liter pesanan (tetap bisa diedit untuk kasus bagi tangki/parsial/susut) + upload foto Surat Pengantar (`No. LO` opsional di Tahap 1; AI pembaca foto menyusul di Tahap 3).
  2. **Pola Normal Multi-Item & Multi-Trip per 1 Nomor SO (MS2 & BNI H2H Cash & Carry):**
     - Terkonfirmasi bahwa **1 `No. SO` berisi multi-jenis BBM & multi-trip (menghasilkan banyak lembar `No. LO` berbeda)** adalah **kondisi normal yang selalu terjadi** (bukan anomali), contoh: `SO 4064806303` berisi `16.000 L Pertalite` (2 trip/2 LO) + `8.000 L Pertamax` (1 trip/1 LO) dengan 1 total bayar `Rp 277.339.828` & 1 total PPh 22 `Rp 619.828`.
     - **Desain Wajib:** Form Tebus SO mendukung **multi-baris BBM dalam 1 No. SO** (dengan pembagian proporsional jika PPh 22 tercetak 1 angka total), dan pelunasan saat bongkar wajib melacak **sisa liter per item dalam SO** secara bertahap (SO baru berstatus Lunas jika seluruh trip/LO selesai bongkar).
  3. **2 Tangki Pertamax SPBU Malang:**
     - Karena dispenser dan laporan penjualan Pertamax Malang sudah terpisah antara Tangki 1 dan Tangki 2, diputuskan **wajib masuk sejak Tahap 1 (setup PT Asli sebelum 1 Jan 2027)**: 2 `Warehouse` terpisah beserta saldo awal masing-masing, serta pilihan Tangki 1/2 di form Penjualan & Bongkar BBM.
  4. **Alur Pembelian Pelumas (`CV. EKA PATRA` — `PT. INDRAYASA LUBE PERKASA`):**
     - Barang datang (`07 Sep`, **Surat Jalan** dalam satuan `DOS` tanpa harga) $\rightarrow$ Bayar tempo via **Setor Tunai** dari Brankas/Kas (`15 Sep`, `Rp 16.039.156`) $\rightarrow$ Baru terima **Invoice** & **Faktur Pajak Coretax** (`DPP Nilai Lain 11/12`, `PPN Rp 1.589.466`).
     - **Kebutuhan Desain:** Gunakan `Purchase Receipt` saat barang datang agar stok langsung tersedia (mencegah stok minus sebelum Invoice diterima), dukung **UoM Conversion** (`DOS` $\rightarrow$ `Botol/Pcs`), dan izinkan pelunasan `Payment Entry` dari **`1111 - Brankas` / `1114 - Kas Non-BBM`**.
- **Hal yang Masih Menunggu Konfirmasi / Bahan dari User:**
  - Kepastian pencatatan **HPP BBM** (misal Pertalite `Rp 9.640/L` = `Total Bayar - PPh 22`, di mana PPN & PBBKB melekat ke HPP).
  - Status **PKP & pengkreditan PPN Masukan (`1161`)** untuk Pelumas/LPG, serta apakah stok Pelumas Tahap 1 dicatat **per SKU/varian** atau **global**.
  - Contoh foto dokumen **LPG** (menyusul), hasil audit latihan entry **3 bendahara (`DEMO`, `MLG`, `RNG`)** (~2 hari lagi), dan data master **PT Asli**.
- **File yang Diubah:**
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Menunggu foto dokumen LPG, hasil latihan bendahara (~2 hari), dan data master PT Asli sebelum mulai implementasi penyesuaian ke Web Form & ERPNext.

---

## 2026-12-21 17:22 WIB — Klarifikasi Alur Tanggal H+1 Bendahara & Tambahan Rencana Pasca Go-Live
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Mengonfirmasi alur tanggal kerja bendahara pagi hari (contoh kasus 6 Des): **Penjualan BBM** kemarin dicatat pada tanggal terjadinya (`5 Des`, masuk `1111 - Brankas`), sedangkan **Setoran ke Bank** & **Tebus SO** yang dibayar pagi ini dicatat pada tanggal hari ini (`6 Des`, sesuai slip bank) agar saldo Bank 100% cocok dengan rekening koran.
  - Mengevaluasi perbandingan fitur `spbudigital.com` vs sistem kita (ERPNext + Web Form + AI). Menyepakati **3 fitur operasional tambahan** yang dimasukkan ke `PROJECT_ROADMAP.md` untuk dikerjakan **pasca Go-Live Tahap 1** (agen wajib mengingatkan Owner saat waktunya tiba):
    1. Dashboard Grafik Tren *Loses* (Susut) Harian/Bulanan per tangki & BBM.
    2. Manajemen Aset & Jadwal *Maintenance* / Tera Metrologi (`Asset` ERPNext + reminder Telegram).
    3. Checklist Kegiatan Lapangan & Lapor Insiden Pengawas.
  - *(Absensi GPS & Payroll belum dimasukkan agar fokus tim tidak terpecah sebelum Go-Live 1 Jan 2027).*
- **File yang Diubah:**
  - `PROJECT_ROADMAP.md`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Menunggu hasil latihan entry ketiga bendahara (`DEMO`, `MLG`, `RNG`), contoh foto bukti bayar SO / struk pengantar / slip setor, serta data master **PT Asli**.

---

## 2026-12-20 21:18 WIB — Evaluasi Prosedur Pembelian BBM (SO), Setoran Bank & Perbaikan Arsitektur Menuju PT Asli
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Latihan entry ketiga bendahara (`DEMO`, `MLG`, `RNG`) dijadwalkan mulai besok (**21 Des 2026**), sementara data master PT Asli (daftar PT, rekening bank, tangki) sedang disiapkan.
  - Menyepakati definisi operasional **SO/DO Gantung** (pengiriman lewat dari jadwal normal H+1 s/d H+3 / *DO Mati*) dan alur akuntansi pemesanan-penerimaan BBM: bukti bayar bank + **No. SO** dicatat sebagai Uang Muka Pembelian / Piutang ke Pertamina, lalu lunas menjadi Persediaan Tangki saat struk pengantar SO tiba.
  - Menambahkan aturan permanen **Gaya Diskusi & Evaluasi Teknis** di `GEMINI.md` (agen wajib bersikap kritis, menyampaikan ketidaksetujuan beserta alasan, dan menawarkan solusi alternatif).
  - Menyepakati 4 perbaikan penting sebelum Go-Live **PT Asli (1 Jan 2027)**:
    1. Pelunasan otomatis Uang Muka SO saat Bongkar di balik layar (Web Form tinggal pilih No. SO yang belum datang, sistem ERPNext membuat `Purchase Receipt`/`Purchase Invoice` pemotong `Payment Entry` SO).
    2. Saldo Bank dikunci melalui foto bukti setor harian **plus** rekonsiliasi mutasi rekening koran (`.csv`/`.xlsx`) di ERPNext.
    3. Fitur **1-Klik Posting / Sah-kan Masal** di Web Form khusus Supervisor/Admin untuk mem-posting dokumen `Draft` ke Buku Besar ERPNext.
    4. Pengamanan produksi PT Asli menggunakan **PIN acak 6 digit + Device Token** browser SPBU.
  - **Desain Pembelian Pelumas & LPG (Non-BBM) Disepakati:**
    - Alur ringkas: pesan via WA (tanpa jurnal) $\rightarrow$ **Barang datang + DO + Tagihan** (`Purchase Invoice` `update_stock = 1` ke `2112 - Hutang Usaha - Supplier Non-BBM`) $\rightarrow$ **Bayar tempo + Kuitansi** (`Payment Entry`).
    - UI Web Form digabung ringkas di tab Pembelian (tanpa menambah banyak tab baru).
    - **Pengingat Wajib:** Saat mulai membangun/implementasi modul pembelian Pelumas & LPG, agen **wajib menanyakan kepastian status PKP & PPN Masukan (`1161`)** kepada User terlebih dahulu.
- **File yang Diubah:**
  - `GEMINI.md`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - User mengirimkan contoh foto bukti pembayaran bank (SO), struk pengantar barang datang, dan bukti penyetoran bank untuk pemetaan presisi.
  - Evaluasi hasil latihan entry ketiga bendahara (mulai 21 Des 2026) dan input master data **PT Asli**.

---

## 2026-12-20 01:36 WIB — Tambah Menu Kelola PIN Khusus Admin (`7. Kelola PIN`)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menambahkan otoritas khusus **`Admin`** (`Admin Pembukuan`) pada `webapp_gas/Code.gs` (`requireAdminAuth`, `getOperatorPinsForAdmin`, `updateOperatorPinByAdmin`) dan tab **`7. Kelola PIN`** pada `webapp_gas/Index.html`.
  - Tab `7. Kelola PIN` hanya tampil saat petugas ber-role `Admin` dipilih, dan backend memvalidasi ulang bahwa hanya `Admin` yang dapat melihat, mengaktifkan/menonaktifkan, maupun mengubah PIN seluruh Bendahara / Pengawas / Operator (4–8 digit angka).
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - *(Update 01:40 WIB)* **Web Form Version 8 Live & Terverifikasi:** Tab `7. Kelola PIN` tersembunyi untuk Bendahara & Supervisor, tampil eksklusif untuk `Admin Pembukuan` (`9999`), dan `getOperatorPinsForAdmin` (`Completed`) menampilkan seluruh daftar petugas & PIN dengan lengkap.
  - Latihan entry ketiga bendahara (`?pt=DEMO`, `?pt=MLG`, `?pt=RNG`) dan persiapan setup **PT Asli** (target Go-Live 1 Jan 2027).

---

## 2026-12-20 01:18 WIB — Setup 3 SPBU Demo (Kenjeran, Malang, Rangkah) & Web Form Terpusat Multi-SPBU
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menyiapkan **3 Company Demo terpisah** di `https://sistem-spbu-arjuna.j.frappe.cloud`:
    1. **`SPBU Kenjeran (DEMO)`** *(hasil rename dari `SPBU Demo`, abbr `DEMO`)* — Bendahara: `Bendahara SPBU Kenjeran (DEMO)` (PIN `1111`).
    2. **`SPBU Malang (DEMO)`** *(abbr `MLG`, kloning COA standar SPBU + 5 akun Bank khusus Malang: Bukopin, BCA Kas Kecil, BCA, BNI, BRI + 6 Tangki & Gudang Non-BBM)* — Bendahara: `Bendahara SPBU Malang (DEMO)` (PIN `2222`).
    3. **`SPBU Rangkah (DEMO)`** *(abbr `RNG`, kloning COA standar SPBU + 8 akun Bank khusus Rangkah: BCA Oli, BCA Kas Kecil, Mandiri Oli, Mandiri K, Bukopin CV Tri Patra, Mandiri CV Tri Patra, Mandiri PT Arjuna Tri Patra, BRI KEU + 6 Tangki & Gudang Non-BBM)* — Bendahara: `Bendahara SPBU Rangkah (DEMO)` (PIN `3333`).
  - Memperbarui **1 Web Form terpusat** (`webapp_gas/Code.gs` & `webapp_gas/Index.html`) agar mendukung Multi-SPBU:
    - Dropdown **`SPBU / PT Aktif`** otomatis terkunci sesuai akun Bendahara (`1111`/`2222`/`3333`) atau parameter URL `?pt=DEMO` / `?pt=MLG` / `?pt=RNG`, sementara `Supervisor / Pengawas` (`8888`) & `Admin Pembukuan` (`9999`) bebas berpindah SPBU.
    - Seluruh 5 fitur Version 5 (2 desimal Rp, PPh 22 DO `7101–7106`, tab Oli/Non-BBM, 18 pos biaya termasuk `6309` & `6606`, dan `6. Rekap Laporan`) otomatis mengikuti SPBU aktif & terfilter per SPBU.
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - *(Update 01:30 WIB)* **Web Form Version 7 Live & Terverifikasi Multi-SPBU:** `doGet` & `getInitialConfig` `Completed`, penguncian otomatis & daftar Bank/Tangki untuk `SPBU Kenjeran (DEMO)` (`1111`), `SPBU Malang (DEMO)` (`2222`), `SPBU Rangkah (DEMO)` (`3333`), serta akses lintas-PT `Supervisor / Pengawas` (`8888`) lolos uji 100%.
  - Latihan entry ketiga bendahara menggunakan link masing-masing SPBU (`?pt=DEMO`, `?pt=MLG`, `?pt=RNG`) atau pilih petugas, lalu lanjut ke persiapan **PT Asli** (sesuai jadwal `19–26 Des 2026`).

---

## 2026-12-20 00:58 WIB — 5 Perbaikan Web Form (2 Desimal, PPh 22 DO, Oli/Non-BBM, 8 Pos Biaya & Tab Rekap Laporan)
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menerapkan 5 perbaikan yang diminta user pada `webapp_gas/Code.gs` dan `webapp_gas/Index.html` (siap deploy **Version 5**):
    1. **Penjualan BBM 2 Digit Desimal:** Format rupiah menggunakan 2 angka di belakang koma (`fmtRp` & `round2`) pada kalkulasi tabel, pop-up konfirmasi, log Sheets, dan `Sales Invoice` ERPNext.
    2. **PPh 22 Penebusan DO:** Menambahkan kolom input `PPh 22 (Rp)` per jenis BBM pada tab `3. Pembelian / Tebus DO` (mode Tebus DO), yang otomatis membuat `Journal Entry` (`Voucher Type: Bank Entry`) mendebit `7101–7106 - PPh 22 Final - <BBM> - DEMO` dan mengkredit bank pembayar.
    3. **Tab Baru `2. Penjualan Oli / Non-BBM`:** Mendukung `NBBM-PELUMAS` (`4201`/`5201`) dan `NBBM-LPG-BRIGHTGAS` (`4202`/`5202`) dari `Gudang Non-BBM - DEMO` ke `1114 - Kas Non-BBM (Oli & LPG)` / `1111 - Brankas` / `Piutang`, tercatat di sheet `Penjualan_NonBBM`.
    4. **Penambahan 8 Pos Biaya & Kas:** Menambahkan ke `expenseAccounts` di `Code.gs`: `6103 - Tunjangan & Bonus`, `6206 - Pemeliharaan Bangunan & Kanopi` (Material Gedung), `6303 - Perjalanan Dinas & Transport`, `6307 - Beban Kantor Lainnya`, `6401 - Biaya Administrasi Bank`, `7201 - Sumbangan & Representasi`, `7202 - Entertainment & Insentif Tanpa Bukti Formal`, serta membuat 2 akun COA baru di `SPBU Demo` (`sistem-spbu-arjuna.j.frappe.cloud`): **`6309 - Iuran & Retribusi Lingkungan - DEMO`** dan **`6606 - Biaya Pelanggan & Promosi - DEMO`**.
    5. **Tab Baru `6. Rekap Laporan`:** Bendahara (berdasarkan PIN) dapat melihat ringkasan & rincian seluruh transaksi yang diinput pada rentang tanggal bebas (`Dari Tanggal` s/d `Sampai Tanggal`), lengkap dengan filter jenis transaksi & tombol **Cetak**.
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Tempel `Code.gs` & `Index.html` terbaru ke editor Google Apps Script, deploy **Version 5**, dan uji tab `6. Rekap Laporan` sebelum masuk ke entry COA `SPBU Demo 2` & `SPBU Demo 3`.

---

## 2026-12-20 00:12 WIB — Migrasi Site Berbayar Frappe Cloud (`sistem-spbu-arjuna.j.frappe.cloud`), Backup Final Trial & Koneksi Web Form
- **Pihak yang Mengerjakan:** User (`sistemspbuarjuna@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Memeriksa dashboard Frappe Cloud berbayar (`https://cloud.frappe.io/dashboard/sites`):
    - Site berbayar baru **`https://sistem-spbu-arjuna.j.frappe.cloud`** (`$10/bulan`, Region Jakarta, ERPNext v16.64.0 / Frappe v16.67.1) sudah **Active** dengan database `SPBU Demo` ter-restore lengkap.
    - Site trial lama (`erpnext-wuk-iyt.v.frappe.cloud.archived`) berstatus `Archived`; backup final per `19 Des 2026 07:26` (`20261219_072625-erpnext-wuk-iyt_v_frappe_cloud-database.sql.gz`, ~1,27 MB) berhasil diunduh dan diunggah ke Google Drive `03_Backup_Frappe_Trial` (ID: `1bYh8QlU9-7sh8964_TfJ3Skd5eC0EDo_`).
  - Memeriksa `SPBU Demo` di site berbayar: belum ada faktur baru setelah `10 Des 2026` (6 faktur terakhir per `01–08 Des 2026`). Pada Laba Rugi (`01–31 Des 2026`), `5101 - HPP Pertalite` tercatat `Rp 40.488.000`, `5102–5106` masih `Rp 0`, dan `5203` masih `Rp 222.309.722,60` (2 faktur lama `01 Des` sebelum pembaruan `hppMap`).
  - Men-generate **API Key & Secret** baru pada user `Administrator` di `https://sistem-spbu-arjuna.j.frappe.cloud` dan memperbarui **Script Properties** Google Apps Script (`ERPNEXT_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET`) serta default URL di `webapp_gas/Code.gs`.
  - Memverifikasi Web Form Version 4 (`doGet` & `getInitialConfig` `Completed`, HTTP `200`) serta koneksi REST API ke `sistem-spbu-arjuna.j.frappe.cloud` (`frappe.auth.get_logged_user` -> `Administrator`).
  - **Uji Input End-to-End Web Form Version 4 ke Site Berbayar (LOLOS):** Menginput 1 transaksi uji Penjualan Pertamax `10 L` (`Rp 159.500`, tgl `19/12/2026`) lewat modal konfirmasi `Setuju & Simpan` $\rightarrow$ terbentuk **`ACC-SINV-2026-00007`** (`Draft` / `DRAFT_ERPNEXT`) di `sistem-spbu-arjuna.j.frappe.cloud` dengan `Income Account: 4102 - Penjualan Pertamax - DEMO` dan `Expense Account: 5102 - HPP Pertamax - DEMO` (terverifikasi tidak masuk `5203`).
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Uji coba 1 transaksi penjualan baru lewat Web Form Version 4 untuk memastikan faktur baru di `sistem-spbu-arjuna.j.frappe.cloud` langsung masuk ke akun HPP BBM `5101–5106`.
  - Menyiapkan COA untuk `SPBU Demo 2` & `SPBU Demo 3` (atau langsung setup PT Asli sesuai timeline `19–26 Des 2026`).

---

## 2026-12-11 06:46 WIB — Tambah Pop-up Konfirmasi Web Form (Version 4), Audit HPP BBM & Backup Awal Frappe Trial
- **Pihak yang Mengerjakan:** User (`email.airlangga@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menambahkan pop-up konfirmasi (`#confirmModal`) pada `webapp_gas/Index.html` untuk seluruh 4 tab (`1. Penjualan BBM`, `2. Pembelian / Tebus DO`, `3. Mutasi Kas & Bank`, `4. Biaya & Kas`) sehingga bendahara wajib memeriksa rincian item, akun, tanggal, dan total nominal lalu klik **`Setuju & Simpan`** sebelum data dikirim ke Google Sheets & ERPNext (atau klik **`Periksa Lagi`** untuk mengedit).
  - Memperbarui `Index.html` di Google Apps Script dan men-deploy **Version 4** (`Version 4 - Pop-up Konfirmasi Input`, akses `Anyone`, URL tetap sama) serta menguji tampilan modal konfirmasi pada halaman live.
  - Mengaudit `SPBU Demo` (`https://spbu-erpnext-test.v.frappe.cloud`):
    - `Default Cost of Goods Sold Account` pada Company `SPBU Demo` masih tercatat `5203 - HPP Minimarket & Barang Lain - DEMO`, sehingga 2 faktur uji `01/12/2026` (`ACC-SINV-2026-00003` & `00004`) sebelum perbaikan `hppMap` masuk ke `5203` (`Rp 222.309.722,60`), sedangkan `ACC-SINV-2026-00001` masuk ke `5101 - HPP Pertalite - DEMO` (`Rp 40.488.000,00`).
    - `Code.gs` sudah mengirim `expense_account` `5101–5106` secara eksplisit untuk transaksi baru dari Web Form.
  - Mengambil backup database Frappe Trial terbaru (`20261211_063944-erpnext-wuk-iyt_v_frappe_cloud-database.sql.gz`, ~1,2 MB) sebelum uji entry massal oleh bendahara dan mengunggahnya ke Google Drive folder `03_Backup_Frappe_Trial` (ID: `1v7Kzw7KE72IqB5E29kfJkDz2wVhJB5fb`).
  - **Keputusan Arsitektur Multi-SPBU:** Disepakati menggunakan **1 Web Form terpusat** dengan parameter link/PIN terkunci per PT (bukan 3 project terpisah), karena entri manual Tahap 1 bersifat sementara sebelum menuju otomatisasi pembacaan totalisator/teller (Tahap 2). `SPBU Demo 2` & `SPBU Demo 3` akan dibuat setelah User menyiapkan COA masing-masing SPBU.
- **File yang Diubah:**
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - User & para bendahara melakukan latihan entry data asli (mode dummy di `SPBU Demo`) melalui Web Form Version 4.
  - Verifikasi faktur baru hasil Web Form Version 4 masuk ke HPP BBM `5101–5106` di `SPBU Demo`.
  - Lakukan **Upgrade Frappe Cloud ke paket berbayar** (serta ambil backup final sebelum upgrade) sebelum batas aman **18–19 Desember 2026**.

---

## 2026-12-10 23:08 WIB — Penyempurnaan Web Form Versi Bendahara (Mirip MYOB) & Deploy Version 3
- **Pihak yang Mengerjakan:** User (`email.airlangga@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menyempurnakan tampilan & alur Web Form khusus untuk **Bendahara (Tahap 1)** agar semirip mungkin dengan input harian MYOB (`LAP HARIAN`):
    - Label diubah menjadi `Petugas Input (Bendahara)` dengan default `Admin Pembukuan` di urutan teratas (PIN `9999`).
    - Tab **1. Penjualan BBM**: tabel multi-baris 5 jenis BBM sekaligus (isi liter untuk BBM yang terjual -> 1 klik Simpan membentuk 1 Sales Invoice di ERPNext).
    - Tab **2. Pembelian / Tebus DO**: multi-baris BBM untuk Tebus DO (Payment Entry Advance) & mode Bongkar ke Tangki (Purchase Receipt).
    - Tab **3. Mutasi Kas & Bank**: ditambah tombol cepat (`Setor Tunai Brankas -> Bank` dan `Tarik Brankas -> Kas Kecil`).
    - Tab **4. Biaya & Kas**: pengeluaran operasional dari Kas Kecil / Brankas.
  - Memperbaiki hak akses deployment Web App menjadi **`Anyone`** (agar dapat dibuka dari semua profil Chrome / HP tanpa error akses) dan men-deploy **Version 3** di Apps Script.
  - Menambahkan akun **`Supervisor / Pengawas`** (PIN default `8888`, Role `Supervisor`) di `Master_Operator` pada Google Sheet Log dan `Code.gs`.
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - User menyiapkan data uji coba berikutnya menggunakan `master_data/Template_Input_Harian_SPBU.xlsx` lalu menguji input lewat Web Form Version 3.
  - Siapkan **Backup & Upgrade Frappe Cloud berbayar** sebelum batas aman **18–19 Desember 2026**.

---

## 2026-12-10 22:22 WIB — Uji Transaksi Data Nyata (01/12/2026) & Pembaruan Web Form
- **Pihak yang Mengerjakan:** User (`email.airlangga@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Memverifikasi silang sheet `TELLER` vs `LAP HARIAN` tgl `01/12/2026`: seluruh angka liter cocok 100% (Pertalite `12.974 L`, Dexlite `2.375,4 L`, Pertamax Turbo `149,2 L`, Bio Solar `3.536,7 L`, Pertamax `1.075,5 L`).
  - Menyesuaikan Web Form (`webapp_gas/Code.gs` & `webapp_gas/Index.html`) agar sesuai alur harian bendahara:
    - Tab **Penjualan BBM**: Mode Rekap Langsung (Total Liter) sebagai default + Mode Teller Awal–Akhir, pilihan **Tunai (Brankas)** vs **Piutang Pelanggan (Non-Tunai)**, serta harga BBM sesuai `LAP HARIAN`.
    - Tab **Tebus DO / Bongkar**: memisahkan **Tebus DO (Bayar Bank, Belum Bongkar)** via Payment Entry Advance vs **Bongkar ke Tangki** via Purchase Receipt.
    - Tab baru **Mutasi Kas & Bank**: untuk Setor Tunai ke Bank & Tarik Brankas ke Kas Kecil (`Kas Insidentil` digabung ke `1112 - Kas Kecil`).
  - Menambahkan `Tangki 6 Pertamax Turbo - DEMO` & saldo awal dummy per `30/11/2026` di `SPBU Demo` (`MAT-RECO-2026-00001`, `ACC-JV-2026-00005`).
  - Menginput & men-*submit* seluruh 6 transaksi `01/12/2026` ke `SPBU Demo`: `ACC-SINV-2026-00003` (Tunai `Rp 173.911.431`), `ACC-SINV-2026-00004` (Piutang `Rp 56.253.654`), `ACC-JV-2026-00006` (Setor Bank Mandiri `Rp 173.911.431`), `ACC-PAY-2026-00002` (Tebus DO `Rp 199.600.000`), `ACC-JV-2026-00007` (Tarik Brankas ke Kas Kecil `Rp 37.509.682`), `ACC-JV-2026-00008` (Gaji `Rp 49.479.218` + Insentif `Rp 9.832.350` ke `6605`).
  - **Hasil Verifikasi Laporan:** Stok liter 5 tangki & saldo Brankas (`Rp 62.490.318`), Kas Kecil (`Rp 28.198.114`), serta Piutang (`Rp 56.253.654`) **cocok 100%**. Ditemukan 1 bug konfigurasi di ERPNext: HPP BBM pada `Sales Invoice` sempat masuk ke `5203 - HPP Minimarket & Barang Lain` (sudah diperbaiki di `Code.gs` dengan mengirim `expense_account` eksplisit `5101..5106`; di ERPNext Company Default COGS juga perlu disesuaikan saat setup PT Asli nanti).
- **File yang Diubah:**
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `master_data/Template_Input_Harian_SPBU.xlsx` *(juga diunggah ke Drive `01_Data_Uji_Coba`)*
  - `LOG_DISKUSI.md`
  - *(Update 22:49 WIB)* **Web Form Live Berhasil Diperbarui ke Version 2:** `Code.gs` & `Index.html` terbaru sudah di-deploy ke Apps Script, `setupSheetsAndProperties` sudah dijalankan (sheet `Mutasi_Kas_Bank` aktif), dan URL Web App tetap sama.
- **Langkah Selanjutnya:**
  - Siapkan **Backup & Upgrade Frappe Cloud berbayar** sebelum batas aman **18–19 Desember 2026**.

---

## 2026-12-10 08:51 WIB — Setup Folder Kolaborasi Google Drive (`SPBU_ERPNext_Project`)
- **Pihak yang Mengerjakan:** User (`email.airlangga@gmail.com`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menyiapkan ruang kerja cloud di Google Drive agar proyek dapat dilanjutkan dari HP/tablet tanpa bergantung pada laptop lokal, serta untuk menyimpan file ekspor MYOB v12, data uji coba, dan backup site trial Frappe (tidak disimpan di GitHub).
  - Membuat folder induk **`SPBU_ERPNext_Project`** (ID: `1D0qogtSySE9AjNXLUqUYc1fIXWXxXQRg`) beserta 3 subfolder:
    - `01_Data_Uji_Coba` (ID: `1Bk9tY6tRs8lPromu1Xq660SwMcWK54MH`)
    - `02_Ekspor_MYOB_PT_Asli` (ID: `1pxXu81UoeCQFw2cvswkSvBRC_GIXs7zE`)
    - `03_Backup_Frappe_Trial` (ID: `1mk6hPKMYobm7-tiTjfLo--sajTtx4JWC`)
  - Mengatur hak akses **Editor (`writer`)** untuk Pak Guru (`putri.nariswari@gmail.com`).
- **File yang Diubah:**
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - User mengunggah 1 set data uji coba nyata & hasil ekspor MYOB v12 (Excel/CSV/PDF) ke folder Google Drive terkait.
  - Uji coba input 1 set data nyata lewat Web Form (Penjualan Shift, Penerimaan BBM DO/Flowmeter, Biaya & Kas Kecil) dan verifikasi Neraca, Laba Rugi, serta stok tangki di `SPBU Demo`.

---

## 2026-12-08 20:37 WIB — Deploy Web Form Apps Script & Uji Coba End-to-End ke SPBU Demo (BERHASIL)
- **Pihak yang Mengerjakan:** User (`papiye`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Menyiapkan Customer `Pelanggan Umum SPBU`, memverifikasi Supplier `PT Pertamina Patra Niaga`, serta membuat API Key & Secret di ERPNext (`SPBU Demo`).
  - Membuat Google Spreadsheet `SPBU Input Harian - Log` (ID: `1If6OeMZSnptCmO6wG0YLLz1DQY3BokMZbCHbTxPfLmY`), menempelkan `Code.gs` & `Index.html`, mengisi Script Properties, menjalankan `setupSheetsAndProperties`, dan men-deploy Web App.
  - **URL Web Form (Live):** `https://script.google.com/macros/s/AKfycbzrsz30yAZvy8s1r5LNVTaKX2YZcAW_i1C8efJbcCy0k7BwpjSRsRgYkb5-CPkO2yVC/exec`
  - **Hasil Uji Coba End-to-End:** Submit 1 transaksi Penjualan Shift (Pertalite 50 L, Rp 500.000, Operator Demo 1) dari Web Form berhasil tampil `SPBU Demo (DEMO) — Terhubung ke ERPNext`, tercatat di Google Sheets, dan otomatis membuat draft **Sales Invoice** di ERPNext: **`ACC-SINV-2026-00002`**.
- **File yang Diubah:**
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Uji coba 2 tab lainnya di Web Form: **Penerimaan BBM (DO/Flowmeter)** dan **Biaya & Kas Kecil**, lalu review hasil jurnal & stok tangki di `SPBU Demo`.
  - Lakukan **Backup & Upgrade/Migrasi Frappe Cloud** sebelum batas aman **18–19 Desember 2026**.

---

## 2026-12-08 19:31 WIB — Lengkapi Master Item & Tangki SPBU Demo + Bangun Web Form Apps Script
- **Pihak yang Mengerjakan:** User (`papiye`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Melengkapi **Master Data `SPBU Demo`** di ERPNext (`https://spbu-erpnext-test.v.frappe.cloud/`):
    - Menambahkan Item Group `Non-BBM` (mendampingi `BBM`).
    - Menambahkan 7 Item baru (total 8 item): `BBM-PERTAMAX`, `BBM-PERTAMAX-TURBO`, `BBM-BIOSOLAR`, `BBM-DEXLITE`, `BBM-PERTAMINA-DEX`, `NBBM-PELUMAS`, dan `NBBM-LPG-BRIGHTGAS`, lengkap dengan mapping akun Pendapatan (`410x/420x`) dan HPP (`510x/520x`) serta default warehouse.
    - Menambahkan 4 Warehouse baru: `Tangki 3 Pertamax - DEMO`, `Tangki 4 Bio Solar - DEMO`, `Tangki 5 Dexlite - DEMO` (akun `1151`), dan `Gudang Non-BBM - DEMO` (akun `1152`).
  - Mengekspor daftar lengkap **Items** dan **Warehouses** ke `master_data/` di GitHub.
  - Membangun fondasi **Web Form Input Manual (Google Apps Script)** di `webapp_gas/` (Penjualan Shift, Penerimaan BBM DO/Flowmeter, Biaya Operasional/Kas Kecil) lengkap dengan verifikasi PIN Operator, upload foto bukti ke Google Drive, log Google Sheets, dan koneksi API ke ERPNext (`SPBU Demo`).
- **File yang Dibuat/Diubah:**
  - `master_data/Items_SPBU_Demo.csv` (8 item)
  - `master_data/Warehouses_SPBU_Demo.csv` (11 warehouse)
  - `webapp_gas/appsscript.json`
  - `webapp_gas/Code.gs`
  - `webapp_gas/Index.html`
  - `webapp_gas/README_SETUP_GAS.md`
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Deploy `webapp_gas/` ke Google Apps Script (buat API Key & API Secret di ERPNext `SPBU Demo` lalu uji submit 1 transaksi Penjualan Shift, 1 Penerimaan BBM, dan 1 Biaya dari Web Form).
  - Amankan backup site trial & upgrade ke Frappe Cloud berbayar sebelum **18–19 Desember 2026**.

---

## 2026-12-08 19:13 WIB — Inspeksi Site Trial, Update Global Defaults & Backup COA SPBU Demo
- **Pihak yang Mengerjakan:** User (`papiye`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Memeriksa site Frappe Cloud Trial (`https://spbu-erpnext-test.v.frappe.cloud/`): Pak Guru sudah menyiapkan `SPBU Demo` (IDR, Indonesia, 214 akun COA SPBU Indonesia terstruktur rapi memisahkan BBM PPh 22 Final vs Non-BBM/Sewa), tahun fiskal `2026`–`2027`, 2 tangki Pertalite (`Tangki 1 Pertalite - DEMO`, `Tangki 2 Pertalite - DEMO`), dan 1 item (`BBM-PERTALITE`).
  - Mengubah **Global Defaults** dari `SPBU-TEST` (`USD`) ke **`SPBU Demo` (`IDR`)**.
  - Mengekspor seluruh **214 akun COA `SPBU Demo`** ke `master_data/COA_SPBU_Demo.csv` sebagai cadangan sebelum masa trial berakhir (~20 Des) dan template untuk PT Asli nanti.
- **File yang Dibuat/Diubah:**
  - `master_data/COA_SPBU_Demo.csv` (214 akun COA lengkap)
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Melengkapi Master Item BBM lainnya (Pertamax, Bio Solar, Dexlite, dll.) dan Non-BBM (Pelumas, Bright Gas) beserta tangki pendam di `SPBU Demo`.
  - Membangun Web Form Input Manual (Google Apps Script) yang terhubung ke `SPBU Demo`.

---

## 2026-12-08 18:57 WIB — Strategi PT Dummy, Timeline Go-Live & Catatan Batas Trial Frappe
- **Pihak yang Mengerjakan:** User (`papiye`) + Antigravity
- **Ringkasan Diskusi & Keputusan:**
  - Sinkronisasi GitHub dicek: belum ada commit/file baru dari Pak Guru (`798c9fb` masih terbaru), namun info dari Pak Guru menyebut beliau sudah meng-upload COA dan setup site **Frappe Cloud Trial**.
  - Disepakati strategi **PT Dummy + COA Asli**: seluruh uji coba transaksi & Web Form dilakukan di PT Dummy agar **PT Asli** tetap bersih saat go-live **1 Januari 2027**.
  - **Catatan Kritis Trial:** Site Frappe Cloud Trial dibuka pada **Minggu, 6 Desember 2026** (estimasi berakhir ~**20 Desember 2026**). Batas aman untuk **backup & upgrade/pindah ke paket berbayar** ditetapkan **18–19 Desember 2026**.
  - Master data **PT Asli** dijadwalkan masuk **19–26 Desember 2026** setelah upgrade berbayar, sedangkan **Saldo Awal Final per 31 Des 2026** dari MYOB v12 disusulkan **2–7 Januari 2027**.
- **File yang Diubah:**
  - `PROJECT_ROADMAP.md` (menambahkan timeline detail 8 Des 2026 – 7 Jan 2027 & pengingat batas trial Frappe)
  - `LOG_DISKUSI.md`
- **Langkah Selanjutnya:**
  - Menunggu URL site Frappe Trial & file COA dari Pak Guru (atau akses ERPNext) untuk mulai validasi COA dan setup PT Dummy.

---

## 2026-12-05 09:50 WIB — Setup Kolaborasi GitHub & Auto-Sync
- **Peserta:** User + Antigravity
- **Ringkasan & Keputusan:**
  - Mengonfirmasi bahwa sesi chat Antigravity bersifat lokal per akun (tidak bisa live-sharing antar-akun), sehingga kolaborasi dilakukan via GitHub (`https://github.com/dyahputrin/spbu-erpnext-webapp`, akun milik Pak Guru) + file konteks bersama.
  - Memasang Git (`2.56.1`) dan GitHub CLI (`gh` `2.106.1`) di PC User dan terhubung ke repo milik Pak Guru (`dyahputrin`).
  - Mengonfigurasi **auto-pull** setiap membuka sesi chat baru melalui `.agents/hooks.json` (`SessionStart`) dan `.agents/sync-pull.ps1`.
  - Menambahkan aturan kolaborasi otomatis di `GEMINI.md` agar setiap selesai sesi / milestone, progres langsung dicatat di file ini dan di-push ke GitHub.
- **Dokumen Referensi Awal (sudah ada di repo):**
  - `BRIEFING_PAK_GURU.md`
  - `PROJECT_ROADMAP.md`
  - `Riwayat_Diskusi_ERPNext_SPBU.pdf`
- **Langkah Selanjutnya:**
  - Pak Guru cukup `git clone https://github.com/dyahputrin/spbu-erpnext-webapp.git` di PC beliau dan membuka folder tersebut di Antigravity-nya.
  - Mulai eksekusi fase pengembangan sesuai `PROJECT_ROADMAP.md`.
