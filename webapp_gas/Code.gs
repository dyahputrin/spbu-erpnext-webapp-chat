/**
 * Web Form DEMO SPBU (DEMO, RNG, DMLG) — v1.2 — Google Apps Script Backend
 * TERPISAH dari Web Form Produksi PT Asli (webapp_gas_prod/).
 *
 * Wajib dipasang bersama:
 * - Demo_Config.gs (sumber tunggal PROD_FLAGS, PROD_COMPANY_CATALOG, PROD_NON_BBM_ITEMS, PROD_OPERATOR_SLOTS)
 * - Index.html (antarmuka produksi dengan EDC BNI 1139, Usulan Harga, dan Rekap MYOB Tab 8)
 */

const SHEET_NAMES = {
  SHIFT: 'Penjualan_Shift',
  NON_BBM: 'Penjualan_NonBBM',
  RECEIPT: 'Penerimaan_BBM',
  TRANSFER: 'Mutasi_Kas_Bank',
  EXPENSE: 'Biaya_Operasional',
  OPERATOR: 'Master_Operator',
  PRICES: 'Harga_Aktif',
  PRICE_REQ: 'Usulan_Harga'
};

const FUEL_MASTER = [
  { code: 'BBM-PERTALITE', label: 'Pertalite', incomeCode: '4101', hppCode: '5101' },
  { code: 'BBM-PERTAMAX', label: 'Pertamax', incomeCode: '4102', hppCode: '5102' },
  { code: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', incomeCode: '4103', hppCode: '5103' },
  { code: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', incomeCode: '4104', hppCode: '5104' },
  { code: 'BBM-DEXLITE', label: 'Dexlite', incomeCode: '4105', hppCode: '5105' },
  { code: 'BBM-PERTAMINA-DEX', label: 'Pertamina Dex', incomeCode: '4106', hppCode: '5106' }
];

function getProdFuelMeta(itemCode) {
  return FUEL_MASTER.find(function (f) { return f.code === itemCode; }) || FUEL_MASTER[0];
}

function getProdPriceMap(abbr) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAMES.PRICES);
  const out = {};
  if (!sh || sh.getLastRow() <= 1) return out;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues();
  rows.forEach(function (r) {
    const spbu = String(r[0] || '').toUpperCase();
    const code = String(r[1] || '');
    const buy = Number(r[2] || 0);
    const sell = Number(r[3] || 0);
    if ((spbu === abbr || spbu === 'ALL') && code) {
      out[code] = { buyPrice: buy, price: sell, effectiveDate: normReportDate(r[4]) };
    }
  });
  return out;
}

function buildCompanyConfig(abbr) {
  const entry = PROD_COMPANY_CATALOG[abbr] || PROD_COMPANY_CATALOG.DEMO;
  const a = entry.abbr;
  const priceMap = getProdPriceMap(a);

  const activeTanks = (entry.tanks || []).filter(function (t) { return t.active !== false; });
  const fuelItems = activeTanks.map(function (t) {
    const meta = getProdFuelMeta(t.itemCode);
    const p = priceMap[t.itemCode] || { price: 0, buyPrice: 0 };
    return {
      code: t.itemCode,
      label: t.label || meta.label,
      price: p.price || 0,
      buyPrice: p.buyPrice || 0,
      defaultTank: t.name,
      income: meta.incomeCode + ' - Penjualan ' + meta.label + ' - ' + a,
      expense: meta.hppCode + ' - HPP ' + meta.label + ' - ' + a,
      effectiveDate: t.effectiveDate || '2027-01-01'
    };
  });

  const nonBbmItems = PROD_NON_BBM_ITEMS
    .filter(function (it) { return it.spbu.indexOf(a) >= 0; })
    .map(function (it) {
      const p = priceMap[it.code] || { price: 0, buyPrice: 0 };
      const isLpg = it.group === 'LPG';
      return {
        code: it.code,
        label: it.label,
        group: it.group,
        uom: it.uom,
        isiPerDos: it.isiPerDos || 1,
        price: p.price || 0,
        buyPrice: p.buyPrice || 0,
        defaultWarehouse: 'Gudang Non-BBM - ' + a,
        income: (isLpg ? '4202 - Penjualan LPG / Bright Gas - ' : '4201 - Penjualan Pelumas - ') + a,
        expense: (isLpg ? '5202 - HPP LPG / Bright Gas - ' : '5201 - HPP Pelumas - ') + a,
        myobCode: (it.myob && it.myob[a]) ? it.myob[a] : ''
      };
    });

  const baseCash = [
    '1112 - Kas Kecil (Petty Cash) - ' + a,
    '1111 - Brankas (Kas Besar) - ' + a,
    '1113 - Kas Shift - Transit Setoran Operator - ' + a,
    '1114 - Kas Non-BBM (Oli & LPG) - ' + a,
    '1115 - Kas Gaji - ' + a
  ];
  const bankNames = (entry.banks || []).map(function (b) { return b.name; });

  return {
    company: entry.company,
    label: entry.label,
    abbr: a,
    entityType: entry.entityType,
    pkp: false,
    fuelItems: fuelItems,
    tanks: activeTanks.map(function (t) { return t.name; }),
    nonBbmItems: nonBbmItems,
    nonCashChannels: entry.nonCashChannels || [],
    nonCashAccounts: PROD_NON_CASH_ACCOUNTS(a),
    settlementBankMap: entry.settlementBankMap || {},
    mdrAccounts: {
      edc_mandiri: '6402 - MDR / Fee EDC - ' + a,
      qris_mandiri: '6403 - MDR / Fee QRIS - ' + a,
      edc_bri: '6402 - MDR / Fee EDC - ' + a,
      qris_bri: '6403 - MDR / Fee QRIS - ' + a,
      edc_bni: '6402 - MDR / Fee EDC - ' + a,
      qris_bni: '6403 - MDR / Fee QRIS - ' + a,
      mypertamina: '6402 - MDR / Fee EDC - ' + a,
      admin_bank: '6401 - Biaya Administrasi Bank - ' + a
    },
    transitWarehouse: entry.transitWarehouse || ('BBM Dalam Perjalanan - ' + a),
    ownerLoanAccount: '2180 - Hutang Kepada Pemilik / Pemegang Saham - ' + a,
    creditCustomers: entry.customers || [],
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
    cashSources: baseCash.concat(bankNames)
  };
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

function getLockedAbbrForOperator(operatorName) {
  const found = PROD_OPERATOR_SLOTS.find(function (o) { return o.name === operatorName; });
  if (found) return found.lockedAbbr || '';
  const low = String(operatorName || '').toLowerCase();
  if (low.indexOf('kenjeran') >= 0) return 'DEMO';
  if (low.indexOf('rangkah') >= 0) return 'RNG';
  if (low.indexOf('malang') >= 0) return 'DMLG';
  return '';
}

function resolveCompanyContext(data) {
  const locked = getLockedAbbrForOperator(data.operator);
  const abbr = locked || (PROD_COMPANY_CATALOG[data.companyAbbr] ? data.companyAbbr : 'DEMO');
  const entry = PROD_COMPANY_CATALOG[abbr] || PROD_COMPANY_CATALOG.DEMO;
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
      '<p>Perangkat produksi ini belum terdaftar. Gunakan tautan Web App dengan parameter <code>?token=...</code> yang valid.</p>' +
      '</div>'
    ).setTitle('Akses Ditolak - SPBU DEMO');
  }

  const ptParam = (e && e.parameter && e.parameter.pt) ? String(e.parameter.pt).toUpperCase() : '';
  const tpl = HtmlService.createTemplateFromFile('Index');
  tpl.initialPt = PROD_COMPANY_CATALOG[ptParam] ? ptParam : '';
  return tpl.evaluate()
    .setTitle('SPBU DEMO — Input Harian v1.2')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

/**
 * Jalankan SEKALI setelah menempelkan seluruh file di Google Sheet Produksi baru.
 * Membuat semua tab log, sheet harga, sheet usulan harga, dan 5 slot operator dengan PIN acak 6 digit.
 */
