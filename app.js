// ======================================================
// PERSONALIZZAZIONE REGALO DI NATALE (modifica pure qui!)
// ======================================================
const PERSONALIZZAZIONE = {
  nomeApp: "Fungo-Radar Sandrino",
  titoloAuguri: "Buon Natale Papà!",
  messaggioAuguri:
    "Quest'anno ti ho costruito una piccola app tutta tua per tenere d'occhio pioggia, terreno, previsioni e vento sull'Appennino emiliano-romagnolo (con i dati ufficiali ARPAE) e salvare le tue fungaie segrete sul telefono. Adesso i boschi dormono, ma clicca \"🕰️ 2026\" in alto per esplorare tutto l'anno mese per mese!",
  firma: "Con tanto affetto Jojo! Buone raccolte per il 2027!"
};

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

const ARCHIVE_2026_PERIODS = {
  "2026-01": { label: "Gennaio 2026", start: "2026-01-05", end: "2026-01-19" },
  "2026-02": { label: "Febbraio 2026", start: "2026-02-05", end: "2026-02-19" },
  "2026-03": { label: "Marzo 2026", start: "2026-03-05", end: "2026-03-19" },
  "2026-04": { label: "Aprile 2026", start: "2026-04-05", end: "2026-04-19" },
  "2026-05": { label: "Maggio 2026", start: "2026-05-05", end: "2026-05-19" },
  "2026-06": { label: "Giugno 2026", start: "2026-06-05", end: "2026-06-19" },
  "2026-07": { label: "Luglio 2026", start: "2026-07-05", end: "2026-07-19" },
  "2026-08": { label: "Agosto 2026", start: "2026-08-05", end: "2026-08-19" },
  "2026-09": { label: "Settembre 2026", start: "2026-09-05", end: "2026-09-19" },
  "2026-10": { label: "Ottobre 2026", start: "2026-10-05", end: "2026-10-19" },
  "2026-11": { label: "Novembre 2026", start: "2026-11-05", end: "2026-11-19" },
  "2026-12": { label: "Dicembre 2026", start: "2026-11-26", end: "2026-12-10" }
};

const STORAGE_SPOTS_KEY = "fungoradar_secret_spots_v1";
const STORAGE_GIFT_KEY = "fungoradar_gift_seen_v1";

// Stato dell'app
let currentMode = "live";
let currentArchiveKey = "2026-10";
let currentSpecies = "auto";
let selectedZoneId = null;
let arpaeData = null;
let pickingMode = false;
let pendingCoords = null;
let secretSpots = caricaFungaieSalvate();
const weatherCache = { live: {}, archive: {} };
const markersById = {};

// Elementi UI
const mapEl = document.getElementById("map");
const card = document.getElementById("zone-card");
const loadingPill = document.getElementById("loading-pill");
const dataSubtitle = document.getElementById("data-subtitle");
const harvestDayBar = document.getElementById("harvest-day-bar");
const archiveBar = document.getElementById("archive-bar");
const archiveMonthSelect = document.getElementById("archive-month-select");
const btnLive = document.getElementById("btn-live");
const btnArchive = document.getElementById("btn-archive");
const speciesSelect = document.getElementById("species-select");
const btnAddSpot = document.getElementById("btn-add-spot");
const btnTop3 = document.getElementById("btn-top3");
const pickBanner = document.getElementById("pick-banner");
const btnUseGps = document.getElementById("btn-use-gps");
const btnCancelPick = document.getElementById("btn-cancel-pick");
const btnDeleteSpot = document.getElementById("btn-delete-spot");
const spotModal = document.getElementById("spot-modal");
const spotForm = document.getElementById("spot-form");
const top3Modal = document.getElementById("top3-modal");
const giftModal = document.getElementById("gift-modal");

