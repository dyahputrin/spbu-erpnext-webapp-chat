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

const COMPANY_CATALOG = {
  DEMO: {
    company: 'SPBU Kenjeran (DEMO)',
    abbr: 'DEMO',
    extraBanks: [
      '11201 - Bank Mandiri - DEMO'
    ],
    extraTanks: []
  },
  MLG: {
    company: 'SPBU Malang (DEMO)',
    abbr: 'MLG',
    extraBanks: [
      '11202 - Bank BCA Kas Kecil - MLG',
      '11203 - Bank BCA - MLG',
      '11204 - Bank BNI - MLG',
      '11205 - Bank BRI - MLG',
      '11206 - Bank Mandiri - MLG'
    ],
    extraTanks: []
  },
  RNG: {
    company: 'SPBU Rangkah (DEMO)',
    abbr: 'RNG',
    extraBanks: [
      '11201 - Bank BCA Oli - RNG',
      '11202 - Bank BCA Kas Kecil - RNG',
      '11203 - Bank Mandiri Oli - RNG',
      '11204 - Bank Mandiri K - RNG',
      '11206 - Bank Mandiri CV Tri Patra - RNG',
      '11207 - Bank Mandiri PT Arjuna Tri Patra - RNG',
      '11208 - Bank BRI KEU - RNG'
    ],
    extraTanks: []
  }
};

const DEFAULT_OPERATORS = [
  { name: 'Bendahara SPBU Kenjeran (DEMO)', pin: '1111', role: 'Bendahara', lockedAbbr: 'DEMO' },
  { name: 'Bendahara SPBU Malang (DEMO)', pin: '2222', role: 'Bendahara', lockedAbbr: 'MLG' },
  { name: 'Bendahara SPBU Rangkah (DEMO)', pin: '3333', role: 'Bendahara', lockedAbbr: 'RNG' },
  { name: 'Supervisor / Pengawas', pin: '8888', role: 'Supervisor', lockedAbbr: '' },
  { name: 'Admin Pembukuan', pin: '9999', role: 'Admin', lockedAbbr: '' }
];

