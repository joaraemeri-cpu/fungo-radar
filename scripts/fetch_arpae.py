import csv
import io
import json
import os
import re
import unicodedata
import urllib.parse
import urllib.request
from collections import Counter, deque
from datetime import datetime, timezone

BASE_DIR_URL = "https://dati-simc.arpae.it/opendata/osservatorio-clima/meteo-comunale/"
OSSERVATIVI_DIR_URL = BASE_DIR_URL + "osservativi/"
FALLBACK_COMUNI_URL = BASE_DIR_URL + "comuni.csv"
FALLBACK_BIC_URL = OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_BIC.csv"
FALLBACK_PREC_CANDIDATES = [
    OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_PREC.csv",
    OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_PRECIP.csv",
    OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_PCP.csv",
    OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_PRCP.csv",
    OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_TP.csv",
    OSSERVATIVI_DIR_URL + "aggregationComuniErg5_DAILY_P.csv",
]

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

HEADERS = {"User-Agent": "FungoRadarER/1.1 (personal-non-commercial)"}


def norm(text: str) -> str:
    if not text:
        return ""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def fetch_text(url: str, timeout: int = 60) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
    for enc in ("utf-8-sig", "utf-8", "latin-1"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="ignore")


def url_exists(url: str) -> bool:
    try:
        req = urllib.request.Request(url, headers=HEADERS, method="HEAD")
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status == 200
    except Exception:
        return False


def list_csv_links(dir_url: str):
    """Legge l'indice HTML della cartella ARPAE e restituisce tutti i link .csv."""
    try:
        html = fetch_text(dir_url, timeout=30)
        hrefs = re.findall(r'href=["\']([^"\']+\.csv)["\']', html, re.IGNORECASE)
        return [urllib.parse.urljoin(dir_url, h) for h in hrefs]
    except Exception as e:
        print(f"[WARN] Impossibile elencare {dir_url}: {e}")
        return []


def detect_delimiter(line: str) -> str:
    counts = {";": line.count(";"), ",": line.count(","), "\t": line.count("\t")}
    return max(counts, key=counts.get)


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
    """Individua automaticamente i CSV ufficiali osservati su dati-simc.arpae.it."""
    comuni_url = FALLBACK_COMUNI_URL
    prec_url = None
    bic_url = FALLBACK_BIC_URL

    # 1. Cerca anagrafica comuni nella cartella principale
    for link in list_csv_links(BASE_DIR_URL):
        fname = link.rsplit("/", 1)[-1].lower()
        if "comun" in fname:
            comuni_url = link
            break

    # 2. Cerca precipitazioni e bilancio idroclimatico nella cartella osservativi/
    oss_links = list_csv_links(OSSERVATIVI_DIR_URL)
    for link in oss_links:
        fname = link.rsplit("/", 1)[-1].lower()
        if "daily" not in fname:
            continue
        if "bic" in fname:
            bic_url = link
        elif any(k in fname for k in ("prec", "pcp", "prcp", "_tp.", "_p.", "_rr.", "rain")):
            prec_url = link

    # 3. Fallback se l'elenco directory non fosse accessibile
    if not prec_url:
        for cand in FALLBACK_PREC_CANDIDATES:
            if url_exists(cand):
                prec_url = cand
                break

    return prec_url, bic_url, comuni_url, oss_links


def load_comuni_lookup(comuni_url: str):
    """Crea la mappa nome comune -> chiavi univoche (codici ISTAT, ID, denominazioni)."""
    lookup = {
        c: {"text": {norm(c)}, "num": set()}
        for c in TARGET_COMUNI
    }
    sample_rows = []

    try:
        text = fetch_text(comuni_url)
        lines = [ln for ln in text.splitlines() if ln.strip() and not ln.lstrip().startswith("#")]
        if not lines:
            return lookup, sample_rows

        delim = detect_delimiter(lines[0])
        rows = list(csv.reader(lines, delimiter=delim))
        sample_rows = rows[:3]

        # Calcola la frequenza di ogni valore per colonna (per ignorare codici regione/provincia duplicati)
        max_cols = max(len(r) for r in rows)
        col_counts = [Counter() for _ in range(max_cols)]
        for r in rows:
            for i, cell in enumerate(r):
                v = cell.strip()
                if v:
                    col_counts[i][v] += 1

        for target in TARGET_COMUNI:
            tn = norm(target)
            matched_row = None

            # Prima cerca corrispondenza esatta sul nome
            for r in rows:
                if any(norm(cell) == tn for cell in r):
                    matched_row = r
                    break

            # Se non trova esatta, cerca corrispondenza parziale
            if not matched_row:
                for r in rows:
                    if any(len(tn) > 5 and tn in norm(cell) for cell in r):
                        matched_row = r
                        break

            if not matched_row:
                continue

            for i, cell in enumerate(matched_row):
                v = cell.strip()
                if not v or col_counts[i][v] != 1:
                    continue
                # Salta coordinate geografiche decimali
                if re.match(r"^-?\d+[.,]\d+$", v):
                    continue
                lookup[target]["text"].add(norm(v))
                if v.isdigit():
                    stripped = v.lstrip("0") or "0"
                    lookup[target]["num"].update({v, stripped, v.zfill(5), v.zfill(6)})
    except Exception as e:
        print(f"[WARN] Errore lettura {comuni_url}: {e}")

    return lookup, sample_rows