// Applica personalizzazione regalo
document.getElementById("app-title").textContent = PERSONALIZZAZIONE.nomeApp;
document.title = PERSONALIZZAZIONE.nomeApp;
document.getElementById("gift-title").textContent = PERSONALIZZAZIONE.titoloAuguri;
document.getElementById("gift-message").textContent = PERSONALIZZAZIONE.messaggioAuguri;
document.getElementById("gift-sign").textContent = PERSONALIZZAZIONE.firma;

// Aggiorna barra promemoria giorni raccolta Emilia-Romagna
function aggiornaBarraGiorniER() {
  const giorniSettimana = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  const oggi = new Date();
  const idx = oggi.getDay();
  const nomeGiorno = giorniSettimana[idx];
  const consentitoClassico = [2, 4, 6, 0].includes(idx);

  if (consentitoClassico) {
    harvestDayBar.classList.add("ok");
    harvestDayBar.textContent = `📅 Oggi (${nomeGiorno}): giorno tipico consentito ER (Mar, Gio, Sab, Dom · limite tipico 3 kg)`;
  } else {
    harvestDayBar.classList.remove("ok");
    harvestDayBar.textContent = `📅 Oggi (${nomeGiorno}): fuori dai giorni tipici ER (Mar, Gio, Sab, Dom · limite tipico 3 kg)`;
  }
}
aggiornaBarraGiorniER();

// Registra Service Worker
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

// Inizializza mappa topografica
const map = L.map("map", { zoomControl: true }).setView([44.28, 10.72], 8);
L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 16,
  attribution: "&copy; OpenStreetMap, &copy; OpenTopoMap"
}).addTo(map);

function getAllZones() {
  return [...ZONE_ER, ...secretSpots];
}

function caricaFungaieSalvate() {
  try {
    const raw = localStorage.getItem(STORAGE_SPOTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function salvaFungaieSuTelefono() {
  try {
    localStorage.setItem(STORAGE_SPOTS_KEY, JSON.stringify(secretSpots));
  } catch (_) {}
}

function creaMarker(zona) {
  const marker = L.circleMarker([zona.lat, zona.lon], {
    radius: zona.isSecret ? 11 : 10,
    fillColor: "#888",
    color: zona.isSecret ? "#f5c542" : "#ffffff",
    weight: zona.isSecret ? 3 : 2,
    opacity: 1,
    fillOpacity: 0.94
  }).addTo(map);

  marker.bindTooltip(zona.isSecret ? `⭐ ${zona.nome}` : zona.nome, { direction: "top" });
  marker.on("click", (e) => {
    if (pickingMode) return;
    L.DomEvent.stopPropagation(e);
    selectedZoneId = zona.id;
    apriScheda(zona);
    map.panTo([zona.lat, zona.lon], { animate: true });
  });

  markersById[zona.id] = marker;
}

getAllZones().forEach(creaMarker);

// Gestione chiusura scheda e tocco mappa
document.getElementById("close-card").addEventListener("click", () => {
  selectedZoneId = null;
  card.classList.add("hidden");
});

map.on("click", (e) => {
  if (pickingMode) {
    apriFormFungaia(e.latlng.lat, e.latlng.lng);
    return;
  }
  selectedZoneId = null;
  card.classList.add("hidden");
});

// Modalità aggiunta fungaia segreta
function impostaPickingMode(attivo) {
  pickingMode = attivo;
  mapEl.classList.toggle("picking", attivo);
  pickBanner.classList.toggle("hidden", !attivo);
  btnAddSpot.classList.toggle("hidden", attivo);
  btnTop3.classList.toggle("hidden", attivo);
  if (attivo) {
    selectedZoneId = null;
    card.classList.add("hidden");
  }
}

btnAddSpot.addEventListener("click", () => impostaPickingMode(true));
btnCancelPick.addEventListener("click", () => impostaPickingMode(false));

btnUseGps.addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Il GPS non è supportato su questo browser.");
    return;
  }
  btnUseGps.textContent = "Cerco GPS...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      btnUseGps.textContent = "📍 Usa GPS";
      map.setView([pos.coords.latitude, pos.coords.longitude], 13);
      apriFormFungaia(pos.coords.latitude, pos.coords.longitude);
    },
    () => {
      btnUseGps.textContent = "📍 Usa GPS";
      alert("Impossibile leggere il GPS: tocca direttamente il bosco sulla mappa.");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

function apriFormFungaia(lat, lon) {
  pendingCoords = { lat: Number(lat.toFixed(5)), lon: Number(lon.toFixed(5)) };
  impostaPickingMode(false);
  document.getElementById("spot-name").value = "";
  document.getElementById("spot-aspect").value = "Mista";
  document.getElementById("spot-quota").value = "";
  document.getElementById("spot-coords-preview").textContent =
    `Coordinate scelte: ${pendingCoords.lat}, ${pendingCoords.lon}`;
  spotModal.classList.remove("hidden");
  document.getElementById("spot-name").focus();
}

document.getElementById("btn-close-spot-modal").addEventListener("click", () => {
  spotModal.classList.add("hidden");
  pendingCoords = null;
});

spotForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!pendingCoords) return;

  const nome = document.getElementById("spot-name").value.trim();
  const habitat = document.getElementById("spot-habitat").value;
  const aspect = document.getElementById("spot-aspect").value;
  const quotaVal = parseInt(document.getElementById("spot-quota").value, 10);

  const nuovaZona = {
    id: `secret_${Date.now()}`,
    nome: nome || "Fungaia segreta",
    prov: "Segreta",
    comuneArpae: null,
    lat: pendingCoords.lat,
    lon: pendingCoords.lon,
    quota: Number.isFinite(quotaVal) ? quotaVal : null,
    habitat,
    aspect,
    isSecret: true
  };

  secretSpots.push(nuovaZona);
  salvaFungaieSuTelefono();
  creaMarker(nuovaZona);

  spotModal.classList.add("hidden");
  pendingCoords = null;
  selectedZoneId = nuovaZona.id;

  await caricaMeteo(currentMode);
  map.panTo([nuovaZona.lat, nuovaZona.lon], { animate: true });
});

