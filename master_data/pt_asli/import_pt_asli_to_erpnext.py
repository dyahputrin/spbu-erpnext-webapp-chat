"""
Script Idempoten untuk Impor Master Data PT Asli (KJR, RKH, MLG) ke ERPNext.

Cara pakai (JANGAN hardcode API key di file ini!):
  $env:ERPNEXT_URL = "https://sistem-spbu-arjuna.j.frappe.cloud"
  $env:ERPNEXT_API_KEY = "<API_KEY>"
  $env:ERPNEXT_API_SECRET = "<API_SECRET>"
  python master_data/pt_asli/import_pt_asli_to_erpnext.py --dry-run
  python master_data/pt_asli/import_pt_asli_to_erpnext.py --apply

Catatan Keamanan:
- Tidak menyentuh Company Demo (SPBU Kenjeran (DEMO), SPBU Malang (DEMO), SPBU Rangkah (DEMO)).
- Jika singkatan MLG sudah dipakai oleh Company Demo, script akan BERHENTI dengan peringatan jelas
  (tidak menimpa atau merusak data latihan).
"""
import argparse
import csv
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

DATA_DIR = os.path.dirname(os.path.abspath(__file__))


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


def read_csv(filename):
    with open(os.path.join(DATA_DIR, filename), "r", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Tampilkan rencana tanpa mengubah ERPNext")
    parser.add_argument("--apply", action="store_true", help="Jalankan impor ke ERPNext")
    args = parser.parse_args()

    if not args.apply and not args.dry_run:
        args.dry_run = True

    companies = read_csv("Companies_PT_Asli.csv")
    banks = read_csv("Bank_Accounts_PT_Asli.csv")
    warehouses = read_csv("Warehouses_PT_Asli.csv")
    items = read_csv("Items_PT_Asli.csv")
    customers = read_csv("Customers_PT_Asli.csv")

    print(f"Loaded PT Asli CSVs: {len(companies)} companies, {len(banks)} banks, {len(warehouses)} warehouses, {len(items)} items, {len(customers)} customers")

    if args.dry_run:
        print("\n[DRY-RUN] Tidak ada perubahan ke ERPNext.")
        for c in companies:
            print(f"  - Company: {c['company_name']} ({c['abbr']}) | {c['pkp_status']} | {c['total_capacity_kl']} KL")
        return

    base_url = os.environ.get("ERPNEXT_URL", "").strip()
    api_key = os.environ.get("ERPNEXT_API_KEY", "").strip()
    api_secret = os.environ.get("ERPNEXT_API_SECRET", "").strip()
    if not (base_url and api_key and api_secret):
        print("ERROR: Set env vars ERPNEXT_URL, ERPNEXT_API_KEY, ERPNEXT_API_SECRET terlebih dahulu.", file=sys.stderr)
        sys.exit(1)

    # 1. Safety check: pastikan singkatan KJR, RKH, MLG tidak bentrok dengan Company lain
    existing = api_call(base_url, api_key, api_secret, "GET", "/api/resource/Company?fields=" + urllib.parse.quote(json.dumps(["name", "abbr"])))
    by_abbr = {r["abbr"]: r["name"] for r in existing.get("data", [])}
    for c in companies:
        if c["abbr"] in by_abbr and by_abbr[c["abbr"]] != c["company_name"]:
            print(
                f"STOP AMAN: Singkatan '{c['abbr']}' sudah dipakai oleh Company '{by_abbr[c['abbr']]}'. "
                f"Selesaikan/ubah singkatan Company Demo tersebut terlebih dahulu sebelum menjalankan impor PT Asli.",
                file=sys.stderr,
            )
            sys.exit(2)

    # 2. Create Companies
    for c in companies:
        if c["abbr"] not in by_abbr:
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/Company", {
                "company_name": c["company_name"],
                "abbr": c["abbr"],
                "default_currency": c["default_currency"],
                "country": c["country"],
            })
            print(f"  [+] Company created: {c['company_name']} ({c['abbr']})")
        else:
            print(f"  [=] Company exists: {c['company_name']} ({c['abbr']})")

    # 3. Ensure custom COA accounts (1139 EDC BNI + real bank accounts) exist
    for c in companies:
        a = c["abbr"]
        comp = c["company_name"]
        coa_rows = read_csv(f"COA_PT_Asli_{a}.csv")
        existing_accts = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Account?limit_page_length=500&filters=" + urllib.parse.quote(json.dumps([["company", "=", comp]]))
        )
        have = {r["name"] for r in existing_accts.get("data", [])}
        root_map = {
            "Asset": f"Application of Funds (Assets) - {a}",
            "Liability": f"Source of Funds (Liabilities) - {a}",
            "Equity": f"Equity - {a}",
            "Income": f"Income - {a}",
            "Expense": f"Expenses - {a}",
        }
        created = 0
        for row in coa_rows:
            if row["name"] in have:
                continue
            parent_acct = row["parent_account"].strip() or root_map.get(row["root_type"], "")
            payload = {
                "account_name": row["account_name"],
                "account_number": row["account_number"],
                "parent_account": parent_acct,
                "is_group": int(row["is_group"]),
                "root_type": row["root_type"],
                "report_type": row["report_type"],
                "account_currency": row["account_currency"],
                "company": comp,
                "disabled": int(row["disabled"]),
            }
            if row["account_type"]:
                payload["account_type"] = row["account_type"]
            try:
                api_call(base_url, api_key, api_secret, "POST", "/api/resource/Account", payload)
                created += 1
            except RuntimeError as e:
                if "409" in str(e) or "already exists" in str(e).lower():
                    continue
                raise
        print(f"  [+] COA {a}: {created} accounts added")

    # 4. Warehouses (tanks + Gudang Non-BBM)
    for w in warehouses:
        if w["warehouse_name"] == "All Warehouses":
            continue
        wh_check = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Warehouse?filters=" + urllib.parse.quote(json.dumps([["name", "=", w["name"]]]))
        )
        if wh_check.get("data"):
            continue
        api_call(base_url, api_key, api_secret, "POST", "/api/resource/Warehouse", {
            "warehouse_name": w["warehouse_name"],
            "parent_warehouse": w["parent_warehouse"],
            "is_group": int(w["is_group"]),
            "account": w["account"],
            "company": w["company"],
            "disabled": int(w["disabled"]),
        })
        print(f"  [+] Warehouse created: {w['name']}")

    # 5. Ensure required Item Groups & UOMs exist, then create Items (unified SKU across all PT)
    for ig in sorted({it["item_group"] for it in items if it.get("item_group")}):
        chk_ig = api_call(base_url, api_key, api_secret, "GET", "/api/resource/Item%20Group?filters=" + urllib.parse.quote(json.dumps([["name", "=", ig]])))
        if not chk_ig.get("data"):
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/Item%20Group", {
                "item_group_name": ig,
                "parent_item_group": "All Item Groups",
                "is_group": 0,
            })
            print(f"  [+] Item Group created: {ig}")

    for uom in sorted({it["stock_uom"] for it in items if it.get("stock_uom")}):
        chk_u = api_call(base_url, api_key, api_secret, "GET", "/api/resource/UOM?filters=" + urllib.parse.quote(json.dumps([["name", "=", uom]])))
        if not chk_u.get("data"):
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/UOM", {"uom_name": uom})
            print(f"  [+] UOM created: {uom}")

    for item in items:
        chk = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Item?filters=" + urllib.parse.quote(json.dumps([["name", "=", item["item_code"]]]))
        )
        if chk.get("data"):
            continue
        api_call(base_url, api_key, api_secret, "POST", "/api/resource/Item", {
            "item_code": item["item_code"],
            "item_name": item["item_name"],
            "item_group": item["item_group"],
            "stock_uom": item["stock_uom"],
            "is_stock_item": 1,
            "description": item["myob_ref_note"],
        })
        print(f"  [+] Item created: {item['item_code']} ({item['item_name']})")

    # 6. Ensure required Territory exists, then create Customers
    for ter in sorted({cu["territory"] for cu in customers if cu.get("territory")}):
        chk_t = api_call(base_url, api_key, api_secret, "GET", "/api/resource/Territory?filters=" + urllib.parse.quote(json.dumps([["name", "=", ter]])))
        if not chk_t.get("data"):
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/Territory", {
                "territory_name": ter,
                "parent_territory": "All Territories",
                "is_group": 0,
            })
            print(f"  [+] Territory created: {ter}")

    seen_cust = set()
    for cu in customers:
        if cu["customer_name"] in seen_cust:
            continue
        seen_cust.add(cu["customer_name"])
        chk = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Customer?filters=" + urllib.parse.quote(json.dumps([["name", "=", cu["customer_name"]]]))
        )
        if chk.get("data"):
            continue
        api_call(base_url, api_key, api_secret, "POST", "/api/resource/Customer", {
            "customer_name": cu["customer_name"],
            "customer_group": cu["customer_group"],
            "territory": cu["territory"],
        })
        print(f"  [+] Customer created: {cu['customer_name']}")

    print("\nSELESAI: Impor PT Asli (KJR, RKH, MLG) berhasil tanpa menyentuh Demo.")


if __name__ == "__main__":
    main()
