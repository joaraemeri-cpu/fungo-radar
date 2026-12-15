// 16 zone chiave dell'Appennino Emiliano-Romagnolo
const ZONE_ER = [
  { id: "ferriere", nome: "Ferriere", prov: "PC", comuneArpae: "Ferriere", lat: 44.644, lon: 9.497, quota: 900, habitat: "Castagneti e faggete" },
  { id: "borgotaro", nome: "Borgo Val di Taro", prov: "PR", comuneArpae: "Borgo Val di Taro", lat: 44.488, lon: 9.767, quota: 750, habitat: "Castagneti e querceti (IGP)" },
  { id: "berceto", nome: "Berceto / Passo Cisa", prov: "PR", comuneArpae: "Berceto", lat: 44.509, lon: 9.989, quota: 1000, habitat: "Faggete e castagneti" },
  { id: "corniglio", nome: "Corniglio / Lagdei", prov: "PR", comuneArpae: "Corniglio", lat: 44.477, lon: 10.088, quota: 1200, habitat: "Faggete d'alta quota" },
  { id: "cerreto", nome: "Cerreto Laghi", prov: "RE", comuneArpae: "Ventasso", lat: 44.298, lon: 10.244, quota: 1340, habitat: "Faggete e abetaie" },
  { id: "castelnovo", nome: "Castelnovo ne' Monti", prov: "RE", comuneArpae: "Castelnovo ne' Monti", lat: 44.438, lon: 10.402, quota: 700, habitat: "Querceti e castagneti" },
  { id: "ligonchio", nome: "Ligonchio / Ventasso", prov: "RE", comuneArpae: "Ventasso", lat: 44.316, lon: 10.346, quota: 1100, habitat: "Faggete e castagneti" },
  { id: "pavullo", nome: "Pavullo nel Frignano", prov: "MO", comuneArpae: "Pavullo nel Frignano", lat: 44.332, lon: 10.833, quota: 680, habitat: "Castagneti e querceti" },
  { id: "fanano", nome: "Fanano / Cimone", prov: "MO", comuneArpae: "Fanano", lat: 44.212, lon: 10.796, quota: 1150, habitat: "Castagneti e faggete" },
  { id: "zocca", nome: "Zocca", prov: "MO", comuneArpae: "Zocca", lat: 44.347, lon: 10.990, quota: 760, habitat: "Castagneti" },
  { id: "lizzano", nome: "Lizzano / Corno alle Scale", prov: "BO", comuneArpae: "Lizzano in Belvedere", lat: 44.162, lon: 10.893, quota: 1200, habitat: "Faggete e abetaie" },
  { id: "porretta", nome: "Porretta / Alto Reno", prov: "BO", comuneArpae: "Alto Reno Terme", lat: 44.156, lon: 10.973, quota: 650, habitat: "Castagneti" },
  { id: "loiano", nome: "Loiano / Monghidoro", prov: "BO", comuneArpae: "Monghidoro", lat: 44.267, lon: 11.324, quota: 850, habitat: "Castagneti e faggete" },
  { id: "casteldelrio", nome: "Castel del Rio", prov: "BO", comuneArpae: "Castel del Rio", lat: 44.213, lon: 11.503, quota: 500, habitat: "Castagneti e querceti" },
  { id: "campigna", nome: "Campigna / Foreste Casentinesi", prov: "FC", comuneArpae: "Santa Sofia", lat: 43.873, lon: 11.745, quota: 1150, habitat: "Abetaie e faggete" },
  { id: "fumaiolo", nome: "Bagno di Romagna / Fumaiolo", prov: "FC", comuneArpae: "Bagno di Romagna", lat: 43.835, lon: 11.961, quota: 1050, habitat: "Faggete e castagneti" }
];

// Stato dell'app
let currentMode = "live";
let currentSpecies = "auto";
let selectedZoneId = null;
let arpaeData = null;
const weatherCache = { live: null, archive: null };
const markersById = {};

// Elementi UI
const card = document.getElementById("zone-card");
const loadingPill = document.getElementById("loading-pill");
const dataSubtitle = document.getElementById("data-subtitle");
const btnLive = document.getElementById("btn-live");
const btnArchive = document.getElementById("btn-archive");
const speciesSelect = document.getElementById("species-select");

// Inizializza mappa topografica
const map = L.map("map", { zoomControl: true }).setView([44.28, 10.72], 8);
L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 16,
  attribution: "&copy; OpenStreetMap, &copy; OpenTopoMap"
}).addTo(map);