btnDeleteSpot.addEventListener("click", () => {
  const zona = secretSpots.find((z) => z.id === selectedZoneId);
  if (!zona) return;
  if (!confirm(`Vuoi eliminare la fungaia "${zona.nome}" da questo telefono?`)) return;

  secretSpots = secretSpots.filter((z) => z.id !== zona.id);
  salvaFungaieSuTelefono();

  if (markersById[zona.id]) {
    map.removeLayer(markersById[zona.id]);
    delete markersById[zona.id];
  }
  selectedZoneId = null;
  card.classList.add("hidden");
});

// Podio Top 3
btnTop3.addEventListener("click", () => {
  const period = getActiveArchivePeriod();
  const refDate = currentMode === "live" ? new Date() : period.refDate;
  const risultati = [];

  getAllZones().forEach((zona) => {
    const meteo = getMeteoZona(zona);
    if (!meteo) return;
    const res = calcolaIndice(zona, meteo, currentSpecies, refDate);
    risultati.push({ zona, res });
  });

  risultati.sort((a, b) => b.res.score - a.res.score);
  const top3 = risultati.slice(0, 3);

  document.getElementById("top3-subtitle").textContent = currentMode === "live"
    ? "Classifica attuale su Appennino e fungaie segrete:"
    : `Classifica storica su ${period.label}:`;

  const listEl = document.getElementById("top3-list");
  listEl.innerHTML = "";
  const medaglie = ["🥇", "🥈", "🥉"];

  top3.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "top3-item";
    const prefix = item.zona.isSecret ? "⭐ " : "";
    btn.innerHTML = `
      <div class="top3-left">
        <span class="top3-medal">${medaglie[idx]}</span>
        <div class="top3-info">
          <div class="top3-title">${prefix}${item.zona.nome}</div>
          <div class="top3-sub">~${item.zona.quota || "--"} m · Pioggia utile: ${item.res.rainWindow} mm</div>
        </div>
      </div>
      <span class="top3-score" style="background:${item.res.color}">${item.res.score}/100</span>
    `;
    btn.addEventListener("click", () => {
      top3Modal.classList.add("hidden");
      selectedZoneId = item.zona.id;
      map.setView([item.zona.lat, item.zona.lon], 11, { animate: true });
      apriScheda(item.zona);
    });
    listEl.appendChild(btn);
  });

  top3Modal.classList.remove("hidden");
});

