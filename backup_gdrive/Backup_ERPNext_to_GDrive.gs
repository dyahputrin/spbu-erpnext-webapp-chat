/**
 * Auto-Backup ERPNext (Frappe Cloud) -> Google Drive
 * Berjalan 100% di server Google (Apps Script) — PC tidak perlu menyala.
 *
 * Setup pertama kali (lihat README_SETUP.md):
 * 1. Buka https://script.google.com -> Project Baru (terpisah dari Web Form Produksi!).
 * 2. Paste kode ini ke Code.gs, simpan.
 * 3. Isi Project Settings -> Script Properties:
 *    - ERPNEXT_URL         : https://sistem-spbu-arjuna.j.frappe.cloud
 *    - ERPNEXT_API_KEY     : (API Key user Admin / System Manager)
 *    - ERPNEXT_API_SECRET  : (API Secret)
 *    - BACKUP_FOLDER_ID    : (ID folder Google Drive privat, mis. Backups_SPBU)
 *    - RETENTION_DAYS      : 90   (opsional; default 90 hari)
 *    - ALERT_EMAIL         : (opsional; email tujuan jika backup gagal)
 * 4. Jalankan fungsi `testBackupConnection()` untuk verifikasi.
 * 5. Jalankan fungsi `runDailyBackupToDrive()` sekali untuk uji simpan ke Drive.
 * 6. Jalankan fungsi `installDailyTrigger()` sekali untuk aktifkan jadwal harian 08:30 WIB.
 */

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = (props.getProperty('ERPNEXT_URL') || 'https://sistem-spbu-arjuna.j.frappe.cloud').replace(/\/+$/, '');
  const apiKey = (props.getProperty('ERPNEXT_API_KEY') || '').trim();
  const apiSecret = (props.getProperty('ERPNEXT_API_SECRET') || '').trim();
  const folderId = (props.getProperty('BACKUP_FOLDER_ID') || '').trim();
  const retentionDays = parseInt(props.getProperty('RETENTION_DAYS') || '90', 10);
  const alertEmail = (props.getProperty('ALERT_EMAIL') || '').trim();

  if (!apiKey || !apiSecret) {
    throw new Error('ERPNEXT_API_KEY / ERPNEXT_API_SECRET belum diisi di Script Properties.');
  }
  return {
    baseUrl: baseUrl,
    authHeader: 'token ' + apiKey + ':' + apiSecret,
    folderId: folderId,
    retentionDays: isNaN(retentionDays) || retentionDays < 7 ? 90 : retentionDays,
    alertEmail: alertEmail
  };
}

function getLatestBackupInfo_(cfg) {
  const url = cfg.baseUrl + '/api/method/frappe.utils.backups.fetch_latest_backups';
  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { Authorization: cfg.authHeader, Accept: 'application/json' },
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code !== 200) {
    throw new Error('Gagal cek backup terbaru (HTTP ' + code + '): ' + text.slice(0, 300));
  }
  const json = JSON.parse(text);
  const msg = json && json.message ? json.message : null;
  if (!msg || !msg.database) {
    throw new Error('Respons ERPNext tidak memuat path backup database: ' + text.slice(0, 300));
  }
  return {
    raw: msg,
    databasePath: String(msg.database).trim()
  };
}

