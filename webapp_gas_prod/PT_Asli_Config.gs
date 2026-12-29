/**
 * Konfigurasi Produksi Web Form PT Asli (KJR, RKH, MLG)
 * TERPISAH dari Web Form Demo (webapp_gas/).
 *
 * Fitur yang sudah diaktifkan:
 * - Feature flag ENABLE_MYOB_REKAP = true (Tab 8 Rekap Harian Siap Entry MYOB + Cetak A4/PDF + CSV)
 * - Kanal Non-Tunai lengkap: QRIS, EDC Mandiri (1137), EDC BRI (1138), EDC BNI (1139), MyPertamina (1136), Piutang Usaha (1131)
 * - Mapping ketat rekening bank penampung untuk tiap kanal settlement
 * - Tangki pendam dengan flag active + effectiveDate (siap konversi Dexlite -> Pertamina Dex)
 * - Katalog 25 SKU seragam (6 BBM + 17 Pelumas + 2 LPG: 5,5 Kg & 12 Kg) + referensi kode MYOB lama
 * - Alur perubahan harga: Bendahara mengusulkan (PENDING + tanggal efektif) -> Supervisor menyetujui
 * - Slot user produksi: 3 Bendahara + Supervisor + Admin (PIN acak 6 digit dibuat saat setup, disimpan di Sheets/Properties)
 */

const PROD_FLAGS = {
  ENV: 'PRODUCTION',
  ENABLE_MYOB_REKAP: true,
  REQUIRE_DEVICE_TOKEN: true,
  DATE_FORMAT: 'DD/MM/YYYY',
  TAX_STATUS: 'NON_PKP'
};