function setupSheetsAndProperties() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheet(ss, SHEET_NAMES.SHIFT, [
    'Timestamp', 'Tanggal', 'Shift', 'Operator', 'Nozzle', 'Item_Code', 'Tangki',
    'Meter_Awal', 'Meter_Akhir', 'Liter_Terjual', 'Harga_Per_Liter', 'Total_Rp',
    'Tunai_Rp', 'Non_Tunai_Rp', 'Selisih_Rp', 'Foto_URL', 'Status_ERPNext', 'ERPNext_Doc', 'Catatan'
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
  ensureSheet(ss, SHEET_NAMES.PRICES, [
    'SPBU', 'Item_Code', 'Harga_Beli', 'Harga_Jual', 'Tanggal_Efektif', 'Diupdate_Oleh'
  ]);

  setupDemoOperatorsAndPriceSheet();

  const props = PropertiesService.getScriptProperties();
  const defaults = {
    ERPNEXT_URL: 'https://sistem-spbu-arjuna.j.frappe.cloud',
    ERPNEXT_COMPANY: 'SPBU Kenjeran (DEMO)',
    ERPNEXT_COMPANY_ABBR: 'DEMO',
    ERPNEXT_API_KEY: '',
    ERPNEXT_API_SECRET: '',
    DRIVE_FOLDER_ID: '',
    ENABLE_MYOB_REKAP: 'true',
    ENV: 'PRODUCTION'
  };
  Object.keys(defaults).forEach(function (k) {
    if (props.getProperty(k) === null) props.setProperty(k, defaults[k]);
  });
}

function getInitialConfig() {
  const props = PropertiesService.getScriptProperties();
  const erpConfigured = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));
  const myobRekapEnabled = (props.getProperty('ENABLE_MYOB_REKAP') || String(PROD_FLAGS.ENABLE_MYOB_REKAP)) === 'true';

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  const operators = [];
  if (opSheet && opSheet.getLastRow() > 1) {
    const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 5).getValues();
    rows.forEach(function (r) {
      if (String(r[4]).toUpperCase() === 'YA' && r[0]) {
        const name = String(r[0]);
        operators.push({ name: name, role: String(r[2] || ''), lockedAbbr: String(r[3] || getLockedAbbrForOperator(name)) });
      }
    });
  }

  const companies = {
    DEMO: buildCompanyConfig('DEMO'),
    RNG: buildCompanyConfig('RNG'),
    DMLG: buildCompanyConfig('DMLG')
  };
  const defCfg = companies.DEMO;

  return {
    env: 'PRODUCTION',
    enableMyobRekap: myobRekapEnabled,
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
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  if (!opSheet || opSheet.getLastRow() <= 1) {
    throw new Error('Sheet Master_Operator belum di-setup. Jalankan setupSheetsAndProperties.');
  }
  const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 5).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(operatorName) && String(rows[i][4]).toUpperCase() === 'YA') {
      if (String(rows[i][1]) === String(pin)) return true;
      throw new Error('PIN Operator salah.');
    }
  }
  throw new Error('Operator tidak ditemukan atau nonaktif.');
}

function getOperatorRole(operatorName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const opSheet = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  if (!opSheet || opSheet.getLastRow() <= 1) return '';
  const rows = opSheet.getRange(2, 1, opSheet.getLastRow() - 1, 5).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(operatorName)) return String(rows[i][2] || '');
  }
  return '';
}

function requireAdminAuth(data) {
  verifyOperatorPin(data.operator, data.pin);
  if (getOperatorRole(data.operator).toLowerCase() !== 'admin') {
    throw new Error('Akses khusus Admin.');
  }
  return true;
}

function requirePrivilegedAuth(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator).toLowerCase();
  if (role !== 'admin' && role !== 'supervisor') {
    throw new Error('Akses khusus Supervisor atau Admin.');
  }
  return true;
}

