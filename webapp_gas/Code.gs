/**
 * Web Form Input Manual SPBU (Tahap 1) — Google Apps Script Backend
 * Terintegrasi ke Google Sheets (Log & Antrian), Google Drive (Foto Bukti),
 * dan ERPNext REST API (Multi-Company ready, default: SPBU Demo).
 */

const SHEET_NAMES = {
  SHIFT: 'Penjualan_Shift',
  NON_BBM: 'Penjualan_NonBBM',
  RECEIPT: 'Penerimaan_BBM',
  TRANSFER: 'Mutasi_Kas_Bank',
  EXPENSE: 'Biaya_Operasional',
  OPERATOR: 'Master_Operator'
};

function round2(n) {
  return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
}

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

  ensureSheet(ss, SHEET_NAMES.NON_BBM, [
    'Timestamp', 'Tanggal', 'Operator', 'Pembayaran', 'Item_Code', 'Gudang',
    'Qty', 'Harga_Per_Unit', 'Total_Rp', 'Akun_Kas', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc', 'Catatan'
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
    opSheet.appendRow(['Admin Pembukuan', '9999', 'Admin', 'YA']);
    opSheet.appendRow(['Supervisor / Pengawas', '8888', 'Supervisor', 'YA']);
    opSheet.appendRow(['Operator Demo 1', '1234', 'Operator', 'YA']);
  }

  const props = PropertiesService.getScriptProperties();
  const defaults = {
    ERPNEXT_URL: 'https://sistem-spbu-arjuna.j.frappe.cloud',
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
        operators.push({ name: String(r[0]), role: String(r[2] || '') });
      }
    });
  }
  operators.sort(function (a, b) {
    const aIsAdmin = a.role.toLowerCase() === 'admin' || a.name.toLowerCase().indexOf('admin') >= 0;
    const bIsAdmin = b.role.toLowerCase() === 'admin' || b.name.toLowerCase().indexOf('admin') >= 0;
    return (aIsAdmin === bIsAdmin) ? 0 : (aIsAdmin ? -1 : 1);
  });

  return {
    company: company,
    abbr: abbr,
    erpConfigured: erpConfigured,
    operators: operators.map(function (o) { return o.name; }),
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
    nonBbmItems: [
      { code: 'NBBM-PELUMAS', label: 'Pelumas / Oli', price: 55000, defaultWarehouse: 'Gudang Non-BBM - ' + abbr, income: '4201 - Penjualan Pelumas - ' + abbr, expense: '5201 - HPP Pelumas - ' + abbr },
      { code: 'NBBM-LPG-BRIGHTGAS', label: 'LPG / Bright Gas', price: 22000, defaultWarehouse: 'Gudang Non-BBM - ' + abbr, income: '4202 - Penjualan LPG / Bright Gas - ' + abbr, expense: '5202 - HPP LPG / Bright Gas - ' + abbr }
    ],
    expenseAccounts: [
      '6101 - Gaji & Upah Operator - ' + abbr,
      '6103 - Tunjangan & Bonus - ' + abbr,
      '6201 - Listrik (PLN) - ' + abbr,
      '6202 - Air (PDAM) & Pajak Air Bawah Tanah - ' + abbr,
      '6204 - Pemeliharaan Dispenser & Pompa - ' + abbr,
      '6206 - Pemeliharaan Bangunan & Kanopi - ' + abbr,
      '6208 - Kebersihan, Keamanan & K3 - ' + abbr,
      '6301 - ATK & Fotokopi - ' + abbr,
      '6302 - Telepon, Internet & Pulsa - ' + abbr,
      '6303 - Perjalanan Dinas & Transport - ' + abbr,
      '6304 - Transport Setoran ke Bank - ' + abbr,
      '6307 - Beban Kantor Lainnya - ' + abbr,
      '6309 - Iuran & Retribusi Lingkungan - ' + abbr,
      '6401 - Biaya Administrasi Bank - ' + abbr,
      '6605 - Beban Operasional Lain-lain - ' + abbr,
      '6606 - Biaya Pelanggan & Promosi - ' + abbr,
      '7201 - Sumbangan & Representasi - ' + abbr,
      '7202 - Entertainment & Insentif Tanpa Bukti Formal - ' + abbr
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

  const abbr = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
  const company = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
  const hppMap = {
    'BBM-PERTALITE': '5101 - HPP Pertalite - ' + abbr,
    'BBM-PERTAMAX': '5102 - HPP Pertamax - ' + abbr,
    'BBM-PERTAMAX-TURBO': '5103 - HPP Pertamax Turbo - ' + abbr,
    'BBM-BIOSOLAR': '5104 - HPP Bio Solar / Solar - ' + abbr,
    'BBM-DEXLITE': '5105 - HPP Dexlite - ' + abbr,
    'BBM-PERTAMINA-DEX': '5106 - HPP Pertamina Dex - ' + abbr
  };

  // Mendukung multi-baris BBM sekaligus (versi Bendahara) maupun 1 baris
  const rawItems = Array.isArray(data.items) && data.items.length > 0
    ? data.items
    : [{
        itemCode: data.itemCode,
        tangki: data.tangki,
        liter: data.inputMode === 'teller'
          ? Number((Number(data.meterAkhir || 0) - Number(data.meterAwal || 0)).toFixed(3))
          : Number(data.literLangsung || 0),
        harga: Number(data.harga || 0)
      }];

  const validItems = rawItems
    .map(function (it) {
      const liter = Number(Number(it.liter || 0).toFixed(3));
      const harga = Number(it.harga || 0);
      return {
        itemCode: it.itemCode,
        tangki: it.tangki,
        liter: liter,
        harga: harga,
        subtotal: round2(liter * harga)
      };
    })
    .filter(function (it) { return it.liter > 0; });

  if (validItems.length === 0) {
    throw new Error('Isi minimal 1 jenis BBM dengan liter lebih dari 0.');
  }

  let totalLiter = 0;
  let totalRp = 0;
  const erpItems = validItems.map(function (it) {
    totalLiter += it.liter;
    totalRp += it.subtotal;
    return {
      item_code: it.itemCode,
      qty: it.liter,
      rate: it.harga,
      warehouse: it.tangki,
      expense_account: hppMap[it.itemCode] || ('5101 - HPP Pertalite - ' + abbr)
    };
  });
  totalLiter = Number(totalLiter.toFixed(3));
  totalRp = round2(totalRp);

  const tipeBayar = data.paymentType || 'tunai';
  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'PENJUALAN_' + data.tanggal + '_' + tipeBayar.toUpperCase() + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const invPayload = {
      company: company,
      customer: 'Pelanggan Umum SPBU',
      posting_date: data.tanggal,
      set_posting_time: 1,
      update_stock: 1,
      remarks: 'Pembayaran: ' + tipeBayar.toUpperCase() + ' | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: erpItems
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
  const shiftSheet = ss.getSheetByName(SHEET_NAMES.SHIFT);
  validItems.forEach(function (it) {
    const tunai = tipeBayar === 'tunai' ? it.subtotal : 0;
    const nonTunai = tipeBayar === 'piutang' ? it.subtotal : 0;
    shiftSheet.appendRow([
      new Date(), data.tanggal, data.shift || 'Harian', data.operator, 'REKAP', it.itemCode, it.tangki,
      0, it.liter, it.liter, it.harga, it.subtotal, tunai, nonTunai, 0,
      fotoUrl, erpStatus, erpDoc, data.catatan || ''
    ]);
  });

  return { ok: true, liter: totalLiter, totalRp: totalRp, itemCount: validItems.length, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitFuelReceipt(data) {
  verifyOperatorPin(data.operator, data.pin);

  const actionType = data.receiptType || 'tebus_do';
  const abbr = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
  const company = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'DO_' + data.tanggal + '_' + data.noDo + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  const props = PropertiesService.getScriptProperties();
  const hasApi = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));

  if (actionType === 'tebus_do') {
    const pphMap = {
      'BBM-PERTALITE': '7101 - PPh 22 Final - Pertalite - ' + abbr,
      'BBM-PERTAMAX': '7102 - PPh 22 Final - Pertamax - ' + abbr,
      'BBM-PERTAMAX-TURBO': '7103 - PPh 22 Final - Pertamax Turbo - ' + abbr,
      'BBM-BIOSOLAR': '7104 - PPh 22 Final - Bio Solar / Solar - ' + abbr,
      'BBM-DEXLITE': '7105 - PPh 22 Final - Dexlite - ' + abbr,
      'BBM-PERTAMINA-DEX': '7106 - PPh 22 Final - Pertamina Dex - ' + abbr
    };
    const rawItems = Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : [{ itemCode: data.itemCode, literDo: data.literDo, hargaBeli: data.hargaBeli, pph22: data.pph22 || 0 }];
    const validItems = rawItems
      .map(function (it) {
        const l = Number(it.literDo || 0);
        const h = Number(it.hargaBeli || 0);
        const pph = round2(it.pph22 || 0);
        return { itemCode: it.itemCode, literDo: l, hargaBeli: h, subtotal: round2(l * h), pph22: pph };
      })
      .filter(function (it) { return it.literDo > 0; });

    if (validItems.length === 0) {
      throw new Error('Isi minimal 1 jenis BBM yang ditebus DO.');
    }

    const totalBeli = round2(validItems.reduce(function (s, it) { return s + it.subtotal; }, 0));
    const totalPph = round2(validItems.reduce(function (s, it) { return s + it.pph22; }, 0));
    const ringkasan = validItems.map(function (it) { return it.itemCode + ' ' + it.literDo + 'L'; }).join(', ');

    let pphDoc = '';
    if (hasApi) {
      const bankAccount = data.bankAccount || ('1121 - Bank Operasional 1 - ' + abbr);
      const res = postToErpNext('/api/resource/Payment Entry', {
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
        remarks: 'Tebus DO (Belum Bongkar): ' + ringkasan + ' | DO: ' + data.noDo + (totalPph > 0 ? ' | PPh 22: Rp ' + totalPph : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : '')
      });
      if (res.ok) {
        erpStatus = 'DRAFT_ERPNEXT';
        erpDoc = res.name || '';
      } else {
        erpStatus = 'ERROR: ' + res.error;
      }

      if (totalPph > 0) {
        const pphAccounts = [];
        validItems.forEach(function (it) {
          if (it.pph22 > 0) {
            pphAccounts.push({
              account: pphMap[it.itemCode] || ('7101 - PPh 22 Final - Pertalite - ' + abbr),
              debit_in_account_currency: it.pph22
            });
          }
        });
        pphAccounts.push({ account: bankAccount, credit_in_account_currency: totalPph });
        const pphRes = postToErpNext('/api/resource/Journal Entry', {
          company: company,
          posting_date: data.tanggal,
          voucher_type: 'Bank Entry',
          user_remark: 'PPh 22 Final Tebus DO ' + data.noDo + ' | Input: ' + data.operator,
          accounts: pphAccounts
        });
        if (pphRes.ok && pphRes.name) {
          pphDoc = pphRes.name;
          erpDoc = erpDoc ? (erpDoc + ' + ' + pphDoc) : pphDoc;
        }
      }
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const recSheet = ss.getSheetByName(SHEET_NAMES.RECEIPT);
    validItems.forEach(function (it) {
      const cat = (data.catatan ? data.catatan + ' | ' : '') + (it.pph22 > 0 ? 'PPh 22: Rp ' + it.pph22 : '');
      recSheet.appendRow([
        new Date(), data.tanggal, data.noDo, it.itemCode, 'BELUM BONGKAR (TEBUS DO)',
        it.literDo, it.literDo, 0, it.hargaBeli, it.subtotal,
        '', '', fotoUrl, erpStatus, erpDoc, cat
      ]);
    });

    return { ok: true, susut: 0, totalBeli: totalBeli, totalPph: totalPph, erpStatus: erpStatus, erpDoc: erpDoc };
  }

  // Mode Bongkar ke Tangki
  const literDo = Number(data.literDo);
  const literFlow = Number(data.literFlow || literDo);
  const susut = Number((literDo - literFlow).toFixed(3));
  const hargaBeli = Number(data.hargaBeli);
  const totalBeli = Math.round(literFlow * hargaBeli);

  if (hasApi) {
    const res = postToErpNext('/api/resource/Purchase Receipt', {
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
    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.RECEIPT).appendRow([
    new Date(), data.tanggal, data.noDo, data.itemCode, data.tangki,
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

function submitNonBbmSale(data) {
  verifyOperatorPin(data.operator, data.pin);

  const abbr = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
  const company = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
  const incomeMap = {
    'NBBM-PELUMAS': '4201 - Penjualan Pelumas - ' + abbr,
    'NBBM-LPG-BRIGHTGAS': '4202 - Penjualan LPG / Bright Gas - ' + abbr
  };
  const hppMap = {
    'NBBM-PELUMAS': '5201 - HPP Pelumas - ' + abbr,
    'NBBM-LPG-BRIGHTGAS': '5202 - HPP LPG / Bright Gas - ' + abbr
  };
  const defaultWh = 'Gudang Non-BBM - ' + abbr;

  const rawItems = Array.isArray(data.items) && data.items.length > 0
    ? data.items
    : [{ itemCode: data.itemCode, qty: data.qty, harga: data.harga, warehouse: data.warehouse || defaultWh }];

  const validItems = rawItems
    .map(function (it) {
      const qty = Number(it.qty || 0);
      const harga = Number(it.harga || 0);
      return {
        itemCode: it.itemCode,
        warehouse: it.warehouse || defaultWh,
        qty: qty,
        harga: harga,
        subtotal: round2(qty * harga)
      };
    })
    .filter(function (it) { return it.qty > 0; });

  if (validItems.length === 0) {
    throw new Error('Isi minimal 1 item Oli / Non-BBM dengan jumlah > 0.');
  }

  let totalQty = 0;
  let totalRp = 0;
  const erpItems = validItems.map(function (it) {
    totalQty += it.qty;
    totalRp += it.subtotal;
    return {
      item_code: it.itemCode,
      qty: it.qty,
      rate: it.harga,
      warehouse: it.warehouse,
      income_account: incomeMap[it.itemCode] || ('4201 - Penjualan Pelumas - ' + abbr),
      expense_account: hppMap[it.itemCode] || ('5201 - HPP Pelumas - ' + abbr)
    };
  });
  totalRp = round2(totalRp);

  const tipeBayar = data.paymentType || 'tunai';
  const akunKas = data.cashAccount || ('1114 - Kas Non-BBM (Oli & LPG) - ' + abbr);
  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'OLI_NONBBM_' + data.tanggal + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const invPayload = {
      company: company,
      customer: 'Pelanggan Umum SPBU',
      posting_date: data.tanggal,
      set_posting_time: 1,
      update_stock: 1,
      remarks: 'Penjualan Oli/Non-BBM (' + tipeBayar.toUpperCase() + ') | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: erpItems
    };
    if (tipeBayar === 'tunai') {
      invPayload.is_pos = 1;
      invPayload.payments = [{ mode_of_payment: 'Cash', account: akunKas, amount: totalRp }];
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
  const nonBbmSheet = ensureSheet(ss, SHEET_NAMES.NON_BBM, [
    'Timestamp', 'Tanggal', 'Operator', 'Pembayaran', 'Item_Code', 'Gudang',
    'Qty', 'Harga_Per_Unit', 'Total_Rp', 'Akun_Kas', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc', 'Catatan'
  ]);
  validItems.forEach(function (it) {
    nonBbmSheet.appendRow([
      new Date(), data.tanggal, data.operator, tipeBayar, it.itemCode, it.warehouse,
      it.qty, it.harga, it.subtotal, (tipeBayar === 'tunai' ? akunKas : 'Piutang'),
      fotoUrl, erpStatus, erpDoc, data.catatan || ''
    ]);
  });

  return { ok: true, totalQty: totalQty, totalRp: totalRp, itemCount: validItems.length, erpStatus: erpStatus, erpDoc: erpDoc };
}

function getOperatorRole(operatorName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  if (!opSheet || opSheet.getLastRow() <= 1) return '';
  const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 4).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(operatorName)) {
      return String(rows[i][2] || '');
    }
  }
  return '';
}

function normReportDate(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return s;
}

function getEntryReport(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator);
  const isPrivileged = role.toLowerCase() === 'admin' || role.toLowerCase() === 'supervisor';
  const startDate = normReportDate(data.startDate || '2000-01-01');
  const endDate = normReportDate(data.endDate || '2099-12-31');
  const txType = data.txType || 'all';

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rowsOut = [];
  const summary = { shiftRp: 0, shiftLiter: 0, nonBbmRp: 0, receiptRp: 0, pphRp: 0, transferRp: 0, expenseRp: 0 };

  function inRange(d) {
    return d && d >= startDate && d <= endDate;
  }

  if (txType === 'all' || txType === 'shift') {
    const sh = ss.getSheetByName(SHEET_NAMES.SHIFT);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 19).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[3] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const liter = Number(r[9] || 0);
        const rp = round2(r[11] || 0);
        summary.shiftLiter += liter;
        summary.shiftRp = round2(summary.shiftRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Penjualan BBM', operator: op,
          detail: r[5] + ' (' + liter + ' L, ' + r[6] + ')',
          nominal: rp, status: String(r[16] || ''), doc: String(r[17] || ''), catatan: String(r[18] || '')
        });
      });
    }
  }

  if (txType === 'all' || txType === 'non_bbm') {
    const sh = ss.getSheetByName(SHEET_NAMES.NON_BBM);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 14).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[2] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const rp = round2(r[8] || 0);
        summary.nonBbmRp = round2(summary.nonBbmRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Penjualan Oli/Non-BBM', operator: op,
          detail: r[4] + ' (' + r[6] + ' Unit, ' + r[3] + ')',
          nominal: rp, status: String(r[11] || ''), doc: String(r[12] || ''), catatan: String(r[13] || '')
        });
      });
    }
  }

  if (txType === 'all' || txType === 'receipt') {
    const sh = ss.getSheetByName(SHEET_NAMES.RECEIPT);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 16).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        if (!inRange(tgl)) return;
        const rp = round2(r[9] || 0);
        const cat = String(r[15] || '');
        const pphMatch = cat.match(/PPh 22:\s*Rp\s*([0-9.]+)/i);
        const pphVal = pphMatch ? round2(pphMatch[1]) : 0;
        summary.receiptRp = round2(summary.receiptRp + rp);
        summary.pphRp = round2(summary.pphRp + pphVal);
        rowsOut.push({
          tanggal: tgl, jenis: 'Pembelian / DO', operator: '-',
          detail: r[2] + ' | ' + r[3] + ' (' + r[6] + ' L)',
          nominal: rp, status: String(r[13] || ''), doc: String(r[14] || ''), catatan: cat
        });
      });
    }
  }

  if (txType === 'all' || txType === 'transfer') {
    const sh = ss.getSheetByName(SHEET_NAMES.TRANSFER);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[2] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const rp = round2(r[5] || 0);
        summary.transferRp = round2(summary.transferRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Mutasi Kas & Bank', operator: op,
          detail: r[3] + ' -> ' + r[4],
          nominal: rp, status: String(r[8] || ''), doc: String(r[9] || ''), catatan: String(r[6] || '')
        });
      });
    }
  }

  if (txType === 'all' || txType === 'expense') {
    const sh = ss.getSheetByName(SHEET_NAMES.EXPENSE);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[2] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const rp = round2(r[5] || 0);
        summary.expenseRp = round2(summary.expenseRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Biaya & Kas', operator: op,
          detail: r[3] + ' (' + r[4] + ')',
          nominal: rp, status: String(r[8] || ''), doc: String(r[9] || ''), catatan: String(r[6] || '')
        });
      });
    }
  }

  rowsOut.sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  summary.shiftLiter = Number(summary.shiftLiter.toFixed(3));

  return {
    ok: true,
    role: role || 'Operator',
    isPrivileged: isPrivileged,
    startDate: startDate,
    endDate: endDate,
    totalRows: rowsOut.length,
    summary: summary,
    rows: rowsOut.slice(0, 500)
  };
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

