# Briefing Lengkap Proyek untuk Pak Guru (Teknisi)
**Proyek:** Penggantian MYOB v12 ke ERPNext — Jaringan SPBU Indonesia (Multi-PT)  
**Target Go-Live Tahap 1 (Serentak Semua PT):** **1 Januari 2027**

Dokumen ini merangkum seluruh hasil diskusi antara Pemilik (Owner) dan AI agar Pak Guru memahami konteks lengkap, arsitektur sistem, alasan setiap keputusan teknis, serta pembagian tugasnya.

---

## 1. Latar Belakang & Tujuan Bisnis
- Pemilik mengelola **beberapa SPBU** di Indonesia; setiap SPBU adalah badan hukum (**PT/CV**) terpisah dengan pembukuan & pajak terpisah (saat ini masih memakai **MYOB v12** per PT).
- Tim internal terdiri dari operator/kasir lapangan, staf pembukuan (terbiasa *entry* MYOB), petugas pajak internal, serta konsultan pemeriksa eksternal.
- **Kebutuhan Utama:**
  1. Patuh **SAK** (Standar Akuntansi Keuangan Indonesia) dan **perpajakan Indonesia / Coretax DJP** (pemisahan tegas omzet BBM PPh 22 Final vs Non-BBM/Sewa Non-Final, PPN Masukan/Keluaran bagi PKP, PPh 21, 23, 4(2), serta data NPWP 16 digit/NIK & NITKU).
  2. Mencatat **stok fisik BBM dalam liter per tangki pendam** (bukan hanya nilai rupiah), termasuk **susut pengiriman** dan **susut/tera tangki**.
  3. Fleksibel untuk pengembangan usaha ke depan (Bright Gas, Pelumas, Minimarket/POS, Sewa Lahan/Tenant).
  4. Konsultan/pemeriksa dapat mengaudit pembukuan secara *online* (*Read-Only*) lengkap dengan akses ke foto bukti transaksi.

---

## 2. Keputusan Arsitektur & Biaya (Sudah Disepakati)
1. **Aplikasi Akuntansi Inti — ERPNext (Multi-Company):**
   - Semua PT berada dalam 1 sistem ERPNext, namun neraca, laba rugi, stok tangki, dan pajaknya terpisah rapi per PT.
   - Open-source, **unlimited user & unlimited PT** (Rp 0 biaya lisensi).
2. **Hosting Tahap Awal — Frappe Cloud (Shared Site \$5–\$10/bulan):**
   - Dipilih agar praktis tanpa urus server Linux di awal.
   - **Aturan Wajib:** Hanya menggunakan modul standar bawaan ERPNext (**jangan memasang custom app** dari marketplace) agar kapan saja bisa di-*backup & restore* utuh ke VPS lokal (misal **Biznet Gio**) tanpa kendala.
   - *Catatan:* Akun Frappe Cloud dan *Site* akan didaftarkan setelah persiapan data awal siap menggunakan akun Gmail pusat perusahaan & kartu debit Blu milik Owner.
3. **Penyimpanan Foto Bukti — Google Drive (Bukan di Frappe Cloud):**
   - Semua foto bukti (nota DO, flowmeter, totalisator, struk kas kecil, bukti transfer) dikompresi otomatis (~200–250 KB/foto) lalu disimpan di **Google Drive** akun perusahaan (kuota bawaan gratis 15 GB cukup untuk ~60.000 foto).
   - ERPNext hanya menyimpan angka, teks, dan **link URL Google Drive** foto tersebut agar kuota server Frappe Cloud tidak membengkak.
4. **Antarmuka Input — Web Form (Google Apps Script) + Google Sheets:**
   - Staf pembukuan dan petugas lapangan **tidak mengetik di kotak tabel Google Sheets**, melainkan mengisi **Web Form HTML** (Google Apps Script) yang tampilannya rapi dan mudah dipakai lewat browser Chrome.
   - **Perangkat Lapangan:** Menggunakan **tablet Android perusahaan** yang sudah ada di SPBU (yang juga menjalankan aplikasi resmi Pertamina). Oleh karena itu **tidak memakai mode Kiosk**, cukup menaruh shortcut Web App di layar utama sebelah aplikasi Pertamina.
   - **Keamanan 3 Lapis Web App Tablet:**
     1. Akses Web App dikunci hanya untuk **Akun Google khusus tablet** (bukan *Anyone*).
     2. **Device Token** rahasia ditanam di `localStorage` browser tablet resmi.
     3. **PIN Operator (4–6 digit)** + cap waktu & bukti foto.
5. **AI Pembaca Foto — Gemini API Key (Google AI Studio):**
   - **Tidak perlu** berlangganan Gemini Pro/Plus/Advanced (Rp 75–300 rb/bln).
   - Cukup memakai **Gemini API Key** di Google AI Studio (*Free Tier* saat uji coba, atau *Pay-as-you-go* ~Rp 15–30 rb/bulan untuk ~1.000 foto).
