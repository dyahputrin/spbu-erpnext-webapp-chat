#!/usr/bin/env python3
"""
Import Harga Beli & Jual Awal 2027 per PT (KJR, RKH, MLG) ke ERPNext Produksi.

Kenapa per PT?
- Harga beli & jual SPBU Malang (MLG) biasanya berbeda dari Kenjeran (KJR) dan Rangkah (RKH).
- Script membuat Price List terpisah per PT (idempoten):
    - Buying - KJR, Selling - KJR
    - Buying - RKH, Selling - RKH
    - Buying - MLG, Selling - MLG

Penggunaan:
  # Cek rencana tanpa mengubah server (default):
  python master_data/pt_asli/import_item_prices_2027.py --dry-run

  # Terapkan ke ERPNext Produksi (wajib set env var):
  ERPNEXT_URL=https://... ERPNEXT_API_KEY=... ERPNEXT_API_SECRET=... \
    python master_data/pt_asli/import_item_prices_2027.py --apply
"""

import argparse
import csv
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

CSV_PATH = Path(__file__).with_name("Template_Harga_Awal_2027.csv")
PT_LIST = ("KJR", "RKH", "MLG")


def parse_number(val: str):
    if val is None:
        return None
    s = str(val).strip().replace("Rp", "").replace(" ", "")
    if not s:
        return None
    # Handle Indonesian thousand separator (e.g. 12.500 or 12.500,50)
    if "." in s and "," in s:
        s = s.replace(".", "").replace(",", ".")
    elif "." in s and len(s.split(".")[-1]) == 3:
        s = s.replace(".", "")
    elif "," in s:
        s = s.replace(",", ".")
    return float(s)


def build_plan(csv_path: Path):
    price_lists = []
    for abbr in PT_LIST:
        price_lists.append({"price_list_name": f"Buying - {abbr}", "buying": 1, "selling": 0, "currency": "IDR", "enabled": 1})
        price_lists.append({"price_list_name": f"Selling - {abbr}", "buying": 0, "selling": 1, "currency": "IDR", "enabled": 1})

    entries = []
    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            item_code = (row.get("item_code") or "").strip()
            if not item_code:
                continue
            spbu_aktif = {x.strip().upper() for x in (row.get("spbu_aktif") or "").split(",") if x.strip()}
            valid_from = (row.get("tanggal_efektif") or "2027-01-01").strip()
            for abbr in PT_LIST:
                if abbr not in spbu_aktif:
                    continue
                buy_val = parse_number(row.get(f"harga_beli_{abbr.lower()}"))
                sell_val = parse_number(row.get(f"harga_jual_{abbr.lower()}"))
                if buy_val is not None:
                    entries.append({
                        "item_code": item_code,
                        "price_list": f"Buying - {abbr}",
                        "price_list_rate": buy_val,
                        "currency": "IDR",
                        "valid_from": valid_from,
                        "buying": 1,
                        "selling": 0,
                    })
                if sell_val is not None:
                    entries.append({
                        "item_code": item_code,
                        "price_list": f"Selling - {abbr}",
                        "price_list_rate": sell_val,
                        "currency": "IDR",
                        "valid_from": valid_from,
                        "buying": 0,
                        "selling": 1,
                    })
    return price_lists, entries


def frappe_request(base_url: str, api_key: str, api_secret: str, method: str, path: str, payload=None):
    url = base_url.rstrip("/") + path
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", f"token {api_key}:{api_secret}")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} on {method} {path}: {body}") from e


def apply_plan(price_lists, entries):
    base_url = os.environ.get("ERPNEXT_URL", "").strip()
    api_key = os.environ.get("ERPNEXT_API_KEY", "").strip()
    api_secret = os.environ.get("ERPNEXT_API_SECRET", "").strip()
    if not (base_url and api_key and api_secret):
        sys.exit("ERROR: Set ERPNEXT_URL, ERPNEXT_API_KEY, dan ERPNEXT_API_SECRET terlebih dahulu.")

    # 1. Pastikan Price List per PT ada
    for pl in price_lists:
        name_enc = urllib.parse.quote(pl["price_list_name"], safe="")
        try:
            frappe_request(base_url, api_key, api_secret, "GET", f"/api/resource/Price%20List/{name_enc}")
            print(f"[SKIP] Price List sudah ada: {pl['price_list_name']}")
        except RuntimeError as err:
            if "HTTP 404" not in str(err):
                raise
            frappe_request(base_url, api_key, api_secret, "POST", "/api/resource/Price%20List", pl)
            print(f"[OK]   Price List dibuat: {pl['price_list_name']}")

    # 2. Upsert Item Price
    for entry in entries:
        filters = json.dumps([
            ["item_code", "=", entry["item_code"]],
            ["price_list", "=", entry["price_list"]],
            ["valid_from", "=", entry["valid_from"]],
        ])
        q = urllib.parse.urlencode({"filters": filters, "fields": '["name","price_list_rate"]'})
        res = frappe_request(base_url, api_key, api_secret, "GET", f"/api/resource/Item%20Price?{q}")
        existing = res.get("data", [])
        if existing:
            doc_name = urllib.parse.quote(existing[0]["name"], safe="")
            old_rate = float(existing[0].get("price_list_rate") or 0)
            if abs(old_rate - entry["price_list_rate"]) < 0.01:
                print(f"[SKIP] {entry['price_list']} | {entry['item_code']} = {entry['price_list_rate']}")
                continue
            frappe_request(
                base_url, api_key, api_secret, "PUT",
                f"/api/resource/Item%20Price/{doc_name}",
                {"price_list_rate": entry["price_list_rate"]},
            )
            print(f"[UPD]  {entry['price_list']} | {entry['item_code']}: {old_rate} -> {entry['price_list_rate']}")
        else:
            frappe_request(base_url, api_key, api_secret, "POST", "/api/resource/Item%20Price", entry)
            print(f"[NEW]  {entry['price_list']} | {entry['item_code']} = {entry['price_list_rate']}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", default=str(CSV_PATH), help="Path file CSV harga awal 2027")
    parser.add_argument("--apply", action="store_true", help="Terapkan ke ERPNext (default: dry-run)")
    parser.add_argument("--dry-run", action="store_true", help="Hanya tampilkan rencana")
    args = parser.parse_args()

    price_lists, entries = build_plan(Path(args.csv))
    print(f"Price List disiapkan: {len(price_lists)}")
    print(f"Total baris harga terisi: {len(entries)}")
    for e in entries[:15]:
        print(f"  - {e['price_list']} | {e['item_code']} | {e['valid_from']} | Rp {e['price_list_rate']:,.0f}")
    if len(entries) > 15:
        print(f"  ... (+{len(entries) - 15} baris lainnya)")

    if not args.apply:
        print("\n[DRY-RUN] Tidak ada perubahan dikirim ke server. Gunakan --apply untuk eksekusi.")
        if not entries:
            print("CATATAN: Semua kolom harga di CSV masih kosong. Isi dulu sebelum menjalankan --apply.")
        return

    if not entries:
        sys.exit("ERROR: Tidak ada kolom harga yang terisi di CSV.")
    apply_plan(price_lists, entries)


if __name__ == "__main__":
    main()