const PROD_COMPANY_CATALOG = {
  KJR: {
    company: 'CV. EKA PATRA',
    label: 'SPBU Kenjeran (KJR)',
    abbr: 'KJR',
    entityType: 'CV',
    pkp: false,
    totalCapacityLitre: 105000,
    banks: [
      { code: '11201', name: '11201 - Bank Mandiri 6478 (Operasional & DO) - KJR', number: '1400015386478', bank: 'Mandiri', role: 'operasional' },
      { code: '11202', name: '11202 - Bank Mandiri 0286 (EDC, QRIS, MyPertamina) - KJR', number: '1420021250286', bank: 'Mandiri', role: 'settlement' },
      { code: '11203', name: '11203 - Bank BRI 5500 (EDC, QRIS) - KJR', number: '115601083325500', bank: 'BRI', role: 'settlement' }
    ],
    settlementBankMap: {
      edc_mandiri: '11202 - Bank Mandiri 0286 (EDC, QRIS, MyPertamina) - KJR',
      qris_mandiri: '11202 - Bank Mandiri 0286 (EDC, QRIS, MyPertamina) - KJR',
      mypertamina: '11202 - Bank Mandiri 0286 (EDC, QRIS, MyPertamina) - KJR',
      edc_bri: '11203 - Bank BRI 5500 (EDC, QRIS) - KJR',
      qris_bri: '11203 - Bank BRI 5500 (EDC, QRIS) - KJR'
    },
    transitWarehouse: 'BBM Dalam Perjalanan - KJR',
    tanks: [
      { name: 'Tangki 1 Pertamax Turbo - KJR', itemCode: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 2 Pertalite - KJR', itemCode: 'BBM-PERTALITE', label: 'Pertalite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 3 Dexlite - KJR', itemCode: 'BBM-DEXLITE', label: 'Dexlite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 4 Bio Solar - KJR', itemCode: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 5 Pertamax - KJR', itemCode: 'BBM-PERTAMAX', label: 'Pertamax', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' }
    ],
    nonCashChannels: ['edc_mandiri', 'qris_mandiri', 'edc_bri', 'qris_bri', 'mypertamina', 'piutang_usaha'],
    customers: ['BUS SUROBOYO']
  },
  RKH: {
    company: 'PT. ARJUNA TRI PATRA',
    label: 'SPBU Rangkah (RKH)',
    abbr: 'RKH',
    entityType: 'PT',
    pkp: false,
    totalCapacityLitre: 105000,
    banks: [
      { code: '11201', name: '11201 - Bank Mandiri 5758 (Operasional & DO) - RKH', number: '1400083875758', bank: 'Mandiri', role: 'operasional' },
      { code: '11202', name: '11202 - Bank Mandiri 2333 (EDC, QRIS) - RKH', number: '1400033552333', bank: 'Mandiri', role: 'settlement' },
      { code: '11203', name: '11203 - Bank Mandiri 7089 (MyPertamina) - RKH', number: '1400017927089', bank: 'Mandiri', role: 'settlement' },
      { code: '11204', name: '11204 - Bank BRI 7505 (EDC, QRIS) - RKH', number: '115601039317505', bank: 'BRI', role: 'settlement' }
    ],
    settlementBankMap: {
      edc_mandiri: '11202 - Bank Mandiri 2333 (EDC, QRIS) - RKH',
      qris_mandiri: '11202 - Bank Mandiri 2333 (EDC, QRIS) - RKH',
      mypertamina: '11203 - Bank Mandiri 7089 (MyPertamina) - RKH',
      edc_bri: '11204 - Bank BRI 7505 (EDC, QRIS) - RKH',
      qris_bri: '11204 - Bank BRI 7505 (EDC, QRIS) - RKH'
    },
    transitWarehouse: 'BBM Dalam Perjalanan - RKH',
    tanks: [
      { name: 'Tangki 1 Pertamax Turbo - RKH', itemCode: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 2 Pertalite - RKH', itemCode: 'BBM-PERTALITE', label: 'Pertalite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 3 Pertamax - RKH', itemCode: 'BBM-PERTAMAX', label: 'Pertamax', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 4 Dexlite - RKH', itemCode: 'BBM-DEXLITE', label: 'Dexlite', capacityLitre: 45000, active: true, effectiveDate: '2027-01-01' }
    ],
    nonCashChannels: ['edc_mandiri', 'qris_mandiri', 'edc_bri', 'qris_bri', 'mypertamina', 'piutang_usaha'],
    customers: ['BUS SUROBOYO']
  },
  MLG: {
    company: 'PT. DUA PUTRI AIRLANGGA',
    label: 'SPBU Malang (MLG)',
    abbr: 'MLG',
    entityType: 'PT',
    pkp: false,
    totalCapacityLitre: 114000,
    banks: [
      { code: '11201', name: '11201 - Bank BNI 1380 (Operasional & DO) - MLG', number: '0039651380', bank: 'BNI', role: 'operasional' },
      { code: '11202', name: '11202 - Bank Mandiri 9232 (EDC, QRIS, MyPertamina) - MLG', number: '1420082929232', bank: 'Mandiri', role: 'settlement' },
      { code: '11203', name: '11203 - Bank BNI 0408 (EDC, QRIS) - MLG', number: '2024000408', bank: 'BNI', role: 'settlement' }
    ],
    settlementBankMap: {
      edc_mandiri: '11202 - Bank Mandiri 9232 (EDC, QRIS, MyPertamina) - MLG',
      qris_mandiri: '11202 - Bank Mandiri 9232 (EDC, QRIS, MyPertamina) - MLG',
      mypertamina: '11202 - Bank Mandiri 9232 (EDC, QRIS, MyPertamina) - MLG',
      edc_bni: '11203 - Bank BNI 0408 (EDC, QRIS) - MLG',
      qris_bni: '11203 - Bank BNI 0408 (EDC, QRIS) - MLG'
    },
    transitWarehouse: 'BBM Dalam Perjalanan - MLG',
    tanks: [
      { name: 'Tangki 1 Pertamax Turbo - MLG', itemCode: 'BBM-PERTAMAX-TURBO', label: 'Pertamax Turbo', capacityLitre: 24000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 2 Bio Solar - MLG', itemCode: 'BBM-BIOSOLAR', label: 'Bio Solar / Solar', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 3 Pertalite - MLG', itemCode: 'BBM-PERTALITE', label: 'Pertalite', capacityLitre: 30000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 4 Pertamax - MLG', itemCode: 'BBM-PERTAMAX', label: 'Pertamax', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' },
      { name: 'Tangki 5 Pertamina Dex - MLG', itemCode: 'BBM-PERTAMINA-DEX', label: 'Pertamina Dex', capacityLitre: 15000, active: true, effectiveDate: '2027-01-01' }
    ],
    nonCashChannels: ['edc_bni', 'qris_bni', 'edc_mandiri', 'qris_mandiri', 'mypertamina'],
    customers: []
  }
};

const PROD_NON_BBM_ITEMS = [
  { code: 'OLI-MESRANIA-2T-1L', label: 'Mesrania 2T Super 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['RKH'], myob: { RKH: '2-101' } },
  { code: 'OLI-MEDITRAN-SC-1L', label: 'Meditran SC 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['MLG'], myob: { MLG: '2-191' } },
  { code: 'OLI-MEDITRAN-SC-5L', label: 'Meditran SC 5 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 4, spbu: ['MLG'], myob: { MLG: '2-195' } },
  { code: 'OLI-MESRAN-PRIMA-XP-1L', label: 'Mesran Prima XP 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-41', RKH: '2-41', MLG: '2-41' } },
  { code: 'OLI-MESRAN-PRIMA-XP-4L', label: 'Mesran Prima XP 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['RKH', 'MLG'], myob: { RKH: '2-43', MLG: '2-43' } },
  { code: 'OLI-MESRAN-SUPER-1L', label: 'Mesran Super 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-51', RKH: '2-51', MLG: '2-51' } },
  { code: 'OLI-MESRAN-SUPER-MTR-08L', label: 'Mesran Super Motor 0,8 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 24, spbu: ['KJR'], myob: { KJR: '2-51A' } },
  { code: 'OLI-MESRAN-SUPER-4L', label: 'Mesran Super 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-53', RKH: '2-53', MLG: '2-53' } },
  { code: 'OLI-MESRAN-B40-1L', label: 'Mesran B40 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-61', RKH: '2-61', MLG: '2-61' } },
  { code: 'OLI-MESRAN-B40-4L', label: 'Mesran B40 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['KJR', 'RKH'], myob: { KJR: '2-63', RKH: '2-63' } },
  { code: 'OLI-MESRAN-B40-5L', label: 'Mesran B40 5 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 4, spbu: ['MLG'], myob: { MLG: '2-65' } },
  { code: 'OLI-MESRAN-40-1L', label: 'Mesran 40 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 20, spbu: ['MLG'], myob: { MLG: '2-71' } },
  { code: 'OLI-MESRAN-40-4L', label: 'Mesran 40 4 L', group: 'Pelumas', uom: 'Galon', isiPerDos: 6, spbu: ['MLG'], myob: { MLG: '2-73' } },
  { code: 'OLI-ENDURO-MATIC-08L', label: 'Enduro Matic 0,8 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['MLG'], myob: { MLG: '2-80' } },
  { code: 'OLI-ENDURO-4T-1L', label: 'Enduro 4T 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['RKH', 'MLG'], myob: { RKH: '2-84', MLG: '2-81' } },
  { code: 'OLI-ENDURO-4T-RACING-1L', label: 'Enduro 4T Racing 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['KJR'], myob: { KJR: '2-82' } },
  { code: 'OLI-FASTRON-TECHNO-1L', label: 'Fastron Techno 10W-40 1 L', group: 'Pelumas', uom: 'Botol', isiPerDos: 6, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-83', RKH: '2-83', MLG: '2-91' } },
  { code: 'LPG-5.5KG', label: 'LPG / Bright Gas 5,5 Kg', group: 'LPG', uom: 'Botol', isiPerDos: 1, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-93', RKH: '2-93', MLG: '2-93' } },
  { code: 'LPG-12KG', label: 'LPG / Bright Gas 12 Kg', group: 'LPG', uom: 'Botol', isiPerDos: 1, spbu: ['KJR', 'RKH', 'MLG'], myob: { KJR: '2-94', RKH: '2-94', MLG: '2-94' } }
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
  { name: 'Bendahara SPBU Kenjeran', role: 'Bendahara', lockedAbbr: 'KJR' },
  { name: 'Bendahara SPBU Rangkah', role: 'Bendahara', lockedAbbr: 'RKH' },
  { name: 'Bendahara SPBU Malang', role: 'Bendahara', lockedAbbr: 'MLG' },
  { name: 'Supervisor', role: 'Supervisor', lockedAbbr: '' },
  { name: 'Admin', role: 'Admin', lockedAbbr: '' }
];

/**
 * Jalankan sekali saat setup Web Form PT Asli:
 * - Membuat sheet Master_Operator dengan PIN acak 6 digit (tanpa PIN lemah)
 * - Membuat sheet Usulan_Harga untuk alur perubahan harga (Bendahara -> PENDING -> Supervisor)
 */
function setupProdOperatorsAndPriceSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let opSheet = ss.getSheetByName('Master_Operator');
  if (!opSheet) {
    opSheet = ss.insertSheet('Master_Operator');
    opSheet.appendRow(['Nama', 'PIN_6_Digit', 'Role', 'Locked_Abbr', 'Aktif']);
    PROD_OPERATOR_SLOTS.forEach(function(slot) {
      const pin = String(Math.floor(100000 + Math.random() * 900000));
      opSheet.appendRow([slot.name, pin, slot.role, slot.lockedAbbr, 'YA']);
    });
  }
  let priceSheet = ss.getSheetByName('Usulan_Harga');
  if (!priceSheet) {
    priceSheet = ss.insertSheet('Usulan_Harga');
    priceSheet.appendRow(['ID', 'Tanggal_Pengajuan', 'SPBU', 'Item_Code', 'Harga_Lama', 'Harga_Baru', 'Tanggal_Efektif', 'Diajukan_Oleh', 'Status', 'Diverifikasi_Oleh', 'Tanggal_Verifikasi', 'Catatan']);
  }
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('DEVICE_TOKEN')) {
    props.setProperty('DEVICE_TOKEN', Utilities.getUuid().replace(/-/g, ''));
  }
  props.setProperty('ENABLE_MYOB_REKAP', 'true');
  props.setProperty('ENV', 'PRODUCTION');
}
