//  SEADED: saab kõiki aegu ja reegleid muuta
const CONFIG = {
  modes: {
    morning: { name: "Hommik", greenA: 40, greenB: 15, pedAuto: false, minGreen: 20 },
    day: { name: "Päev", greenA: 25, greenB: 20, pedAuto: true },
    evening: { name: "Õhtu",   greenA: 30, greenB: 25, pedAuto: true },
    night:   { name: "Öö" },
  },
  // Automaatse režiimi kellaajad (täistunnid). Ülejäänud aeg = öö.
  hours: { morning: [6, 10], day: [10, 16], evening: [16, 23], night: [23, 6] },
  yellow: 3,             // kollane (s)
  redYellow: 2,          // punane + kollane (s)
  pedGreen: 7,           // jalakäija roheline (s)
  pedBlink: 4,           // jalakäija vilkuv roheline (s)
  minGreenOnRequest: 12, // nupp lühendab teise grupi rohelist, aga mitte alla selle (s); režiimil võib olla oma minGreen
  heartbeatMs: 2000,     // kui tihti olekut Arduinole korratakse, kui 5s jooksul puuddu siis kollase peale
  // Millise autogrupi rohelisega KOOS jalakäija roheliseks läheb.
  // NB! Kontrolli kohapeal ja muuda vajadusel.
  peds: {
    J1: { group: "A", label: "Üle Vesivärava (põhja pool)" },
    J2: { group: "B", label: "Üle Gonsiori (lääne pool)" },
    J3: { group: "A", label: "Üle J. Vilmsi (lõuna pool)" },
  },
};

// Faasid ringis. A ja B ei ole kunagi korraga rohelised.
const PHASES = [
  { id: "A_GREEN", name: "A roheline",                    A: "G",  B: "R",  dur: m => m.greenA, group: "A" },
  { id: "A_TO_B",  name: "A kollane, B punane + kollane", A: "Y",  B: "RY", dur: () => CONFIG.yellow },
  { id: "B_GREEN", name: "B roheline",                    A: "R",  B: "G",  dur: m => m.greenB, group: "B" },
  { id: "B_TO_A",  name: "B kollane, A punane + kollane", A: "RY", B: "Y",  dur: () => CONFIG.yellow },
];
const RESTART_PHASE = 3; // pärast öörežiimi: A punane+kollane ja B kollane, siis A roheline

//  OLEK
const pedIds = Object.keys(CONFIG.peds);
const state = {
  manualMode: null,       // null = automaatne kella järgi
  mode: null,
  phaseIdx: RESTART_PHASE,
  phaseStart: Date.now(),
  phaseDur: CONFIG.yellow,
  requests: Object.fromEntries(pedIds.map(j => [j, false])), // nuppu vajutatud, ootab
  pedActive: Object.fromEntries(pedIds.map(j => [j, false])), // saab selles faasis rohelise
  pedStartMs: Object.fromEntries(pedIds.map(j => [j, 0])),    // millal jalakäija foori punane + kollane algas (Date.now())
};

function autoMode(date = new Date()) {
  const h = date.getHours();
  for (const mode of ["morning", "day", "evening"]) {
    const [start, end] = CONFIG.hours[mode];
    if (h >= start && h < end) return mode;
  }
  return "night";
}
const currentMode = () => state.manualMode || autoMode();
const elapsed = () => (Date.now() - state.phaseStart) / 1000;
const modeCfg = () => CONFIG.modes[state.mode];
// Jalakäija foor töötab sama loogikaga nagu autode foor:
// punane + kollane -> roheline -> vilkuv roheline -> kollane -> punane
const pedTotal = () => CONFIG.redYellow + CONFIG.pedGreen + CONFIG.pedBlink + CONFIG.yellow;

//  FAASIMASIN
function startPhase(idx) {
  state.phaseIdx = idx;
  state.phaseStart = Date.now();
  const ph = PHASES[idx];
  let dur = ph.dur(modeCfg());
  if (ph.group) {
    // Kui keegi vajutas nuppu alles üleminekufaasi ajal, alustab ta kohe (punane + kollane)
    for (const j of pedIds) {
      if (CONFIG.peds[j].group !== ph.group || !state.requests[j]) continue;
      if (state.pedActive[j] && state.pedStartMs[j] >= state.phaseStart - CONFIG.redYellow * 1000) continue;
      state.pedActive[j] = true;
      state.pedStartMs[j] = state.phaseStart;
      state.requests[j] = false;
    }
    // Roheline peab kestma vähemalt nii kaua, et jalakäija jõuab oma tsükli lõpuni
    dur = Math.max(dur, pedTotal() - CONFIG.redYellow + 1);
  } else {
    // Üleminekufaas: järgmise grupi jalakäijad lähevad esimesena.
    // Nende punane + kollane süttib koos autode punase + kollasega,
    // nii saavad jalakäijad ja autod rohelise samal hetkel.
    const next = PHASES[(idx + 1) % PHASES.length].group;
    for (const j of pedIds) {
      const go = CONFIG.peds[j].group === next && (modeCfg().pedAuto || state.requests[j]);
      state.pedActive[j] = go;
      if (go) {
        state.pedStartMs[j] = state.phaseStart + (dur - CONFIG.redYellow) * 1000;
        state.requests[j] = false;
      }
    }
  }
  state.phaseDur = dur;
  sendLights();
}

