/**
 * Web Form Input Manual SPBU (Tahap 1) — Google Apps Script Backend
 * Terintegrasi ke Google Sheets (Log & Antrian), Google Drive (Foto Bukti),
 * dan ERPNext REST API (Multi-Company ready, default: SPBU Demo).
 */

const SHEET_NAMES = {
  SHIFT: 'Penjualan_Shift',
  RECEIPT: 'Penerimaan_BBM',
  TRANSFER: 'Mutasi_Kas_Bank',
  EXPENSE: 'Biaya_Operasional',
  OPERATOR: 'Master_Operator'
};

function doGet(e) {
  const props = PropertiesService.getScriptProperties();
  const requiredToken = props.getProperty('DEVICE_TOKEN') || '';
  const providedToken = (e && e.parameter && e.parameter.token) ? e.parameter.token : '';

  if (requiredToken && providedToken !== requiredToken) {
    return HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;padding:24px;max-width:480px;margin:auto;">' +
      '<h2>Akses Ditolak</h2>' +
      '<p>Perangkat ini belum terdaftar. Buka tautan Web App menggunakan parameter <code>?token=...</code> yang valid.</p>' +
      '</div>'
    ).setTitle('Akses Ditolak - SPBU Web Form');
  }

  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('SPBU Input Harian - ERPNext')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

/**
 * Jalankan fungsi ini SEKALI setelah menempelkan skrip di Google Sheet baru
 * untuk membuat tab sheet & Script Properties default.
 */
function setupSheetsAndProperties() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheet(ss, SHEET_NAMES.SHIFT, [
    'Timestamp', 'Tanggal', 'Shift', 'Operator', 'Nozzle', 'Item_Code', 'Tangki',
    'Meter_Awal', 'Meter_Akhir', 'Liter_Terjual', 'Harga_Per_Liter', 'Total_Rp',
    'Tunai_Rp', 'QRIS_EDC_Rp', 'Selisih_Rp', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc', 'Catatan'
  ]);

  ensureSheet(ss, SHEET_NAMES.RECEIPT, [
    'Timestamp', 'Tanggal', 'No_DO_LO', 'Item_Code', 'Tangki_Tujuan',
    'Liter_DO', 'Liter_Flowmeter', 'Susut_Liter', 'Harga_Beli_Per_Liter', 'Total_Beli_Rp',
    'No_Polisi', 'Awak_Tangki', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc', 'Catatan'
  ]);

  ensureSheet(ss, SHEET_NAMES.EXPENSE, [
    'Timestamp', 'Tanggal', 'Operator_Kasir', 'Akun_Beban', 'Sumber_Dana',
    'Nominal_Rp', 'Keterangan', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc'
  ]);

  ensureSheet(ss, SHEET_NAMES.TRANSFER, [
    'Timestamp', 'Tanggal', 'Operator_Kasir', 'Dari_Akun', 'Ke_Akun',
    'Nominal_Rp', 'Keterangan', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc'
  ]);

  const opSheet = ensureSheet(ss, SHEET_NAMES.OPERATOR, ['Nama_Operator', 'PIN', 'Role', 'Aktif']);
  if (opSheet.getLastRow() === 1) {
    opSheet.appendRow(['Operator Demo 1', '1234', 'Operator', 'YA']);
    opSheet.appendRow(['Admin Pembukuan', '9999', 'Admin', 'YA']);
  }

  const props = PropertiesService.getScriptProperties();
  const defaults = {
    ERPNEXT_URL: 'https://spbu-erpnext-test.v.frappe.cloud',
    ERPNEXT_COMPANY: 'SPBU Demo',
    ERPNEXT_COMPANY_ABBR: 'DEMO',
    ERPNEXT_API_KEY: '',
    ERPNEXT_API_SECRET: '',
    DRIVE_FOLDER_ID: '',
    DEVICE_TOKEN: ''
  };
  Object.keys(defaults).forEach(function (k) {
    if (props.getProperty(k) === null) {
      props.setProperty(k, defaults[k]);
    }
  });
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Mengambil konfigurasi dropdown awal untuk form (tanpa membocorkan PIN atau API Secret).
 */
