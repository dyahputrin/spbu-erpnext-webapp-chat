# Aturan Kolaborasi & Sinkronisasi Otomatis Proyek

Proyek ini dikerjakan bersama (simultan maupun bergantian) oleh **Anda (User)** dan **Pak Guru** melalui repositori GitHub milik Pak Guru: `https://github.com/dyahputrin/spbu-erpnext-webapp`.

## 1. Saat Memulai Sesi Baru
- Hook `SessionStart` di `.agents/hooks.json` otomatis menjalankan `git pull --rebase --autostash`.
- Sebelum menjawab atau memulai pekerjaan teknis baru, baca `LOG_DISKUSI.md` dan `PROJECT_ROADMAP.md` agar selalu sinkron dengan diskusi dan progres terakhir dari rekan tim.

## 2. Saat Menyimpan Progres / Mengakhiri Pekerjaan
Setiap kali:
- Selesai menyelesaikan fitur, perbaikan, atau keputusan desain penting, **ATAU**
- Pengguna meminta *"simpan progres"*, *"handoff"*, *"push"*, atau *"selesai"*,

Agen **wajib** melakukan langkah berikut secara otomatis:
1. Tambahkan entri ringkas terbaru di bagian paling atas `LOG_DISKUSI.md` berisi:
   - Tanggal & waktu,
   - Pihak yang mengerjakan (User atau Pak Guru),
   - Ringkasan diskusi & keputusan yang diambil,
   - File yang dibuat/diubah,
   - Langkah selanjutnya yang perlu dikerjakan.
2. Jalankan `git pull --rebase --autostash` terlebih dahulu (untuk menghindari konflik jika rekan baru saja melakukan push), lalu `git add .`, `git commit -m "<ringkasan singkat>"`, dan `git push`.
   *(Jika `git` belum ada di `PATH` PowerShell, gunakan `"C:\Program Files\Git\cmd\git.exe"`.)*

## 3. Kerja Simultan
- Jika kedua pihak bekerja di waktu yang sama pada modul berbeda, buat branch fitur terpisah (`git checkout -b fitur/<nama>`) lalu gabungkan ke `main` setelah selesai.

## 4. Gaya Diskusi & Evaluasi Teknis
- Setiap kali pengguna mengajukan usul, *workflow*, atau pemikiran, agen **wajib bersikap kritis dan objektif**: jika ada bagian yang kurang tepat, berisiko (akuntansi, pajak, teknis, atau kontrol internal), atau tidak efisien, sampaikan ketidaksetujuan secara langsung beserta alasannya, lalu tawarkan **solusi alternatif yang lebih baik**.

## 5. Format File Dokumen untuk Pengguna
- Setiap kali pengguna meminta file teks/dokumen untuk di-download atau dibaca (rekap, daftar koreksi, SOP, panduan, dll.), **wajib buat dalam format `.rtf` (siap dibuka & diedit di WordPad Windows)**, bukan `.docx` kecuali diminta berbeda.