function changeMode(newMode) {
  const old = state.mode;
  state.mode = newMode;
  logLine("ev", `● režiim: ${CONFIG.modes[newMode].name}`);
  if (newMode === "night") {
    for (const j of pedIds) { state.requests[j] = false; state.pedActive[j] = false; }
    send(currentPacket());
  } else if (old === "night" || old === null) {
    startPhase(RESTART_PHASE);
  }
  // hommik <-> õhtu: uued ajad hakkavad kehtima järgmisest faasist
}

function tick() {
  const m = currentMode();
  if (m !== state.mode) changeMode(m);

  // Öörežiimis saadame Arduinole iga vilkumise muutuse (vaikselt, et logi ei täituks)
  if (state.mode === "night" && writer) {
    const p = currentPacket();
    if (JSON.stringify(p) !== JSON.stringify(lastPacket)) send(p, true);
  }

  if (state.mode !== "night") {
    const ph = PHASES[state.phaseIdx];
    // Kui keegi ootab teise grupi juures, lühendame praegust rohelist (kõigis režiimides)
    if (ph.group) {
      const otherWaiting = pedIds.some(j => state.requests[j] && CONFIG.peds[j].group !== ph.group);
      if (otherWaiting) {
        const minGreen = modeCfg().minGreen ?? CONFIG.minGreenOnRequest;
        let keep = Math.max(elapsed(), minGreen);
        // Ohutus: ei lõika ära jalakäijat, kes on just üle minemas
        for (const j of pedIds) {
          if (state.pedActive[j] && CONFIG.peds[j].group === ph.group)
            keep = Math.max(keep, (state.pedStartMs[j] - state.phaseStart) / 1000 + pedTotal() + 1);
        }
        state.phaseDur = Math.min(state.phaseDur, keep);
      }
    }
    if (elapsed() >= state.phaseDur) startPhase((state.phaseIdx + 1) % PHASES.length);
  }
  render();
}

// Jalakäija foori olek: R, RY (punane + kollane), G, GB (vilkuv roheline), Y (kollane) või OFF
function pedState(j) {
  if (state.mode === "night") return "OFF";
  if (!state.pedActive[j]) return "R";
  let t = (Date.now() - state.pedStartMs[j]) / 1000;
  if (t < 0) return "R";
  if ((t -= CONFIG.redYellow) < 0) return "RY";
  if (!PHASES[state.phaseIdx].group) return "RY";   // roheline alles siis, kui ka oma autode roheline on alanud
  if ((t -= CONFIG.pedGreen) < 0) return "G";
  if ((t -= CONFIG.pedBlink) < 0) return "GB";
  if ((t -= CONFIG.yellow) < 0) return "Y";
  return "R";
}

function pressButton(j) {
  if (state.mode === "night") { logLine("ev", `● ${j} nupp – öörežiimis nupp ei tööta`); return; }
  const s = pedState(j);
  if (s !== "R" || state.requests[j]) return;               // juba käib või ootab
  // Kui jalakäijaga paralleelsed autod on praegu rohelised ja aega jätkub, läheb jalakäija kohe roheliseks
  const ph = PHASES[state.phaseIdx];
  const need = pedTotal() + 1;
  if (ph.group === CONFIG.peds[j].group && state.phaseDur - elapsed() >= need) {
    state.pedActive[j] = true;
    state.pedStartMs[j] = Date.now();
    logLine("ev", `● ${j} nupp vajutatud → kohe roheline`);
    return;
  }
  state.requests[j] = true;
  logLine("ev", `● ${j} nupp vajutatud → OOTA`);
}

