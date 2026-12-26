# Rencana Proyek: Penggantian MYOB v12 ke ERPNext (SPBU Indonesia)

## Keputusan Arsitektur & Biaya
- **Aplikasi Inti (Akuntansi & Stok):** ERPNext (Multi-Company: semua PT dalam 1 sistem, pembukuan & pajak terpisah: BBM PPh 22 Final vs Non-BBM/Sewa).
- **Kepatuhan Standar Akuntansi & Pajak Indonesia:** Patuh SAK (SAK Entitas Privat / SAK ETAP / SAK Umum), pemisahan tegas pendapatan & HPP Final (BBM PPh 22 Final) vs Non-Final (Pelumas, Bright Gas, Minimarket, Sewa), pencatatan PPN Keluaran/Masukan (untuk PT berstatus PKP atas Non-BBM/Sewa), PPh 21, PPh 23, PPh 4(2), serta pencatatan susut/tera berbasis bukti.
- **Hosting Tahap Awal:** Frappe Cloud (Shared Site paket $10/bln, region Jakarta — **tetap di Frappe Cloud**, tidak pindah ke VPS Biznet Gio karena insiden *ransomware* 14 Des 2026). **Backup Otomatis:** aktifkan *Google Drive Auto-Backup* bawaan ERPNext begitu Go-Live **1 Jan 2027** agar selalu ada salinan *off-site* reguler di Google Drive.
- **Penyimpanan Foto:** Google Drive (ERPNext hanya menyimpan angka, teks, dan link foto Google Drive).
- **Antarmuka Input:** Web-based Form (Google Apps Script) dibuka via Chrome (tablet Android lapangan & PC pembukuan), tanpa mode Kiosk (agar tidak mengganggu aplikasi Pertamina di tablet), diamankan dengan Akun Google khusus + Device Token + PIN Operator.
- **Notifikasi & Persetujuan:** Telegram (gratis, bukan WhatsApp berbayar).
- **AI Pembaca Foto:** Gemini API Key via Google AI Studio (Free Tier / Pay-as-you-go), bukan langganan Gemini Pro/Plus.
- **Tim Teknis:** Pemilik + AI (perancang & pembuat kode) + Guru Komputer SMA (eksekutor jarak jauh via berbagi folder GitHub/Google Drive).
- **Akses Pajak & Pemeriksa (Read-Only):** Petugas pajak internal (untuk pelaporan Coretax mandiri) & pemeriksa akuntansi/pajak eksternal (akun *Read-Only* dengan akses laporan pajak siap rekap dan jejak bukti foto).

---

## Pentahapan Implementasi (Wajib Berurutan)

> **Catatan Trial Frappe Cloud:** Site trial dibuka pada **Minggu, 6 Desember 2026** (estimasi masa trial ~14 hari $\rightarrow$ berakhir sekitar **20 Desember 2026**). **Batas aman backup & pindah/upgrade ke paket berbayar: 18–19 Desember 2026.**

### Timeline Detail Menuju Go-Live (8 Desember 2026 – 7 Januari 2027)
1. **8–14 Des 2026 — Fondasi & Master Data di PT Dummy (Site Trial):** validasi COA Standar SPBU Indonesia, buat 1 PT Dummy + tangki pendam + item BBM/Non-BBM + template pajak, simpan seluruh master data sebagai CSV/Excel di repo.
2. **15–18 Des 2026 — Uji Transaksi & Web Form di PT Dummy (Site Trial):** hubungkan Web Form Google Apps Script ke ERPNext API (PT Dummy), simulasi transaksi lengkap, cocokkan Neraca/Laba Rugi/Stok Liter, lalu **Download Backup & amankan master data sebelum trial berakhir**.
3. **19–26 Des 2026 — Upgrade Frappe Berbayar & Input PT Asli:** aktifkan Frappe Cloud berbayar ($5–$10/bulan), masukkan seluruh **PT Asli (Multi-Company)**, COA final, tangki asli, item, customer/supplier, user, dan arahkan Web Form produksi ke PT Asli.
4. **27–31 Des 2026 — Latihan Operator & Persiapan Tutup Buku:** latihan operator pakai **PT Dummy** (PT Asli tetap bersih), siapkan draf posisi akhir MYOB v12 per 31 Des 2026.
5. **1 Jan 2027 — Go-Live Serentak Semua PT:** input harian resmi masuk ke **PT Asli**.
6. **2–7 Jan 2027 — Finalisasi Saldo Awal Tutup Buku MYOB:** input Saldo Awal Final bertanggal **31 Desember 2026** ke PT Asli dan verifikasi 100% cocok dengan MYOB v12.