function savePhotoToDrive(base64Data, filename) {
  if (!base64Data) return '';
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty('DRIVE_FOLDER_ID');
  const parts = base64Data.split(',');
  const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/jpeg';
  const blob = Utilities.newBlob(Utilities.base64Decode(parts[1] || parts[0]), mime, filename);
  const folder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
  const file = folder.createFile(blob);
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

  const rawItems = Array.isArray(data.items) && data.items.length > 0 ? data.items : [{
    itemCode: data.itemCode,
    tangki: data.tangki,
    liter: data.inputMode === 'teller'
      ? Number((Number(data.meterAkhir || 0) - Number(data.meterAwal || 0)).toFixed(3))
      : Number(data.literLangsung || 0),
    harga: Number(data.harga || 0)
  }];

  const validItems = rawItems.map(function (it) {
    const liter = Number(Number(it.liter || 0).toFixed(3));
    const harga = Number(it.harga || 0);
    return { itemCode: it.itemCode, tangki: it.tangki, liter: liter, harga: harga, subtotal: round2(liter * harga) };
  }).filter(function (it) { return it.liter > 0; });

  if (validItems.length === 0) throw new Error('Isi minimal 1 jenis BBM dengan liter lebih dari 0.');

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
  const edcMandiriRp = round2(nc.edcMandiriRp || 0);
  const qrisMandiriRp = round2(nc.qrisMandiriRp || 0);
  const edcBriRp = round2(nc.edcBriRp || 0);
  const qrisBriRp = round2(nc.qrisBriRp || 0);
  const edcBniRp = round2(nc.edcBniRp || 0);
  const qrisBniRp = round2(nc.qrisBniRp || 0);
  const myPertaminaRp = round2(nc.myPertaminaRp || 0);
  const langgananRp = round2(nc.langgananRp || 0);
  const allowedCust = (PROD_COMPANY_CATALOG[abbr].customers || []);
  const langgananCustomer = String(nc.langgananCustomer || allowedCust[0] || '').trim();
  const nonCashTotal = round2(edcMandiriRp + qrisMandiriRp + edcBriRp + qrisBriRp + edcBniRp + qrisBniRp + myPertaminaRp + langgananRp);

  if (nonCashTotal > totalRp) throw new Error('Total Non-Tunai tidak boleh melebihi Total Penjualan.');
  if (langgananRp > 0 && !langgananCustomer) throw new Error('Pilih/isi nama Pelanggan Kontrak (1131) untuk piutang usaha.');

  const tunaiRp = tipeBayar === 'piutang' && nonCashTotal === 0 ? 0 : round2(totalRp - nonCashTotal);
  const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'PENJUALAN_' + abbr + '_' + data.tanggal + '.jpg') : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const pureSingleCustomer = (tunaiRp === 0 && langgananRp === totalRp && nonCashTotal === langgananRp);
    const invPayload = {
      company: company,
      customer: pureSingleCustomer ? langgananCustomer : 'Pelanggan Umum SPBU',
      posting_date: data.tanggal,
      set_posting_time: 1,
      update_stock: 1,
      remarks: 'Pembayaran: ' + (nonCashTotal > 0 ? 'CAMPURAN/NON-TUNAI' : tipeBayar.toUpperCase()) +
        (edcMandiriRp > 0 ? ' | EDC Mandiri: ' + edcMandiriRp : '') +
        (qrisMandiriRp > 0 ? ' | QRIS Mandiri: ' + qrisMandiriRp : '') +
        (edcBriRp > 0 ? ' | EDC BRI: ' + edcBriRp : '') +
        (qrisBriRp > 0 ? ' | QRIS BRI: ' + qrisBriRp : '') +
        (edcBniRp > 0 ? ' | EDC BNI: ' + edcBniRp : '') +
        (qrisBniRp > 0 ? ' | QRIS BNI: ' + qrisBniRp : '') +
        (myPertaminaRp > 0 ? ' | MyPertamina: ' + myPertaminaRp : '') +
        (langgananRp > 0 ? ' | ' + langgananCustomer + ': ' + langgananRp : '') +
        ' | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: erpItems
    };
    if (tunaiRp > 0) {
      invPayload.is_pos = 1;
      invPayload.payments = [{ mode_of_payment: 'Cash', account: '1111 - Brankas (Kas Besar) - ' + abbr, amount: tunaiRp }];
    }
    const res = postToErpNext('/api/resource/Sales Invoice', invPayload);
    if (res.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = res.name || '';
      if (!pureSingleCustomer && nonCashTotal > 0) {
        const ncAcc = PROD_NON_CASH_ACCOUNTS(abbr);
        const jeAccounts = [];
        if (edcMandiriRp > 0) jeAccounts.push({ account: ncAcc.edc_mandiri, debit_in_account_currency: edcMandiriRp });
        if (qrisMandiriRp > 0) jeAccounts.push({ account: ncAcc.qris_mandiri, debit_in_account_currency: qrisMandiriRp });
        if (edcBriRp > 0) jeAccounts.push({ account: ncAcc.edc_bri, debit_in_account_currency: edcBriRp });
        if (qrisBriRp > 0) jeAccounts.push({ account: ncAcc.qris_bri, debit_in_account_currency: qrisBriRp });
        if (edcBniRp > 0) jeAccounts.push({ account: ncAcc.edc_bni, debit_in_account_currency: edcBniRp });
        if (qrisBniRp > 0) jeAccounts.push({ account: ncAcc.qris_bni, debit_in_account_currency: qrisBniRp });
        if (myPertaminaRp > 0) jeAccounts.push({ account: ncAcc.mypertamina, debit_in_account_currency: myPertaminaRp });
        if (langgananRp > 0) jeAccounts.push({ account: ncAcc.piutang_usaha, party_type: 'Customer', party: langgananCustomer, debit_in_account_currency: langgananRp });
        jeAccounts.push({ account: ncAcc.piutang_usaha, party_type: 'Customer', party: 'Pelanggan Umum SPBU', credit_in_account_currency: nonCashTotal });
        const jeRes = postToErpNext('/api/resource/Journal Entry', {
          company: company,
          posting_date: data.tanggal,
          voucher_type: 'Journal Entry',
          user_remark: 'Reklasifikasi Non-Tunai dari ' + erpDoc + ' | Input: ' + data.operator,
          accounts: jeAccounts
        });
        if (jeRes.ok && jeRes.name) erpDoc += ' | JE: ' + jeRes.name;
      }
    } else {
      erpStatus = 'ERROR: ' + res.error;
    }
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAMES.SHIFT);
  validItems.forEach(function (it, idx) {
    sh.appendRow([
      new Date(), data.tanggal, data.shift || '-', data.operator, data.nozzle || '-', it.itemCode, it.tangki,
      data.meterAwal || 0, data.meterAkhir || 0, it.liter, it.harga, it.subtotal,
      (idx === 0 ? tunaiRp : 0), (idx === 0 ? nonCashTotal : 0), 0, fotoUrl, erpStatus, erpDoc,
      '[SPBU: ' + abbr + '] ' + (data.catatan || '')
    ]);
  });

  return { ok: true, itemCount: validItems.length, totalLiter: totalLiter, totalRp: totalRp, tunaiRp: tunaiRp, nonCashTotal: nonCashTotal, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitCashTransfer(data) {
  verifyOperatorPin(data.operator, data.pin);
  const mode = data.transferMode || 'normal';
  const nominal = round2(data.nominal);
  const mdrFee = round2(data.mdrFee || 0);
  if (nominal <= 0) throw new Error('Nominal mutasi harus lebih dari 0.');
  if (mdrFee < 0 || mdrFee >= nominal) throw new Error('Potongan MDR harus >= 0 dan < nominal bruto.');

  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const entry = PROD_COMPANY_CATALOG[abbr];
  const ownerLoanAcc = '2180 - Hutang Kepada Pemilik / Pemegang Saham - ' + abbr;

  let dariLabel = data.dariAkun || '';
  let keLabel = data.keAkun || '';
  if (mode === 'settlement' && data.settlementChannel && entry.settlementBankMap[data.settlementChannel]) {
    // Kunci ketat rekening bank penampung sesuai kanal settlement
    keLabel = entry.settlementBankMap[data.settlementChannel];
  }
  if (mode === 'normal' && dariLabel === keLabel) throw new Error('Akun asal dan tujuan tidak boleh sama.');
  if (mode === 'owner_loan_in') dariLabel = ownerLoanAcc;
  if (mode === 'owner_loan_out') keLabel = ownerLoanAcc;
  if (mode === 'customer_payment') dariLabel = 'Customer: ' + (data.customerName || '');

  const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'MUTASI_' + abbr + '_' + mode.toUpperCase() + '_' + data.tanggal + '.jpg') : '';
  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    let res = null;
    if (mode === 'customer_payment') {
      const cust = String(data.customerName || '').trim();
      if (!cust) throw new Error('Nama pelanggan kontrak wajib diisi.');
      res = postToErpNext('/api/resource/Payment Entry', {
        company: company,
        payment_type: 'Receive',
        party_type: 'Customer',
        party: cust,
        posting_date: data.tanggal,
        paid_from: '1131 - Piutang Usaha - ' + abbr,
        paid_to: keLabel,
        paid_amount: nominal,
        received_amount: nominal,
        reference_no: String(data.referenceNo || ('LUNAS-' + data.tanggal)).trim(),
        reference_date: data.tanggal,
        remarks: (data.keterangan || '') + ' | Customer: ' + cust + ' | Input: ' + data.operator + (fotoUrl ? ' | Bukti: ' + fotoUrl : '')
      });
    } else if (mode === 'settlement') {
      const netBank = round2(nominal - mdrFee);
      const jeAccounts = [{ account: keLabel, debit_in_account_currency: netBank }];
      if (mdrFee > 0) jeAccounts.push({ account: data.mdrAccount || ('6402 - MDR / Fee EDC - ' + abbr), debit_in_account_currency: mdrFee });
      jeAccounts.push({ account: dariLabel, credit_in_account_currency: nominal });
      res = postToErpNext('/api/resource/Journal Entry', {
        company: company,
        posting_date: data.tanggal,
        voucher_type: 'Bank Entry',
        user_remark: '[SETTLEMENT ' + (data.settlementChannel || '') + '] ' + (data.keterangan || '') + (mdrFee > 0 ? ' (MDR: Rp ' + mdrFee + ')' : '') + ' | Input: ' + data.operator,
        accounts: jeAccounts
      });
    } else {
      const isOwnerLoan = (mode === 'owner_loan_in' || mode === 'owner_loan_out');
      res = postToErpNext('/api/resource/Journal Entry', {
        company: company,
        posting_date: data.tanggal,
        voucher_type: isOwnerLoan ? 'Bank Entry' : 'Contra Entry',
        user_remark: (isOwnerLoan ? '[' + mode.toUpperCase() + '] ' : '') + (data.keterangan || '') + ' | Input: ' + data.operator,
        accounts: [
          { account: keLabel, debit_in_account_currency: nominal },
          { account: dariLabel, credit_in_account_currency: nominal }
        ]
      });
    }
    if (res && res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
    else { erpStatus = 'ERROR: ' + (res ? res.error : 'Gagal'); }
  }

  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TRANSFER).appendRow([
    new Date(), data.tanggal, data.operator, dariLabel, keLabel,
    nominal, '[SPBU: ' + abbr + '] ' + (data.keterangan || '') + (mdrFee > 0 ? ' [MDR: ' + mdrFee + ']' : ''), fotoUrl, erpStatus, erpDoc
  ]);
  return { ok: true, nominal: nominal, mdrFee: mdrFee, keAkun: keLabel, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitExpense(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const nominal = round2(data.nominal);
  if (nominal <= 0) throw new Error('Nominal biaya harus lebih dari 0.');
  const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'BIAYA_' + abbr + '_' + data.tanggal + '.jpg') : '';
  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET')) {
    const res = postToErpNext('/api/resource/Journal Entry', {
      company: company,
      posting_date: data.tanggal,
      voucher_type: 'Cash Entry',
      user_remark: (data.keterangan || '') + ' | Input: ' + data.operator + (fotoUrl ? ' | Bukti: ' + fotoUrl : ''),
      accounts: [
        { account: data.akunBeban, debit_in_account_currency: nominal },
        { account: data.sumberDana, credit_in_account_currency: nominal }
      ]
    });
    if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
    else { erpStatus = 'ERROR: ' + res.error; }
  }
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.EXPENSE).appendRow([
    new Date(), data.tanggal, data.operator, data.akunBeban, data.sumberDana,
    nominal, '[SPBU: ' + abbr + '] ' + (data.keterangan || ''), fotoUrl, erpStatus, erpDoc
  ]);
  return { ok: true, nominal: nominal, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitNonBbmSale(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const defaultWh = 'Gudang Non-BBM - ' + abbr;

  const rawItems = Array.isArray(data.items) && data.items.length > 0
    ? data.items
    : [{ itemCode: data.itemCode, qty: data.qty, harga: data.harga, warehouse: data.warehouse || defaultWh }];
  const validItems = rawItems.map(function (it) {
    const qty = Number(it.qty || 0);
    const harga = Number(it.harga || 0);
    return { itemCode: it.itemCode, warehouse: it.warehouse || defaultWh, qty: qty, harga: harga, subtotal: round2(qty * harga) };
  }).filter(function (it) { return it.qty > 0; });
  if (validItems.length === 0) throw new Error('Isi minimal 1 item Pelumas/LPG dengan jumlah > 0.');

  let totalQty = 0;
  let totalRp = 0;
  const erpItems = validItems.map(function (it) {
    totalQty += it.qty;
    totalRp += it.subtotal;
    const isLpg = String(it.itemCode).indexOf('LPG-') === 0;
    return {
      item_code: it.itemCode,
      qty: it.qty,
      rate: it.harga,
      warehouse: it.warehouse,
      income_account: (isLpg ? '4202 - Penjualan LPG / Bright Gas - ' : '4201 - Penjualan Pelumas - ') + abbr,
      expense_account: (isLpg ? '5202 - HPP LPG / Bright Gas - ' : '5201 - HPP Pelumas - ') + abbr
    };
  });
  totalRp = round2(totalRp);
  const tipeBayar = data.paymentType || 'tunai';
  const akunKas = data.cashAccount || ('1114 - Kas Non-BBM (Oli & LPG) - ' + abbr);
  const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'NONBBM_' + abbr + '_' + data.tanggal + '.jpg') : '';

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
      remarks: 'Penjualan Non-BBM (' + tipeBayar.toUpperCase() + ') | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: erpItems
    };
    if (tipeBayar === 'tunai') {
      invPayload.is_pos = 1;
      invPayload.payments = [{ mode_of_payment: 'Cash', account: akunKas, amount: totalRp }];
    }
    const res = postToErpNext('/api/resource/Sales Invoice', invPayload);
    if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
    else { erpStatus = 'ERROR: ' + res.error; }
  }

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.NON_BBM);
  validItems.forEach(function (it) {
    sh.appendRow([new Date(), data.tanggal, data.operator, tipeBayar, it.itemCode, it.warehouse, it.qty, it.harga, it.subtotal, (tipeBayar === 'tunai' ? akunKas : 'Piutang'), fotoUrl, erpStatus, erpDoc, '[SPBU: ' + abbr + '] ' + (data.catatan || '')]);
  });
  return { ok: true, totalQty: totalQty, totalRp: totalRp, itemCount: validItems.length, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitFuelReceipt(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const company = ctx.company;
  const abbr = ctx.abbr;
  const entry = PROD_COMPANY_CATALOG[abbr];
  const transitWh = entry.transitWarehouse || ('BBM Dalam Perjalanan - ' + abbr);
  const tanggalDo = String(data.tanggalDo || data.tanggal || '').trim();
  const isTransit = Boolean(data.differentDoDate && data.tanggalBongkar && data.tanggalBongkar !== tanggalDo);
  const tanggalBongkar = isTransit ? String(data.tanggalBongkar).trim() : tanggalDo;
  if (isTransit && tanggalBongkar < tanggalDo) {
    throw new Error('Tanggal Bongkar / Terima Fisik harus sama atau lebih besar dari Tanggal DO/LO.');
  }

  const noDo = String(data.noSo || data.noDo || '').trim();
  const props = PropertiesService.getScriptProperties();
  const hasApi = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));

  // Mode 1: Tebus SO (Bayar Bank, Belum Bongkar, Multi-Item + PPh 22 Final)
  if ((data.receiptType === 'tebus_so' || data.receiptType === 'tebus_do') && Array.isArray(data.items) && data.items.length > 0) {
    const pphAccMap = {
      'BBM-PERTALITE': '7101 - PPh 22 Final - Pertalite - ' + abbr,
      'BBM-PERTAMAX': '7102 - PPh 22 Final - Pertamax - ' + abbr,
      'BBM-PERTAMAX-TURBO': '7103 - PPh 22 Final - Pertamax Turbo - ' + abbr,
      'BBM-BIOSOLAR': '7104 - PPh 22 Final - Bio Solar / Solar - ' + abbr,
      'BBM-DEXLITE': '7105 - PPh 22 Final - Dexlite - ' + abbr,
      'BBM-PERTAMINA-DEX': '7106 - PPh 22 Final - Pertamina Dex - ' + abbr
    };
    const validItems = data.items.map(function (it) {
      const liter = Number(it.literDo || it.liter || 0);
      const harga = round2(it.hargaBeli || 0);
      return { itemCode: String(it.itemCode || '').trim(), liter: liter, harga: harga, subtotal: round2(liter * harga) };
    }).filter(function (it) { return it.itemCode && it.liter > 0 && it.harga > 0; });
    if (validItems.length === 0) throw new Error('Isi minimal 1 jenis BBM dengan liter SO (>0) dan harga beli (>0).');

    const totalBeli = round2(validItems.reduce(function (s, it) { return s + it.subtotal; }, 0));
    const totalPph = round2(data.pph22Total || 0);
    const totalBayar = round2(totalBeli + totalPph);
    const bankAcc = String(data.bankAccount || (entry.banks[0] ? entry.banks[0].name : '')).trim();
    const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'TEBUS_SO_' + abbr + '_' + tanggalDo + '.jpg') : '';

    // Pembagian proporsional PPh 22 per jenis BBM
    let pphAllocated = 0;
    validItems.forEach(function (it, idx) {
      if (totalPph <= 0) {
        it.pphShare = 0;
      } else if (idx === validItems.length - 1) {
        it.pphShare = round2(totalPph - pphAllocated);
      } else {
        it.pphShare = round2((it.subtotal / totalBeli) * totalPph);
        pphAllocated = round2(pphAllocated + it.pphShare);
      }
    });

    let erpStatus = 'QUEUED (API belum diisi)';
    let erpDoc = '';
    if (hasApi) {
      const jeAccounts = [{ account: '1141 - Uang Muka DO Pertamina (Deposit Tebus) - ' + abbr, debit_in_account_currency: totalBeli }];
      validItems.forEach(function (it) {
        if (it.pphShare > 0) {
          jeAccounts.push({ account: pphAccMap[it.itemCode] || ('7101 - PPh 22 Final - Pertalite - ' + abbr), debit_in_account_currency: it.pphShare });
        }
      });
      jeAccounts.push({ account: bankAcc, credit_in_account_currency: totalBayar });
      const jeRes = postToErpNext('/api/resource/Journal Entry', {
        company: company,
        posting_date: tanggalDo,
        voucher_type: 'Bank Entry',
        user_remark: '[TEBUS SO] No. SO: ' + noDo + ' | Tebus: Rp ' + totalBeli + (totalPph > 0 ? ' | PPh 22: Rp ' + totalPph : '') +
          ' | Input: ' + data.operator + (data.catatan ? ' | ' + data.catatan : '') + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
        accounts: jeAccounts
      });
      if (jeRes.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = jeRes.name || ''; }
      else { erpStatus = 'ERROR: ' + jeRes.error; }
    }

    const shRec = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.RECEIPT);
    validItems.forEach(function (it) {
      const note = '[SPBU: ' + abbr + '] [TEBUS_SO] [OP: ' + data.operator + '] [PPH22: ' + it.pphShare + ']' +
        (bankAcc ? ' [Bank: ' + bankAcc + ']' : '') + (data.catatan ? ' ' + data.catatan : '');
      shRec.appendRow([
        new Date(), tanggalDo, noDo, it.itemCode, 'TEBUS SO - ' + abbr,
        it.liter, 0, 0, it.harga, it.subtotal,
        '', '', fotoUrl, erpStatus, erpDoc, note
      ]);
    });
    return { ok: true, mode: 'tebus_so', totalBeli: totalBeli, totalPph: totalPph, erpStatus: erpStatus, erpDoc: erpDoc };
  }

  // Mode 2: Bongkar ke Tangki (Purchase Receipt + opsional BBM Dalam Perjalanan 1153)
  const itemCode = String(data.itemCode || '').trim();
  const tangkiTujuan = String(data.tangki || '').trim();
  const literDo = Number(data.literDo || 0);
  const literFlow = Number(data.literFlow || literDo);
  const susutLiter = Number((literDo - literFlow).toFixed(3));
  const hargaBeli = round2(data.hargaBeli || 0);
  const totalBeli = round2(literDo * hargaBeli);
  if (!itemCode || !tangkiTujuan || literDo <= 0 || hargaBeli <= 0) {
    throw new Error('Produk BBM, Tangki, Liter DO (>0), dan Harga Beli (>0) wajib diisi.');
  }

  const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'DO_' + abbr + '_' + tanggalDo + '.jpg') : '';
  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  if (hasApi) {
    const destWh = isTransit ? transitWh : tangkiTujuan;
    const prRes = postToErpNext('/api/resource/Purchase Receipt', {
      company: company,
      supplier: data.supplier || 'PT Pertamina Patra Niaga',
      posting_date: tanggalDo,
      set_posting_time: 1,
      remarks: 'DO/LO: ' + noDo + (isTransit ? ' | [TRANSIT] Tgl DO: ' + tanggalDo + ', Tgl Bongkar: ' + tanggalBongkar : '') +
        ' | Susut: ' + susutLiter + ' L | Input: ' + data.operator + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
      items: [{ item_code: itemCode, qty: isTransit ? literDo : literFlow, rate: hargaBeli, warehouse: destWh }]
    });
    if (prRes.ok) {
      erpStatus = 'DRAFT_ERPNEXT';
      erpDoc = prRes.name || '';
      if (isTransit) {
        const seRes = postToErpNext('/api/resource/Stock Entry', {
          company: company,
          stock_entry_type: 'Material Transfer',
          posting_date: tanggalBongkar,
          set_posting_time: 1,
          remarks: 'Transfer BBM Dalam Perjalanan -> ' + tangkiTujuan + ' dari ' + erpDoc + ' (DO: ' + noDo + ')',
          items: [{ item_code: itemCode, qty: literFlow, s_warehouse: transitWh, t_warehouse: tangkiTujuan, basic_rate: hargaBeli }]
        });
        if (seRes.ok && seRes.name) erpDoc += ' | SE: ' + seRes.name;
      }
    } else {
      erpStatus = 'ERROR: ' + prRes.error;
    }
  }

  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.RECEIPT).appendRow([
    new Date(), tanggalDo, noDo, itemCode, (isTransit ? transitWh + ' -> ' + tangkiTujuan : tangkiTujuan),
    literDo, literFlow, susutLiter, hargaBeli, totalBeli,
    data.noPolisi || data.nopol || '', data.awakTangki || data.awak || '', fotoUrl, erpStatus, erpDoc,
    '[SPBU: ' + abbr + '] [OP: ' + data.operator + ']' + (isTransit ? ' [TRANSIT DO ' + tanggalDo + ' -> BONGKAR ' + tanggalBongkar + ']' : '') + (data.catatan ? ' ' + data.catatan : '')
  ]);
  return { ok: true, isTransit: isTransit, susutLiter: susutLiter, totalBeli: totalBeli, totalPph: 0, erpStatus: erpStatus, erpDoc: erpDoc };
}