function submitNonBbmSale(data) {
  verifyOperatorPin(data.operator, data.pin);

  const abbr = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY_ABBR') || 'DEMO';
  const company = PropertiesService.getScriptProperties().getProperty('ERPNEXT_COMPANY') || 'SPBU Demo';
  const incomeMap = {
    'NBBM-PELUMAS': '4201 - Penjualan Pelumas - ' + abbr,
    'NBBM-LPG-BRIGHTGAS': '4202 - Penjualan LPG / Bright Gas - ' + abbr
  };
  const hppMap = {
    'NBBM-PELUMAS': '5201 - HPP Pelumas - ' + abbr,
    'NBBM-LPG-BRIGHTGAS': '5202 - HPP LPG / Bright Gas - ' + abbr
  };
  const defaultWh = 'Gudang Non-BBM - ' + abbr;

  const rawItems = Array.isArray(data.items) && data.items.length > 0
    ? data.items
    : [{ itemCode: data.itemCode, qty: data.qty, harga: data.harga, warehouse: data.warehouse || defaultWh }];

  const validItems = rawItems
    .map(function (it) {
      const qty = Number(it.qty || 0);
      const harga = Number(it.harga || 0);
      return {
        itemCode: it.itemCode,
        warehouse: it.warehouse || defaultWh,
        qty: qty,
        harga: harga,
        subtotal: round2(qty * harga)
      };
    })
    .filter(function (it) { return it.qty > 0; });

  if (validItems.length === 0) {
    throw new Error('Isi minimal 1 item Oli / Non-BBM dengan jumlah > 0.');
  }

  let totalQty = 0;
  let totalRp = 0;
  const erpItems = validItems.map(function (it) {
    totalQty += it.qty;
    totalRp += it.subtotal;
    return {
      item_code: it.itemCode,
      qty: it.qty,
      rate: it.harga,
      warehouse: it.warehouse,
      income_account: incomeMap[it.itemCode] || ('4201 - Penjualan Pelumas - ' + abbr),
      expense_account: hppMap[it.itemCode] || ('5201 - HPP Pelumas - ' + abbr)
    };
  });
  totalRp = round2(totalRp);

  const tipeBayar = data.paymentType || 'tunai';
  const akunKas = data.cashAccount || ('1114 - Kas Non-BBM (Oli & LPG) - ' + abbr);
  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'OLI_NONBBM_' + data.tanggal + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const invPayload = {
      company: company,
      customer: 'Pelanggan Umum SPBU',
      posting_date: data.tanggal,
      set_posting_time: 1,
      update_stock: 1,
      remarks: 'Penjualan Oli/Non-BBM (' + tipeBayar.toUpperCase() + ') | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: erpItems
    };
    if (tipeBayar === 'tunai') {
      invPayload.is_pos = 1;
      invPayload.payments = [{ mode_of_payment: 'Cash', account: akunKas, amount: totalRp }];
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
  const nonBbmSheet = ensureSheet(ss, SHEET_NAMES.NON_BBM, [
    'Timestamp', 'Tanggal', 'Operator', 'Pembayaran', 'Item_Code', 'Gudang',
    'Qty', 'Harga_Per_Unit', 'Total_Rp', 'Akun_Kas', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc', 'Catatan'
  ]);
  validItems.forEach(function (it) {
    nonBbmSheet.appendRow([
      new Date(), data.tanggal, data.operator, tipeBayar, it.itemCode, it.warehouse,
      it.qty, it.harga, it.subtotal, (tipeBayar === 'tunai' ? akunKas : 'Piutang'),
      fotoUrl, erpStatus, erpDoc, data.catatan || ''
    ]);
  });

  return { ok: true, totalQty: totalQty, totalRp: totalRp, itemCount: validItems.length, erpStatus: erpStatus, erpDoc: erpDoc };
}

function getOperatorRole(operatorName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  if (!opSheet || opSheet.getLastRow() <= 1) return '';
  const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 4).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(operatorName)) {
      return String(rows[i][2] || '');
    }
  }
  return '';
}