### Tahap 1 — Fondasi Akuntansi, Migrasi MYOB & Input Form Manual *(Target Go-Live Serentak Semua PT: 1 Januari 2027)*
- Setup Frappe Cloud + Multi-Company (semua PT/SPBU siap untuk tutup/buka buku 1 Januari).
- Susun COA Standar SPBU Indonesia (kompatibel mapping MYOB v12, patuh SAK & Coretax, siap untuk Tahap 2–3), daftar tangki pendam, dan produk BBM/Non-BBM.
- Migrasi saldo awal per 31 Desember dari MYOB v12 (bisa disusulkan penyesuaian finalnya di minggu pertama Januari setelah tutup buku).
- Buat **Web Form Input Manual** (tampilan form rapi, bukan tabel kotak-kotak Sheets) untuk penjualan shift, penerimaan BBM, dan biaya operasional $\rightarrow$ masuk Google Sheets & ERPNext.
- Validasi hingga Neraca, Laba Rugi, dan stok liter tangki cocok 100% dengan catatan lama.
- Aktifkan **Otomatisasi Backup Reguler ke Google Drive** (fitur bawaan `Google Drive` Backup ERPNext) segera setelah Go-Live **1 Jan 2027** berjalan.

### Tahap 2 — Otomatisasi Tablet Lapangan (Uji di 1 SPBU Percontohan Dulu, Lalu Sebar)
- Tambahkan fitur **foto layar totalisator** di Web Form Tablet $\rightarrow$ Gemini AI mengisi angka otomatis $\rightarrow$ verifikasi 2 detik oleh operator.
- **Modul Pencatatan Tera & Uji Takar Dispenser:** mencatat pengambilan liter tera (yang kembali ke tangki pendam) + hasil uji takar akurasi tiap dispenser/nozzle + foto bukti bejana ukur/log tera & saksi pengawas, yang tersinkronisasi otomatis untuk mengurangi totalisator penjualan (mencegah manipulasi & menjadi arsip audit metrologi/Pertamina).
- Kas kecil kasir: nominal kecil langsung foto nota; nominal besar ajukan izin $\rightarrow$ tombol **Setujui/Tolak** di Telegram pemilik.
- Rekap otomatis **Rapor Prestasi Bulanan Karyawan** (liter terjual, omzet, Non-BBM, *zero selisih*).

### Tahap 3 — Otomatisasi Penerimaan BBM, Flowmeter & Database Armada
- Fitur foto **Nota Pengiriman (DO/LO) Pertamina + layar Flowmeter** $\rightarrow$ stok tangki ERPNext bertambah sesuai *flowmeter*, selisih masuk akun **Susut Pengiriman**.
- Upload bukti transfer tebus DO (Internet Banking) + rekonsiliasi mutasi bank (`.csv`/`.xlsx`) di ERPNext.
- **Database Log Armada terpisah** (Google Sheets) mencatat No. Polisi, Awak Tangki, Density, dan Susut untuk rapor bulanan lintas PT.

### Tahap Lanjutan (Pasca Go-Live Tahap 1 — Pengingat Otomatis Setelah Pembukuan Stabil)
> **Catatan Pengingat:** Agen wajib mengingatkan Owner mengenai 3 fitur operasional berikut **setelah Go-Live Tahap 1 (1 Jan 2027) berjalan stabil** (atau beriringan dengan Tahap 2/3):
- **Dashboard Grafik Tren *Loses* (Susut) Harian/Bulanan** per tangki & jenis BBM untuk deteksi dini kebocoran/penguapan berlebih atau kebutuhan tera dispenser.
- **Manajemen Aset & Jadwal *Maintenance* / Tera Metrologi** (memanfaatkan modul bawaan `Asset` & `Asset Maintenance` ERPNext + pengingat otomatis Telegram H-7).
- **Checklist Kegiatan Lapangan & Lapor Insiden Pengawas** di Web Form (teks + foto Google Drive + notifikasi Telegram).
- **Modul Admin Konversi / Penggantian Produk Tangki** (fitur tahap akhir / pasca Go-Live): memungkinkan Admin menonaktifkan/mengganti produk pada sebuah tangki (misal Pertamax 2 $\rightarrow$ Pertamax Turbo) dengan mekanisme **penyesuaian *dead stock*** (kuras/susut atau transfer sisa stok dasar tangki yang tidak bisa terjual) agar akun Penjualan, HPP, dan PPh 22 otomatis mengikuti produk baru tanpa merusak histori lama.
