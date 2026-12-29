/**
 * Konfigurasi Web Form DEMO (SPBU Demo: DEMO, RNG, DMLG) — v1.2
 * TERPISAH 100% dari Web Form Produksi PT Asli (webapp_gas_prod/).
 *
 * Seluruh alur & tampilan sudah disamakan dengan Produksi v1.2:
 * - Urutan Tab 1-8 baru (1. Pembelian -> 6. Rekap Laporan -> 7. Kelola PIN -> 8. Posting Draft)
 * - EDC & QRIS dipisah per bank, tanpa QRIS BI
 * - Tangki 1 RNG & DMLG = Pertamax Turbo; DMLG dirapikan menjadi 5 tangki BBM
 * - Opsi centang BBM Dalam Perjalanan (1153) di Tab 1
 * - Harga awal simulasi sudah terisi agar langsung bisa dipakai latihan
 */

const PROD_FLAGS = {
  ENV: 'DEMO',
  ENABLE_MYOB_REKAP: true,
  REQUIRE_DEVICE_TOKEN: false,
  DATE_FORMAT: 'DD/MM/YYYY',
  TAX_STATUS: 'NON_PKP'
};

const PROD_COMPANY_CATALOG = {
  DEMO: {
    company: 'SPBU Kenjeran (DEMO)',
    label: 'SPBU Kenjeran (DEMO)',
    abbr: 'DEMO',
    entityType: 'DEMO',
    pkp: false,
    totalCapacityLitre: 105000,
    banks: [
      { code: '11201', name: '11201 - Bank Mandiri (Operasional & DO) - DEMO', number: 'DEMO-001', bank: 'Mandiri', role: 'operasional' },
      { code: '11202', name: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DEMO', number: 'DEMO-002', bank: 'Mandiri', role: 'settlement' },
      { code: '11203', name: '11203 - Bank BRI (EDC, QRIS) - DEMO', number: 'DEMO-003', bank: 'BRI', role: 'settlement' }
    ],
    settlementBankMap: {
      edc_mandiri: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DEMO',
      qris_mandiri: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DEMO',
      mypertamina: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DEMO',
      edc_bri: '11203 - Bank BRI (EDC, QRIS) - DEMO',
      qris_bri: '11203 - Bank BRI (EDC, QRIS) - DEMO'
    },
    transitWarehouse: 'BBM Dalam Perjalanan - DEMO',
    tanks: [
      { name: 'Tangki 1 Pertamax Turbo - DEMO', itemCode: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 2 Pertalite - DEMO', itemCode: 'BBM-PERTALITE', label: 'Pertalite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 3 Dexlite - DEMO', itemCode: 'BBM-DEXLITE', label: 'Dexlite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 4 Bio Solar - DEMO', itemCode: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 5 Pertamax - DEMO', itemCode: 'BBM-PERTAMAX', label: 'Pertamax', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' }
    ],
    nonCashChannels: ['edc_mandiri', 'qris_mandiri', 'edc_bri', 'qris_bri', 'mypertamina', 'piutang_usaha'],
    customers: ['BUS SUROBOYO']
  },
  RNG: {
    company: 'SPBU Rangkah (DEMO)',
    label: 'SPBU Rangkah (DEMO)',
    abbr: 'RNG',
    entityType: 'DEMO',
    pkp: false,
    totalCapacityLitre: 105000,
    banks: [
      { code: '11201', name: '11201 - Bank Mandiri (Operasional & DO) - RNG', number: 'RNG-001', bank: 'Mandiri', role: 'operasional' },
      { code: '11202', name: '11202 - Bank Mandiri (EDC, QRIS) - RNG', number: 'RNG-002', bank: 'Mandiri', role: 'settlement' },
      { code: '11203', name: '11203 - Bank Mandiri (MyPertamina) - RNG', number: 'RNG-003', bank: 'Mandiri', role: 'settlement' },
      { code: '11204', name: '11204 - Bank BRI (EDC, QRIS) - RNG', number: 'RNG-004', bank: 'BRI', role: 'settlement' }
    ],
    settlementBankMap: {
      edc_mandiri: '11202 - Bank Mandiri (EDC, QRIS) - RNG',
      qris_mandiri: '11202 - Bank Mandiri (EDC, QRIS) - RNG',
      mypertamina: '11203 - Bank Mandiri (MyPertamina) - RNG',
      edc_bri: '11204 - Bank BRI (EDC, QRIS) - RNG',
      qris_bri: '11204 - Bank BRI (EDC, QRIS) - RNG'
    },
    transitWarehouse: 'BBM Dalam Perjalanan - RNG',
    tanks: [
      { name: 'Tangki 1 Pertamax Turbo - RNG', itemCode: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 2 Pertalite - RNG', itemCode: 'BBM-PERTALITE', label: 'Pertalite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 3 Pertamax - RNG', itemCode: 'BBM-PERTAMAX', label: 'Pertamax', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 4 Dexlite - RNG', itemCode: 'BBM-DEXLITE', label: 'Dexlite', capacityLitre: 45000, active: true, effectiveDate: '2027-01-01' }
    ],
    nonCashChannels: ['edc_mandiri', 'qris_mandiri', 'edc_bri', 'qris_bri', 'mypertamina', 'piutang_usaha'],
    customers: ['BUS SUROBOYO']
  },
  DMLG: {
    company: 'SPBU Malang (DEMO)',
    label: 'SPBU Malang (DEMO)',
    abbr: 'DMLG',
    entityType: 'DEMO',
    pkp: false,
    totalCapacityLitre: 114000,
    banks: [
      { code: '11201', name: '11201 - Bank BNI (Operasional & DO) - DMLG', number: 'DMLG-001', bank: 'BNI', role: 'operasional' },
      { code: '11202', name: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DMLG', number: 'DMLG-002', bank: 'Mandiri', role: 'settlement' },
      { code: '11203', name: '11203 - Bank BNI (EDC, QRIS) - DMLG', number: 'DMLG-003', bank: 'BNI', role: 'settlement' }
    ],
    settlementBankMap: {
      edc_mandiri: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DMLG',
      qris_mandiri: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DMLG',
      mypertamina: '11202 - Bank Mandiri (EDC, QRIS, MyPertamina) - DMLG',
      edc_bni: '11203 - Bank BNI (EDC, QRIS) - DMLG',
      qris_bni: '11203 - Bank BNI (EDC, QRIS) - DMLG'
    },
    transitWarehouse: 'BBM Dalam Perjalanan - DMLG',
    tanks: [
      { name: 'Tangki 1 Pertamax Turbo - DMLG', itemCode: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', capacityLitre: 24000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 2 Bio Solar - DMLG', itemCode: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 3 Pertalite - DMLG', itemCode: 'BBM-PERTALITE', label: 'Pertalite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 4 Pertamax - DMLG', itemCode: 'BBM-PERTAMAX', label: 'Pertamax', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 5 Pertamina Dex - DMLG', itemCode: 'BBM-PERTAMINA-DEX', label: 'Pertamina Dex', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' }
    ],
    nonCashChannels: ['edc_bni', 'qris_bni', 'edc_mandiri', 'qris_mandiri', 'mypertamina'],
    customers: []
  }
};

const PROD_NON_BBM_ITEMS = [
  { code: 'OLI-MESRANIA-2T-1L', label: 'Mesrania 2T Super 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['RNG'], myob: { RNG: '2-101' } },
  { code: 'OLI-MEDITRAN-SC-1L', label: 'Meditran SC 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['DMLG'], myob: { DMLG: '2-191' } },
  { code: 'OLI-MEDITRAN-SC-5L', label: 'Meditran SC 5 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 4, spbu: ['DMLG'], myob: { DMLG: '2-195' } },
  { code: 'OLI-MESRAN-PRIMA-XP-1L', label: 'Mesran Prima XP 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-41', RNG: '2-41', DMLG: '2-41' } },
  { code: 'OLI-MESRAN-PRIMA-XP-4L', label: 'Mesran Prima XP 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['RNG', 'DMLG'], myob: { RNG: '2-43', DMLG: '2-43' } },
  { code: 'OLI-MESRAN-SUPER-1L', label: 'Mesran Super 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-51', RNG: '2-51', DMLG: '2-51' } },
  { code: 'OLI-MESRAN-SUPER-MTR-08L', label: 'Mesran Super Motor 0,8 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 24, spbu: ['DEMO'], myob: { DEMO: '2-51A' } },
  { code: 'OLI-MESRAN-SUPER-4L', label: 'Mesran Super 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-53', RNG: '2-53', DMLG: '2-53' } },
  { code: 'OLI-MESRAN-B40-1L', label: 'Mesran B40 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-61', RNG: '2-61', DMLG: '2-61' } },
  { code: 'OLI-MESRAN-B40-4L', label: 'Mesran B40 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['DEMO', 'RNG'], myob: { DEMO: '2-63', RNG: '2-63' } },
  { code: 'OLI-MESRAN-B40-5L', label: 'Mesran B40 5 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 4, spbu: ['DMLG'], myob: { DMLG: '2-65' } },
  { code: 'OLI-MESRAN-40-1L', label: 'Mesran 40 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['DMLG'], myob: { DMLG: '2-71' } },
  { code: 'OLI-MESRAN-40-4L', label: 'Mesran 40 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['DMLG'], myob: { DMLG: '2-73' } },
  { code: 'OLI-ENDURO-MATIC-08L', label: 'Enduro Matic 0,8 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['DMLG'], myob: { DMLG: '2-80' } },
  { code: 'OLI-ENDURO-4T-1L', label: 'Enduro 4T 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['RNG', 'DMLG'], myob: { RNG: '2-84', DMLG: '2-81' } },
  { code: 'OLI-ENDURO-4T-RACING-1L', label: 'Enduro 4T Racing 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['DEMO'], myob: { DEMO: '2-82' } },
  { code: 'OLI-FASTRON-TECHNO-1L', label: 'Fastron Techno 10W-40 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-83', RNG: '2-83', DMLG: '2-91' } },
  { code: 'LPG-5.5KG', label: 'LPG / Bright Gas 5,5 Kg', group: 'LPG', uom: 'Botol', isiPerDos: 1, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-93', RNG: '2-93', DMLG: '2-93' } },
  { code: 'LPG-12KG', label: 'LPG / Bright Gas 12 Kg', group: 'LPG', uom: 'Botol', isiPerDos: 1, spbu: ['DEMO', 'RNG', 'DMLG'], myob: { DEMO: '2-94', RNG: '2-94', DMLG: '2-94' } }
];

const PROD_NON_CASH_ACCOUNTS = function(abbr) {
  return {
    edc_mandiri: '1137 - Piutang EDC Mandiri - Belum Settlement - ' + abbr,
    qris_mandiri: '11331 - Piutang QRIS Mandiri - Belum Settlement - ' + abbr,
    edc_bri: '1138 - Piutang EDC BRI - Belum Settlement - ' + abbr,
    qris_bri: '11332 - Piutang QRIS BRI - Belum Settlement - ' + abbr,
    edc_bni: '1139 - Piutang EDC BNI - Belum Settlement - ' + abbr,
    qris_bni: '11333 - Piutang QRIS BNI - Belum Settlement - ' + abbr,
    mypertamina: '1136 - Piutang EDC MyPertamina - Belum Settlement - ' + abbr,
    piutang_usaha: '1131 - Piutang Usaha - ' + abbr
  };
};

const PROD_OPERATOR_SLOTS = [
  { name: 'Bendahara SPBU Kenjeran (DEMO)', pin: '1111', role: 'Bendahara', lockedAbbr: 'DEMO' },
  { name: 'Bendahara SPBU Malang (DEMO)', pin: '2222', role: 'Bendahara', lockedAbbr: 'DMLG' },
  { name: 'Bendahara SPBU Rangkah (DEMO)', pin: '3333', role: 'Bendahara', lockedAbbr: 'RNG' },
  { name: 'Supervisor / Pengawas (DEMO)', pin: '8888', role: 'Supervisor', lockedAbbr: '' },
  { name: 'Admin Pembukuan (DEMO)', pin: '9999', role: 'Admin', lockedAbbr: '' }
];

const DEMO_DEFAULT_PRICES = {
  'BBM-PERTALITE': { buy: 9640, sell: 10000 },
  'BBM-PERTAMAX': { buy: 15310, sell: 15950 },
  'BBM-PERTAMAX-TURBO': { buy: 18870, sell: 19600 },
  'BBM-BIOSOLAR': { buy: 6538, sell: 6800 },
  'BBM-DEXLITE': { buy: 23085, sell: 23700 },
  'BBM-PERTAMINA-DEX': { buy: 23800, sell: 24500 }
};

function setupDemoOperatorsAndPriceSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let opSheet = ss.getSheetByName('Master_Operator');
  if (!opSheet) {
    opSheet = ss.insertSheet('Master_Operator');
    opSheet.appendRow(['Nama', 'PIN_6_Digit', 'Role', 'Locked_Abbr', 'Aktif']);
    PROD_OPERATOR_SLOTS.forEach(function(slot) {
      opSheet.appendRow([slot.name, slot.pin, slot.role, slot.lockedAbbr, 'YA']);
    });
  }
  let priceSheet = ss.getSheetByName('Harga_Aktif');
  if (!priceSheet) {
    priceSheet = ss.insertSheet('Harga_Aktif');
    priceSheet.appendRow(['SPBU', 'Item_Code', 'Harga_Beli', 'Harga_Jual', 'Tanggal_Efektif', 'Diupdate_Oleh']);
    Object.keys(DEMO_DEFAULT_PRICES).forEach(function(code) {
      const p = DEMO_DEFAULT_PRICES[code];
      priceSheet.appendRow(['ALL', code, p.buy, p.sell, '2027-01-01', 'DEMO_SEED']);
    });
  }
  const props = PropertiesService.getScriptProperties();
  props.setProperty('ENABLE_MYOB_REKAP', 'true');
  props.setProperty('ENV', 'DEMO');
}