function submitNonBbmPurchase(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const abbr = ctx.abbr;
  const company = ctx.company;
  const mode = data.nonBbmMode || 'barang_datang';
  const supplier = String(data.supplier || 'Supplier Non-BBM').trim() || 'Supplier Non-BBM';
  const refNo = String(data.refNo || '').trim();
  const itemCode = data.itemCode || 'OLI-MESRAN-SUPER-1L';
  const warehouse = 'Gudang Non-BBM - ' + abbr;
  const fotoUrl = data.fotoBase64 ? savePhotoToDrive(data.fotoBase64, 'BELI_NONBBM_' + abbr + '_' + mode.toUpperCase() + '_' + data.tanggal + '.jpg') : '';

  let erpStatus = 'QUEUED (API belum diisi)';
  let erpDoc = '';
  let totalRp = 0;
  let detailLabel = '';
  const props = PropertiesService.getScriptProperties();
  const hasApi = Boolean(props.getProperty('ERPNEXT_API_KEY') && props.getProperty('ERPNEXT_API_SECRET'));

  if (mode === 'barang_datang') {
    const isLpg = String(itemCode).indexOf('LPG-') === 0;
    const qtyKemasan = Number(data.qtyKemasan || 0);
    const isiPerKemasan = isLpg ? 1 : Math.max(1, Number(data.isiPerKemasan || 1));
    const qtyUnit = Number((qtyKemasan * isiPerKemasan).toFixed(2));
    const hargaPerUnit = round2(data.hargaPerUnit || 0);
    totalRp = round2(qtyUnit * hargaPerUnit);
    if (qtyUnit <= 0) throw new Error('Jumlah barang datang harus > 0.');
    detailLabel = isLpg ? (itemCode + ' ' + qtyUnit + ' Botol') : (itemCode + ' ' + qtyKemasan + ' DOS (' + qtyUnit + ' Unit)');
    if (hasApi) {
      const res = postToErpNext('/api/resource/Purchase Receipt', {
        company: company, supplier: supplier, posting_date: data.tanggal, set_posting_time: 1,
        remarks: '[NON-BBM] SJ: ' + refNo + ' | ' + detailLabel + (fotoUrl ? ' | Foto: ' + fotoUrl : ''),
        items: [{ item_code: itemCode, qty: qtyUnit, rate: hargaPerUnit, warehouse: warehouse }]
      });
      if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
      else { erpStatus = 'ERROR: ' + res.error; }
    }
  } else if (mode === 'bayar') {
    totalRp = round2(data.nominal || 0);
    if (totalRp <= 0) throw new Error('Nominal pembayaran harus > 0.');
    const bankAcc = data.bankAccount || (PROD_COMPANY_CATALOG[abbr].banks[0].name);
    detailLabel = 'Bayar ' + supplier + ' dari ' + bankAcc;
    if (hasApi) {
      const res = postToErpNext('/api/resource/Payment Entry', {
        company: company, payment_type: 'Pay', party_type: 'Supplier', party: supplier, posting_date: data.tanggal,
        paid_from: bankAcc, paid_to: '2112 - Hutang Usaha - Supplier Non-BBM - ' + abbr,
        paid_amount: totalRp, received_amount: totalRp,
        reference_no: refNo || ('BYR-NBBM-' + data.tanggal), reference_date: data.tanggal,
        remarks: '[NON-BBM] Bayar ' + supplier + (fotoUrl ? ' | Foto: ' + fotoUrl : '')
      });
      if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
      else { erpStatus = 'ERROR: ' + res.error; }
    }
  } else if (mode === 'invoice') {
    const qtyUnit = Number(data.qtyUnit || 1);
    totalRp = round2(data.nominal || 0);
    if (totalRp <= 0 || qtyUnit <= 0) throw new Error('Nominal Invoice dan Qty harus > 0.');
    detailLabel = 'Invoice Final Non-PKP ' + itemCode + ' (' + qtyUnit + ' Unit)';
    if (hasApi) {
      const res = postToErpNext('/api/resource/Purchase Invoice', {
        company: company, supplier: supplier, posting_date: data.tanggal, set_posting_time: 1, update_stock: 0,
        bill_no: refNo, bill_date: data.tanggal,
        remarks: '[NON-BBM NON-PKP] Invoice Final (PPN melekat ke HPP) | Ref: ' + refNo,
        items: [{ item_code: itemCode, qty: qtyUnit, rate: round2(totalRp / qtyUnit), warehouse: warehouse }]
      });
      if (res.ok) { erpStatus = 'DRAFT_ERPNEXT'; erpDoc = res.name || ''; }
      else { erpStatus = 'ERROR: ' + res.error; }
    }
  }

  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.RECEIPT).appendRow([
    new Date(), data.tanggal, refNo || ('NBBM-' + mode.toUpperCase()), itemCode, 'GUDANG NON-BBM (' + mode.toUpperCase() + ')',
    0, 0, 0, 0, totalRp, '', supplier, fotoUrl, erpStatus, erpDoc, '[SPBU: ' + abbr + '] ' + detailLabel
  ]);
  return { ok: true, totalBeli: totalRp, totalPph: 0, mode: mode, erpStatus: erpStatus, erpDoc: erpDoc };
}