function buildCompanyConfig(abbr) {
  const entry = COMPANY_CATALOG[abbr] || COMPANY_CATALOG.DEMO;
  const a = entry.abbr;
  const baseCash = [
    '1112 - Kas Kecil (Petty Cash) - ' + a,
    '1111 - Brankas (Kas Besar) - ' + a,
    '1113 - Kas Shift - Transit Setoran Operator - ' + a,
    '1114 - Kas Non-BBM (Oli & LPG) - ' + a,
    '1115 - Kas Gaji - ' + a,
    '1121 - Bank Operasional 1 - ' + a,
    '1123 - Bank Penebusan DO Pertamina - ' + a
  ];
  const fuelItems = a === 'MLG' ? [
    { code: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo (Tangki 1 - 24 KL)', price: 19600, buyPrice: 18870, defaultTank: 'Tangki 6 Pertamax Turbo - MLG', income: '4103 - Penjualan Pertamax Turbo - MLG', expense: '5103 - HPP Pertamax Turbo - MLG' },
    { code: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar (Tangki 2 - 30 KL)', price: 6800, buyPrice: 6538, defaultTank: 'Tangki 4 Bio Solar - MLG', income: '4104 - Penjualan Bio Solar / Solar - MLG', expense: '5104 - HPP Bio Solar / Solar - MLG' },
    { code: 'BBM-PERTALITE', label: 'Pertalite (Tangki 3 - 30 KL)', price: 10000, buyPrice: 9640, defaultTank: 'Tangki 1 Pertalite - MLG', income: '4101 - Penjualan Pertalite - MLG', expense: '5101 - HPP Pertalite - MLG' },
    { code: 'BBM-PERTAMAX', label: 'Pertamax (Tangki 4 - 15 KL)', price: 15950, buyPrice: 15310, defaultTank: 'Tangki 3 Pertamax - MLG', income: '4102 - Penjualan Pertamax - MLG', expense: '5102 - HPP Pertamax - MLG' },
    { code: 'BBM-PERTAMINA-DEX', label: 'Pertamina Dex (Tangki 5 - 15 KL)', price: 24500, buyPrice: 23800, defaultTank: 'Tangki 5 Dexlite - MLG', income: '4106 - Penjualan Pertamina Dex - MLG', expense: '5106 - HPP Pertamina Dex - MLG' }
  ] : [
    { code: 'BBM-PERTALITE', label: 'Pertalite', price: 10000, buyPrice: 9640, defaultTank: 'Tangki 1 Pertalite - ' + a, income: '4101 - Penjualan Pertalite - ' + a, expense: '5101 - HPP Pertalite - ' + a },
    { code: 'BBM-PERTAMAX', label: 'Pertamax', price: 15950, buyPrice: 15310, defaultTank: 'Tangki 3 Pertamax - ' + a, income: '4102 - Penjualan Pertamax - ' + a, expense: '5102 - HPP Pertamax - ' + a },
    { code: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', price: 19600, buyPrice: 18870, defaultTank: 'Tangki 6 Pertamax Turbo - ' + a, income: '4103 - Penjualan Pertamax Turbo - ' + a, expense: '5103 - HPP Pertamax Turbo - ' + a },
    { code: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', price: 6800, buyPrice: 6538, defaultTank: 'Tangki 4 Bio Solar - ' + a, income: '4104 - Penjualan Bio Solar / Solar - ' + a, expense: '5104 - HPP Bio Solar / Solar - ' + a },
    { code: 'BBM-DEXLITE', label: 'Dexlite', price: 23700, buyPrice: 23085, defaultTank: 'Tangki 5 Dexlite - ' + a, income: '4105 - Penjualan Dexlite - ' + a, expense: '5105 - HPP Dexlite - ' + a },
    { code: 'BBM-PERTAMINA-DEX', label: 'Pertamina Dex', price: 24500, buyPrice: 23800, defaultTank: 'Tangki 5 Dexlite - ' + a, income: '4106 - Penjualan Pertamina Dex - ' + a, expense: '5106 - HPP Pertamina Dex - ' + a }
  ];
  const baseTanks = [
    'Tangki 1 Pertalite - ' + a,
    'Tangki 2 Pertalite - ' + a,
    'Tangki 3 Pertamax - ' + a,
    'Tangki 4 Bio Solar - ' + a,
    'Tangki 5 Dexlite - ' + a,
    'Tangki 6 Pertamax Turbo - ' + a
  ];
  return {
    company: entry.company,
    abbr: a,
    fuelItems: fuelItems,
    tanks: baseTanks.concat(entry.extraTanks || []),
    nonBbmItems: [
      { code: 'NBBM-PELUMAS', label: 'Pelumas / Oli', price: 55000, defaultWarehouse: 'Gudang Non-BBM - ' + a, income: '4201 - Penjualan Pelumas - ' + a, expense: '5201 - HPP Pelumas - ' + a },
      { code: 'NBBM-LPG-3KG', label: 'LPG 3 kg (Botol)', price: 18000, defaultWarehouse: 'Gudang Non-BBM - ' + a, income: '4202 - Penjualan LPG / Bright Gas - ' + a, expense: '5202 - HPP LPG / Bright Gas - ' + a },
      { code: 'NBBM-LPG-5KG', label: 'LPG / Bright Gas 5 kg (Botol)', price: 95000, defaultWarehouse: 'Gudang Non-BBM - ' + a, income: '4202 - Penjualan LPG / Bright Gas - ' + a, expense: '5202 - HPP LPG / Bright Gas - ' + a },
      { code: 'NBBM-LPG-12KG', label: 'LPG / Bright Gas 12 kg (Botol)', price: 195000, defaultWarehouse: 'Gudang Non-BBM - ' + a, income: '4202 - Penjualan LPG / Bright Gas - ' + a, expense: '5202 - HPP LPG / Bright Gas - ' + a }
    ],
    nonCashAccounts: {
      qris_bi: '1133 - Piutang QRIS - Belum Settlement - ' + a,
      edc_mandiri: '1137 - Piutang EDC Mandiri - Belum Settlement - ' + a,
      edc_bri: '1138 - Piutang EDC BRI - Belum Settlement - ' + a,
      kartu_kredit: '1132 - Piutang EDC - Belum Settlement - ' + a,
      mypertamina: '1136 - Piutang EDC MyPertamina - Belum Settlement - ' + a,
      piutang_usaha: '1131 - Piutang Usaha - ' + a
    },
    mdrAccounts: {
      qris_bi: '6403 - MDR / Fee QRIS - ' + a,
      edc_mandiri: '6402 - MDR / Fee EDC - ' + a,
      edc_bri: '6402 - MDR / Fee EDC - ' + a,
      kartu_kredit: '6402 - MDR / Fee EDC - ' + a,
      mypertamina: '6402 - MDR / Fee EDC - ' + a,
      admin_bank: '6401 - Biaya Administrasi Bank - ' + a
    },
    ownerLoanAccount: '2180 - Hutang Kepada Pemilik / Pemegang Saham - ' + a,
    creditCustomers: ['Bus Surabaya'],
    expenseAccounts: [
      '6101 - Gaji & Upah Operator - ' + a,
      '6103 - Tunjangan & Bonus - ' + a,
      '6201 - Listrik (PLN) - ' + a,
      '6202 - Air (PDAM) & Pajak Air Bawah Tanah - ' + a,
      '6204 - Pemeliharaan Dispenser & Pompa - ' + a,
      '6206 - Pemeliharaan Bangunan & Kanopi - ' + a,
      '6208 - Kebersihan, Keamanan & K3 - ' + a,
      '6301 - ATK & Fotokopi - ' + a,
      '6302 - Telepon, Internet & Pulsa - ' + a,
      '6303 - Perjalanan Dinas & Transport - ' + a,
      '6304 - Transport Setoran ke Bank - ' + a,
      '6307 - Beban Kantor Lainnya - ' + a,
      '6309 - Iuran & Retribusi Lingkungan - ' + a,
      '6401 - Biaya Administrasi Bank - ' + a,
      '6605 - Beban Operasional Lain-lain - ' + a,
      '6606 - Biaya Pelanggan & Promosi - ' + a,
      '7201 - Sumbangan & Representasi - ' + a,
      '7202 - Entertainment & Insentif Tanpa Bukti Formal - ' + a
    ],
    cashSources: baseCash.concat(entry.extraBanks || [])
  };
}

function ensureMultiSpbuOperators(ss) {
  const opSheet = ensureSheet(ss, SHEET_NAMES.OPERATOR, ['Nama_Operator', 'PIN', 'Role', 'Aktif']);
  const existing = {};
  if (opSheet.getLastRow() > 1) {
    const vals = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 1).getValues();
    vals.forEach(function (r) { if (r[0]) existing[String(r[0])] = true; });
  }
  DEFAULT_OPERATORS.forEach(function (op) {
    if (!existing[op.name]) {
      opSheet.appendRow([op.name, op.pin, op.role, 'YA']);
    }
  });
  return opSheet;
}

function getLockedAbbrForOperator(operatorName) {
  const found = DEFAULT_OPERATORS.find(function (o) { return o.name === operatorName; });
  if (found) return found.lockedAbbr || '';
  const low = String(operatorName || '').toLowerCase();
  if (low.indexOf('kenjeran') >= 0) return 'DEMO';
  if (low.indexOf('malang') >= 0) return 'MLG';
  if (low.indexOf('rangkah') >= 0) return 'RNG';
  return '';
}

function resolveCompanyContext(data) {
  const locked = getLockedAbbrForOperator(data.operator);
  const abbr = locked || (COMPANY_CATALOG[data.companyAbbr] ? data.companyAbbr : 'DEMO');
  const entry = COMPANY_CATALOG[abbr] || COMPANY_CATALOG.DEMO;
  return { company: entry.company, abbr: entry.abbr };
}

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

  const ptParam = (e && e.parameter && e.parameter.pt) ? String(e.parameter.pt).toUpperCase() : '';
  const tpl = HtmlService.createTemplateFromFile('Index');
  tpl.initialPt = COMPANY_CATALOG[ptParam] ? ptParam : '';
  return tpl.evaluate()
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

  ensureMultiSpbuOperators(ss);

  const props = PropertiesService.getScriptProperties();
  const defaults = {
    ERPNEXT_URL: 'https://sistem-spbu-arjuna.j.frappe.cloud',
    ERPNEXT_COMPANY: 'SPBU Kenjeran (DEMO)',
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
  const erpConfigured = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ensureMultiSpbuOperators(ss);
  const operators = [];
  if (opSheet && opSheet.getLastRow() > 1) {
    const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 4).getValues();
    rows.forEach(function (r) {
      if (String(r[3]).toUpperCase() === 'YA' && r[0]) {
        const name = String(r[0]);
        operators.push({ name: name, role: String(r[2] || ''), lockedAbbr: getLockedAbbrForOperator(name) });
      }
    });
  }

  const companies = {
    DEMO: buildCompanyConfig('DEMO'),
    MLG: buildCompanyConfig('MLG'),
    RNG: buildCompanyConfig('RNG')
  };
  const defCfg = companies.DEMO;

  return {
    company: defCfg.company,
    abbr: defCfg.abbr,
    erpConfigured: erpConfigured,
    operators: operators.map(function (o) { return o.name; }),
    operatorDetails: operators,
    companies: companies,
    fuelItems: defCfg.fuelItems,
    tanks: defCfg.tanks,
    nonBbmItems: defCfg.nonBbmItems,
    expenseAccounts: defCfg.expenseAccounts,
    cashSources: defCfg.cashSources
  };
}

function verifyOperatorPin(operatorName, pin) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ensureMultiSpbuOperators(ss);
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

  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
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
  const nc = data.nonCashBreakdown || {};
  const qrisBiRp = round2(nc.qrisBiRp || 0);
  const edcMandiriRp = round2(nc.edcMandiriRp || 0);
  const edcBriRp = round2(nc.edcBriRp || 0);
  const kartuKreditRp = round2(nc.kartuKreditRp || 0);
  const myPertaminaRp = round2(nc.myPertaminaRp || 0);
  const langgananRp = round2(nc.langgananRp || 0);
  const langgananCustomer = String(nc.langgananCustomer || 'Bus Surabaya').trim() || 'Bus Surabaya';
  const nonCashTotal = round2(qrisBiRp + edcMandiriRp + edcBriRp + kartuKreditRp + myPertaminaRp + langgananRp);

  if (nonCashTotal > totalRp) {
    throw new Error('Total Non-Tunai (Rp ' + nonCashTotal + ') tidak boleh melebihi Total Penjualan (Rp ' + totalRp + ').');
  }

  const tunaiRp = tipeBayar === 'piutang' && nonCashTotal === 0
    ? 0
    : round2(totalRp - nonCashTotal);
  const piutangAkhirRp = round2(totalRp - tunaiRp);

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'PENJUALAN_' + data.tanggal + '_' + tipeBayar.toUpperCase() + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const pureSingleCustomer = (tunaiRp === 0 && langgananRp === totalRp && qrisBiRp === 0 && edcMandiriRp === 0 && edcBriRp === 0 && kartuKreditRp === 0 && myPertaminaRp === 0);
    const invPayload = {
      company: company,
      customer: pureSingleCustomer ? langgananCustomer : 'Pelanggan Umum SPBU',
      posting_date: data.tanggal,
      set_posting_time: 1,
      update_stock: 1,
      remarks: 'Pembayaran: ' + (nonCashTotal > 0 ? 'CAMPURAN/NON-TUNAI' : tipeBayar.toUpperCase()) +
        (qrisBiRp > 0 ? ' | QRIS BI: ' + qrisBiRp : '') +
        (edcMandiriRp > 0 ? ' | EDC Mandiri: ' + edcMandiriRp : '') +
        (edcBriRp > 0 ? ' | EDC BRI: ' + edcBriRp : '') +
        (kartuKreditRp > 0 ? ' | Kartu Kredit: ' + kartuKreditRp : '') +
        (myPertaminaRp > 0 ? ' | MyPertamina: ' + myPertaminaRp : '') +
        (langgananRp > 0 ? ' | ' + langgananCustomer + ': ' + langgananRp : '') +
        ' | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: erpItems
    };

    if (tunaiRp > 0) {
      invPayload.is_pos = 1;
      invPayload.payments = [
        {
          mode_of_payment: 'Cash',
          account: '1111 - Brankas (Kas Besar) - ' + abbr,
          amount: tunaiRp
        }
      ];
    }

    const res = postToErpNext('/api/resource/Sales Invoice', invPayload);
    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';

      // Reklasifikasi porsi Non-Tunai dari Pelanggan Umum SPBU ke akun Piutang masing-masing kanal/customer
      if (!pureSingleCustomer && nonCashTotal > 0) {
        const piutangUsahaAcc = '1131 - Piutang Usaha - ' + abbr;
        const jeAccounts = [];
        if (qrisBiRp > 0) {
          jeAccounts.push({ account: '1133 - Piutang QRIS - Belum Settlement - ' + abbr, debit_in_account_currency: qrisBiRp });
        }
        if (edcMandiriRp > 0) {
          jeAccounts.push({ account: '1137 - Piutang EDC Mandiri - Belum Settlement - ' + abbr, debit_in_account_currency: edcMandiriRp });
        }
        if (edcBriRp > 0) {
          jeAccounts.push({ account: '1138 - Piutang EDC BRI - Belum Settlement - ' + abbr, debit_in_account_currency: edcBriRp });
        }
        if (kartuKreditRp > 0) {
          jeAccounts.push({ account: '1132 - Piutang EDC - Belum Settlement - ' + abbr, debit_in_account_currency: kartuKreditRp });
        }
        if (myPertaminaRp > 0) {
          jeAccounts.push({ account: '1136 - Piutang EDC MyPertamina - Belum Settlement - ' + abbr, debit_in_account_currency: myPertaminaRp });
        }
        if (langgananRp > 0) {
          jeAccounts.push({ account: piutangUsahaAcc, party_type: 'Customer', party: langgananCustomer, debit_in_account_currency: langgananRp });
        }
        jeAccounts.push({
          account: piutangUsahaAcc,
          party_type: 'Customer',
          party: 'Pelanggan Umum SPBU',
          credit_in_account_currency: nonCashTotal
        });

        const jeRes = postToErpNext('/api/resource/Journal Entry', {
          company: company,
          posting_date: data.tanggal,
          voucher_type: 'Journal Entry',
          user_remark: 'Reklasifikasi Non-Tunai dari ' + erpDoc + ' | Input: ' + data.operator,
          accounts: jeAccounts
        });
        if (jeRes.ok && jeRes.name) {
          erpDoc = erpDoc + ' + ' + jeRes.name;
        }
      }
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const shiftSheet = ss.getSheetByName(SHEET_NAMES.SHIFT);
  validItems.forEach(function (it, idx) {
    const shareNonCash = idx === 0 ? piutangAkhirRp : 0;
    const shareTunai = idx === 0 ? tunaiRp : 0;
    shiftSheet.appendRow([
      new Date(), data.tanggal, data.shift || 'Harian', data.operator, 'REKAP', it.itemCode, it.tangki,
      0, it.liter, it.liter, it.harga, it.subtotal, shareTunai, shareNonCash, 0,
      fotoUrl, erpStatus, erpDoc, data.catatan || ''
    ]);
  });

  return { ok: true, liter: totalLiter, totalRp: totalRp, tunaiRp: tunaiRp, nonCashTotal: piutangAkhirRp, itemCount: validItems.length, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitFuelReceipt(data) {
  verifyOperatorPin(data.operator, data.pin);

  const actionType = data.receiptType || 'tebus_do';
  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const noSo = String(data.noSo || data.noDo || '').trim();

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'SO_' + data.tanggal + '_' + noSo + '.jpg')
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
      throw new Error('Isi minimal 1 jenis BBM yang ditebus SO.');
    }

    const totalBeli = round2(validItems.reduce(function (s, it) { return s + it.subtotal; }, 0));
    const hasGlobalPph = data.pph22Total !== undefined && data.pph22Total !== null && Number(data.pph22Total) > 0;
    let totalPph = 0;
    if (hasGlobalPph) {
      totalPph = round2(data.pph22Total);
      let allocated = 0;
      validItems.forEach(function (it, idx) {
        if (idx === validItems.length - 1) {
          it.pph22 = round2(totalPph - allocated);
        } else {
          const share = totalBeli > 0 ? round2(totalPph * (it.subtotal / totalBeli)) : 0;
          it.pph22 = share;
          allocated = round2(allocated + share);
        }
      });
    } else {
      totalPph = round2(validItems.reduce(function (s, it) { return s + it.pph22; }, 0));
    }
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
        reference_no: noSo,
        reference_date: data.tanggal,
        remarks: 'Tebus SO (Belum Bongkar): ' + ringkasan + ' | SO: ' + noSo + (totalPph > 0 ? ' | PPh 22: Rp ' + totalPph : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : '')
      });
      if (res.ok) {
        erpStatus = 'DRAFT_ERPNEXT';
        erpDoc = res.name || '';
      } else {
        erpStatus = 'ERROR: ' + res.error;
      }

      if (totalPph > 0) {
        const pphByAcc = {};
        validItems.forEach(function (it) {
          if (it.pph22 > 0) {
            const acc = pphMap[it.itemCode] || ('7101 - PPh 22 Final - Pertalite - ' + abbr);
            pphByAcc[acc] = round2((pphByAcc[acc] || 0) + it.pph22);
          }
        });
        const pphAccounts = Object.keys(pphByAcc).map(function (acc) {
          return { account: acc, debit_in_account_currency: pphByAcc[acc] };
        });
        pphAccounts.push({ account: bankAccount, credit_in_account_currency: totalPph });
        const pphRes = postToErpNext('/api/resource/Journal Entry', {
          company: company,
          posting_date: data.tanggal,
          voucher_type: 'Bank Entry',
          user_remark: 'PPh 22 Final Tebus SO ' + noSo + ' | Input: ' + data.operator,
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
      const cat = '[SPBU: ' + abbr + '] ' + (data.catatan ? data.catatan + ' | ' : '') + (it.pph22 > 0 ? 'PPh 22: Rp ' + it.pph22 : '');
      recSheet.appendRow([
        new Date(), data.tanggal, noSo, it.itemCode, 'BELUM BONGKAR (TEBUS SO)',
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
  const totalBeli = round2(literFlow * hargaBeli);

  if (hasApi) {
    const res = postToErpNext('/api/resource/Purchase Receipt', {
      company: company,
      supplier: 'PT Pertamina Patra Niaga',
      posting_date: data.tanggal,
      set_posting_time: 1,
      remarks: 'SO: ' + noSo + ' | Nopol: ' + (data.nopol || '-') + ' | Susut: ' + susut + ' L' + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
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
    new Date(), data.tanggal, noSo, data.itemCode, data.tangki,
    literDo, literFlow, susut, hargaBeli, totalBeli,
    data.nopol || '', data.awak || '', fotoUrl, erpStatus, erpDoc, data.catatan || ''
  ]);

  return { ok: true, susut: susut, totalBeli: totalBeli, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitCashTransfer(data) {
  verifyOperatorPin(data.operator, data.pin);

  const mode = data.transferMode || 'normal';
  const nominal = round2(data.nominal);
  const mdrFee = round2(data.mdrFee || 0);
  if (nominal <= 0) {
    throw new Error('Nominal mutasi harus lebih dari 0.');
  }
  if (mdrFee < 0 || mdrFee >= nominal) {
    throw new Error('Potongan MDR / biaya admin harus >= 0 dan lebih kecil dari nominal bruto.');
  }

  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const ownerLoanAcc = '2180 - Hutang Kepada Pemilik / Pemegang Saham - ' + abbr;

  let dariLabel = data.dariAkun || '';
  let keLabel = data.keAkun || '';
  if (mode === 'normal' && dariLabel === keLabel) {
    throw new Error('Akun asal dan akun tujuan tidak boleh sama.');
  }
  if (mode === 'owner_loan_in') {
    dariLabel = ownerLoanAcc;
    keLabel = data.keAkun;
  } else if (mode === 'owner_loan_out') {
    dariLabel = data.dariAkun;
    keLabel = ownerLoanAcc;
  } else if (mode === 'customer_payment') {
    dariLabel = 'Customer: ' + (data.customerName || 'Bus Surabaya');
    keLabel = data.keAkun;
  }

  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'MUTASI_' + mode.toUpperCase() + '_' + data.tanggal + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';

  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    let res = null;
    if (mode === 'customer_payment') {
      const cust = String(data.customerName || 'Bus Surabaya').trim();
      res = postToErpNext('/api/resource/Payment Entry', {
        company: company,
        payment_type: 'Receive',
        party_type: 'Customer',
        party: cust,
        posting_date: data.tanggal,
        paid_from: '1131 - Piutang Usaha - ' + abbr,
        paid_to: data.keAkun,
        paid_amount: nominal,
        received_amount: nominal,
        reference_no: String(data.referenceNo || ('LUNAS-' + data.tanggal)).trim(),
        reference_date: data.tanggal,
        remarks: data.keterangan + ' | Customer: ' + cust + ' | Input: ' + data.operator + (fotoUrl ? ' | Bukti: ' + fotoUrl : '')
      });
    } else if (mode === 'settlement') {
      const netBank = round2(nominal - mdrFee);
      const jeAccounts = [
        { account: data.keAkun, debit_in_account_currency: netBank }
      ];
      if (mdrFee > 0) {
        const mdrAcc = data.mdrAccount || ('6402 - MDR / Fee EDC - ' + abbr);
        jeAccounts.push({ account: mdrAcc, debit_in_account_currency: mdrFee });
      }
      jeAccounts.push({ account: data.dariAkun, credit_in_account_currency: nominal });
      res = postToErpNext('/api/resource/Journal Entry', {
        company: company,
        posting_date: data.tanggal,
        voucher_type: 'Bank Entry',
        user_remark: data.keterangan + (mdrFee > 0 ? ' (MDR: Rp ' + mdrFee + ')' : '') + ' | Input: ' + data.operator + (fotoUrl ? ' | Bukti: ' + fotoUrl : ''),
        accounts: jeAccounts
      });
    } else {
      const isOwnerLoan = (mode === 'owner_loan_in' || mode === 'owner_loan_out');
      res = postToErpNext('/api/resource/Journal Entry', {
        company: company,
        posting_date: data.tanggal,
        voucher_type: isOwnerLoan ? 'Bank Entry' : 'Contra Entry',
        user_remark: (isOwnerLoan ? '[' + mode.toUpperCase() + '] ' : '') + data.keterangan + ' | Input: ' + data.operator + (fotoUrl ? ' | Bukti: ' + fotoUrl : ''),
        accounts: [
          { account: keLabel, debit_in_account_currency: nominal },
          { account: dariLabel, credit_in_account_currency: nominal }
        ]
      });
    }

    if (res && res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
    } else {
      erpStatus = 'ERROR: ' + (res ? res.error : 'Gagal');
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.TRANSFER).appendRow([
    new Date(), data.tanggal, data.operator, dariLabel, keLabel,
    nominal, data.keterangan + (mdrFee > 0 ? ' [MDR: ' + mdrFee + ']' : ''), fotoUrl, erpStatus, erpDoc
  ]);

  return { ok: true, nominal: nominal, mdrFee: mdrFee, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitExpense(data) {
  verifyOperatorPin(data.operator, data.pin);

  const nominal = round2(data.nominal);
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
    const ctx = resolveCompanyContext(data);
    const company = ctx.company;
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

  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const incomeMap = {
    'NBBM-PELUMAS': '4201 - Penjualan Pelumas - ' + abbr,
    'NBBM-LPG-BRIGHTGAS': '4202 - Penjualan LPG / Bright Gas - ' + abbr,
    'NBBM-LPG-3KG': '4202 - Penjualan LPG / Bright Gas - ' + abbr,
    'NBBM-LPG-5KG': '4202 - Penjualan LPG / Bright Gas - ' + abbr,
    'NBBM-LPG-12KG': '4202 - Penjualan LPG / Bright Gas - ' + abbr
  };
  const hppMap = {
    'NBBM-PELUMAS': '5201 - HPP Pelumas - ' + abbr,
    'NBBM-LPG-BRIGHTGAS': '5202 - HPP LPG / Bright Gas - ' + abbr,
    'NBBM-LPG-3KG': '5202 - HPP LPG / Bright Gas - ' + abbr,
    'NBBM-LPG-5KG': '5202 - HPP LPG / Bright Gas - ' + abbr,
    'NBBM-LPG-12KG': '5202 - HPP LPG / Bright Gas - ' + abbr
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

function submitNonBbmPurchase(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const mode = data.nonBbmMode || 'barang_datang'; // 'barang_datang' | 'bayar' | 'invoice'
  const supplier = String(data.supplier || 'Supplier Non-BBM').trim() || 'Supplier Non-BBM';
  const refNo = String(data.refNo || '').trim();
  const itemCode = data.itemCode || 'NBBM-PELUMAS';
  const warehouse = 'Gudang Non-BBM - ' + abbr;
  const fotoUrl = data.fotoBase64
    ? savePhotoToDrive(data.fotoBase64, 'NONBBM_' + mode.toUpperCase() + '_' + data.tanggal + '.jpg')
    : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  let totalRp = 0;
  let detailLabel = '';

  const props = PropertiesService.getScriptProperties();
  const hasApi = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));

  if (mode === 'barang_datang') {
    const isLpg = String(itemCode).indexOf('NBBM-LPG') === 0;
    const qtyKemasan = Number(data.qtyKemasan || 0);
    const isiPerKemasan = isLpg ? 1 : Math.max(1, Number(data.isiPerKemasan || 1));
    const qtyUnit = Number((qtyKemasan * isiPerKemasan).toFixed(2));
    const hargaPerUnit = round2(data.hargaPerUnit || 0);
    totalRp = round2(qtyUnit * hargaPerUnit);
    if (qtyUnit <= 0) throw new Error('Jumlah barang datang harus lebih dari 0.');
    detailLabel = isLpg
      ? (itemCode + ' ' + qtyUnit + ' Botol')
      : (itemCode + ' ' + qtyKemasan + ' DOS (' + qtyUnit + ' Botol/Unit)');

    if (hasApi) {
      const res = postToErpNext('/api/resource/Purchase Receipt', {
        company: company,
        supplier: supplier,
        posting_date: data.tanggal,
        set_posting_time: 1,
        remarks: '[NON-BBM] Surat Jalan: ' + refNo + ' | ' + detailLabel +
          (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
        items: [{ item_code: itemCode, qty: qtyUnit, rate: hargaPerUnit, warehouse: warehouse }]
      });
      if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
      else { erpStatus = 'ERROR: ' + res.error; }
    }
  } else if (mode === 'bayar') {
    totalRp = round2(data.nominal || 0);
    if (totalRp <= 0) throw new Error('Nominal pembayaran harus lebih dari 0.');
    const sumberDana = data.bankAccount || ('1121 - Bank Operasional 1 - ' + abbr);
    detailLabel = 'Bayar Supplier ' + supplier + ' dari ' + sumberDana;

    if (hasApi) {
      const res = postToErpNext('/api/resource/Payment Entry', {
        company: company,
        payment_type: 'Pay',
        party_type: 'Supplier',
        party: supplier,
        posting_date: data.tanggal,
        paid_from: sumberDana,
        paid_to: '2112 - Hutang Usaha - Supplier Non-BBM - ' + abbr,
        paid_amount: totalRp,
        received_amount: totalRp,
        reference_no: refNo || ('BYR-NBBM-' + data.tanggal),
        reference_date: data.tanggal,
        remarks: '[NON-BBM] Pembayaran Non-Tunai/Transfer ke ' + supplier +
          (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : '')
      });
      if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
      else { erpStatus = 'ERROR: ' + res.error; }
    }
  } else if (mode === 'invoice') {
    const qtyUnit = Number(data.qtyUnit || 1);
    totalRp = round2(data.nominal || 0);
    if (totalRp <= 0 || qtyUnit <= 0) throw new Error('Nominal Invoice/Faktur dan Qty harus > 0.');
    const rate = round2(totalRp / qtyUnit);
    detailLabel = 'Invoice Final Non-PKP ' + itemCode + ' (' + qtyUnit + ' Unit)';

    if (hasApi) {
      const res = postToErpNext('/api/resource/Purchase Invoice', {
        company: company,
        supplier: supplier,
        posting_date: data.tanggal,
        set_posting_time: 1,
        update_stock: 0,
        bill_no: refNo,
        bill_date: data.tanggal,
        remarks: '[NON-BBM NON-PKP] Invoice/Faktur Final (PPN melekat ke HPP) | Ref: ' + refNo +
          (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
        items: [{ item_code: itemCode, qty: qtyUnit, rate: rate, warehouse: warehouse }]
      });
      if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
      else { erpStatus = 'ERROR: ' + res.error; }
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName(SHEET_NAMES.RECEIPT).appendRow([
    new Date(), data.tanggal, refNo || ('NBBM-' + mode.toUpperCase()), itemCode, 'GUDANG NON-BBM (' + mode.toUpperCase() + ')',
    0, 0, 0, 0, totalRp,
    '', supplier, fotoUrl, erpStatus, erpDoc, '[SPBU: ' + abbr + '] ' + detailLabel + (data.catatan ? ' | ' + data.catatan : '')
  ]);

  return { ok: true, totalBeli: totalRp, totalPph: 0, mode: mode, erpStatus: erpStatus, erpDoc: erpDoc };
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

function matchesCompanyAbbr(text, targetAbbr) {
  if (!targetAbbr || targetAbbr === 'ALL') return true;
  const s = String(text || '');
  if (s.indexOf('[SPBU: ' + targetAbbr + ']') >= 0) return true;
  if (s.slice(-(' - ' + targetAbbr).length) === (' - ' + targetAbbr)) return true;
  if (targetAbbr === 'DEMO' && s.indexOf(' - MLG') < 0 && s.indexOf(' - RNG') < 0 && s.indexOf('[SPBU:') < 0) return true;
  return false;
}

function getEntryReport(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator);
  const isPrivileged = role.toLowerCase() === 'admin' || role.toLowerCase() === 'supervisor';
  const lockedAbbr = getLockedAbbrForOperator(data.operator);
  const targetAbbr = lockedAbbr || (data.companyAbbr || 'ALL');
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
        if (!matchesCompanyAbbr(r[6], targetAbbr)) return;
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
        if (!matchesCompanyAbbr(r[5], targetAbbr)) return;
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
        const cat = String(r[15] || '');
        if (!matchesCompanyAbbr(r[4] + ' ' + cat, targetAbbr)) return;
        const rp = round2(r[9] || 0);
        const pphMatch = cat.match(/PPh 22:\s*Rp\s*([0-9.]+)/i);
        const pphVal = pphMatch ? round2(pphMatch[1]) : 0;
        summary.receiptRp = round2(summary.receiptRp + rp);
        summary.pphRp = round2(summary.pphRp + pphVal);
        rowsOut.push({
          tanggal: tgl, jenis: 'Pembelian / SO', operator: '-',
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
        if (!matchesCompanyAbbr(r[3], targetAbbr)) return;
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
        if (!matchesCompanyAbbr(r[3], targetAbbr)) return;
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
    companyAbbr: targetAbbr,
    startDate: startDate,
    endDate: endDate,
    totalRows: rowsOut.length,
    summary: summary,
    rows: rowsOut.slice(0, 500)
  };
}

function requireAdminAuth(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator);
  if (role.toLowerCase() !== 'admin') {
    throw new Error('Akses ditolak: hanya Admin yang memiliki otoritas melihat dan mengubah PIN.');
  }
}

function getOperatorPinsForAdmin(data) {
  requireAdminAuth(data);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ensureMultiSpbuOperators(ss);
  const rows = opSheet.getLastRow() > 1
    ? opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 4).getValues()
    : [];
  const operators = rows
    .filter(function (r) { return Boolean(r[0]); })
    .map(function (r, idx) {
      return {
        rowNum: idx + 2,
        name: String(r[0]),
        pin: String(r[1] || ''),
        role: String(r[2] || ''),
        active: String(r[3] || 'YA')
      };
    });
  return { ok: true, operators: operators };
}

function updateOperatorPinByAdmin(data) {
  requireAdminAuth(data);
  const targetName = String(data.targetOperator || '').trim();
  const newPin = String(data.newPin || '').trim();
  const newActive = data.active ? String(data.active).toUpperCase() : '';
  if (!targetName) {
    throw new Error('Nama petugas wajib dipilih.');
  }
  if (!/^\d{4,8}$/.test(newPin)) {
    throw new Error('PIN baru harus berupa 4–8 digit angka.');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ensureMultiSpbuOperators(ss);
  const lastRow = opSheet.getLastRow();
  if (lastRow <= 1) {
    throw new Error('Data Master_Operator kosong.');
  }
  const names = opSheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < names.length; i++) {
    if (String(names[i][0]) === targetName) {
      const rowIdx = i + 2;
      const pinCell = opSheet.getRange(rowIdx, 2);
      pinCell.setNumberFormat('@');
      pinCell.setValue(newPin);
      if (newActive === 'YA' || newActive === 'TIDAK') {
        opSheet.getRange(rowIdx, 4).setValue(newActive);
      }
      return { ok: true, targetOperator: targetName, newPin: newPin };
    }
  }
  throw new Error('Petugas "' + targetName + '" tidak ditemukan di Master_Operator.');
}

function requirePrivilegedAuth(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator).toLowerCase();
  if (role !== 'admin' && role !== 'supervisor') {
    throw new Error('Akses ditolak: hanya Supervisor atau Admin yang berhak melakukan aksi ini.');
  }
  return role;
}

function getOpenPurchaseSOs(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const company = ctx.company;

  const peFilters = JSON.stringify([
    ['company', '=', company],
    ['payment_type', '=', 'Pay'],
    ['party', '=', 'PT Pertamina Patra Niaga'],
    ['docstatus', '!=', 2]
  ]);
  const peFields = JSON.stringify(['name', 'posting_date', 'reference_no', 'paid_amount', 'remarks', 'docstatus']);
  const peUrl = '/api/resource/Payment Entry?fields=' + encodeURIComponent(peFields) +
    '&filters=' + encodeURIComponent(peFilters) + '&order_by=' + encodeURIComponent('posting_date desc') + '&limit_page_length=30';
  const peRes = erpRequest('get', peUrl, null);
  if (!peRes.ok) {
    return { ok: false, error: peRes.error, items: [] };
  }

  const prFilters = JSON.stringify([['company', '=', company], ['docstatus', '!=', 2]]);
  const prFields = JSON.stringify(['name', 'remarks']);
  const prUrl = '/api/resource/Purchase Receipt?fields=' + encodeURIComponent(prFields) +
    '&filters=' + encodeURIComponent(prFilters) + '&limit_page_length=60';
  const prRes = erpRequest('get', prUrl, null);
  const prRemarksList = (prRes.ok && Array.isArray(prRes.data)) ? prRes.data.map(function (p) { return String(p.remarks || ''); }) : [];

  const list = (peRes.data || []).map(function (pe) {
    const rawSo = String(pe.reference_no || '').replace(/^SO[-\s]*/i, '').trim() || pe.name;
    const matchedPrCount = prRemarksList.filter(function (rm) { return rm.indexOf(rawSo) >= 0; }).length;
    return {
      peName: pe.name,
      noSo: rawSo,
      tanggal: pe.posting_date,
      paidAmount: Number(pe.paid_amount || 0),
      remarks: String(pe.remarks || ''),
      bongkarCount: matchedPrCount,
      docstatus: pe.docstatus
    };
  });

  return { ok: true, items: list };
}

function getDraftDocuments(data) {
  requirePrivilegedAuth(data);
  const ctx = resolveCompanyContext(data);
  const company = ctx.company;
  const doctypes = ['Sales Invoice', 'Purchase Receipt', 'Payment Entry', 'Journal Entry'];
  const allDocs = [];

  doctypes.forEach(function (dt) {
    const filters = JSON.stringify([['company', '=', company], ['docstatus', '=', 0]]);
    const fields = dt === 'Sales Invoice' ? ['name', 'posting_date', 'customer', 'grand_total', 'remarks']
      : dt === 'Purchase Receipt' ? ['name', 'posting_date', 'supplier', 'grand_total', 'remarks']
      : dt === 'Payment Entry' ? ['name', 'posting_date', 'party', 'paid_amount', 'reference_no', 'remarks']
      : ['name', 'posting_date', 'voucher_type', 'total_debit', 'user_remark'];
    const url = '/api/resource/' + encodeURIComponent(dt) +
      '?fields=' + encodeURIComponent(JSON.stringify(fields)) +
      '&filters=' + encodeURIComponent(filters) +
      '&order_by=' + encodeURIComponent('posting_date asc') + '&limit_page_length=100';
    const res = erpRequest('get', url, null);
    if (res.ok && Array.isArray(res.data)) {
      res.data.forEach(function (d) {
        allDocs.push({
          doctype: dt,
          name: d.name,
          postingDate: d.posting_date,
          party: d.customer || d.supplier || d.party || d.voucher_type || '-',
          amount: Number(d.grand_total || d.paid_amount || d.total_debit || 0),
          remark: String(d.remarks || d.user_remark || d.reference_no || '')
        });
      });
    }
  });

  allDocs.sort(function (a, b) { return a.postingDate.localeCompare(b.postingDate); });
  return { ok: true, company: company, count: allDocs.length, docs: allDocs };
}

function autoSettlePurchaseReceiptSO(prName) {
  const prRes = erpRequest('get', '/api/resource/Purchase Receipt/' + encodeURIComponent(prName), null);
  if (!prRes.ok || !prRes.data) return { settled: false, reason: 'PR tidak ditemukan' };
  const pr = prRes.data;
  if (pr.supplier !== 'PT Pertamina Patra Niaga' || !Array.isArray(pr.items) || pr.items.length === 0) {
    return { settled: false, reason: 'Bukan PR BBM Pertamina' };
  }

  const m = String(pr.remarks || '').match(/SO[:\s-]*([A-Za-z0-9]+)/i);
  const noSo = m ? m[1] : '';
  let advances = [];

  if (noSo) {
    const peFilters = JSON.stringify([
      ['company', '=', pr.company],
      ['payment_type', '=', 'Pay'],
      ['party', '=', 'PT Pertamina Patra Niaga'],
      ['docstatus', '=', 1],
      ['unallocated_amount', '>', 0]
    ]);
    const peFields = JSON.stringify(['name', 'reference_no', 'remarks', 'unallocated_amount']);
    const peUrl = '/api/resource/Payment Entry?fields=' + encodeURIComponent(peFields) +
      '&filters=' + encodeURIComponent(peFilters) + '&order_by=' + encodeURIComponent('posting_date asc') + '&limit_page_length=30';
    const peRes = erpRequest('get', peUrl, null);
    if (peRes.ok && Array.isArray(peRes.data)) {
      const matchedPe = peRes.data.find(function (pe) {
        return String(pe.reference_no || '').indexOf(noSo) >= 0 || String(pe.remarks || '').indexOf(noSo) >= 0;
      });
      if (matchedPe) {
        const unalloc = round2(matchedPe.unallocated_amount || 0);
        const targetAmt = round2(pr.grand_total || 0);
        const allocAmt = Math.min(unalloc, targetAmt);
        if (allocAmt > 0) {
          advances.push({
            reference_type: 'Payment Entry',
            reference_name: matchedPe.name,
            advance_amount: unalloc,
            allocated_amount: allocAmt
          });
        }
      }
    }
  }

  if (advances.length === 0) {
    return { settled: false, reason: 'Tidak ada Uang Muka SO yang siap dipotong' };
  }

  const invPayload = {
    company: pr.company,
    supplier: pr.supplier,
    posting_date: pr.posting_date,
    set_posting_time: 1,
    update_stock: 0,
    docstatus: 1,
    remarks: 'Pelunasan otomatis SO ' + noSo + ' dari ' + pr.name,
    items: pr.items.map(function (it) {
      return {
        item_code: it.item_code,
        qty: it.qty,
        rate: it.rate,
        warehouse: it.warehouse,
        purchase_receipt: pr.name,
        pr_detail: it.name
      };
    }),
    advances: advances
  };
  const invRes = postToErpNext('/api/resource/Purchase Invoice', invPayload);
  if (invRes.ok) {
    return { settled: true, pinv: invRes.name, pe: advances[0].reference_name };
  }
  return { settled: false, reason: invRes.error };
}

function postDraftDocuments(data) {
  requirePrivilegedAuth(data);
  const docs = Array.isArray(data.docs) ? data.docs : [];
  if (docs.length === 0) {
    throw new Error('Pilih minimal 1 dokumen Draft untuk di-posting.');
  }

  // Pastikan Payment Entry di-submit lebih dulu sebelum Purchase Receipt agar uang muka SO bisa langsung dipotong
  const orderWeight = { 'Payment Entry': 1, 'Sales Invoice': 2, 'Journal Entry': 3, 'Purchase Receipt': 4 };
  const sortedDocs = docs.slice().sort(function (a, b) {
    return (orderWeight[a.doctype] || 9) - (orderWeight[b.doctype] || 9);
  });

  const results = [];
  let successCount = 0;
  let settledCount = 0;
  sortedDocs.forEach(function (item) {
    const endpoint = '/api/resource/' + encodeURIComponent(item.doctype) + '/' + encodeURIComponent(item.name);
    const res = erpRequest('put', endpoint, { docstatus: 1 });
    if (res.ok) {
      successCount++;
      let settleInfo = null;
      if (item.doctype === 'Purchase Receipt') {
        settleInfo = autoSettlePurchaseReceiptSO(item.name);
        if (settleInfo && settleInfo.settled) settledCount++;
      }
      results.push({ doctype: item.doctype, name: item.name, ok: true, settleInfo: settleInfo });
    } else {
      results.push({ doctype: item.doctype, name: item.name, ok: false, error: res.error });
    }
  });
  return { ok: true, successCount: successCount, settledCount: settledCount, totalCount: sortedDocs.length, results: results };
}

function erpRequest(method, endpoint, payload) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = (props.getProperty('ERPNEXT_URL') || '').replace(/\/+$/, '');
  const apiKey = props.getProperty('ERPNEXT_API_KEY');
  const apiSecret = props.getProperty('ERPNEXT_API_SECRET');
  if (!baseUrl || !apiKey || !apiSecret) {
    return { ok: false, error: 'Kredensial API ERPNext belum dikonfigurasi.' };
  }

  try {
    const opts = {
      method: method,
      contentType: 'application/json',
      headers: { Authorization: 'token ' + apiKey + ':' + apiSecret },
      muteHttpExceptions: true
    };
    if (payload !== null && payload !== undefined) {
      opts.payload = JSON.stringify(payload);
    }
    const resp = UrlFetchApp.fetch(baseUrl + endpoint, opts);
    const code = resp.getResponseCode();
    const json = JSON.parse(resp.getContentText() || '{}');
    if (code >= 200 && code < 300 && json.data !== undefined) {
      return { ok: true, name: json.data && json.data.name ? json.data.name : '', data: json.data };
    }
    return { ok: false, error: 'HTTP ' + code + ' ' + (json.exception || json._server_messages || resp.getContentText()) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function postToErpNext(endpoint, payload) {
  return erpRequest('post', endpoint, payload);
}