6. **Notifikasi & Persetujuan — Telegram (Gratis):**
   - Dipilih Telegram (bukan WhatsApp gateway berbayar) untuk mengirim peringatan selisih shift/susut di atas toleransi dan tombol **Setujui / Tolak** kas kecil kasir langsung ke HP Pemilik.

---

## 3. Pembagian Peran Tim
- **Pemilik (Owner):** Pengambil keputusan, penyedia data awal MYOB/SPBU, pemegang akun pusat perusahaan & kartu pembayaran (Blu), serta penerima notifikasi/approval di Telegram.
- **AI (Antigravity):** Perancang struktur COA/database, penulis seluruh *source code* (Google Apps Script, Web Form HTML, prompt Gemini API, integrasi REST API ERPNext), dan pembuat panduan teknis langkah demi langkah.
- **Pak Guru (Teknisi Jarak Jauh):** Eksekutor teknis di akun perusahaan (konfigurasi Frappe Cloud/ERPNext, memasang kode ke Google Apps Script, memasukkan API Key, pengujian API). **95% dikerjakan jarak jauh dari sekolah/rumah**; hanya perlu ke SPBU 1–2 kali saat simulasi singkat bersama operator di lapangan.
- **Staf Pembukuan / Operator / Pajak / Konsultan:** Pengguna harian Web Form & ERPNext (konsultan mendapat akun *Read-Only*).

---

## 4. Rencana Eksekusi Bertahap (3 Tahap)

### Tahap 1 — Fondasi Akuntansi, Migrasi MYOB & Web Form Manual *(Target Go-Live: 1 Januari 2027)*
- **Minggu 1 (4–10 Des):** Diskusi dengan Pak Guru, finalisasi struktur COA SPBU Indonesia (dari ekspor COA MYOB v12), daftar akun Frappe Cloud & buat PT (*Multi-Company*) di ERPNext.
- **Minggu 2 (11–17 Des):** Setup daftar tangki pendam, produk BBM/Non-BBM, dan pemasangan **Web Form Tahap 1** (input manual angka penjualan shift, penerimaan BBM, dan biaya $\rightarrow$ masuk Google Sheets & ERPNext).
- **Minggu 3 (18–24 Des):** Uji coba input transaksi dummy bersama staf pembukuan & petugas pajak (verifikasi jurnal, stok liter, laporan SAK & Coretax).
- **Minggu 4 (25–31 Des):** Persiapan final & input saldo awal per 31 Desember dari MYOB *(penyesuaian saldo final tutup buku dapat disusulkan di minggu pertama Januari agar operasional 1 Januari langsung jalan)*.

### Tahap 2 — Otomatisasi Tablet Lapangan *(Uji di 1 SPBU Percontohan Dulu, Lalu Sebar)*
- Tambah tombol **Foto Layar Totalisator** di Web Form $\rightarrow$ Gemini AI mengisi angka otomatis $\rightarrow$ verifikasi 2 detik oleh operator.
- **Kas Kecil Kasir Berjenjang:** Nominal kecil langsung foto nota $\rightarrow$ AI catat ke ERPNext; nominal besar ajukan izin dulu $\rightarrow$ tombol **Setujui/Tolak** dikirim ke **Telegram** Pemilik.
- Rekap otomatis **Rapor Prestasi Bulanan Karyawan** (liter terjual, omzet, penjualan Non-BBM, skor *zero selisih*).

### Tahap 3 — Otomatisasi Penerimaan BBM, Flowmeter & Database Armada
- Foto **Nota Pengiriman (DO/LO) Pertamina + Layar Flowmeter** $\rightarrow$ stok tangki ERPNext bertambah sesuai *flowmeter*, selisih masuk akun **Susut Pengiriman**.
- Upload bukti transfer tebus DO (Internet Banking, tanpa akses login bank) + rekonsiliasi file mutasi bank (`.csv`/`.xlsx`) di ERPNext.
- **Database Log Armada Terpisah** (Google Sheets) menyimpan No. Polisi Mobil Tangki, Nama Awak/Sopir, Density/Kualitas, Volume DO vs Flowmeter, dan Susut untuk rapor bulanan lintas PT.

---

## 5. Yang Sedang Ditunggu Saat Ini (Sebelum Mulai Minggu 1)
1. Diskusi & kesepakatan jadwal/kerja sama antara Owner dan Pak Guru.
2. File ekspor daftar akun (COA) dari MYOB v12 (`File > Export Data > Accounts > Account Information`) disimpan ke folder ini.
3. Daftar ringkas PT/CV, status PKP, produk BBM/Non-BBM, jumlah tangki, dan rekening bank per PT.