/* ==================== ALUR HARGA (ADMIN AWAL + BENDAHARA PENDING -> SUPERVISOR) ==================== */

function setInitialPriceByAdmin(data) {
  requireAdminAuth(data);
  const spbu = String(data.companyAbbr || 'ALL').toUpperCase();
  const itemCode = String(data.itemCode || '').trim();
  const buyPrice = round2(data.buyPrice || 0);
  const sellPrice = round2(data.sellPrice || 0);
  const effDate = normReportDate(data.effectiveDate || '2027-01-01');
  if (!itemCode || sellPrice <= 0) throw new Error('Item Code dan Harga Jual (> 0) wajib diisi.');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ensureSheet(ss, SHEET_NAMES.PRICES, ['SPBU', 'Item_Code', 'Harga_Beli', 'Harga_Jual', 'Tanggal_Efektif', 'Diupdate_Oleh']);
  upsertPriceRow(sh, spbu, itemCode, buyPrice, sellPrice, effDate, data.operator);
  return { ok: true, spbu: spbu, itemCode: itemCode, buyPrice: buyPrice, sellPrice: sellPrice, effectiveDate: effDate };
}

function upsertPriceRow(sh, spbu, itemCode, buyPrice, sellPrice, effDate, actor) {
  if (sh.getLastRow() > 1) {
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0]).toUpperCase() === spbu && String(vals[i][1]) === itemCode) {
        sh.getRange(i + 2, 3, 1, 4).setValues([[buyPrice, sellPrice, effDate, actor]]);
        return;
      }
    }
  }
  sh.appendRow([spbu, itemCode, buyPrice, sellPrice, effDate, actor]);
}

