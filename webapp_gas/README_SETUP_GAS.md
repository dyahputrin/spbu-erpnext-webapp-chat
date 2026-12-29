# Panduan Deploy Web Form DEMO SPBU v1.2 (Google Apps Script)

Web Form **DEMO** ini sudah **disamakan 100% dengan Web Form Produksi v1.2** (`@3`), namun **terpisah total dari PT Asli** (`DEMO` = SPBU Kenjeran DEMO, `RNG` = SPBU Rangkah DEMO, `DMLG` = SPBU Malang DEMO).

Yang sudah masuk di v1.2 Demo:
- Urutan Tab 1–8 baru (`1. Pembelian` → `2. Penjualan BBM` → `3. Penjualan Oli/Non-BBM` → `4. Mutasi Kas & Bank` → `5. Biaya & Kas` → `6. Rekap Laporan` → `7. Kelola PIN` → `8. Posting Draft`).
- Pemisahan kanal `EDC` vs `QRIS` per bank, tanpa QRIS BI.
- Tangki 1 `RNG` & `DMLG` = `Pertamax Turbo`; `DMLG` dirapikan menjadi **5 tangki BBM**.
- Opsi centang `BBM Dalam Perjalanan` (`1153`) di Tab 1.
- PIN demo default: `1111` (DEMO), `2222` (DMLG), `3333` (RNG), `8888` (Supervisor), `9999` (Admin).

## Langkah Update / Deploy Ulang Web Form Demo (3 Menit)
1. Buka editor Apps Script **Demo** Anda (dari Spreadsheet Demo → **Extensions → Apps Script**).
2. Pastikan ada **3 file** dengan nama persis ini dan salin isinya dari folder `webapp_gas/`:
   - **`Demo_Config.gs`** *(Script baru — klik `+` → Script → beri nama `Demo_Config`)*
   - **`Code.gs`** *(ganti seluruh isi lama)*
   - **`Index.html`** *(ganti seluruh isi lama)*
3. Simpan (`Ctrl+S`). Jika ini pemasangan baru, jalankan **`setupSheetsAndProperties`** sekali.
4. Klik **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy** *(URL Web Form Demo tetap sama!)*.
5. Refresh (hard refresh `Ctrl+Shift+R`) halaman Web Form Demo di browser.