def extract_last_days(csv_url: str, lookup: dict, days: int = 14):
    """Scarica un CSV giornaliero ERG5 in streaming e tiene solo gli ultimi N giorni."""
    req = urllib.request.Request(csv_url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=90) as resp:
        wrapper = io.TextIOWrapper(resp, encoding="utf-8-sig", errors="replace")
        header_line = ""
        for line in wrapper:
            if line.strip() and not line.lstrip().startswith("#"):
                header_line = line
                break
        if not header_line:
            return [], {}, []

        delim = detect_delimiter(header_line)
        headers = [h.strip() for h in next(csv.reader([header_line], delimiter=delim))]

        col_map = {}
        for idx, col_name in enumerate(headers):
            if idx == 0:
                continue
            cn = norm(col_name)
            digits = re.findall(r"\d+", col_name)
            single_num = digits[0] if len(digits) == 1 else None
            single_num_stripped = single_num.lstrip("0") if single_num else None

            for target in TARGET_COMUNI:
                if target in col_map:
                    continue
                keys = lookup[target]
                tn = norm(target)
                if (
                    cn in keys["text"]
                    or (len(tn) >= 5 and tn in cn)
                    or (single_num and (single_num in keys["num"] or single_num_stripped in keys["num"]))
                ):
                    col_map[target] = idx

        tail = deque(maxlen=days)
        for line in wrapper:
            if line.strip() and not line.lstrip().startswith("#"):
                tail.append(line)

    dates = []
    series = {c: [] for c in col_map}
    for line in tail:
        row = next(csv.reader([line], delimiter=delim))
        if not row:
            continue
        dates.append(row[0].strip()[:10])
        for comune, idx in col_map.items():
            val = parse_float(row[idx]) if idx < len(row) else None
            series[comune].append(round(val, 1) if val is not None else 0.0)

    return dates, series, headers[:12]


def main():
    prec_url, bic_url, comuni_url, oss_links = discover_arpae_urls()
    print(f"Comuni URL: {comuni_url}")
    print(f"Precipitazioni URL: {prec_url}")
    print(f"Bilancio Idroclimatico URL: {bic_url}")

    lookup, sample_comuni_rows = load_comuni_lookup(comuni_url)

    dates = []
    rain_series = {}
    bic_series = {}
    sample_headers = []

    if prec_url:
        try:
            dates, rain_series, hdrs = extract_last_days(prec_url, lookup, days=14)
            sample_headers = hdrs
            print(f"Estratte precipitazioni ARPAE per {len(rain_series)} comuni.")
        except Exception as e:
            print(f"[WARN] Errore precipitazioni ARPAE: {e}")

    if bic_url:
        try:
            bic_dates, bic_series, hdrs = extract_last_days(bic_url, lookup, days=14)
            if not dates:
                dates = bic_dates
            if not sample_headers:
                sample_headers = hdrs
            print(f"Estratto bilancio idroclimatico ARPAE per {len(bic_series)} comuni.")
        except Exception as e:
            print(f"[WARN] Errore BIC ARPAE: {e}")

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

    # Solo se dovesse restare ancora vuoto, salva le intestazioni per fare diagnosi al volo
    if not comuni_out:
        payload["debug"] = {
            "prec_url": prec_url,
            "bic_url": bic_url,
            "comuni_url": comuni_url,
            "oss_links_found": len(oss_links),
            "sample_headers": sample_headers,
            "sample_comuni_rows": sample_comuni_rows,
        }

    os.makedirs("data", exist_ok=True)
    with open("data/arpae-er.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Salvato data/arpae-er.json con {len(comuni_out)} comuni.")


if __name__ == "__main__":
    main()