document.getElementById("btn-close-top3").addEventListener("click", () => {
  top3Modal.classList.add("hidden");
});

// Biglietto di Natale
document.getElementById("btn-gift").addEventListener("click", () => {
  giftModal.classList.remove("hidden");
});

document.getElementById("btn-open-gift").addEventListener("click", () => {
  giftModal.classList.add("hidden");
  try {
    localStorage.setItem(STORAGE_GIFT_KEY, "1");
  } catch (_) {}
});

if (!localStorage.getItem(STORAGE_GIFT_KEY)) {
  giftModal.classList.remove("hidden");
}

function mediaValida(arr) {
  const validi = (arr || []).filter((v) => typeof v === "number" && !Number.isNaN(v));
  if (!validi.length) return null;
  return validi.reduce((a, b) => a + b, 0) / validi.length;
}

function getActiveArchivePeriod() {
  const item = ARCHIVE_2026_PERIODS[currentArchiveKey] || ARCHIVE_2026_PERIODS["2026-10"];
  return {
    key: currentArchiveKey,
    label: item.label,
    start: item.start,
    end: item.end,
    refDate: new Date(`${item.end}T12:00:00`)
  };
}

// Carica gli Open Data ufficiali ARPAE generati da GitHub Actions
async function caricaArpae() {
  try {
    const res = await fetch(`data/arpae-er.json?t=${Date.now()}`);
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.comuni && Object.keys(json.comuni).length > 0) {
      arpaeData = json;
      aggiornaInterfaccia();
    }
  } catch (_) {}
}