document.getElementById("close-card").addEventListener("click", () => {
  selectedZoneId = null;
  card.classList.add("hidden");
});

map.on("click", () => {
  selectedZoneId = null;
  card.classList.add("hidden");
});

ZONE_ER.forEach((zona) => {
  const marker = L.circleMarker([zona.lat, zona.lon], {
    radius: 10,
    fillColor: "#888",
    color: "#ffffff",
    weight: 2,
    opacity: 1,
    fillOpacity: 0.92
  }).addTo(map);

  marker.bindTooltip(`${zona.nome}`, { direction: "top" });
  marker.on("click", (e) => {
    L.DomEvent.stopPropagation(e);
    selectedZoneId = zona.id;
    apriScheda(zona);
    map.panTo([zona.lat, zona.lon], { animate: true });
  });

  markersById[zona.id] = marker;
});

function mediaValida(arr) {
  const validi = (arr || []).filter((v) => typeof v === "number" && !Number.isNaN(v));
  if (!validi.length) return null;
  return validi.reduce((a, b) => a + b, 0) / validi.length;
}

function getOctoberArchiveRange() {
  const now = new Date();
  const year = now.getMonth() >= 10 ? now.getFullYear() : now.getFullYear() - 1;
  return {
    year,
    start: `${year}-10-05`,
    end: `${year}-10-19`,
    refDate: new Date(`${year}-10-19T12:00:00`)
  };
}

// Carica gli Open Data ufficiali ARPAE generati da GitHub Actions (se disponibili)
async function caricaArpae() {
  try {
    const res = await fetch(`data/arpae-er.json?t=${Date.now()}`);
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.comuni && Object.keys(json.comuni).length > 0) {
      arpaeData = json;
      aggiornaInterfaccia();
    }
  } catch (_) {
    // Nessun errore visibile se data/arpae-er.json non è ancora stato creato
  }
}

async function caricaMeteo(mode) {
  if (weatherCache[mode]) {
    aggiornaInterfaccia();
    return;
  }

  loadingPill.textContent = mode === "live"
    ? "Scarico dati meteo (ARPAE + Open-Meteo)..."
    : "Apro la Macchina del Tempo (Ottobre)...";
  loadingPill.classList.remove("hidden");

  const lats = ZONE_ER.map((z) => z.lat).join(",");
  const lons = ZONE_ER.map((z) => z.lon).join(",");

  let url = "";
  if (mode === "live") {
    url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}`
      + `&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max`
      + `&hourly=soil_moisture_3_to_9cm,soil_temperature_6cm`
      + `&past_days=14&forecast_days=1&timezone=Europe%2FRome`;
  } else {
    const oct = getOctoberArchiveRange();
    url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lats}&longitude=${lons}`
      + `&start_date=${oct.start}&end_date=${oct.end}`
      + `&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max,soil_moisture_0_to_7cm_mean,soil_temperature_0_to_7cm_mean`
      + `&timezone=Europe%2FRome`;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const lista = Array.isArray(raw) ? raw : [raw];

    const mappati = {};
    ZONE_ER.forEach((zona, i) => {
      const item = lista[i];
      const d = item.daily;

      let soilMoisture = null;
      let soilTemp = null;

      if (mode === "live" && item.hourly) {
        soilMoisture = mediaValida(item.hourly.soil_moisture_3_to_9cm?.slice(-48));
        soilTemp = mediaValida(item.hourly.soil_temperature_6cm?.slice(-48));
      } else if (d) {
        soilMoisture = mediaValida(d.soil_moisture_0_to_7cm_mean?.slice(-4));
        soilTemp = mediaValida(d.soil_temperature_0_to_7cm_mean?.slice(-4));
      }

      mappati[zona.id] = {
        dates: d.time || [],
        rain: (d.precipitation_sum || []).map((v) => v ?? 0),
        tMax: (d.temperature_2m_max || []).map((v) => v ?? 0),
        tMin: (d.temperature_2m_min || []).map((v) => v ?? 0),
        windMax: (d.wind_gusts_10m_max || []).map((v) => v ?? 0),
        soilMoisture,
        soilTemp
      };
    });

    weatherCache[mode] = mappati;
    aggiornaInterfaccia();
  } catch (err) {
    console.error("Errore Open-Meteo:", err);
    dataSubtitle.textContent = "Errore di connessione meteo — riprova";
  } finally {
    loadingPill.classList.add("hidden");
  }
}