function buildDownloadUrls_(baseUrl, dbPath) {
  if (/^https?:\/\//i.test(dbPath)) return [dbPath];
  const fileName = dbPath.split('/').pop();
  const enc = encodeURIComponent(fileName);
  return [
    baseUrl + '/backups/' + enc,
    baseUrl + '/api/method/frappe.desk.page.backups.backups.download_backup?filename=' + enc,
    baseUrl + '/private/backups/' + enc
  ];
}

function getOrCreateFolder_(folderId) {
  if (folderId) {
    return DriveApp.getFolderById(folderId);
  }
  const name = 'Backups_SPBU_ERPNext';
  const existing = DriveApp.getFoldersByName(name);
  if (existing.hasNext()) return existing.next();
  return DriveApp.createFolder(name);
}

function notifyFailure_(cfg, err) {
  Logger.log('ERROR: ' + err.message);
  if (!cfg || !cfg.alertEmail) return;
  try {
    MailApp.sendEmail(
      cfg.alertEmail,
      '[SPBU ERP] Backup Otomatis ke Google Drive Gagal',
      'Waktu: ' + new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB\n' +
      'Detail: ' + err.message + '\n\n' +
      'Silakan cek log eksekusi Apps Script atau unduh manual dari /desk/build/backups.'
    );
  } catch (mailErr) {
    Logger.log('Gagal kirim email notifikasi: ' + mailErr.message);
  }
}

/**
 * Cek koneksi & tampilkan file backup terbaru tanpa menyimpan ke Drive.
 */
function testBackupConnection() {
  const cfg = getConfig_();
  const info = getLatestBackupInfo_(cfg);
  const fileName = info.databasePath.split('/').pop();
  const urls = buildDownloadUrls_(cfg.baseUrl, info.databasePath);
  Logger.log('OK! Backup database terbaru: ' + fileName);
  Logger.log('Download URL (utama): ' + urls[0]);
  Logger.log('Raw response: ' + JSON.stringify(info.raw));
  return { fileName: fileName, downloadUrl: urls[0] };
}

/**
 * Tarik file database backup (.sql.gz) terbaru dari ERPNext ke Google Drive.
 * Idempoten: jika nama file sudah ada di folder tujuan, dilewati.
 */
function runDailyBackupToDrive() {
  let cfg;
  try {
    cfg = getConfig_();
    const info = getLatestBackupInfo_(cfg);
    const fileName = info.databasePath.split('/').pop();
    const folder = getOrCreateFolder_(cfg.folderId);

    // Hindari duplikat jika backup hari ini sudah tersimpan
    const existing = folder.getFilesByName(fileName);
    if (existing.hasNext()) {
      const f = existing.next();
      Logger.log('SKIP: File sudah ada di Drive -> ' + fileName + ' (' + f.getSize() + ' byte)');
      return { status: 'skipped', fileName: fileName, size: f.getSize() };
    }

    // Unduh file .sql.gz dari ERPNext (coba /backups/, fallback download_backup & /private/backups/)
    const candidateUrls = buildDownloadUrls_(cfg.baseUrl, info.databasePath);
    let res = null;
    let usedUrl = '';
    let lastCode = 0;
    for (let i = 0; i < candidateUrls.length; i++) {
      usedUrl = candidateUrls[i];
      const attempt = UrlFetchApp.fetch(usedUrl, {
        method: 'get',
        headers: { Authorization: cfg.authHeader },
        followRedirects: true,
        muteHttpExceptions: true
      });
      lastCode = attempt.getResponseCode();
      if (lastCode === 200) {
        res = attempt;
        break;
      }
      Logger.log('SKIP URL (HTTP ' + lastCode + '): ' + usedUrl);
    }
    if (!res) {
      throw new Error('Gagal unduh file backup (HTTP ' + lastCode + '): ' + usedUrl);
    }
    Logger.log('Unduh berhasil dari: ' + usedUrl);

    const blob = res.getBlob().setName(fileName);
    const size = blob.getBytes().length;
    const contentType = String(res.getHeaders()['Content-Type'] || res.getHeaders()['content-type'] || '');

    // Pengaman: pastikan bukan halaman HTML login atau file kosong
    if (size < 10240 || /text\/html/i.test(contentType)) {
      throw new Error('File tidak valid (size=' + size + ', Content-Type=' + contentType + '). Kemungkinan ditolak login/permission.');
    }

    const saved = folder.createFile(blob);
    Logger.log('SUKSES: Tersimpan di Drive -> ' + saved.getName() + ' (' + size + ' byte) | ID: ' + saved.getId());

    // Bersihkan file lama di luar retensi
    const trashed = cleanupOldBackups_(folder, cfg.retentionDays);
    if (trashed > 0) {
      Logger.log('RETENSI: ' + trashed + ' file backup > ' + cfg.retentionDays + ' hari dipindah ke Trash.');
    }

    return { status: 'saved', fileName: fileName, size: size, fileId: saved.getId(), trashed: trashed };
  } catch (err) {
    notifyFailure_(cfg, err);
    throw err;
  }
}

function cleanupOldBackups_(folder, retentionDays) {
  const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  const files = folder.getFiles();
  let count = 0;
  while (files.hasNext()) {
    const f = files.next();
    if (/-database\.sql\.gz$/i.test(f.getName()) && f.getDateCreated().getTime() < cutoffMs) {
      f.setTrashed(true);
      count++;
    }
  }
  return count;
}

/**
 * Jalankan SEKALI untuk memasang jadwal otomatis setiap hari pukul 08:30 WIB
 * (setelah backup otomatis harian Frappe Cloud ~07:45 WIB).
 */
function installDailyTrigger() {
  const fnName = 'runDailyBackupToDrive';
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === fnName) {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger(fnName)
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .nearMinute(30)
    .inTimezone('Asia/Jakarta')
    .create();
  Logger.log('Trigger harian terpasang: ' + fnName + ' setiap hari ~08:30 WIB.');
}