// Scarica da Open-Meteo (Live 14gg + 5gg previsione oppure Archivio storico 2026)
async function caricaMeteo(mode) {
  const period = getActiveArchivePeriod();
  if (mode === "archive" && !weatherCache.archive[period.key]) {
    weatherCache.archive[period.key] = {};
  }
  const cacheBucket = mode === "live" ? weatherCache.live : weatherCache.archive[period.key];

  const mancanti = getAllZones().filter((z) => !cacheBucket[z.id]);
  if (mancanti.length === 0) {
    aggiornaInterfaccia();
    return;
  }

  loadingPill.textContent = mode === "live"
    ? "Scarico dati meteo (ARPAE + Open-Meteo)..."
    : `Carico storico ${period.label}...`;
  loadingPill.classList.remove("hidden");

  const lats = mancanti.map((z) => z.lat).join(",");
  const lons = mancanti.map((z) => z.lon).join(",");

  let url = "";
  if (mode === "live") {
    url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}`
      + `&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max`
      + `&hourly=soil_moisture_3_to_9cm,soil_temperature_6cm`
      + `&past_days=14&forecast_days=6&timezone=Europe%2FRome`;
  } else {
    url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lats}&longitude=${lons}`
      + `&start_date=${period.start}&end_date=${period.end}`
      + `&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max,soil_moisture_0_to_7cm_mean,soil_temperature_0_to_7cm_mean`
      + `&timezone=Europe%2FRome`;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const lista = Array.isArray(raw) ? raw : [raw];
    let updatedSecrets = false;

    mancanti.forEach((zona, i) => {
      const item = lista[i];
      if (!item || !item.daily) return;
      const d = item.daily;

      if (zona.isSecret && !zona.quota && typeof item.elevation === "number") {
        zona.quota = Math.round(item.elevation);
        updatedSecrets = true;
      }

      if (mode === "live") {
        const pastCount = 15;
        const dates = (d.time || []).slice(0, pastCount);
        const rain = (d.precipitation_sum || []).slice(0, pastCount).map((v) => v ?? 0);
        const tMax = (d.temperature_2m_max || []).slice(0, pastCount).map((v) => v ?? 0);
        const tMin = (d.temperature_2m_min || []).slice(0, pastCount).map((v) => v ?? 0);
        const windMax = (d.wind_gusts_10m_max || []).slice(0, pastCount).map((v) => v ?? 0);

        const futureRain = (d.precipitation_sum || []).slice(pastCount).map((v) => v ?? 0);
        const futureTMin = (d.temperature_2m_min || []).slice(pastCount).map((v) => v ?? 0);
        const futureTMax = (d.temperature_2m_max || []).slice(pastCount).map((v) => v ?? 0);
        const futureWind = (d.wind_gusts_10m_max || []).slice(pastCount).map((v) => v ?? 0);

        let soilMoisture = null;
        let soilTemp = null;
        if (item.hourly) {
          const pastHours = pastCount * 24;
          soilMoisture = mediaValida(item.hourly.soil_moisture_3_to_9cm?.slice(0, pastHours).slice(-48));
          soilTemp = mediaValida(item.hourly.soil_temperature_6cm?.slice(0, pastHours).slice(-48));
        }

        cacheBucket[zona.id] = {
          dates,
          rain,
          tMax,
          tMin,
          windMax,
          soilMoisture,
          soilTemp,
          forecast: futureRain.length > 0 ? {
            rainSum: Math.round(futureRain.reduce((a, b) => a + b, 0)),
            minTemp: Math.min(...futureTMin),
            maxTemp: Math.max(...futureTMax),
            maxWind: Math.round(Math.max(...futureWind))
          } : null
        };
      } else {
        const soilMoisture = mediaValida(d.soil_moisture_0_to_7cm_mean?.slice(-4));
        const soilTemp = mediaValida(d.soil_temperature_0_to_7cm_mean?.slice(-4));

        cacheBucket[zona.id] = {
          dates: d.time || [],
          rain: (d.precipitation_sum || []).map((v) => v ?? 0),
          tMax: (d.temperature_2m_max || []).map((v) => v ?? 0),
          tMin: (d.temperature_2m_min || []).map((v) => v ?? 0),
          windMax: (d.wind_gusts_10m_max || []).map((v) => v ?? 0),
          soilMoisture,
          soilTemp,
          forecast: null
        };
      }
    });

    if (updatedSecrets) salvaFungaieSuTelefono();
    aggiornaInterfaccia();
  } catch (err) {
    console.error("Errore Open-Meteo:", err);
    dataSubtitle.textContent = "Connessione assente — riprova quando c'è campo";
  } finally {
    loadingPill.classList.add("hidden");
  }
}

