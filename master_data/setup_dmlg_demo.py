"""
Script Idempoten untuk melengkapi COA & Warehouse SPBU Malang (DEMO) (DMLG) di ERPNext.

Basis data:
- COA dari master_data/pt_asli/COA_PT_Asli_MLG.csv (tanpa nomor rekening asli PT)
- Warehouse sesuai webapp_gas/Demo_Config.gs (5 tangki + Gudang Non-BBM - DMLG)

Keamanan:
- HANYA membuat akun & gudang pada company 'SPBU Malang (DEMO)' (abbr: DMLG).
- Tidak menyentuh KJR, RKH, MLG, DEMO, maupun RNG.
- Tidak menyimpan kredensial API di dalam file ini.

Cara pakai:
  $env:ERPNEXT_URL = "https://sistem-spbu-arjuna.j.frappe.cloud"
  $env:ERPNEXT_API_KEY = "<API_KEY>"
  $env:ERPNEXT_API_SECRET = "<API_SECRET>"
  python master_data/setup_dmlg_demo.py --dry-run
  python master_data/setup_dmlg_demo.py --apply
"""
import argparse
import csv
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
COA_SOURCE = os.path.join(BASE_DIR, "pt_asli", "COA_PT_Asli_MLG.csv")

COMPANY_NAME = "SPBU Malang (DEMO)"
COMPANY_ABBR = "DMLG"

# Nama bank DEMO sesuai webapp_gas/Demo_Config.gs (tanpa nomor rekening asli)
BANK_NAME_OVERRIDES = {
    "11201": "Bank BNI (Operasional & DO)",
    "11202": "Bank Mandiri (EDC, QRIS, MyPertamina)",
    "11203": "Bank BNI (EDC, QRIS)",
}

# Daftar Warehouse DMLG sesuai webapp_gas/Demo_Config.gs
WAREHOUSES_DMLG = [
    {
        "warehouse_name": "Gudang Non-BBM",
        "parent_warehouse": "All Warehouses - DMLG",
        "is_group": 0,
        "account": "1152 - Persediaan Non-BBM (Pelumas, LPG, Mitan) - DMLG",
    },
    {
        "warehouse_name": "Tangki 1 Pertamax 2",
        "parent_warehouse": "All Warehouses - DMLG",
        "is_group": 0,
        "account": "1151 - Persediaan BBM - DMLG",
    },
    {
        "warehouse_name": "Tangki 2 Bio Solar",
        "parent_warehouse": "All Warehouses - DMLG",
        "is_group": 0,
        "account": "1151 - Persediaan BBM - DMLG",
    },
    {
        "warehouse_name": "Tangki 3 Pertalite",
        "parent_warehouse": "All Warehouses - DMLG",
        "is_group": 0,
        "account": "1151 - Persediaan BBM - DMLG",
    },
    {
        "warehouse_name": "Tangki 4 Pertamax",
        "parent_warehouse": "All Warehouses - DMLG",
        "is_group": 0,
        "account": "1151 - Persediaan BBM - DMLG",
    },
    {
        "warehouse_name": "Tangki 5 Pertamina Dex",
        "parent_warehouse": "All Warehouses - DMLG",
        "is_group": 0,
        "account": "1151 - Persediaan BBM - DMLG",
    },
]


def api_call(base_url, key, secret, method, path, payload=None):
    url = base_url.rstrip("/") + path
    headers = {
        "Authorization": f"token {key}:{secret}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} {method} {path}: {body}")