//  KUVAMINE
function setCar(el, s, blinkOn) {
  el.querySelector(".r").classList.toggle("on", s === "R" || s === "RY");
  el.querySelector(".y").classList.toggle("on", s === "Y" || s === "RY" || (s === "BLINK" && blinkOn));
  el.querySelector(".g").classList.toggle("on", s === "G");
}
function setPed(el, s, blinkOn) {
  el.querySelector(".r").classList.toggle("on", s === "R" || s === "RY");
  el.querySelector(".y").classList.toggle("on", s === "RY" || s === "Y");
  el.querySelector(".g").classList.toggle("on", s === "G" || (s === "GB" && blinkOn));
}

function render() {
  const now = new Date();
  const blinkOn = Math.floor(Date.now() / 500) % 2 === 0;
  const night = state.mode === "night";
  const ph = PHASES[state.phaseIdx];

  document.getElementById("clock").textContent = now.toLocaleTimeString("et-EE");
  document.getElementById("modeName").textContent =
    CONFIG.modes[state.mode].name + (state.manualMode ? " (käsitsi)" : " (kella järgi)");
  document.getElementById("phaseName").textContent = night ? "Kollane vilkur" : ph.name;
  document.getElementById("remaining").textContent =
    night ? "–" : Math.max(0, state.phaseDur - elapsed()).toFixed(1) + " s";

  const nightBlink = nightOn(); // sama rütm, mida saadetakse Arduinole
  setCar(document.getElementById("tl-A1"), night ? "BLINK" : ph.A, nightBlink);
  setCar(document.getElementById("tl-A2"), night ? "BLINK" : ph.A, nightBlink);
  setCar(document.getElementById("tl-B"),  night ? "BLINK" : ph.B, nightBlink);
  setCar(document.getElementById("tl-B2"), night ? "BLINK" : ph.B, nightBlink);

  // Liikumissuuna nooled: näha ainult rohelise ajal
  document.getElementById("flow-A").classList.toggle("show", !night && ph.A === "G");
  document.getElementById("flow-B").classList.toggle("show", !night && ph.B === "G");

  for (const j of pedIds) {
    const s = pedState(j);
    document.getElementById("flow-" + j).classList.toggle("show", s === "G" || s === "GB");
    setPed(document.getElementById("map-" + j), s, blinkOn);
    setPed(document.getElementById("big-" + j), s, blinkOn);
    document.getElementById("wait-" + j).classList.toggle("on", state.requests[j]);
    document.getElementById("btn-" + j).disabled = night;
  }

  renderTiming();

  const sel = state.manualMode || "auto";
  document.querySelectorAll("#modeButtons button").forEach(b =>
    b.classList.toggle("active", b.dataset.mode === sel));
}

//  FOORITSÜKLI KESTUS (veebist)
let timingShownFor = null; // mis režiimi ajad on väljadel (et ei kirjutaks üle, kui kasutaja trükib)
const cycleLen = m => m.greenA + m.greenB + 2 * CONFIG.yellow;

function renderTiming() {
  const night = state.mode === "night";
  const inA = document.getElementById("inGreenA"), inB = document.getElementById("inGreenB");
  inA.disabled = inB.disabled = document.getElementById("applyTiming").disabled = night;
  if (timingShownFor !== state.mode) {
    timingShownFor = state.mode;
    inA.value = night ? "" : modeCfg().greenA;
    inB.value = night ? "" : modeCfg().greenB;
  }
  document.getElementById("cycleLen").textContent = night ? "kollane vilkur" : cycleLen(modeCfg()) + " s";
}

function applyTiming() {
  if (state.mode === "night") return;
  const read = id => {
    const v = Math.round(Number(document.getElementById(id).value));
    return Math.min(120, Math.max(15, Number.isFinite(v) ? v : 15));
  };
  const m = modeCfg();
  m.greenA = read("inGreenA");
  m.greenB = read("inGreenB");
  document.getElementById("inGreenA").value = m.greenA;
  document.getElementById("inGreenB").value = m.greenB;
  logLine("ev", `● ${m.name}: A roheline ${m.greenA} s, B roheline ${m.greenB} s, tsükkel ${cycleLen(m)} s`);

  // Kui praegu põleb roheline, kehtib uus aeg kohe (aga ei lõika ära üle minevat jalakäijat)
  const ph = PHASES[state.phaseIdx];
  if (ph.group) {
    let dur = Math.max(ph.dur(m), elapsed());
    for (const j of pedIds) {
      if (state.pedActive[j] && CONFIG.peds[j].group === ph.group)
        dur = Math.max(dur, (state.pedStartMs[j] - state.phaseStart) / 1000 + pedTotal() + 1);
    }
    state.phaseDur = dur;
  }
}