function getMeteoZona(zona) {
  const period = getActiveArchivePeriod();
  const base = currentMode === "live"
    ? weatherCache.live?.[zona.id]
    : weatherCache.archive?.[period.key]?.[zona.id];
  if (!base) return null;

  const infoArpae = currentMode === "live" && zona.comuneArpae
    ? arpaeData?.comuni?.[zona.comuneArpae]
    : null;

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
  const quota = zona.quota || 850;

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
  if (rainWindow >= 40 && rainWindow <= 90) pPioggia = 40;
  else if (rainWindow > 90) pPioggia = Math.max(25, 40 - (rainWindow - 90) * 0.2);
  else pPioggia = (rainWindow / 40) * 40;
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
  if ((mese === 7 || mese === 8) && quota < 900) pQuota = -5;
  if ((mese === 11 || mese === 12) && quota > 1100) pQuota = -5;
  if (specie === "marzuoli" && quota < 700) pQuota = -6;

  let pAspect = 0;
  if (zona.aspect === "Nord") {
    if (mese >= 7 && mese <= 9) pAspect = 5;
    else if (mese <= 4 || mese >= 11) pAspect = -4;
  } else if (zona.aspect === "Sud") {
    if (mese <= 5 || mese >= 10) pAspect = 5;
    else if (mese === 7 || mese === 8) pAspect = -5;
  }

  if (typeof meteo.arpaeBic === "number") {
    if (meteo.arpaeBic >= 15) pSuolo = Math.min(30, pSuolo + 4);
    else if (meteo.arpaeBic <= -25) pSuolo = Math.max(0, pSuolo - 5);
  }

  let penalita = 0;
  if (giorniVentosi >= 2) penalita += giorniVentosi * 6;
  else if (maxWindRecent >= 45) penalita += 8;

  if (specie !== "marzuoli" && minRecent <= 0) penalita += 25;
  else if (specie !== "marzuoli" && minRecent <= 3) penalita += 10;

  let score = Math.round(pPioggia + pSuolo + pTemp + pQuota + pAspect - penalita);

  const fuoriStagione = specie === "riposo" || !profilo.mesiOk.includes(mese);
  if (fuoriStagione) score = Math.min(score, 15);
  score = Math.max(0, Math.min(100, score));

  let color = "#e74c3c";
  if (fuoriStagione && (mese === 12 || mese === 1)) color = "#5dade2";
  else if (score >= 70) color = "#2ecc71";
  else if (score >= 45) color = "#f1c40f";
  else if (score >= 25) color = "#e67e22";

  let verdict = "";
  if (specie === "riposo") {
    verdict = `Bosco in riposo invernale (min ${minRecent.toFixed(1)} °C). Scegli un altro mese dal menu 2026 o prova i marzuoli a marzo!`;
  } else if (fuoriStagione) {
    verdict = `Fuori stagione per i ${profilo.nome.toLowerCase()} in questo mese. Prova un'altra specie o cambia mese del 2026.`;
  } else if (score >= 70) {
    verdict = `Ottime condizioni per ${profilo.nome.toLowerCase()}: ${Math.round(rainWindow)} mm nella finestra d'oro, terreno umido e temperature giuste. Zona da controllare!`;
  } else if (score >= 45) {
    const motivo = rainWindow < 30
      ? `pioggia un po' scarsa (${Math.round(rainWindow)} mm)`
      : maxWindRecent >= 40
        ? `vento secco fino a ${Math.round(maxWindRecent)} km/h`
        : `temperature non al top (${avgTemp.toFixed(1)} °C)`;
    verdict = `Condizioni discrete per ${profilo.nome.toLowerCase()}, frenate da ${motivo}. Vale un controllo nei versanti riparati.`;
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
    arpaeBic: meteo.arpaeBic,
    forecast: meteo.forecast
  };
}

function aggiornaInterfaccia() {
  const period = getActiveArchivePeriod();
  const refDate = currentMode === "live" ? new Date() : period.refDate;

  if (currentMode === "live") {
    dataSubtitle.textContent = arpaeData
      ? "Live · ✅ ARPAE ERG5 + Open-Meteo"
      : "Live · Open-Meteo (ultimi 14 gg)";
  } else {
    dataSubtitle.textContent = `Storico · ${period.label}`;
  }

  getAllZones().forEach((zona) => {
    const meteo = getMeteoZona(zona);
    const marker = markersById[zona.id];
    if (!meteo || !marker) return;

    const res = calcolaIndice(zona, meteo, currentSpecies, refDate);
    marker.setStyle({
      fillColor: res.color,
      radius: zona.isSecret ? 12 : res.score >= 70 ? 12 : res.score >= 45 ? 10 : 8
    });
    const prefix = zona.isSecret ? "⭐ " : "";
    marker.setTooltipContent(`<strong>${prefix}${zona.nome}</strong> · ${res.score}/100`);
  });

  if (selectedZoneId) {
    const zona = getAllZones().find((z) => z.id === selectedZoneId);
    if (zona) apriScheda(zona);
  }
}