// Restituisce i dati meteo combinati (usa pioggia ufficiale ARPAE ERG5 in modalità Live se presente)
function getMeteoZona(zona) {
  const base = weatherCache[currentMode]?.[zona.id];
  if (!base) return null;

  const infoArpae = currentMode === "live" ? arpaeData?.comuni?.[zona.comuneArpae] : null;
  if (infoArpae && Array.isArray(infoArpae.rain) && infoArpae.rain.length >= 7) {
    return {
      ...base,
      dates: arpaeData.dates?.length === infoArpae.rain.length ? arpaeData.dates : base.dates,
      rain: infoArpae.rain,
      arpaeBic: infoArpae.bic_sum_14d,
      usaArpae: true
    };
  }
  return {
    ...base,
    arpaeBic: infoArpae?.bic_sum_14d ?? null,
    usaArpae: false
  };
}

function risolviSpecie(scelta, mese) {
  if (scelta !== "auto") return scelta;
  if (mese === 12 || mese === 1) return "riposo";
  if (mese >= 2 && mese <= 4) return "marzuoli";
  if (mese === 5 || mese === 6) return "prugnoli";
  if (mese === 7 || mese === 8) return "finferli";
  return "porcini";
}

const PROFILI_SPECIE = {
  porcini:  { nome: "Porcini",  tMin: 10, tMax: 22, suoloMin: 10, suoloMax: 19, mesiOk: [5, 6, 7, 8, 9, 10, 11] },
  finferli: { nome: "Finferli", tMin: 12, tMax: 24, suoloMin: 11, suoloMax: 20, mesiOk: [6, 7, 8, 9, 10] },
  marzuoli: { nome: "Marzuoli", tMin: 2,  tMax: 12, suoloMin: 2,  suoloMax: 10, mesiOk: [2, 3, 4] },
  prugnoli: { nome: "Prugnoli", tMin: 9,  tMax: 19, suoloMin: 8,  suoloMax: 17, mesiOk: [4, 5, 6] },
  riposo:   { nome: "Riposo invernale", tMin: 10, tMax: 20, suoloMin: 9, suoloMax: 18, mesiOk: [] }
};