function buildPedPanel() {
  const box = document.getElementById("peds");
  for (const j of pedIds) {
    const p = CONFIG.peds[j];
    const row = document.createElement("div");
    row.className = "ped";
    row.innerHTML = `
      <div class="big" id="big-${j}"><div class="lamp r"><svg class="ico"><use href="#ico-seis"/></svg></div><div class="lamp y"></div><div class="lamp g"><svg class="ico"><use href="#ico-kond"/></svg></div></div>
      <div class="info"><b>${j}</b> · ${p.label}<br>roheline koos grupiga ${p.group}
        <span class="wait" id="wait-${j}">OOTA</span></div>
      <button id="btn-${j}">Nupp</button>`;
    box.appendChild(row);
    row.querySelector("button").addEventListener("click", () => pressButton(j));
  }
}

//  LOGI
function logLine(cls, text) {
  const log = document.getElementById("log");
  const line = document.createElement("div");
  line.className = cls;
  line.textContent = `${new Date().toLocaleTimeString("et-EE")}  ${text}`;
  log.appendChild(line);
  while (log.children.length > 300) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
}

//  WEB SERIAL (Arduino ühendus)
let port = null, writer = null, reader = null, writeDone = null, readDone = null;
let lastPacket = null;

// Öörežiimis vilgutab veebileht ise: sama kell nagu ekraanil, nii on füüsiline foor sünkroonis
const nightOn = () => Math.floor(Date.now() / 1000) % 2 === 0;

function currentPacket() {
  if (state.mode === "night") return nightOn() ? { A: "Y", B: "Y" } : { A: "OFF", B: "OFF" };
  const ph = PHASES[state.phaseIdx];
  return { A: ph.A, B: ph.B };
}

function send(obj, quiet = false) {
  const line = JSON.stringify(obj);
  lastPacket = obj;
  if (!quiet) logLine("out", `→ ${line}`);
  if (writer) writer.write(line + "\n").catch(err => logLine("err", "Saatmise viga: " + err.message));
}
function sendLights() { send(currentPacket()); }

async function connect() {
  if (!("serial" in navigator)) {
    logLine("err", "See brauser ei toeta Web Seriali. Kasuta Chrome'i või Edge'i.");
    return;
  }
  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    const enc = new TextEncoderStream();
    writeDone = enc.readable.pipeTo(port.writable);
    writer = enc.writable.getWriter();
    const dec = new TextDecoderStream();
    readDone = port.readable.pipeTo(dec.writable);
    reader = dec.readable.getReader();
    setConn(true);
    logLine("ev", "● Arduino ühendatud");
    readLoop();
    // Arduino teeb ühendamisel restardi – ootame natuke ja saadame oleku
    setTimeout(() => send(currentPacket()), 2000);
  } catch (err) {
    logLine("err", "Ühendamine ebaõnnestus: " + err.message);
    await disconnect();
  }
}

async function readLoop() {
  let buf = "";
  try {
    while (reader) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (line) logLine(line.includes("err") || line.includes("warn") ? "err" : "in", `← ${line}`);
      }
    }
  } catch (err) {
    logLine("err", "Lugemise viga: " + err.message);
  }
  await disconnect();
}

async function disconnect() {
  const p = port;
  if (!p) return;
  port = null;
  try { if (reader) { await reader.cancel(); reader = null; } } catch {}
  try { if (readDone) await readDone.catch(() => {}); } catch {}
  try { if (writer) { await writer.close(); writer = null; } } catch {}
  try { if (writeDone) await writeDone.catch(() => {}); } catch {}
  try { await p.close(); } catch {}
  reader = writer = null;
  setConn(false);
  logLine("ev", "● Arduino lahti ühendatud");
}

function setConn(ok) {
  document.getElementById("connDot").classList.toggle("ok", ok);
  document.getElementById("connText").textContent = ok ? "Ühendatud" : "Ühendamata (simulatsioon töötab ka ilma)";
  document.getElementById("connectBtn").textContent = ok ? "Katkesta ühendus" : "Ühenda Arduino";
}

//  KÄIVITAMINE
buildPedPanel();
document.getElementById("applyTiming").addEventListener("click", applyTiming);
document.getElementById("connectBtn").addEventListener("click", () => port ? disconnect() : connect());
document.querySelectorAll("#modeButtons button").forEach(b =>
  b.addEventListener("click", () => {
    state.manualMode = b.dataset.mode === "auto" ? null : b.dataset.mode;
  }));
// Kordame olekut regulaarselt, et Arduino teaks, et veebileht töötab (muidu läheb kollasele vilkurile)
setInterval(() => { if (writer && lastPacket) send(currentPacket(), true); }, CONFIG.heartbeatMs);
setInterval(tick, 100);
tick();
