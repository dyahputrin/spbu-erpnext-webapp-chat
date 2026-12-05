# Rencana Proyek: Penggantian MYOB v12 ke ERPNext (SPBU Indonesia)

## Keputusan Arsitektur & Biaya
- **Aplikasi Inti (Akuntansi & Stok):** ERPNext (Multi-Company: semua PT dalam 1 sistem, pembukuan & pajak terpisah: BBM PPh 22 Final vs Non-BBM/Sewa).
- **Kepatuhan Standar Akuntansi & Pajak Indonesia:** Patuh SAK (SAK Entitas Privat / SAK ETAP / SAK Umum), pemisahan tegas pendapatan & HPP Final (BBM PPh 22 Final) vs Non-Final (Pelumas, Bright Gas, Minimarket, Sewa), pencatatan PPN Keluaran/Masukan (untuk PT berstatus PKP atas Non-BBM/Sewa), PPh 21, PPh 23, PPh 4(2), serta pencatatan susut/tera berbasis bukti.
- **Hosting Tahap Awal:** Frappe Cloud (Shared Site paket terendah $5–$10/bulan, hanya modul standar agar mudah di-*backup & restore* ke VPS Biznet Gio nanti).
- **Penyimpanan Foto:** Google Drive (ERPNext hanya menyimpan angka, teks, dan link foto Google Drive).
- **Antarmuka Input:** Web-based Form (Google Apps Script) dibuka via Chrome (tablet Android lapangan & PC pembukuan), tanpa mode Kiosk (agar tidak mengganggu aplikasi Pertamina di tablet), diamankan dengan Akun Google khusus + Device Token + PIN Operator.
- **Notifikasi & Persetujuan:** Telegram (gratis, bukan WhatsApp berbayar).
- **AI Pembaca Foto:** Gemini API Key via Google AI Studio (Free Tier / Pay-as-you-go), bukan langganan Gemini Pro/Plus.
- **Tim Teknis:** Pemilik + AI (perancang & pembuat kode) + Guru Komputer SMA (eksekutor jarak jauh via berbagi folder GitHub/Google Drive).
- **Akses Pajak & Pemeriksa (Read-Only):** Petugas pajak internal (untuk pelaporan Coretax mandiri) & pemeriksa akuntansi/pajak eksternal (akun *Read-Only* dengan akses laporan pajak siap rekap dan jejak bukti foto).

---

## Pentahapan Implementasi (Wajib Berurutan)

### Tahap 1 — Fondasi Akuntansi, Migrasi MYOB & Input Form Manual *(Target Go-Live Serentak Semua PT: 1 Januari 2027)*
- Setup Frappe Cloud + Multi-Company (semua PT/SPBU siap untuk tutup/buka buku 1 Januari).
- Susun COA Standar SPBU Indonesia (kompatibel mapping MYOB v12, patuh SAK & Coretax, siap untuk Tahap 2–3), daftar tangki pendam, dan produk BBM/Non-BBM.
- Migrasi saldo awal per 31 Desember dari MYOB v12 (bisa disusulkan penyesuaian finalnya di minggu pertama Januari setelah tutup buku).
- Buat **Web Form Input Manual** (tampilan form rapi, bukan tabel kotak-kotak Sheets) untuk penjualan shift, penerimaan BBM, dan biaya operasional $\rightarrow$ masuk Google Sheets & ERPNext.
- Validasi hingga Neraca, Laba Rugi, dan stok liter tangki cocok 100% dengan catatan lama.

### Tahap 2 — Otomatisasi Tablet Lapangan (Uji di 1 SPBU Percontohan Dulu, Lalu Sebar)
- Tambahkan fitur **foto layar totalisator** di Web Form Tablet $\rightarrow$ Gemini AI mengisi angka otomatis $\rightarrow$ verifikasi 2 detik oleh operator.
- Kas kecil kasir: nominal kecil langsung foto nota; nominal besar ajukan izin $\rightarrow$ tombol **Setujui/Tolak** di Telegram pemilik.
- Rekap otomatis **Rapor Prestasi Bulanan Karyawan** (liter terjual, omzet, Non-BBM, *zero selisih*).

### Tahap 3 — Otomatisasi Penerimaan BBM, Flowmeter & Database Armada
- Fitur foto **Nota Pengiriman (DO/LO) Pertamina + layar Flowmeter** $\rightarrow$ stok tangki ERPNext bertambah sesuai *flowmeter*, selisih masuk akun **Susut Pengiriman**.
- Upload bukti transfer tebus DO (Internet Banking) + rekonsiliasi mutasi bank (`.csv`/`.xlsx`) di ERPNext.
- **Database Log Armada terpisah** (Google Sheets) mencatat No. Polisi, Awak Tangki, Density, dan Susut untuk rapor bulanan lintas PT.