function getInitialConfig() {
  const props = PropertiesService.getScriptProperties();
  const company = props.getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
  const abbr = props.getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
  const erpConfigured = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  const operators = [];
  if (opSheet && opSheet.getLastRow() > 1) {
    const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 4).getValues();
    rows.forEach(function (r) {
      if (String(r[3]).toUpperCase() === 'YA' && r[0]) {
        operators.push(String(r[0]));
      }
    });
  }

  return {
    company: company,
    abbr: abbr,
    erpConfigured: erpConfigured,
    operators: operators,
    fuelItems: [
      { code: 'BBM-PERTALITE', label: 'Pertalite', price: 10000, buyPrice: 9640, defaultTank: 'Tangki 1 Pertalite - ' + abbr, income: '4101 - Penjualan Pertalite - ' + abbr, expense: '5101 - HPP Pertalite - ' + abbr },
      { code: 'BBM-PERTAMAX', label: 'Pertamax', price: 15950, buyPrice: 15310, defaultTank: 'Tangki 3 Pertamax - ' + abbr, income: '4102 - Penjualan Pertamax - ' + abbr, expense: '5102 - HPP Pertamax - ' + abbr },
      { code: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', price: 19600, buyPrice: 18870, defaultTank: 'Tangki 6 Pertamax Turbo - ' + abbr, income: '4103 - Penjualan Pertamax Turbo - ' + abbr, expense: '5103 - HPP Pertamax Turbo - ' + abbr },
      { code: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', price: 6800, buyPrice: 6538, defaultTank: 'Tangki 4 Bio Solar - ' + abbr, income: '4104 - Penjualan Bio Solar / Solar - ' + abbr, expense: '5104 - HPP Bio Solar / Solar - ' + abbr },
      { code: 'BBM-DEXLITE', label: 'Dexlite', price: 23700, buyPrice: 23085, defaultTank: 'Tangki 5 Dexlite - ' + abbr, income: '4105 - Penjualan Dexlite - ' + abbr, expense: '5105 - HPP Dexlite - ' + abbr },
      { code: 'BBM-PERTAMINA-DEX', label: 'Pertamina Dex', price: 24500, buyPrice: 23800, defaultTank: 'Tangki 5 Dexlite - ' + abbr, income: '4106 - Penjualan Pertamina Dex - ' + abbr, expense: '5106 - HPP Pertamina Dex - ' + abbr }
    ],
    tanks: [
      'Tangki 1 Pertalite - ' + abbr,
      'Tangki 2 Pertalite - ' + abbr,
      'Tangki 3 Pertamax - ' + abbr,
      'Tangki 4 Bio Solar - ' + abbr,
      'Tangki 5 Dexlite - ' + abbr,
      'Tangki 6 Pertamax Turbo - ' + abbr
    ],
    expenseAccounts: [
      '6101 - Gaji & Upah Operator - ' + abbr,
      '6201 - Listrik (PLN) - ' + abbr,
      '6202 - Air (PDAM) & Pajak Air Bawah Tanah - ' + abbr,
      '6204 - Pemeliharaan Dispenser & Pompa - ' + abbr,
      '6208 - Kebersihan, Keamanan & K3 - ' + abbr,
      '6301 - ATK & Fotokopi - ' + abbr,
      '6302 - Telepon, Internet & Pulsa - ' + abbr,
      '6304 - Transport Setoran ke Bank - ' + abbr,
      '6605 - Beban Operasional Lain-lain - ' + abbr
    ],
    cashSources: [
      '1112 - Kas Kecil (Petty Cash) - ' + abbr,
      '1111 - Brankas (Kas Besar) - ' + abbr,
      '1113 - Kas Shift - Transit Setoran Operator - ' + abbr,
      '1114 - Kas Non-BBM (Oli & LPG) - ' + abbr,
      '1121 - Bank Operasional 1 - ' + abbr,
      '1123 - Bank Penebusan DO Pertamina - ' + abbr
    ]
  };
}

function verifyOperatorPin(operatorName, pin) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  if (!opSheet || opSheet.getLastRow() <= 1) {
    throw new Error('Sheet Master_Operator belum memiliki data.');
  }
  const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 4).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(operatorName) && String(rows[i][3]).toUpperCase() === 'YA') {
      if (String(rows[i][1]) === String(pin)) {
        return true;
      }
      throw new Error('PIN Operator salah.');
    }
  }
  throw new Error('Operator tidak ditemukan atau nonaktif.');
}

function savePhotoToDrive(base64Data, filename) {
  if (!base64Data) return '';
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty('DRIVE_FOLDER_ID');
  const parts = base64Data.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const bytes = Utilities.base64Decode(parts[1]);
  const blob = Utilities.newBlob(bytes, mimeType, filename);

  const file = folderId
    ? DriveApp.getFolderById(folderId).createFile(blob)
    : DriveApp.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getUrl();
}

