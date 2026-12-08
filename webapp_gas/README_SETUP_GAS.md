# Panduan Deploy Web Form Input Manual (Google Apps Script)

Web Form ini digunakan untuk pencatatan **Penjualan Shift**, **Penerimaan BBM (DO/Flowmeter)**, dan **Biaya Operasional / Kas Kecil** dari Chrome tablet lapangan maupun PC pembukuan.

## Langkah Pemasangan (5 Menit)
1. Buka Google Drive Anda $\rightarrow$ buat **Google Spreadsheet** baru (beri nama mis. `SPBU Input Harian - Log`).
2. Di menu atas Spreadsheet, klik **Extensions (Ekstensi) $\rightarrow$ Apps Script**.
3. Hapus isi `Code.gs` bawaan, lalu salin seluruh isi file `webapp_gas/Code.gs` ke dalamnya.
4. Klik ikon **+** di sebelah *Files* $\rightarrow$ pilih **HTML** $\rightarrow$ beri nama `Index` (`Index.html`), lalu salin seluruh isi `webapp_gas/Index.html`.
5. Simpan (`Ctrl+S`), lalu di toolbar atas pilih fungsi **`setupSheetsAndProperties`** $\rightarrow$ klik **Run** (izinkan akses Sheets & Drive saat diminta).
   - Ini otomatis membuat 4 tab: `Penjualan_Shift`, `Penerimaan_BBM`, `Biaya_Operasional`, dan `Master_Operator` (PIN demo default: `1234` untuk `Operator Demo 1`).
6. *(Untuk langsung terhubung ke ERPNext `SPBU Demo`):*
   - Di ERPNext, buat API Key & API Secret (*My Settings $\rightarrow$ API Access $\rightarrow$ Generate Keys*).
   - Di Apps Script, buka **Project Settings (ikon roda gigi) $\rightarrow$ Script Properties**, lalu isi:
     - `ERPNEXT_API_KEY`: `<API Key Anda>`
     - `ERPNEXT_API_SECRET`: `<API Secret Anda>`
     - *(Opsional)* `DRIVE_FOLDER_ID`: ID folder Google Drive untuk menyimpan foto bukti.
     - *(Opsional)* `DEVICE_TOKEN`: token acak agar hanya perangkat yang membuka URL dengan `?token=...` yang bisa mengakses form.
7. Klik **Deploy $\rightarrow$ New deployment $\rightarrow$ Web app**:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone** (atau **Anyone with Google account**, diamankan dengan `DEVICE_TOKEN` + `PIN Operator`).
8. Buka URL Web App di Chrome tablet/PC. Jika API Key belum diisi, form tetap berjalan dan mencatat semua input rapi ke Google Sheets (`Status_ERPNext = QUEUED`).
