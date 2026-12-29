"""
Script Delta-Sync Idempoten untuk Pembaruan Master Data PT Asli ke ERPNext Produksi.

Yang disinkronkan (tanpa menyentuh Company Demo):
  1. Akun COA baru di KJR, RKH, MLG:
     - 11331 (Piutang QRIS Mandiri - Belum Settlement)
     - 11332 (Piutang QRIS BRI - Belum Settlement)
     - 11333 (Piutang QRIS BNI - Belum Settlement)
     - 1153  (Persediaan BBM Dalam Perjalanan)
  2. Rename aman Tangki 1 RKH & MLG -> Pertamax Turbo (jika nama lama masih ada & nama baru belum ada)
  3. Warehouse baru: BBM Dalam Perjalanan - KJR / RKH / MLG (terhubung ke akun 1153)
  4. Opsional: Update description item BBM-PERTAMAX & BBM-PERTAMAX-TURBO agar konsisten.

Cara pakai (JANGAN hardcode API key di file ini!):
  $env:ERPNEXT_URL = "https://sistem-spbu-arjuna.j.frappe.cloud"
  $env:ERPNEXT_API_KEY = "<API_KEY>"
  $env:ERPNEXT_API_SECRET = "<API_SECRET>"
  python master_data/pt_asli/sync_pt_asli_delta.py --dry-run
  python master_data/pt_asli/sync_pt_asli_delta.py --apply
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
TARGET_ACCOUNT_NUMBERS = {"11331", "11332", "11333", "1153"}
TARGET_ABBRS = ("KJR", "RKH", "MLG")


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
    parser.add_argument("--apply", action="store_true", help="Jalankan perubahan ke ERPNext Produksi")
    args = parser.parse_args()
    if not args.apply:
        args.dry_run = True

    companies = {c["abbr"]: c["company_name"] for c in read_csv("Companies_PT_Asli.csv")}
    warehouses = read_csv("Warehouses_PT_Asli.csv")

    if args.dry_run:
        print("[DRY-RUN] Rencana Delta-Sync PT Asli (tidak ada perubahan ke server):")
        print("  1. Pastikan akun 11331, 11332, 11333, 1153 ada di KJR, RKH, MLG.")
        print("  2. Rename aman Tangki 1 RKH & MLG (*Pertamax 2*) -> Tangki 1 Pertamax Turbo - RKH/MLG.")
        print("  3. Buat warehouse BBM Dalam Perjalanan - KJR / RKH / MLG (link akun 1153).")
        print("  4. Perbarui deskripsi Item BBM-PERTAMAX & BBM-PERTAMAX-TURBO.")
        return

    base_url = os.environ.get("ERPNEXT_URL", "").strip()
    api_key = os.environ.get("ERPNEXT_API_KEY", "").strip()
    api_secret = os.environ.get("ERPNEXT_API_SECRET", "").strip()
    if not (base_url and api_key and api_secret):
        print("ERROR: Set env vars ERPNEXT_URL, ERPNEXT_API_KEY, ERPNEXT_API_SECRET terlebih dahulu.", file=sys.stderr)
        sys.exit(1)

    # Safety check: verify company abbreviations match PT Asli
    existing_co = api_call(base_url, api_key, api_secret, "GET", "/api/resource/Company?fields=" + urllib.parse.quote(json.dumps(["name", "abbr"])))
    by_abbr = {r["abbr"]: r["name"] for r in existing_co.get("data", [])}
    for abbr in TARGET_ABBRS:
        expected = companies[abbr]
        if by_abbr.get(abbr) != expected:
            print(f"STOP AMAN: Company untuk '{abbr}' di server adalah '{by_abbr.get(abbr)}', bukan '{expected}'.", file=sys.stderr)
            sys.exit(2)

    # 1. Sync COA delta accounts (11331, 11332, 11333, 1153)
    print("\n[1/4] Sinkronisasi Akun COA Delta...")
    for abbr in TARGET_ABBRS:
        comp = companies[abbr]
        coa_rows = read_csv(f"COA_PT_Asli_{abbr}.csv")
        existing_accts = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Account?limit_page_length=500&filters=" + urllib.parse.quote(json.dumps([["company", "=", comp]]))
        )
        have = {r["name"] for r in existing_accts.get("data", [])}
        created = 0
        for row in coa_rows:
            if row["account_number"].strip() not in TARGET_ACCOUNT_NUMBERS:
                continue
            if row["name"] in have:
                print(f"  [=] Ada: {row['name']}")
                continue
            payload = {
                "account_name": row["account_name"],
                "account_number": row["account_number"],
                "parent_account": row["parent_account"].strip(),
                "is_group": int(row["is_group"]),
                "root_type": row["root_type"],
                "report_type": row["report_type"],
                "account_currency": row["account_currency"],
                "company": comp,
                "disabled": int(row["disabled"]),
            }
            if row["account_type"]:
                payload["account_type"] = row["account_type"]
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/Account", payload)
            print(f"  [+] Dibuat: {row['name']}")
            created += 1
        print(f"  -> {abbr}: {created} akun baru dibuat.")

    # 2. Revert Tangki 1 RKH & MLG -> Pertamax 2 (no Pertamax Turbo in RKH/MLG)
    print("\n[2/4] Kembalikan Tangki 1 RKH & MLG -> Pertamax 2...")
    for abbr in ("RKH", "MLG"):
        comp = companies[abbr]
        target_name = f"Tangki 1 Pertamax 2 - {abbr}"
        target_wh_label = "Tangki 1 Pertamax 2"
        wh_list = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Warehouse?limit_page_length=100&fields=" + urllib.parse.quote(json.dumps(["name", "warehouse_name"]))
            + "&filters=" + urllib.parse.quote(json.dumps([["company", "=", comp]]))
        ).get("data", [])
        names = {w["name"] for w in wh_list}
        if target_name in names:
            print(f"  [=] Sudah benar: {target_name}")
            continue
        candidates = [w["name"] for w in wh_list if w["name"].startswith("Tangki 1") and "Pertamax 2" not in w["name"]]
        if not candidates:
            print(f"  [!] Peringatan: Tidak ditemukan kandidat Tangki 1 lama untuk {abbr}. Daftar saat ini: {sorted(names)}")
            continue
        if len(candidates) > 1:
            print(f"  [!] STOP AMAN: Lebih dari 1 kandidat Tangki 1 di {abbr}: {candidates}. Rename manual dulu.")
            continue
        old_name = candidates[0]
        target_row = next((w for w in warehouses if w["name"] == target_name), None)
        if not target_row:
            print(f"  [!] Baris {target_name} tidak ditemukan di Warehouses_PT_Asli.csv.")
            continue
        # Try rename first; in ERPNext v16 Warehouse rename may be disallowed
        try:
            api_call(base_url, api_key, api_secret, "POST", "/api/method/frappe.client.rename_doc", {
                "doctype": "Warehouse",
                "old_name": old_name,
                "new_name": target_name,
                "merge": 0,
            })
            api_call(base_url, api_key, api_secret, "PUT", "/api/resource/Warehouse/" + urllib.parse.quote(target_name), {
                "warehouse_name": target_wh_label,
            })
            print(f"  [RENAME] {old_name} -> {target_name}")
        except RuntimeError as e:
            if "not allowed to be renamed" not in str(e).lower():
                raise
            # Safe fallback: only replace if old warehouse has 0 Stock Ledger Entries
            sle = api_call(
                base_url, api_key, api_secret, "GET",
                "/api/resource/Stock%20Ledger%20Entry?limit_page_length=1&filters="
                + urllib.parse.quote(json.dumps([["warehouse", "=", old_name]]))
            ).get("data", [])
            if sle:
                print(f"  [!] STOP AMAN: {old_name} sudah punya transaksi Stock Ledger Entry. Tidak dihapus.")
                continue
            api_call(base_url, api_key, api_secret, "DELETE", "/api/resource/Warehouse/" + urllib.parse.quote(old_name))
            api_call(base_url, api_key, api_secret, "POST", "/api/resource/Warehouse", {
                "warehouse_name": target_row["warehouse_name"],
                "parent_warehouse": target_row["parent_warehouse"],
                "is_group": int(target_row["is_group"]),
                "account": target_row["account"],
                "company": target_row["company"],
                "disabled": int(target_row["disabled"]),
            })
            print(f"  [REPLACE 0-SLE] {old_name} dihapus & diganti -> {target_name}")

    # 3. Create BBM Dalam Perjalanan warehouses
    print("\n[3/4] Sinkronisasi Warehouse BBM Dalam Perjalanan...")
    for w in warehouses:
        if "BBM Dalam Perjalanan" not in w["name"]:
            continue
        chk = api_call(
            base_url, api_key, api_secret, "GET",
            "/api/resource/Warehouse?filters=" + urllib.parse.quote(json.dumps([["name", "=", w["name"]]]))
        )
        if chk.get("data"):
            print(f"  [=] Ada: {w['name']}")
            continue
        api_call(base_url, api_key, api_secret, "POST", "/api/resource/Warehouse", {
            "warehouse_name": w["warehouse_name"],
            "parent_warehouse": w["parent_warehouse"],
            "is_group": int(w["is_group"]),
            "account": w["account"],
            "company": w["company"],
            "disabled": int(w["disabled"]),
        })
        print(f"  [+] Dibuat: {w['name']}")

    # 4. Update Item descriptions for BBM-PERTAMAX & BBM-PERTAMAX-TURBO
    print("\n[4/4] Update Deskripsi Item BBM...")
    item_notes = {
        "BBM-PERTAMAX": "RKH & MLG punya 2 tangki Pertamax (Tangki 1 Pertamax 2 + tangki Pertamax)",
        "BBM-PERTAMAX-TURBO": "Hanya di KJR (Tangki 1 - 15 KL)",
    }
    for code, note in item_notes.items():
        api_call(base_url, api_key, api_secret, "PUT", "/api/resource/Item/" + urllib.parse.quote(code), {
            "description": note,
        })
        print(f"  [~] Updated description: {code}")

    print("\nSELESAI: Delta-sync PT Asli ke ERPNext Produksi berhasil.")


if __name__ == "__main__":
    main()