function proposePriceChange(data) {
  verifyOperatorPin(data.operator, data.pin);
  const ctx = resolveCompanyContext(data);
  const spbu = ctx.abbr;
  const itemCode = String(data.itemCode || '').trim();
  const hargaBaru = round2(data.hargaBaru || 0);
  const effDate = normReportDate(data.effectiveDate || '');
  if (!itemCode || hargaBaru <= 0 || !effDate) throw new Error('Item, Harga Baru, dan Tanggal Efektif wajib diisi.');

  const cur = getProdPriceMap(spbu)[itemCode] || { price: 0 };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ensureSheet(ss, SHEET_NAMES.PRICE_REQ, [
    'ID', 'Tanggal_Pengajuan', 'SPBU', 'Item_Code', 'Harga_Lama', 'Harga_Baru', 'Tanggal_Efektif',
    'Diajukan_Oleh', 'Status', 'Diverifikasi_Oleh', 'Tanggal_Verifikasi', 'Catatan'
  ]);
  const reqId = 'HRG-' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss');
  sh.appendRow([reqId, new Date(), spbu, itemCode, cur.price, hargaBaru, effDate, data.operator, 'PENDING', '', '', data.catatan || '']);
  return { ok: true, id: reqId, status: 'PENDING', spbu: spbu, itemCode: itemCode, hargaLama: cur.price, hargaBaru: hargaBaru, effectiveDate: effDate };
}

function getPendingPriceChanges(data) {
  requirePrivilegedAuth(data);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAMES.PRICE_REQ);
  if (!sh || sh.getLastRow() <= 1) return { ok: true, rows: [] };
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 12).getValues();
  const out = [];
  rows.forEach(function (r, idx) {
    if (String(r[8]).toUpperCase() === 'PENDING') {
      out.push({
        rowIndex: idx + 2, id: String(r[0]), spbu: String(r[2]), itemCode: String(r[3]),
        hargaLama: round2(r[4]), hargaBaru: round2(r[5]), effectiveDate: normReportDate(r[6]),
        diajukanOleh: String(r[7]), status: 'PENDING', catatan: String(r[11] || '')
      });
    }
  });
  return { ok: true, rows: out };
}

function verifyPriceChange(data) {
  requirePrivilegedAuth(data);
  const id = String(data.id || '').trim();
  const decision = String(data.decision || '').toUpperCase(); // 'APPROVED' | 'REJECTED'
  if (decision !== 'APPROVED' && decision !== 'REJECTED') throw new Error('Keputusan harus APPROVED atau REJECTED.');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAMES.PRICE_REQ);
  if (!sh || sh.getLastRow() <= 1) throw new Error('Tidak ada usulan harga.');
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 12).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === id && String(rows[i][8]).toUpperCase() === 'PENDING') {
      sh.getRange(i + 2, 9, 1, 4).setValues([[decision, data.operator, new Date(), data.catatan || '']]);
      if (decision === 'APPROVED') {
        const spbu = String(rows[i][2]).toUpperCase();
        const itemCode = String(rows[i][3]);
        const newSell = round2(rows[i][5]);
        const effDate = normReportDate(rows[i][6]);
        const priceSh = ensureSheet(ss, SHEET_NAMES.PRICES, ['SPBU', 'Item_Code', 'Harga_Beli', 'Harga_Jual', 'Tanggal_Efektif', 'Diupdate_Oleh']);
        const existingBuy = (getProdPriceMap(spbu)[itemCode] || { buyPrice: 0 }).buyPrice || 0;
        upsertPriceRow(priceSh, spbu, itemCode, existingBuy, newSell, effDate, data.operator);
      }
      return { ok: true, id: id, status: decision };
    }
  }
  throw new Error('Usulan harga tidak ditemukan atau sudah diproses.');
}

/* ==================== LAPORAN & REKAP HARIAN SIAP ENTRY MYOB (TAB 8) ==================== */

function normReportDate(val) {
  if (!val) return '';
  if (val instanceof Date) return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) {
    const p = s.split('/');
    return p[2] + '-' + p[1] + '-' + p[0];
  }
  return s;
}

function parseRupiahNumber(raw) {
  const s = String(raw || '').replace(/[^\d.,]/g, '').trim();
  if (!s) return 0;
  if (s.indexOf('.') >= 0 && s.indexOf(',') >= 0) {
    return Number(s.replace(/\./g, '').replace(',', '.')) || 0;
  }
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    return Number(s.replace(/\./g, '')) || 0;
  }
  if (/^\d{1,3}(,\d{3})+$/.test(s)) {
    return Number(s.replace(/,/g, '')) || 0;
  }
  return Number(s.replace(',', '.')) || 0;
}