function normReportDate(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return s;
}

function getEntryReport(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator);
  const isPrivileged = role.toLowerCase() === 'admin' || role.toLowerCase() === 'supervisor';
  const startDate = normReportDate(data.startDate || '2000-01-01');
  const endDate = normReportDate(data.endDate || '2099-12-31');
  const txType = data.txType || 'all';

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rowsOut = [];
  const summary = { shiftRp: 0, shiftLiter: 0, nonBbmRp: 0, receiptRp: 0, pphRp: 0, transferRp: 0, expenseRp: 0 };

  function inRange(d) {
    return d && d >= startDate && d <= endDate;
  }

  if (txType === 'all' || txType === 'shift') {
    const sh = ss.getSheetByName(SHEET_NAMES.SHIFT);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 19).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[3] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const liter = Number(r[9] || 0);
        const rp = round2(r[11] || 0);
        summary.shiftLiter += liter;
        summary.shiftRp = round2(summary.shiftRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Penjualan BBM', operator: op,
          detail: r[5] + ' (' + liter + ' L, ' + r[6] + ')',
          nominal: rp, status: String(r[16] || ''), doc: String(r[17] || ''), catatan: String(r[18] || '')
        });
      });
    }
  }

  if (txType === 'all' || txType === 'non_bbm') {
    const sh = ss.getSheetByName(SHEET_NAMES.NON_BBM);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 14).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[2] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const rp = round2(r[8] || 0);
        summary.nonBbmRp = round2(summary.nonBbmRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Penjualan Oli/Non-BBM', operator: op,
          detail: r[4] + ' (' + r[6] + ' Unit, ' + r[3] + ')',
          nominal: rp, status: String(r[11] || ''), doc: String(r[12] || ''), catatan: String(r[13] || '')
        });
      });
    }
  }

  if (txType === 'all' || txType === 'receipt') {
    const sh = ss.getSheetByName(SHEET_NAMES.RECEIPT);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 16).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        if (!inRange(tgl)) return;
        const rp = round2(r[9] || 0);
        const cat = String(r[15] || '');
        const pphMatch = cat.match(/PPh 22:\s*Rp\s*([0-9.]+)/i);
        const pphVal = pphMatch ? round2(pphMatch[1]) : 0;
        summary.receiptRp = round2(summary.receiptRp + rp);
        summary.pphRp = round2(summary.pphRp + pphVal);
        rowsOut.push({
          tanggal: tgl, jenis: 'Pembelian / DO', operator: '-',
          detail: r[2] + ' | ' + r[3] + ' (' + r[6] + ' L)',
          nominal: rp, status: String(r[13] || ''), doc: String(r[14] || ''), catatan: cat
        });
      });
    }
  }

  if (txType === 'all' || txType === 'transfer') {
    const sh = ss.getSheetByName(SHEET_NAMES.TRANSFER);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[2] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const rp = round2(r[5] || 0);
        summary.transferRp = round2(summary.transferRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Mutasi Kas & Bank', operator: op,
          detail: r[3] + ' -> ' + r[4],
          nominal: rp, status: String(r[8] || ''), doc: String(r[9] || ''), catatan: String(r[6] || '')
        });
      });
    }
  }

  if (txType === 'all' || txType === 'expense') {
    const sh = ss.getSheetByName(SHEET_NAMES.EXPENSE);
    if (sh && sh.getLastRow() > 1) {
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getValues();
      vals.forEach(function (r) {
        const tgl = normReportDate(r[1]);
        const op = String(r[2] || '');
        if (!inRange(tgl)) return;
        if (!isPrivileged && op && op !== data.operator) return;
        const rp = round2(r[5] || 0);
        summary.expenseRp = round2(summary.expenseRp + rp);
        rowsOut.push({
          tanggal: tgl, jenis: 'Biaya & Kas', operator: op,
          detail: r[3] + ' (' + r[4] + ')',
          nominal: rp, status: String(r[8] || ''), doc: String(r[9] || ''), catatan: String(r[6] || '')
        });
      });
    }
  }

  rowsOut.sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  summary.shiftLiter = Number(summary.shiftLiter.toFixed(3));

  return {
    ok: true,
    role: role || 'Operator',
    isPrivileged: isPrivileged,
    startDate: startDate,
    endDate: endDate,
    totalRows: rowsOut.length,
    summary: summary,
    rows: rowsOut.slice(0, 500)
  };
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