function apriScheda(zona) {
  const meteo = getMeteoZona(zona);
  if (!meteo) return;

  const period = getActiveArchivePeriod();
  const refDate = currentMode === "live" ? new Date() : period.refDate;
  const res = calcolaIndice(zona, meteo, currentSpecies, refDate);

  document.getElementById("zone-name").textContent = zona.isSecret
    ? `⭐ ${zona.nome}`
    : `${zona.nome} (${zona.prov})`;

  const aspectLabel = zona.aspect && zona.aspect !== "Mista" ? ` · Exp. ${zona.aspect}` : "";
  document.getElementById("zone-meta").textContent =
    `~${zona.quota || "--"} m · ${zona.habitat}${aspectLabel} · Target: ${res.specieNome}`;

  const pill = document.getElementById("zone-score");
  pill.innerHTML = `${res.score}<small>/100</small>`;
  pill.style.background = res.color;

  const verdictEl = document.getElementById("zone-verdict");
  verdictEl.textContent = res.verdict;
  verdictEl.style.borderLeftColor = res.color;

  const forecastBox = document.getElementById("forecast-box");
  if (currentMode === "live" && res.forecast) {
    const f = res.forecast;
    let notaF = "tempo stabile";
    if (f.rainSum >= 20) notaF = "ottima pioggia in arrivo per la prossima settimana!";
    else if (f.rainSum >= 8) notaF = "qualche pioggia utile in vista";
    else if (f.maxWind >= 45) notaF = `attenzione a raffiche fino a ${f.maxWind} km/h`;
    else if (f.minTemp <= 1) notaF = `freddo in arrivo (min ${f.minTemp.toFixed(1)} °C)`;

    forecastBox.textContent = `🌦️ Prossimi 5 giorni: ${f.rainSum} mm previsti (${f.minTemp.toFixed(0)}°/${f.maxTemp.toFixed(0)} °C) — ${notaF}`;
    forecastBox.classList.remove("hidden");
  } else {
    forecastBox.classList.add("hidden");
  }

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

  const navBtn = document.getElementById("btn-navigate");
  navBtn.href = `https://www.google.com/maps/dir/?api=1&destination=${zona.lat},${zona.lon}`;

  if (zona.isSecret) {
    document.getElementById("zone-coords").textContent =
      `🔒 Fungaia privata (${zona.lat}, ${zona.lon}) · Salvata solo su questo telefono`;
    btnDeleteSpot.classList.remove("hidden");
  } else {
    const bicInfo = typeof res.arpaeBic === "number"
      ? ` · Bilancio idrico ARPAE: ${res.arpaeBic > 0 ? "+" : ""}${res.arpaeBic} mm`
      : "";
    const fonte = currentMode === "archive"
      ? `Archivio Open-Meteo ERA5 (${period.label})`
      : res.usaArpae
        ? `✅ ARPAE ERG5 (${arpaeData.updated_at}) + Open-Meteo`
        : "Open-Meteo (ARPAE in attesa)";
    document.getElementById("zone-coords").textContent =
      `Comune: ${zona.comuneArpae}${bicInfo} · Fonte: ${fonte}`;
    btnDeleteSpot.classList.add("hidden");
  }

  card.classList.remove("hidden");
}

btnLive.addEventListener("click", () => {
  currentMode = "live";
  btnLive.classList.add("active");
  btnArchive.classList.remove("active");
  archiveBar.classList.add("hidden");
  caricaMeteo("live");
});

btnArchive.addEventListener("click", () => {
  currentMode = "archive";
  btnArchive.classList.add("active");
  btnLive.classList.remove("active");
  archiveBar.classList.remove("hidden");
  caricaMeteo("archive");
});

archiveMonthSelect.addEventListener("change", (e) => {
  currentArchiveKey = e.target.value;
  caricaMeteo("archive");
});

speciesSelect.addEventListener("change", (e) => {
  currentSpecies = e.target.value;
  aggiornaInterfaccia();
});

caricaMeteo("live");
caricaArpae();