function matchesCompanyAbbr(text, targetAbbr) {
  if (!targetAbbr || targetAbbr === 'ALL') return true;
  const s = String(text || '');
  const abbrs = targetAbbr === 'DMLG' ? ['DMLG', 'MLG'] : [targetAbbr];
  return abbrs.some(function (ab) {
    if (s.indexOf('[SPBU: ' + ab + ']') >= 0) return true;
    const escaped = ab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(' - ' + escaped + '(?:\\b|\\s|$|\\)|\\]|,)');
    return re.test(s);
  });
}

function getEntryReport(data) {
  verifyOperatorPin(data.operator, data.pin);
  const role = getOperatorRole(data.operator);
  const isPrivileged = role.toLowerCase() === 'admin' || role.toLowerCase() === 'supervisor';
  const lockedAbbr = getLockedAbbrForOperator(data.operator);
  const targetAbbr = lockedAbbr || (data.companyAbbr || 'ALL');
  const startDate = normReportDate(data.startDate || '2000-01-01');
  const endDate = normReportDate(data.endDate || '2099-12-31');
  const txType = String(data.txType || 'all').toLowerCase();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rowsOut = [];
  const summary = { shiftRp: 0, shiftLiter: 0, nonBbmRp: 0, receiptRp: 0, pphRp: 0, transferRp: 0, expenseRp: 0 };

  function inRange(d) { return d && d >= startDate && d <= endDate; }
  function wantType(t) { return !txType || txType === 'all' || txType === t; }

  const shRec = ss.getSheetByName(SHEET_NAMES.RECEIPT);
  if (wantType('receipt') && shRec && shRec.getLastRow() > 1) {
    shRec.getRange(2, 1, shRec.getLastRow() - 1, 16).getValues().forEach(function (r) {
      const tgl = normReportDate(r[1]);
      const note = String(r[15] || '');
      if (!inRange(tgl) || !matchesCompanyAbbr(r[4] + ' ' + note, targetAbbr)) return;
      const pphMatch = note.match(/\[PPH22:\s*([0-9.,]+)\]/i) || note.match(/PPh\s*22\s*:\s*Rp\s*([0-9.,]+)/i);
      const pphVal = pphMatch ? round2(parseRupiahNumber(pphMatch[1])) : 0;
      const opMatch = note.match(/\[OP:\s*([^\]]+)\]/i);
      const opName = opMatch ? opMatch[1].trim() : '-';
      summary.receiptRp = round2(summary.receiptRp + round2(r[9]));
      summary.pphRp = round2(summary.pphRp + pphVal);
      rowsOut.push({ tanggal: tgl, jenis: 'Pembelian (BBM & Non-BBM)', operator: opName, spbu: targetAbbr, detail: r[3] + ' -> ' + r[4] + (r[2] ? ' (DO/SO: ' + r[2] + ')' : ''), nominal: round2(r[9]), status: String(r[13] || ''), doc: String(r[14] || ''), catatan: note });
    });
  }
  const shShift = ss.getSheetByName(SHEET_NAMES.SHIFT);
  if (wantType('shift') && shShift && shShift.getLastRow() > 1) {
    shShift.getRange(2, 1, shShift.getLastRow() - 1, 19).getValues().forEach(function (r) {
      const tgl = normReportDate(r[1]);
      if (!inRange(tgl) || !matchesCompanyAbbr(r[6] + ' ' + r[18], targetAbbr)) return;
      if (!isPrivileged && r[3] && r[3] !== data.operator) return;
      summary.shiftLiter += Number(r[9] || 0);
      summary.shiftRp = round2(summary.shiftRp + round2(r[11]));
      rowsOut.push({ tanggal: tgl, jenis: 'Penjualan BBM', operator: String(r[3] || '-'), spbu: targetAbbr, detail: r[5] + ' (' + r[9] + ' L, ' + r[6] + ')', nominal: round2(r[11]), status: String(r[16] || ''), doc: String(r[17] || ''), catatan: String(r[18] || '') });
    });
  }
  const shNbbm = ss.getSheetByName(SHEET_NAMES.NON_BBM);
  if (wantType('non_bbm') && shNbbm && shNbbm.getLastRow() > 1) {
    shNbbm.getRange(2, 1, shNbbm.getLastRow() - 1, 14).getValues().forEach(function (r) {
      const tgl = normReportDate(r[1]);
      if (!inRange(tgl) || !matchesCompanyAbbr(r[5] + ' ' + r[13], targetAbbr)) return;
      if (!isPrivileged && r[2] && r[2] !== data.operator) return;
      summary.nonBbmRp = round2(summary.nonBbmRp + round2(r[8]));
      rowsOut.push({ tanggal: tgl, jenis: 'Penjualan Non-BBM', operator: String(r[2] || '-'), spbu: targetAbbr, detail: r[4] + ' (' + r[6] + ' Unit)', nominal: round2(r[8]), status: String(r[11] || ''), doc: String(r[12] || ''), catatan: String(r[13] || '') });
    });
  }
  const shTrf = ss.getSheetByName(SHEET_NAMES.TRANSFER);
  if (wantType('transfer') && shTrf && shTrf.getLastRow() > 1) {
    shTrf.getRange(2, 1, shTrf.getLastRow() - 1, 10).getValues().forEach(function (r) {
      const tgl = normReportDate(r[1]);
      if (!inRange(tgl) || !matchesCompanyAbbr(r[3] + ' ' + r[4] + ' ' + r[6], targetAbbr)) return;
      summary.transferRp = round2(summary.transferRp + round2(r[5]));
      rowsOut.push({ tanggal: tgl, jenis: 'Mutasi Kas/Bank', operator: String(r[2] || '-'), spbu: targetAbbr, detail: r[3] + ' -> ' + r[4], nominal: round2(r[5]), status: String(r[8] || ''), doc: String(r[9] || ''), catatan: String(r[6] || '') });
    });
  }
  const shExp = ss.getSheetByName(SHEET_NAMES.EXPENSE);
  if (wantType('expense') && shExp && shExp.getLastRow() > 1) {
    shExp.getRange(2, 1, shExp.getLastRow() - 1, 10).getValues().forEach(function (r) {
      const tgl = normReportDate(r[1]);
      if (!inRange(tgl) || !matchesCompanyAbbr(r[3] + ' ' + r[4] + ' ' + r[6], targetAbbr)) return;
      summary.expenseRp = round2(summary.expenseRp + round2(r[5]));
      rowsOut.push({ tanggal: tgl, jenis: 'Biaya & Kas', operator: String(r[2] || '-'), spbu: targetAbbr, detail: r[3] + ' (' + r[4] + ')', nominal: round2(r[5]), status: String(r[8] || ''), doc: String(r[9] || ''), catatan: String(r[6] || '') });
    });
  }

  const orderMap = {
    'Pembelian (BBM & Non-BBM)': 1,
    'Penjualan BBM': 2,
    'Penjualan Non-BBM': 3,
    'Mutasi Kas/Bank': 4,
    'Biaya & Kas': 5
  };
  rowsOut.sort(function (a, b) {
    if (b.tanggal !== a.tanggal) return b.tanggal.localeCompare(a.tanggal);
    return (orderMap[a.jenis] || 9) - (orderMap[b.jenis] || 9);
  });
  return { ok: true, myobRekapEnabled: PROD_FLAGS.ENABLE_MYOB_REKAP, isPrivileged: isPrivileged, role: role, companyAbbr: targetAbbr, startDate: startDate, endDate: endDate, totalRows: rowsOut.length, summary: summary, rows: rowsOut.slice(0, 500) };
}

function getMyobDailyRekap(data) {
  const rep = getEntryReport(data);
  if (!rep.myobRekapEnabled) throw new Error('Fitur Rekap Harian MYOB sedang dinonaktifkan.');
  return rep;
}