function calcolaIndice(zona, meteo, specieScelta, refDate) {
  const mese = refDate.getMonth() + 1;
  const specie = risolviSpecie(specieScelta, mese);
  const profilo = PROFILI_SPECIE[specie];

  const n = meteo.rain.length;
  const rainWindow = meteo.rain.slice(0, Math.max(1, n - 4)).reduce((a, b) => a + b, 0);
  const rainRecent = meteo.rain.slice(Math.max(0, n - 4)).reduce((a, b) => a + b, 0);
  const rainTot = rainWindow + rainRecent;

  const recentTMax = meteo.tMax.slice(-5);
  const recentTMin = meteo.tMin.slice(-5);
  const avgTemp = (mediaValida(recentTMax) + mediaValida(recentTMin)) / 2;
  const minRecent = Math.min(...recentTMin);

  const recentWind = meteo.windMax.slice(-5);
  const maxWindRecent = Math.max(...recentWind);
  const giorniVentosi = recentWind.filter((w) => w >= 40).length;

  let pPioggia = 0;
  if (rainWindow >= 40 && rainWindow <= 90) {
    pPioggia = 40;
  } else if (rainWindow > 90) {
    pPioggia = Math.max(25, 40 - (rainWindow - 90) * 0.2);
  } else {
    pPioggia = (rainWindow / 40) * 40;
  }
  if (rainRecent >= 4 && rainRecent <= 35) pPioggia += 5;

  let pSuolo = 15;
  if (meteo.soilMoisture !== null) {
    if (meteo.soilMoisture >= 0.26 && meteo.soilMoisture <= 0.42) pSuolo = 15;
    else if (meteo.soilMoisture > 0.42) pSuolo = 12;
    else pSuolo = Math.max(0, (meteo.soilMoisture / 0.26) * 15);
  }
  if (meteo.soilTemp !== null) {
    if (meteo.soilTemp >= profilo.suoloMin && meteo.soilTemp <= profilo.suoloMax) {
      pSuolo += 15;
    } else {
      const dist = meteo.soilTemp < profilo.suoloMin
        ? profilo.suoloMin - meteo.soilTemp
        : meteo.soilTemp - profilo.suoloMax;
      pSuolo += Math.max(0, 15 - dist * 2.5);
    }
  } else {
    pSuolo += 7;
  }

  let pTemp = 0;
  if (avgTemp >= profilo.tMin && avgTemp <= profilo.tMax) {
    pTemp = 20;
  } else {
    const dist = avgTemp < profilo.tMin ? profilo.tMin - avgTemp : avgTemp - profilo.tMax;
    pTemp = Math.max(0, 20 - dist * 3);
  }

  let pQuota = 5;
  if ((mese === 7 || mese === 8) && zona.quota < 900) pQuota = -5;
  if ((mese === 11 || mese === 12) && zona.quota > 1100) pQuota = -5;
  if (specie === "marzuoli" && zona.quota < 700) pQuota = -6;

  // Piccolo bonus/malus dal Bilancio Idroclimatico ufficiale ARPAE (se presente)
  if (typeof meteo.arpaeBic === "number") {
    if (meteo.arpaeBic >= 15) pSuolo = Math.min(30, pSuolo + 4);
    else if (meteo.arpaeBic <= -25) pSuolo = Math.max(0, pSuolo - 5);
  }

  let penalita = 0;
  if (giorniVentosi >= 2) penalita += giorniVentosi * 6;
  else if (maxWindRecent >= 45) penalita += 8;

  if (specie !== "marzuoli" && minRecent <= 0) penalita += 25;
  else if (specie !== "marzuoli" && minRecent <= 3) penalita += 10;

  let score = Math.round(pPioggia + pSuolo + pTemp + pQuota - penalita);

  const fuoriStagione = specie === "riposo" || !profilo.mesiOk.includes(mese);
  if (fuoriStagione) {
    score = Math.min(score, 15);
  }
  score = Math.max(0, Math.min(100, score));

  let color = "#e74c3c";
  if (fuoriStagione && (mese === 12 || mese === 1)) color = "#5dade2";
  else if (score >= 70) color = "#2ecc71";
  else if (score >= 45) color = "#f1c40f";
  else if (score >= 25) color = "#e67e22";

  let verdict = "";
  if (specie === "riposo") {
    verdict = `Bosco in riposo invernale (min ${minRecent.toFixed(1)} °C). Tocca "🕰️ Ottobre" in alto per vedere l'app accendersi su una vera buttata autunnale!`;
  } else if (fuoriStagione) {
    verdict = `Fuori stagione per i ${profilo.nome.toLowerCase()} in questo mese. Prova un'altra specie o attiva "🕰️ Ottobre" in alto.`;
  } else if (score >= 70) {
    verdict = `Ottime condizioni per ${profilo.nome.toLowerCase()}: ${Math.round(rainWindow)} mm nella finestra d'oro, terreno umido e temperature giuste. Zona da controllare!`;
  } else if (score >= 45) {
    const motivo = rainWindow < 30
      ? `pioggia un po' scarsa (${Math.round(rainWindow)} mm)`
      : maxWindRecent >= 40
        ? `vento secco fino a ${Math.round(maxWindRecent)} km/h`
        : `temperature non al top (${avgTemp.toFixed(1)} °C)`;
    verdict = `Condizioni discrete per ${profilo.nome.toLowerCase()}, frenate da ${motivo}. Vale un controllo nei versanti più riparati.`;
  } else {
    const motivo = minRecent <= 2
      ? `temperature troppo fredde (min ${minRecent.toFixed(1)} °C)`
      : rainWindow < 20
        ? `terreno asciutto (solo ${Math.round(rainWindow)} mm tra 5 e 14 giorni fa)`
        : `vento forte e condizioni sfavorevoli`;
    verdict = `Buttata poco probabile: ${motivo}.`;
  }

  return {
    score,
    color,
    verdict,
    rainTot: Math.round(rainTot),
    rainWindow: Math.round(rainWindow),
    avgTemp: avgTemp.toFixed(1),
    maxWindRecent: Math.round(maxWindRecent),
    soilMoisturePct: meteo.soilMoisture !== null ? `${Math.round(meteo.soilMoisture * 100)}%` : "--",
    soilTempStr: meteo.soilTemp !== null ? `${meteo.soilTemp.toFixed(1)} °C` : "--",
    specieNome: profilo.nome,
    usaArpae: meteo.usaArpae,
    arpaeBic: meteo.arpaeBic
  };
}