function submitShiftSale(data) {
  verifyOperatorPin(data.operator, data.pin);

  const mode = data.inputMode || 'rekap';
  let meterAwal = 0;
  let meterAkhir = 0;
  let liter = 0;

  if (mode === 'rekap') {
    liter = Number(Number(data.literLangsung || 0).toFixed(3));
    if (liter <= 0) {
      throw new Error('Total Liter harus lebih dari 0.');
    }
    meterAkhir = liter;
  } else {
    meterAwal = Number(data.meterAwal || 0);
    meterAkhir = Number(data.meterAkhir || 0);
    if (meterAkhir < meterAwal) {
      throw new Error('Meter Akhir tidak boleh lebih kecil dari Meter Awal.');
    }
    liter = Number((meterAkhir - meterAwal).toFixed(3));
  }

  const harga = Number(data.harga);
  const totalRp = Math.round(liter * harga);
  const tipeBayar = data.paymentType || 'tunai';
  const tunai = tipeBayar === 'tunai' ? totalRp : Number(data.tunai || 0);
  const nonTunai = tipeBayar === 'piutang' ? totalRp : Number(data.nonTunai || 0);
  const selisih = (tunai + nonTunai) - totalRp;

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'SHIFT_' + data.tanggal + '_' + (data.nozzle || 'REKAP') + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const abbr = props.getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
    const company = props.getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
    const hppMap = {
      'BBM-PERTALITE': '5101 - HPP Pertalite - ' + abbr,
      'BBM-PERTAMAX': '5102 - HPP Pertamax - ' + abbr,
      'BBM-PERTAMAX-TURBO': '5103 - HPP Pertamax Turbo - ' + abbr,
      'BBM-BIOSOLAR': '5104 - HPP Bio Solar / Solar - ' + abbr,
      'BBM-DEXLITE': '5105 - HPP Dexlite - ' + abbr,
      'BBM-PERTAMINA-DEX': '5106 - HPP Pertamina Dex - ' + abbr
    };
    const invPayload = {
      company: company,
      customer: 'Pelanggan Umum SPBU',
      posting_date: data.tanggal,
      set_posting_time: 1,
      update_stock: 1,
      remarks: 'Mode: ' + mode + ' | Pembayaran: ' + tipeBayar.toUpperCase() + ' | Shift ' + data.shift + ' | Operator: ' + data.operator + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: [
        {
          item_code: data.itemCode,
          qty: liter,
          rate: harga,
          warehouse: data.tangki,
          expense_account: hppMap[data.itemCode] || ('5101 - HPP Pertalite - ' + abbr)
        }
      ]
    };

    if (tipeBayar === 'tunai') {
      invPayload.is_pos = 1;
      invPayload.payments = [
        {
          mode_of_payment: 'Cash',
          account: '1111 - Brankas (Kas Besar) - ' + abbr,
          amount: totalRp
        }
      ];
    }

    const res = postToErpNext('/api/resource/Sales Invoice', invPayload);
    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.SHIFT).appendRow([
    new Date(), data.tanggal, data.shift, data.operator, data.nozzle || 'REKAP', data.itemCode, data.tangki,
    meterAwal, meterAkhir, liter, harga, totalRp, tunai, nonTunai, selisih,
    fotoUrl, erpStatus, erpDoc, data.catatan || ''
  ]);

  return { ok: true, liter: liter, totalRp: totalRp, selisih: selisih, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitFuelReceipt(data) {
  verifyOperatorPin(data.operator, data.pin);

  const actionType = data.receiptType || 'bongkar';
  const literDo = Number(data.literDo);
  const literFlow = actionType === 'tebus_do' ? literDo : Number(data.literFlow || literDo);
  const susut = Number((literDo - literFlow).toFixed(3));
  const hargaBeli = Number(data.hargaBeli);
  const totalBeli = Math.round(literFlow * hargaBeli);

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'DO_' + data.tanggal + '_' + data.noDo + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const abbr = props.getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
    const company = props.getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
    let res;

    if (actionType === 'tebus_do') {
      const bankAccount = data.bankAccount || ('1121 - Bank Operasional 1 - ' + abbr);
      res = postToErpNext('/api/resource/Payment Entry', {
        company: company,
        payment_type: 'Pay',
        party_type: 'Supplier',
        party: 'PT Pertamina Patra Niaga',
        posting_date: data.tanggal,
        paid_from: bankAccount,
        paid_to: '2111 - Hutang Usaha - Pertamina - ' + abbr,
        paid_amount: totalBeli,
        received_amount: totalBeli,
        reference_no: data.noDo,
        reference_date: data.tanggal,
        remarks: 'Tebus DO (Belum Bongkar): ' + data.itemCode + ' ' + literDo + ' L @ ' + hargaBeli + ' | DO: ' + data.noDo + (fotoUrl ? ' | Foto: ' + fotoUrl : '')
      });
    } else {
      res = postToErpNext('/api/resource/Purchase Receipt', {
        company: company,
        supplier: 'PT Pertamina Patra Niaga',
        posting_date: data.tanggal,
        set_posting_time: 1,
        remarks: 'DO/LO: ' + data.noDo + ' | Nopol: ' + (data.nopol || '-') + ' | Susut: ' + susut + ' L' + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
        items: [
          {
            item_code: data.itemCode,
            qty: literFlow,
            rate: hargaBeli,
            warehouse: data.tangki
          }
        ]
      });
    }

    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.RECEIPT).appendRow([
    new Date(), data.tanggal, data.noDo, data.itemCode, actionType === 'tebus_do' ? 'BELUM BONGKAR (TEBUS DO)' : data.tangki,
    literDo, literFlow, susut, hargaBeli, totalBeli,
    data.nopol || '', data.awak || '', fotoUrl, erpStatus, erpDoc, data.catatan || ''
  ]);

  return { ok: true, susut: susut, totalBeli: totalBeli, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitCashTransfer(data) {
  verifyOperatorPin(data.operator, data.pin);

  const nominal = Number(data.nominal);
  if (nominal <= 0) {
    throw new Error('Nominal mutasi harus lebih dari 0.');
  }
  if (data.dariAkun === data.keAkun) {
    throw new Error('Akun asal dan akun tujuan tidak boleh sama.');
  }

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'MUTASI_' + data.tanggal + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const company = props.getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
    const res = postToErpNext('/api/resource/Journal Entry', {
      company: company,
      posting_date: data.tanggal,
      voucher_type: 'Contra Entry',
      user_remark: data.keterangan + ' | Input: ' + data.operator + (fotoUrl ? ' | Bukti: ' + fotoUrl : ''),
      accounts: [
        { account: data.keAkun, debit_in_account_currency: nominal },
        { account: data.dariAkun, credit_in_account_currency: nominal }
      ]
    });
    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.TRANSFER).appendRow([
    new Date(), data.tanggal, data.operator, data.dariAkun, data.keAkun,
    nominal, data.keterangan, fotoUrl, erpStatus, erpDoc
  ]);

  return { ok: true, nominal: nominal, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitExpense(data) {
  verifyOperatorPin(data.operator, data.pin);

  const nominal = Number(data.nominal);
  if (nominal <= 0) {
    throw new Error('Nominal biaya harus lebih dari 0.');
  }

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'BIAYA_' + data.tanggal + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const company = props.getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
    const res = postToErpNext('/api/resource/Journal Entry', {
      company: company,
      posting_date: data.tanggal,
      voucher_type: 'Cash Entry',
      user_remark: data.keterangan + ' | Input: ' + data.operator + (fotoUrl ? ' | Nota: ' + fotoUrl : ''),
      accounts: [
        { account: data.akunBeban, debit_in_account_currency: nominal },
        { account: data.sumberDana, credit_in_account_currency: nominal }
      ]
    });
    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.EXPENSE).appendRow([
    new Date(), data.tanggal, data.operator, data.akunBeban, data.sumberDana,
    nominal, data.keterangan, fotoUrl, erpStatus, erpDoc
  ]);

  return { ok: true, nominal: nominal, erpStatus: erpStatus, erpDoc: erpDoc };
}

function postToErpNext(endpoint, payload) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = (props.getProperty('ERPNEXT_URL') || '').replace(/\/+$/, '');
  const apiKey = props.getProperty('ERPNEXT_API_KEY');
  const apiSecret = props.getProperty('ERPNEXT_API_SECRET');

  try {
    const resp = UrlFetchApp.fetch(baseUrl + endpoint, {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'token ' + apiKey + ':' + apiSecret
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const code = resp.getResponseCode();
    const json = JSON.parse(resp.getContentText() || '{}');
    if (code >= 200 && code < 300 && json.data) {
      return { ok: true, name: json.data.name };
    }
    return { ok: false, error: 'HTTP ' + code + ' ' + (json.exception || json._server_messages || resp.getContentText()) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
