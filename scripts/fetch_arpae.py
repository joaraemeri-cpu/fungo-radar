import csv
import io
import json
import os
import re
import unicodedata
import urllib.request
from collections import deque
from datetime import datetime, timezone

CKAN_URL = "https://dati.arpae.it/api/3/action/package_show?id=dati-meteoclimatici-comunali"
COMUNI_CSV_URL = "https://dati-simc.arpae.it/opendata/osservatorio-clima/meteo-comunale/comuni.csv"
FALLBACK_BIC_URL = "https://dati-simc.arpae.it/opendata/osservatorio-clima/meteo-comunale/osservativi/aggregationComuniErg5_DAILY_BIC.csv"

TARGET_COMUNI = [
    "Ferriere",
    "Borgo Val di Taro",
    "Berceto",
    "Corniglio",
    "Ventasso",
    "Castelnovo ne' Monti",
    "Pavullo nel Frignano",
    "Fanano",
    "Zocca",
    "Lizzano in Belvedere",
    "Alto Reno Terme",
    "Monghidoro",
    "Castel del Rio",
    "Santa Sofia",
    "Bagno di Romagna",
]

HEADERS = {"User-Agent": "FungoRadarER/1.0 (personal-non-commercial)"}


def norm(text: str) -> str:
    if not text:
        return ""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
    for enc in ("utf-8-sig", "utf-8", "latin-1"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="ignore")


def detect_delimiter(header_line: str) -> str:
    return ";" if header_line.count(";") >= header_line.count(",") else ","


def parse_float(val: str):
    if val is None:
        return None
    val = val.strip().replace(",", ".")
    if not val or val.upper() in ("NA", "NAN", "NULL", "-999", "-9999"):
        return None
    try:
        return float(val)
    except ValueError:
        return None


def discover_arpae_urls():
    """Trova gli URL ufficiali aggiornati dal catalogo CKAN di dati.arpae.it."""
    prec_url = None
    bic_url = FALLBACK_BIC_URL
    comuni_url = COMUNI_CSV_URL

    try:
        data = json.loads(fetch_text(CKAN_URL))
        resources = data.get("result", {}).get("resources", [])
        for r in resources:
            name = (r.get("name") or "").lower()
            url = (r.get("url") or "").strip()
            if not url.lower().endswith(".csv"):
                continue
            if "comuni" in url.lower() and "osservativi" not in url.lower() and "previsionali" not in url.lower():
                comuni_url = url
            is_observed = "previst" not in name and "previsionali" not in url.lower()
            if is_observed and "precipitazion" in name:
                prec_url = url
            elif is_observed and "bilancio idroclimatico" in name:
                bic_url = url
    except Exception as e:
        print(f"[WARN] Lookup CKAN fallito: {e}")

    return prec_url, bic_url, comuni_url


def load_comuni_lookup(comuni_url: str):
    """Costruisce la mappa tra nome comune normalizzato e possibili codici colonna (ISTAT/ID)."""
    name_to_codes = {norm(c): {norm(c)} for c in TARGET_COMUNI}
    try:
        text = fetch_text(comuni_url)
        lines = [ln for ln in text.splitlines() if ln.strip()]
        if not lines:
            return name_to_codes
        delim = detect_delimiter(lines[0])
        reader = csv.DictReader(lines, delimiter=delim)
        for row in reader:
            row_vals = [str(v).strip() for v in row.values() if v is not None and str(v).strip()]
            norm_vals = [norm(v) for v in row_vals]
            for target in TARGET_COMUNI:
                tn = norm(target)
                if any(tn == nv or (len(tn) > 5 and tn in nv) for nv in norm_vals):
                    for v in row_vals:
                        name_to_codes[tn].add(norm(v))
                        # Gestisce codici ISTAT con o senza zero iniziale (es. 037006 vs 37006)
                        if v.isdigit():
                            name_to_codes[tn].add(v.lstrip("0"))
                            name_to_codes[tn].add(v.zfill(6))
    except Exception as e:
        print(f"[WARN] Impossibile leggere comuni.csv: {e}")
    return name_to_codes


def extract_last_days(csv_url: str, name_to_codes: dict, days: int = 14):
    """Scarica un CSV giornaliero ERG5 in streaming e tiene solo gli ultimi N giorni."""
    req = urllib.request.Request(csv_url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=90) as resp:
        wrapper = io.TextIOWrapper(resp, encoding="utf-8-sig", errors="replace")
        header_line = wrapper.readline()
        if not header_line:
            return [], {}
        delim = detect_delimiter(header_line)
        headers = next(csv.reader([header_line], delimiter=delim))

        # Trova l'indice colonna per ciascuno dei nostri comuni
        col_map = {}
        for idx, col_name in enumerate(headers):
            if idx == 0:
                continue
            cn = norm(col_name)
            cn_num = col_name.strip().lstrip("0") if col_name.strip().isdigit() else None
            for target in TARGET_COMUNI:
                if target in col_map:
                    continue
                codes = name_to_codes[norm(target)]
                if cn in codes or (cn_num and cn_num in codes):
                    col_map[target] = idx

        # Mantiene in memoria solo le ultime N righe valide (evita di caricare 30 anni di storico)
        tail = deque(maxlen=days)
        for line in wrapper:
            if line.strip():
                tail.append(line)

    dates = []
    series = {c: [] for c in col_map}
    for line in tail:
        row = next(csv.reader([line], delimiter=delim))
        if not row:
            continue
        raw_date = row[0].strip()[:10]
        dates.append(raw_date)
        for comune, idx in col_map.items():
            val = parse_float(row[idx]) if idx < len(row) else None
            series[comune].append(round(val, 1) if val is not None else 0.0)

    return dates, series


def main():
    prec_url, bic_url, comuni_url = discover_arpae_urls()
    print(f"Comuni URL: {comuni_url}")
    print(f"Precipitazioni URL: {prec_url}")
    print(f"Bilancio Idroclimatico URL: {bic_url}")

    name_to_codes = load_comuni_lookup(comuni_url)

    dates = []
    rain_series = {}
    bic_series = {}

    if prec_url:
        try:
            dates, rain_series = extract_last_days(prec_url, name_to_codes, days=14)
            print(f"Estratte precipitazioni ARPAE per {len(rain_series)} comuni ({len(dates)} giorni).")
        except Exception as e:
            print(f"[WARN] Errore lettura precipitazioni ARPAE: {e}")

    if bic_url:
        try:
            bic_dates, bic_series = extract_last_days(bic_url, name_to_codes, days=14)
            if not dates:
                dates = bic_dates
            print(f"Estratto bilancio idroclimatico ARPAE per {len(bic_series)} comuni.")
        except Exception as e:
            print(f"[WARN] Errore lettura BIC ARPAE: {e}")

    comuni_out = {}
    for c in TARGET_COMUNI:
        rain = rain_series.get(c)
        bic = bic_series.get(c)
        if rain or bic:
            comuni_out[c] = {
                "rain": rain or [],
                "rain_tot_14d": round(sum(rain), 1) if rain else None,
                "bic_sum_14d": round(sum(bic), 1) if bic else None,
            }

    payload = {
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "source": "Arpae Emilia-Romagna · Open Data ERG5 (dati.arpae.it)",
        "dates": dates,
        "comuni": comuni_out,
    }

    os.makedirs("data", exist_ok=True)
    with open("data/arpae-er.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Salvato data/arpae-er.json con {len(comuni_out)} comuni.")


if __name__ == "__main__":
    main()