function aggiornaInterfaccia() {
  if (!weatherCache[currentMode]) return;

  const oct = getOctoberArchiveRange();
  const refDate = currentMode === "live" ? new Date() : oct.refDate;

  if (currentMode === "live") {
    dataSubtitle.textContent = arpaeData
      ? `Live · ✅ ARPAE ERG5 + Open-Meteo`
      : "Live · Open-Meteo (ultimi 14 gg)";
  } else {
    dataSubtitle.textContent = `Macchina del Tempo · 5-19 Ott ${oct.year}`;
  }

  ZONE_ER.forEach((zona) => {
    const meteo = getMeteoZona(zona);
    if (!meteo) return;
    const res = calcolaIndice(zona, meteo, currentSpecies, refDate);
    const marker = markersById[zona.id];
    marker.setStyle({
      fillColor: res.color,
      radius: res.score >= 70 ? 12 : res.score >= 45 ? 10 : 8
    });
    marker.setTooltipContent(`<strong>${zona.nome}</strong> · ${res.score}/100`);
  });

  if (selectedZoneId) {
    const zona = ZONE_ER.find((z) => z.id === selectedZoneId);
    if (zona) apriScheda(zona);
  }
}

function apriScheda(zona) {
  const meteo = getMeteoZona(zona);
  if (!meteo) return;

  const oct = getOctoberArchiveRange();
  const refDate = currentMode === "live" ? new Date() : oct.refDate;
  const res = calcolaIndice(zona, meteo, currentSpecies, refDate);

  document.getElementById("zone-name").textContent = `${zona.nome} (${zona.prov})`;
  document.getElementById("zone-meta").textContent = `~${zona.quota} m · ${zona.habitat} · Target: ${res.specieNome}`;

  const pill = document.getElementById("zone-score");
  pill.textContent = `${res.score}/100`;
  pill.style.background = res.color;

  const verdictEl = document.getElementById("zone-verdict");
  verdictEl.textContent = res.verdict;
  verdictEl.style.borderLeftColor = res.color;

  document.getElementById("stat-rain").textContent = `${res.rainTot} mm (${res.rainWindow} utili)`;
  document.getElementById("stat-temp").textContent = `${res.avgTemp} °C`;
  document.getElementById("stat-soil").textContent = `${res.soilMoisturePct} · ${res.soilTempStr}`;
  document.getElementById("stat-wind").textContent = `${res.maxWindRecent} km/h`;

  const chart = document.getElementById("rain-chart");
  chart.innerHTML = "";
  const maxRain = Math.max(15, ...meteo.rain);
  const cutoff = meteo.rain.length - 4;

  meteo.rain.forEach((mm, idx) => {
    const col = document.createElement("div");
    col.className = "bar-col";
    const pct = Math.max(4, Math.round((mm / maxRain) * 100));
    const dayNum = (meteo.dates[idx] || "").slice(-2);
    const barClass = idx < cutoff ? "gold" : "recent";

    col.innerHTML = `
      <span class="bar-val">${mm >= 1 ? Math.round(mm) : ""}</span>
      <div class="bar-fill ${barClass}" style="height:${pct}%" title="${meteo.dates[idx]}: ${mm.toFixed(1)} mm"></div>
      <span class="bar-day">${dayNum}</span>
    `;
    chart.appendChild(col);
  });

  const bicInfo = typeof res.arpaeBic === "number"
    ? ` · Bilancio idrico ARPAE: ${res.arpaeBic > 0 ? "+" : ""}${res.arpaeBic} mm`
    : "";
  const fonte = currentMode === "archive"
    ? "Archivio Open-Meteo ERA5"
    : res.usaArpae
      ? `✅ ARPAE ERG5 (${arpaeData.updated_at}) + Open-Meteo`
      : "Open-Meteo (ARPAE in attesa del primo sync)";

  document.getElementById("zone-coords").textContent =
    `Comune: ${zona.comuneArpae}${bicInfo} · Fonte: ${fonte}`;

  card.classList.remove("hidden");
}

btnLive.addEventListener("click", () => {
  currentMode = "live";
  btnLive.classList.add("active");
  btnArchive.classList.remove("active");
  caricaMeteo("live");
});

btnArchive.addEventListener("click", () => {
  currentMode = "archive";
  btnArchive.classList.add("active");
  btnLive.classList.remove("active");
  caricaMeteo("archive");
});

speciesSelect.addEventListener("change", (e) => {
  currentSpecies = e.target.value;
  aggiornaInterfaccia();
});

// Avvio automatico: carica Open-Meteo e i dati ufficiali ARPAE in parallelo
caricaMeteo("live");
caricaArpae();