/* ==================== ADMIN PIN & POSTING DRAFT ERPNEXT ==================== */

function getOperatorPinsForAdmin(data) {
  requireAdminAuth(data);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  return {
    ok: true,
    operators: rows.map(function (r) {
      return { name: String(r[0]), pin: String(r[1]), role: String(r[2]), lockedAbbr: String(r[3]), aktif: String(r[4]) };
    })
  };
}

function updateOperatorPinByAdmin(data) {
  requireAdminAuth(data);
  const newPin = String(data.newPin || '').trim();
  if (!/^\d{6}$/.test(newPin)) throw new Error('PIN produksi wajib 6 digit angka.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAMES.OPERATOR);
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.targetOperator)) {
      sh.getRange(i + 2, 2).setValue(newPin);
      return { ok: true, targetOperator: data.targetOperator };
    }
  }
  throw new Error('Operator tidak ditemukan.');
}

function getDraftDocuments(data) {
  requirePrivilegedAuth(data);
  const targetAbbr = data.companyAbbr || 'DEMO';
  const entry = PROD_COMPANY_CATALOG[targetAbbr];
  if (!entry) throw new Error('SPBU tidak valid.');
  const specs = [
    { dt: 'Sales Invoice', fields: ['name', 'posting_date', 'customer', 'remarks', 'grand_total'], party: 'customer', remark: 'remarks', amount: 'grand_total' },
    { dt: 'Purchase Receipt', fields: ['name', 'posting_date', 'supplier', 'remarks', 'grand_total'], party: 'supplier', remark: 'remarks', amount: 'grand_total' },
    { dt: 'Payment Entry', fields: ['name', 'posting_date', 'party', 'remarks', 'paid_amount'], party: 'party', remark: 'remarks', amount: 'paid_amount' },
    { dt: 'Journal Entry', fields: ['name', 'posting_date', 'user_remark', 'total_debit'], party: '', remark: 'user_remark', amount: 'total_debit' }
  ];
  const docs = [];
  specs.forEach(function (sp) {
    const q = '?filters=' + encodeURIComponent(JSON.stringify([['company', '=', entry.company], ['docstatus', '=', 0]])) +
      '&fields=' + encodeURIComponent(JSON.stringify(sp.fields)) + '&limit_page_length=100';
    const res = erpRequest('get', '/api/resource/' + encodeURIComponent(sp.dt) + q);
    if (res.ok && Array.isArray(res.data)) {
      res.data.forEach(function (d) {
        docs.push({
          doctype: sp.dt,
          name: d.name,
          postingDate: d.posting_date || '',
          posting_date: d.posting_date || '',
          party: sp.party ? (d[sp.party] || '') : '',
          remark: d[sp.remark] || '',
          amount: Number(d[sp.amount] || 0)
        });
      });
    }
  });
  return { ok: true, company: entry.company, docs: docs, drafts: docs };
}

function postDraftDocuments(data) {
  requirePrivilegedAuth(data);
  const docs = Array.isArray(data.docs) ? data.docs : [];
  if (docs.length === 0) throw new Error('Pilih minimal 1 dokumen Draft.');
  const weight = { 'Payment Entry': 1, 'Sales Invoice': 2, 'Journal Entry': 3, 'Purchase Receipt': 4 };
  const sorted = docs.slice().sort(function (a, b) { return (weight[a.doctype] || 9) - (weight[b.doctype] || 9); });
  let okCount = 0;
  const results = sorted.map(function (item) {
    const res = erpRequest('put', '/api/resource/' + encodeURIComponent(item.doctype) + '/' + encodeURIComponent(item.name), { docstatus: 1 });
    if (res.ok) okCount++;
    return { doctype: item.doctype, name: item.name, ok: res.ok, error: res.ok ? '' : res.error };
  });
  return { ok: true, successCount: okCount, totalCount: sorted.length, results: results };
}

function deleteDraftDocuments(data) {
  const auth = requirePrivilegedAuth(data);
  const docs = Array.isArray(data.docs) ? data.docs : [];
  const reason = String(data.reason || '').trim();
  const targetAbbr = data.companyAbbr || '';
  if (docs.length === 0) throw new Error('Pilih minimal 1 dokumen Draft untuk dihapus.');
  if (reason.length < 3) throw new Error('Alasan penghapusan wajib diisi (minimal 3 karakter).');

  const allowed = { 'Sales Invoice': true, 'Purchase Receipt': true, 'Payment Entry': true, 'Journal Entry': true };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const auditSheet = ensureSheet(ss, 'Log_Hapus_Draft', [
    'Waktu', 'Petugas', 'Role', 'SPBU', 'DocType', 'No_Dokumen', 'Alasan', 'Status', 'Keterangan'
  ]);
  const nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
  let okCount = 0;

  const results = docs.map(function (item) {
    const dt = String(item.doctype || '');
    const nm = String(item.name || '');
    if (!allowed[dt] || !nm) {
      auditSheet.appendRow([nowStr, auth.name || data.operator, auth.role, targetAbbr, dt, nm, reason, 'DITOLAK', 'DocType atau nomor dokumen tidak valid']);
      return { doctype: dt, name: nm, ok: false, error: 'DocType atau nomor dokumen tidak valid.' };
    }
    const chk = erpRequest('get', '/api/resource/' + encodeURIComponent(dt) + '/' + encodeURIComponent(nm));
    if (!chk.ok || !chk.data) {
      auditSheet.appendRow([nowStr, auth.name || data.operator, auth.role, targetAbbr, dt, nm, reason, 'GAGAL', chk.error || 'Dokumen tidak ditemukan']);
      return { doctype: dt, name: nm, ok: false, error: chk.error || 'Dokumen tidak ditemukan.' };
    }
    if (Number(chk.data.docstatus) !== 0) {
      const msg = 'Hanya dokumen Draft (docstatus=0) yang boleh dihapus.';
      auditSheet.appendRow([nowStr, auth.name || data.operator, auth.role, targetAbbr, dt, nm, reason, 'DITOLAK', msg]);
      return { doctype: dt, name: nm, ok: false, error: msg };
    }
    const del = erpRequest('delete', '/api/resource/' + encodeURIComponent(dt) + '/' + encodeURIComponent(nm));
    if (del.ok) {
      okCount++;
      auditSheet.appendRow([nowStr, auth.name || data.operator, auth.role, targetAbbr, dt, nm, reason, 'TERHAPUS', 'Draft berhasil dihapus dari ERPNext']);
      return { doctype: dt, name: nm, ok: true, error: '' };
    }
    auditSheet.appendRow([nowStr, auth.name || data.operator, auth.role, targetAbbr, dt, nm, reason, 'GAGAL', del.error || 'Gagal menghapus']);
    return { doctype: dt, name: nm, ok: false, error: del.error || 'Gagal menghapus.' };
  });

  return { ok: true, successCount: okCount, totalCount: docs.length, results: results };
}

function erpRequest(method, endpoint, payload) {
  const props = PropertiesService.getScriptProperties();
  const baseUrl = (props.getProperty('ERPNEXT_URL') || '').replace(/\/+$/, '');
  const apiKey = props.getProperty('ERPNEXT_API_KEY');
  const apiSecret = props.getProperty('ERPNEXT_API_SECRET');
  if (!baseUrl || !apiKey || !apiSecret) return { ok: false, error: 'Kredensial API ERPNext belum dikonfigurasi.' };
  try {
    const opts = {
      method: method,
      contentType: 'application/json',
      headers: { Authorization: 'token ' + apiKey + ':' + apiSecret },
      muteHttpExceptions: true
    };
    if (payload !== null && payload !== undefined) opts.payload = JSON.stringify(payload);
    const resp = UrlFetchApp.fetch(baseUrl + endpoint, opts);
    const code = resp.getResponseCode();
    const json = JSON.parse(resp.getContentText() || '{}');
    if (code >= 200 && code < 300 && (json.data !== undefined || String(method).toLowerCase() === 'delete' || json.message === 'ok')) {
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
