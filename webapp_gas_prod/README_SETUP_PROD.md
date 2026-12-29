# Panduan Deploy Web Form Produksi PT Asli (KJR, RKH, MLG)

Folder ini **terpisah 100%** dari Web Form Demo (`webapp_gas/`).

## File yang Di-upload ke Apps Script Produksi
1. `PT_Asli_Config.gs` — konfigurasi tunggal PT Asli (`KJR`, `RKH`, `MLG`), 25 SKU seragam, mapping rekening penampung settlement, dan `ENABLE_MYOB_REKAP = true`.
2. `Code.gs` — backend produksi (termasuk `EDC BNI 1139`, alur harga `PENDING` → Supervisor, dan Rekap Harian Siap Entry MYOB Tab 8).
3. `Index.html` — antarmuka Web Form produksi (`DD/MM/YYYY`, `EDC BNI`, tombol Cetak PDF/CSV Rekap MYOB).
4. `appsscript.json` — manifest Apps Script (`Asia/Jakarta`, V8).

## Langkah Deploy (Google Sheet Baru — Produksi)
1. Buat **Google Spreadsheet** baru di Drive `sistemspbuarjuna@gmail.com` (mis. `SPBU PT Asli - Log Produksi`).
2. Buka **Extensions → Apps Script**.
3. Tempel `PT_Asli_Config.gs`, `Code.gs`, dan `Index.html` (hapus kode bawaan terlebih dahulu).
4. Jalankan fungsi **`setupSheetsAndProperties`** sekali dari toolbar editor:
   - Otomatis membuat semua tab log (`Penjualan_Shift`, `Penjualan_NonBBM`, `Penerimaan_BBM`, `Mutasi_Kas_Bank`, `Biaya_Operasional`, `Harga_Aktif`, `Usulan_Harga`, `Master_Operator`).
   - Otomatis membuat **5 slot login** dengan **PIN acak 6 digit** (`Bendahara SPBU Kenjeran`, `Bendahara SPBU Rangkah`, `Bendahara SPBU Malang`, `Supervisor`, `Admin`).
   - Otomatis membuat `DEVICE_TOKEN` acak di **Script Properties**.
5. Buka **Project Settings → Script Properties** dan isi:
   - `ERPNEXT_URL`: `https://sistem-spbu-arjuna.j.frappe.cloud`
   - `ERPNEXT_API_KEY`: API Key aktif ERPNext
   - `ERPNEXT_API_SECRET`: API Secret aktif ERPNext
   - `DRIVE_FOLDER_ID`: ID folder Google Drive untuk arsip foto bukti PT Asli
6. Klik **Deploy → New deployment → Web app**:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone** (diamankan oleh `DEVICE_TOKEN` + PIN 6 digit)
7. Bagikan tautan dengan parameter `?token=<DEVICE_TOKEN>` (bisa ditambah `&pt=KJR`, `&pt=RKH`, atau `&pt=MLG`).
8. **Langkah Pertama Admin (sebelum 1 Jan 2027):** Login sebagai `Admin`, input harga jual & harga beli awal 25 SKU per 1 Jan 2027 di tab `Harga_Aktif` (atau lewat fitur Admin Harga).