def load_dmlg_coa():
    rows = []
    with open(COA_SOURCE, "r", encoding="utf-8") as f:
        for raw in csv.DictReader(f):
            acct_num = raw["account_number"].strip()
            acct_name = BANK_NAME_OVERRIDES.get(acct_num, raw["account_name"].strip())
            expected_name = f"{acct_num} - {acct_name} - {COMPANY_ABBR}" if acct_num else f"{acct_name} - {COMPANY_ABBR}"
            parent = raw["parent_account"].strip()
            if parent.endswith(" - MLG"):
                parent = parent[:-6] + f" - {COMPANY_ABBR}"
            rows.append({
                "name": expected_name,
                "account_name": acct_name,
                "account_number": acct_num,
                "parent_account": parent,
                "is_group": int(raw["is_group"]),
                "root_type": raw["root_type"].strip(),
                "report_type": raw["report_type"].strip(),
                "account_type": raw["account_type"].strip(),
                "account_currency": raw["account_currency"].strip() or "IDR",
                "company": COMPANY_NAME,
                "disabled": int(raw["disabled"]),
            })
    return rows


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Tampilkan rencana tanpa mengubah ERPNext")
    parser.add_argument("--apply", action="store_true", help="Jalankan pembuatan COA & Warehouse DMLG di ERPNext")
    args = parser.parse_args()

    if not args.apply and not args.dry_run:
        args.dry_run = True

    coa_rows = load_dmlg_coa()
    print(f"Rencana setup {COMPANY_NAME} ({COMPANY_ABBR}):")
    print(f"  - Akun COA: {len(coa_rows)} akun (basis COA_PT_Asli_MLG.csv, nama bank versi DEMO)")
    print(f"  - Warehouse: {len(WAREHOUSES_DMLG)} gudang (5 tangki + Gudang Non-BBM)")

    if args.dry_run:
        print("\n[DRY-RUN] Contoh akun bank DEMO:")
        for r in coa_rows:
            if r["account_number"] in BANK_NAME_OVERRIDES:
                print(f"  * {r['name']}")
        print("\n[DRY-RUN] Daftar Warehouse DMLG:")
        for w in WAREHOUSES_DMLG:
            print(f"  * {w['warehouse_name']} - {COMPANY_ABBR}  -->  {w['account']}")
        print("\nTidak ada perubahan ke ERPNext. Jalankan dengan --apply setelah set env vars.")
        return

    base_url = os.environ.get("ERPNEXT_URL", "").strip()
    api_key = os.environ.get("ERPNEXT_API_KEY", "").strip()
    api_secret = os.environ.get("ERPNEXT_API_SECRET", "").strip()
    if not (base_url and api_key and api_secret):
        print("ERROR: Set env vars ERPNEXT_URL, ERPNEXT_API_KEY, ERPNEXT_API_SECRET terlebih dahulu.", file=sys.stderr)
        sys.exit(1)

    # 1. Safety check: pastikan Company 'SPBU Malang (DEMO)' benar-benar ada dengan abbr 'DMLG'
    comp_res = api_call(
        base_url, api_key, api_secret, "GET",
        "/api/resource/Company?fields=" + urllib.parse.quote(json.dumps(["name", "abbr"]))
        + "&filters=" + urllib.parse.quote(json.dumps([["name", "=", COMPANY_NAME]])),
    )
    comps = comp_res.get("data", [])
    if not comps:
        print(f"STOP AMAN: Company '{COMPANY_NAME}' tidak ditemukan di ERPNext.", file=sys.stderr)
        sys.exit(2)
    if comps[0].get("abbr") != COMPANY_ABBR:
        print(f"STOP AMAN: Company '{COMPANY_NAME}' memiliki abbr '{comps[0].get('abbr')}', bukan '{COMPANY_ABBR}'.", file=sys.stderr)
        sys.exit(2)

    # 2. Ambil akun yang sudah ada di DMLG
    existing_accts = api_call(
        base_url, api_key, api_secret, "GET",
        "/api/resource/Account?limit_page_length=1000&fields=" + urllib.parse.quote(json.dumps(["name", "account_number"]))
        + "&filters=" + urllib.parse.quote(json.dumps([["company", "=", COMPANY_NAME]])),
    )
    have_names = {r["name"] for r in existing_accts.get("data", [])}
    have_nums = {str(r.get("account_number") or "").strip() for r in existing_accts.get("data", []) if r.get("account_number")}

    root_map = {
        "Asset": f"Application of Funds (Assets) - {COMPANY_ABBR}",
        "Liability": f"Source of Funds (Liabilities) - {COMPANY_ABBR}",
        "Equity": f"Equity - {COMPANY_ABBR}",
        "Income": f"Income - {COMPANY_ABBR}",
        "Expense": f"Expenses - {COMPANY_ABBR}",
    }
    # Pastikan root_map cocok dengan nama root account aktual di DMLG
    for rname in have_names:
        if rname.startswith("Application of Funds"):
            root_map["Asset"] = rname
        elif rname.startswith("Source of Funds"):
            root_map["Liability"] = rname
        elif rname == f"Equity - {COMPANY_ABBR}":
            root_map["Equity"] = rname
        elif rname == f"Income - {COMPANY_ABBR}":
            root_map["Income"] = rname
        elif rname == f"Expenses - {COMPANY_ABBR}":
            root_map["Expense"] = rname

    created_accts = 0
    skipped_accts = 0
    for row in coa_rows:
        if row["name"] in have_names or (row["account_number"] and row["account_number"] in have_nums):
            skipped_accts += 1
            continue
        parent_acct = row["parent_account"] or root_map.get(row["root_type"], "")
        payload = {
            "account_name": row["account_name"],
            "account_number": row["account_number"],
            "parent_account": parent_acct,
            "is_group": row["is_group"],
            "root_type": row["root_type"],
            "report_type": row["report_type"],
            "account_currency": row["account_currency"],
            "company": COMPANY_NAME,
            "disabled": row["disabled"],
        }
        if row["account_type"]:
            payload["account_type"] = row["account_type"]
        try:
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/Account", payload)
            created_accts += 1
            have_names.add(row["name"])
            if row["account_number"]:
                have_nums.add(row["account_number"])
        except RuntimeError as e:
            if "409" in str(e) or "already exists" in str(e).lower():
                skipped_accts += 1
                continue
            print(f"ERROR saat membuat akun '{row['name']}' (parent='{parent_acct}'): {e}", file=sys.stderr)
            raise
    print(f"  [+] COA DMLG: {created_accts} akun baru dibuat, {skipped_accts} sudah ada.")

    # 3. Buat Warehouse DMLG (5 tangki + Gudang Non-BBM)
    created_wh = 0
    skipped_wh = 0
    for w in WAREHOUSES_DMLG:
        full_name = f"{w['warehouse_name']} - {COMPANY_ABBR}"
        wh_check = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Warehouse?filters=" + urllib.parse.quote(json.dumps([["name", "=", full_name]])),
        )
        if wh_check.get("data"):
            skipped_wh += 1
            print(f"  [=] Warehouse sudah ada: {full_name}")
            continue
        api_call(base_url, api_key, api_secret, "POST", "/api/resource/Warehouse", {
            "warehouse_name": w["warehouse_name"],
            "parent_warehouse": w["parent_warehouse"],
            "is_group": w["is_group"],
            "account": w["account"],
            "company": COMPANY_NAME,
            "disabled": 0,
        })
        created_wh += 1
        print(f"  [+] Warehouse dibuat: {full_name}")

    print(f"\nSELESAI: {COMPANY_NAME} ({COMPANY_ABBR}) siap dipakai latihan.")
    print(f"Ringkasan: {created_accts} akun COA dibuat, {created_wh} gudang dibuat ({skipped_wh} sudah ada).")


if __name__ == "__main__":
    main()
