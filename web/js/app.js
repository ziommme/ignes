// Ignis Head Unit Web Preview (v1.9.5 · app.ignis.launcher)
// Built from extracted assets & decoded static metadata from Ignis-REA.

(() => {
  const STORAGE_KEY = "ignis_web_preview_v1";

  const THEMES = [
    { id: "classic", name: "Classic",    hex: "#0A84FF", desc: "Classic, the original look" },
    { id: "ember",   name: "Ember",      hex: "#FF6A2B", desc: "Warm cockpit glow" },
    { id: "red",     name: "Racing red", hex: "#FF3B30", desc: "Motorsport instrument red" },
    { id: "amber",   name: "Amber",      hex: "#FFB020", desc: "Classic halogen dial warmth" },
    { id: "ice",     name: "Ice blue",   hex: "#4FC8FF", desc: "Crisp arctic horizon" },
    { id: "green",   name: "Green",      hex: "#3DDC84", desc: "Night-vision emerald" },
    { id: "violet",  name: "Violet",     hex: "#A57BFF", desc: "Ambient cabin purple" },
  ];

  const WIDGET_DEFS = {
    drive:     { label: "DRIVE TIME", unit: "",     icon: "ic_clock",    desc: "Time moving on this trip" },
    date:      { label: "DATE",       unit: "",     icon: "ic_calendar", desc: "Day and month" },
    outside:   { label: "OUTSIDE",    unit: "°C",   icon: "ic_temp",     desc: "Outside (weather)" },
    gps_speed: { label: "KM/H · GPS", unit: "km/h", icon: "ic_gauge",    desc: "Speed (GPS)" },
    speed:     { label: "KM/H",       unit: "km/h", icon: "ic_gauge",    desc: "Live car speed (OBD)" },
    rpm:       { label: "RPM",        unit: "",     icon: "ic_gauge",    desc: "Engine RPM (OBD)" },
    coolant:   { label: "COOLANT",    unit: "°C",   icon: "ic_temp",     desc: "Coolant temperature" },
    volts:     { label: "BATTERY",    unit: "V",    icon: "ic_battery",  desc: "Battery voltage" },
    fuel:      { label: "FUEL",       unit: "%",    icon: "ic_fuel",     desc: "Fuel level" },
    throttle:  { label: "THROTTLE",   unit: "%",    icon: "ic_engine",   desc: "Throttle position" },
    load:      { label: "ENGINE LOAD",unit: "%",    icon: "ic_engine",   desc: "Calculated load" },
    oil:       { label: "OIL TEMP",   unit: "°C",   icon: "ic_temp",     desc: "Engine oil temperature" },
    afr:       { label: "AIR-FUEL",   unit: ":1",   icon: "ic_engine",   desc: "Air-fuel ratio" },
    intake:    { label: "INTAKE AIR", unit: "°C",   icon: "ic_temp",     desc: "Intake air temp" },
    timing:    { label: "TIMING",     unit: "°",    icon: "ic_gauge",    desc: "Ignition timing" },
    boost:     { label: "BOOST",      unit: "bar",  icon: "ic_gauge",    desc: "Intake boost pressure" },
  };

  const GAUGE_INFO = {
    coolant:  "Coolant: how hot the engine is. Most cars settle between 80 and 105°C once warm.",
    volts:    "Battery: about 12.6 V with the engine off, and usually 13.5 to 14.8 V while it charges.",
    afr:      "Air-fuel ratio, on petrol's scale: around 14.7 when cruising, lower (richer) at full throttle.",
    stft:     "Fuel trim now: how much fuel the engine adds or takes away at this moment. Around zero is good.",
    ltft:     "Learned trim: the lasting correction. Within 10% is normal. Well above means lean, well below means rich.",
    timing:   "Ignition timing: how early the spark fires, in degrees before the piston reaches the top.",
    throttle: "Throttle: how far the throttle is open. Many cars show 10 to 20% with your foot off the pedal.",
    intake:   "Intake air: how warm the air going into the engine is. Cooler air gives more power.",
    map:      "Intake pressure: about 30 kPa at idle and close to 100 kPa at full throttle. Higher means boost.",
    maf:      "Airflow: how much air the engine breathes in each second. It rises with rpm and throttle.",
    load:     "Engine load: how hard the engine works, compared with the most it could do at this speed.",
    oil:      "Oil temperature: let it reach about 80°C before driving hard.",
    fuel:     "Fuel level, as the car reports it. It can differ a little from the needle.",
    boost:    "Boost: how far the turbo pushes intake pressure above outside air.",
  };

  const DEMO_TRACKS = [
    { title: "Midnight Expressway", artist: "Ignes Night Drive · Synth Demo", dur: 224, bpm: 104 },
    { title: "Margalla After Dark", artist: "Islamabad Ambient Session",      dur: 198, bpm: 96 },
    { title: "Neon Overpass",       artist: "Cabin Acoustics · Live FFT",     dur: 246, bpm: 116 },
  ];

  const SAMPLE_DTCS = [
    { code: "P0300", sev: "Get it checked soon", desc: "Engine is misfiring", hint: "Random/multiple cylinder misfire detected. Check spark plugs, coils, or fuel pressure." },
    { code: "P0171", sev: "Not urgent", desc: "System too lean (Bank 1)", hint: "Something in how the engine mixes fuel and air. Often an intake vacuum leak or dirty MAF sensor." },
  ];

  const SCREEN_STRIP = [
    { id: "home",     label: "Home" },
    { id: "music",    label: "Music" },
    { id: "sport",    label: "Sport" },
    { id: "engine",   label: "Engine" },
    { id: "library",  label: "Car Library" },
    { id: "rims",     label: "Wheels" },
    { id: "plate",    label: "Plate" },
    { id: "theme",    label: "Theme" },
    { id: "welcome",  label: "Welcome" },
    { id: "logo",     label: "Logo" },
    { id: "widgets",  label: "Widgets" },
    { id: "apps",     label: "Apps" },
    { id: "settings", label: "Settings" },
  ];

  const DEFAULT_STATE = {
    theme: "classic",
    ownerName: "Ali",
    carId: "civic_reborn",
    carName: "Honda Civic Reborn",
    carSub: "1.8 i-VTEC · 2010",
    paintHex: "",
    rimStyle: "six",
    rimRgb: "45484D",
    plateStyle: "islamabad",
    plateText: "ICT 2026",
    headlights: true,
    uiSize: "standard",
    widgets: ["outside", "coolant", "volts", "drive"],
    welcomeKind: "voice",
    welcomeChime: "rise",
    welcomeBrand: "honda",
    welcomeName: "ali",
    welcomeChimeUnder: true,
    introLogo: "auto",
    shiftRpm: 6200,
    warnHot: 105,
    sportGoal: 100,
    bestRuns: { 60: 3.9, 80: 5.8, 100: 8.4 },
    demoDrive: true,
  };

  let meta = null;
  let state = loadState();
  let currentScreen = "home";
  let engineTab = "gauges";
  let engineSelectedKey = null;
  let dtcs = [];
  let libMakeFilter = "All";
  let widgetActiveSlot = 0;
  let trackIdx = 0;
  let isPlaying = false;
  let trackPos = 74;
  let bootTimer = null;
  let mapRaf = null;
  let sportRun = { state: "idle", startMs: 0, elapsed: 0, topRpm: 0, result: null };
  let toastTimer = null;

  // Live simulated vehicle telemetry
  const tel = {
    speed: 62,
    rpm: 2350,
    coolant: 89,
    volts: 14.1,
    fuel: 68,
    throttle: 24,
    load: 36,
    oil: 92,
    afr: 14.7,
    stft: 0.8,
    ltft: 2.3,
    intake: 31,
    timing: 18,
    map: 48,
    maf: 11.4,
    boost: 0.0,
    outside: 24,
    driveSec: 1460,
    tripKm: 14.8,
    phase: 0,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } catch {}
    return { ...DEFAULT_STATE };
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  const $ = (id) => document.getElementById(id);

  function iconSvg(name, cls = "icon-svg") {
    const ic = meta?.icons?.[name];
    if (!ic) return "";
    return `<svg class="${cls}" viewBox="${ic.viewBox}" aria-hidden="true">${ic.body}</svg>`;
  }

  function getCar(id = state.carId) {
    return meta.cars.find((c) => c.id === id) || meta.cars[0];
  }

  function getBrandLogoSlug(car) {
    if (state.introLogo && state.introLogo !== "auto" && state.introLogo !== "initial") {
      return state.introLogo;
    }
    const mk = (car?.make || "").toLowerCase().replace(/[^a-z]/g, "");
    if (meta.logos.includes(mk)) return mk;
    return null;
  }

  function showToast(msg) {
    const el = $("ignisToast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function applyThemeAndUi() {
    const vp = $("unitViewport");
    vp.dataset.theme = state.theme;
    vp.dataset.ui = state.uiSize;
    $("lightsState").textContent = state.headlights ? "ON" : "OFF";
    $("driveState").textContent = state.demoDrive ? "DEMO" : "PARK";
  }

  function timeGreeting() {
    const h = new Date().getHours();
    if (h < 12) return "GOOD MORNING";
    if (h < 17) return "GOOD AFTERNOON";
    return "GOOD EVENING";
  }

  function fmtClock() {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  }

  function fmtDate() {
    const d = new Date();
    return d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  }

  function fmtDrive(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
  }

  function fmtTimeMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function widgetValue(key) {
    switch (key) {
      case "drive":     return [fmtDrive(tel.driveSec), ""];
      case "date":      return [new Date().toLocaleDateString([], { weekday: "short", day: "numeric" }), ""];
      case "outside":   return [Math.round(tel.outside), "°C"];
      case "gps_speed":
      case "speed":     return [Math.round(tel.speed), "km/h"];
      case "rpm":       return [Math.round(tel.rpm), ""];
      case "coolant":   return [Math.round(tel.coolant), "°C"];
      case "volts":     return [tel.volts.toFixed(1), "V"];
      case "fuel":      return [Math.round(tel.fuel), "%"];
      case "throttle":  return [Math.round(tel.throttle), "%"];
      case "load":      return [Math.round(tel.load), "%"];
      case "oil":       return [Math.round(tel.oil), "°C"];
      case "afr":       return [tel.afr.toFixed(1), ":1"];
      case "intake":    return [Math.round(tel.intake), "°C"];
      case "timing":    return [Math.round(tel.timing), "°"];
      case "boost":     return [tel.boost.toFixed(2), "bar"];
      default:          return ["—", ""];
    }
  }

  function carRenderOpts(extra = {}) {
    return {
      paintHex: state.paintHex,
      rimStyle: state.rimStyle,
      rimRgb: state.rimRgb,
      plateStyle: state.plateStyle,
      plateText: state.plateText,
      headlights: state.headlights,
      ...extra,
    };
  }

  function updateShiftBar() {
    const bar = $("shiftBar");
    const active = currentScreen === "sport" || currentScreen === "engine";
    bar.classList.toggle("active", active);
    if (!active) return;
    if (!bar.children.length) {
      bar.innerHTML = Array.from({ length: 12 }, (_, i) => {
        const cls = i < 5 ? "g" : i < 9 ? "a" : "r";
        return `<div class="shift-seg ${cls}"></div>`;
      }).join("");
    }
    const startRpm = state.shiftRpm - 2600;
    const ratio = Math.max(0, Math.min(1, (tel.rpm - startRpm) / 2600));
    const lit = Math.round(ratio * 12);
    [...bar.children].forEach((seg, i) => seg.classList.toggle("on", i < lit));
  }

  // ============ NAVIGATION & STRIP ============
  function renderStrip() {
    $("screenStrip").innerHTML = SCREEN_STRIP.map((s) =>
      `<button class="strip-btn ${currentScreen === s.id ? "active" : ""}" data-nav="${s.id}">${s.label}</button>`
    ).join("");
    $("screenStrip").querySelectorAll("[data-nav]").forEach((btn) => {
      btn.onclick = () => navigate(btn.dataset.nav);
    });
  }

  function navigate(screen) {
    if (currentScreen === "music" && screen !== "music") IgnisVisualizer.stop();
    if (currentScreen === "home" && screen !== "home" && mapRaf) {
      cancelAnimationFrame(mapRaf); mapRaf = null;
    }
    currentScreen = screen;
    renderStrip();
    updateShiftBar();
    renderScreen();
  }

  function renderScreen() {
    const root = $("screenRoot");
    switch (currentScreen) {
      case "home":     return renderHome(root);
      case "music":    return renderMusic(root);
      case "sport":    return renderSport(root);
      case "engine":   return renderEngine(root);
      case "library":  return renderLibrary(root);
      case "rims":     return renderRims(root);
      case "plate":    return renderPlate(root);
      case "theme":    return renderTheme(root);
      case "welcome":  return renderWelcome(root);
      case "logo":     return renderLogo(root);
      case "widgets":  return renderWidgets(root);
      case "apps":     return renderApps(root);
      case "settings": return renderSettings(root);
      default:         return renderHome(root);
    }
  }

  function subHeader(title, subtitle, rightHtml = "") {
    return `
      <header class="sub-header">
        <div class="sub-head-left">
          <button class="back-btn" id="btnBack">${iconSvg("ic_back")} Home</button>
          <div class="sub-title-wrap">
            <div class="sub-title">${title}</div>
            ${subtitle ? `<div class="sub-subtitle">${subtitle}</div>` : ""}
          </div>
        </div>
        <div>${rightHtml}</div>
      </header>
    `;
  }

  function bindBack(to = "home") {
    const b = $("btnBack");
    if (b) b.onclick = () => navigate(to);
  }

  // ============ SCREEN: HOME ============
  function renderHome(root) {
    const car = getCar();
    const logoSlug = state.introLogo === "initial" ? null : getBrandLogoSlug(car);
    const track = DEMO_TRACKS[trackIdx];
    const badgeHtml = logoSlug
      ? `<img src="assets/logos/${logoSlug}.webp" alt="${car.make}" />`
      : `<span class="home-brand-initial">${(state.ownerName || "I")[0].toUpperCase()}</span>`;

    root.innerHTML = `
      <div class="home-screen">
        <header class="home-top">
          <div class="home-id">
            <div class="home-brand-badge" id="homeLogoBtn" title="Change start-up logo">${badgeHtml}</div>
            <div class="home-title-stack">
              <div class="home-greet" id="homeGreet">${timeGreeting()} · ${state.ownerName.toUpperCase()}</div>
              <div class="home-car-row">
                <span class="home-car-name">${state.carName}</span>
                <span class="home-car-sub">${state.carSub}</span>
              </div>
            </div>
          </div>
          <div class="home-status-right">
            <div class="status-pills">
              <span class="radio-icon" title="Wi-Fi connected">${iconSvg("ic_wifi")}</span>
              <span class="radio-icon" title="Bluetooth connected">${iconSvg("ic_bt")}</span>
              <span class="obd-pill">OBD LIVE</span>
            </div>
            <div class="clock-box">
              <div class="clock-time tnum" id="homeClock">${fmtClock()}</div>
              <div class="clock-date" id="homeDate">${fmtDate()}</div>
            </div>
          </div>
        </header>

        <section class="home-hero-col">
          <div class="car-stage" id="homeCarStage" title="Tap to open Car Library">
            <div class="car-quick-tags">
              <button class="quick-chip" id="chipPaint">Paint</button>
              <button class="quick-chip" id="chipRims">Wheels</button>
              <button class="quick-chip" id="chipPlate">Plate</button>
            </div>
            <div class="car-mode-pills">
              <button class="mode-pill sport" id="pillSport">${iconSvg("ic_gauge")} SPORT</button>
              <button class="mode-pill engine" id="pillEngine">${iconSvg("ic_engine")} ENGINE</button>
            </div>
            <canvas class="car-stage-canvas" id="homeCarCanvas" width="1200" height="710"></canvas>
          </div>
          <div class="widget-grid" id="homeWidgets">
            ${state.widgets.map((k, idx) => {
              const def = WIDGET_DEFS[k] || WIDGET_DEFS.drive;
              const [val, unit] = widgetValue(k);
              return `
                <button class="w-tile" data-wslot="${idx}" title="Click to customize tile">
                  <div class="w-tile-head">${iconSvg(def.icon)}<span>${def.label}</span></div>
                  <div class="w-tile-val tnum" data-wval="${k}">${val}<span class="w-tile-unit">${unit}</span></div>
                </button>`;
            }).join("")}
          </div>
        </section>

        <aside class="home-right-col">
          <div class="map-card" id="homeMapCard" title="CarPlay Maps · DiPlay">
            <canvas class="map-canvas" id="homeMapCanvas"></canvas>
            <div class="map-overlay-top">
              <span class="map-badge">${iconSvg("ic_nav")} CarPlay Maps</span>
              <span class="map-badge tnum" id="mapSpeedBadge">${Math.round(tel.speed)} km/h</span>
            </div>
            <div class="map-overlay-bot">
              <div class="map-nav-prompt">
                <div class="map-nav-dist tnum">650 m · Margalla Rd</div>
                <div class="map-nav-road">Keep right toward F-6</div>
              </div>
              <span class="map-osm">© OpenStreetMap</span>
            </div>
          </div>

          <div class="player-card glass-card" id="homePlayerCard">
            <div class="player-head">
              <div class="player-art">${iconSvg("ic_music")}</div>
              <div class="player-meta">
                <div class="player-kicker" id="homePlayerKicker">${isPlaying ? "PLAYING" : "BLUETOOTH AUDIO"}</div>
                <div class="player-title" id="homeTrackTitle">${track.title}</div>
                <div class="player-artist" id="homeTrackArtist">${track.artist}</div>
              </div>
              <span class="player-open-hint">Waves</span>
            </div>
            <div class="player-progress">
              <div class="progress-track"><div class="progress-fill" id="homeProgFill" style="width:${(trackPos / track.dur) * 100}%"></div></div>
              <div class="progress-times tnum"><span id="homeProgCur">${fmtTimeMMSS(trackPos)}</span><span>${fmtTimeMMSS(track.dur)}</span></div>
            </div>
            <div class="player-controls">
              <div class="ctrl-group">
                <button class="ctrl-btn" id="btnPrev" title="Previous">${iconSvg("ic_prev")}</button>
                <button class="ctrl-btn play" id="btnPlay" title="Play or pause">${iconSvg(isPlaying ? "ic_pause" : "ic_play")}</button>
                <button class="ctrl-btn" id="btnNext" title="Next">${iconSvg("ic_next")}</button>
              </div>
              <div class="vol-group">
                <span class="ctrl-btn" style="width:28px;height:28px" id="btnVolDown">${iconSvg("ic_vol_low")}</span>
                <div class="vol-bar"><div class="vol-fill" id="volFill" style="width:${IgnisAudio.getVolume() * 100}%"></div></div>
                <span class="ctrl-btn" style="width:28px;height:28px" id="btnVolUp">${iconSvg("ic_vol_high")}</span>
              </div>
            </div>
          </div>
        </aside>

        <nav class="home-dock">
          <div class="dock-left">
            <button class="dock-btn active" data-dock="home">${iconSvg("ic_home")} Home</button>
            <button class="dock-btn" data-dock="apps">${iconSvg("ic_apps")} Apps</button>
            <button class="dock-btn" data-dock="nav">${iconSvg("ic_nav")} Navigation</button>
            <button class="dock-btn" data-dock="music">${iconSvg("ic_music")} Music</button>
            <button class="dock-btn" data-dock="phone">${iconSvg("ic_phone")} Phone</button>
          </div>
          <div class="dock-right">
            <button class="dock-btn settings-btn" data-dock="theme">Theme</button>
            <button class="dock-btn settings-btn" data-dock="settings">${iconSvg("ic_settings")} Settings</button>
          </div>
        </nav>
      </div>
    `;

    // Render hero car on canvas
    IgnisRenderer.renderCar($("homeCarCanvas"), car, carRenderOpts());

    // Bindings
    $("homeLogoBtn").onclick = () => navigate("logo");
    $("homeCarStage").onclick = (e) => {
      if (e.target.closest("button")) return;
      navigate("library");
    };
    $("chipPaint").onclick = (e) => { e.stopPropagation(); navigate("library"); };
    $("chipRims").onclick = (e) => { e.stopPropagation(); navigate("rims"); };
    $("chipPlate").onclick = (e) => { e.stopPropagation(); navigate("plate"); };
    $("pillSport").onclick = (e) => { e.stopPropagation(); navigate("sport"); };
    $("pillEngine").onclick = (e) => { e.stopPropagation(); navigate("engine"); };

    root.querySelectorAll("[data-wslot]").forEach((el) => {
      el.onclick = () => {
        widgetActiveSlot = parseInt(el.dataset.wslot, 10);
        navigate("widgets");
      };
    });

    $("homeMapCard").onclick = () => showToast("Opening CarPlay Maps (DiPlay)...");
    $("homePlayerCard").onclick = (e) => {
      if (e.target.closest(".ctrl-btn")) return;
      navigate("music");
    };
    $("btnPlay").onclick = (e) => { e.stopPropagation(); togglePlay(); };
    $("btnPrev").onclick = (e) => { e.stopPropagation(); changeTrack(-1); };
    $("btnNext").onclick = (e) => { e.stopPropagation(); changeTrack(1); };
    $("btnVolDown").onclick = (e) => { e.stopPropagation(); adjustVol(-0.12); };
    $("btnVolUp").onclick = (e) => { e.stopPropagation(); adjustVol(0.12); };

    root.querySelectorAll("[data-dock]").forEach((btn) => {
      btn.onclick = () => {
        const d = btn.dataset.dock;
        if (d === "nav") showToast("Navigation · Tap Map card to launch DiPlay CarPlay");
        else if (d === "phone") showToast("Bluetooth Phone · Ready for hands-free calls");
        else navigate(d);
      };
    });

    startMapLoop($("homeMapCanvas"));
  }

  function startMapLoop(canvas) {
    if (mapRaf) cancelAnimationFrame(mapRaf);
    let t = 0;
    function draw() {
      if (currentScreen !== "home" || !document.body.contains(canvas)) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.clientWidth || 380;
      const ch = canvas.clientHeight || 220;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Dark-mode OpenStreetMap style grid (Ld3)
      ctx.fillStyle = "#0e1118";
      ctx.fillRect(0, 0, cw, ch);

      // Subtle park blocks
      ctx.fillStyle = "#111817";
      ctx.fillRect(cw * 0.04, ch * 0.06, cw * 0.24, ch * 0.34);
      ctx.fillRect(cw * 0.68, ch * 0.56, cw * 0.28, ch * 0.36);

      // Secondary grid streets
      const scroll = state.demoDrive ? (t * 14) % 42 : 0;
      ctx.strokeStyle = "rgba(255,255,255,0.055)";
      ctx.lineWidth = 1.5;
      for (let x = -20; x < cw + 40; x += 42) {
        ctx.beginPath(); ctx.moveTo(x - scroll * 0.4, 0); ctx.lineTo(x - scroll * 0.4 + 28, ch); ctx.stroke();
      }
      for (let y = -20; y < ch + 40; y += 36) {
        ctx.beginPath(); ctx.moveTo(0, y + scroll * 0.85); ctx.lineTo(cw, y + scroll * 0.85 - 12); ctx.stroke();
      }

      // Main arterial roads
      ctx.strokeStyle = "#1e2430";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, ch * 0.68);
      ctx.quadraticCurveTo(cw * 0.46, ch * 0.48, cw, ch * 0.16);
      ctx.stroke();

      // Active navigation route ribbon
      const accent = getComputedStyle($("unitViewport")).getPropertyValue("--accent").trim() || "#0a84ff";
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(cw * 0.5, ch * 0.66);
      ctx.quadraticCurveTo(cw * 0.56, ch * 0.42, cw * 0.84, ch * 0.14);
      ctx.stroke();
      ctx.restore();

      // Ego vehicle chevron arrow
      const px = cw * 0.5, py = ch * 0.66;
      const pulse = 1 + Math.sin(t * 3.5) * 0.14;
      ctx.fillStyle = "rgba(10, 132, 255, 0.2)";
      ctx.beginPath(); ctx.arc(px, py, 16 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(0.42);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6.5, 6); ctx.lineTo(0, 3); ctx.lineTo(-6.5, 6); ctx.closePath(); ctx.fill();
      ctx.restore();

      t += state.demoDrive ? 0.025 : 0;
      mapRaf = requestAnimationFrame(draw);
    }
    mapRaf = requestAnimationFrame(draw);
  }

  // ============ SCREEN: MUSIC (MusicActivity + Lj5 visualizer) ============
  function renderMusic(root) {
    const track = DEMO_TRACKS[trackIdx];
    root.innerHTML = `
      <div class="music-screen">
        <canvas class="music-canvas" id="musicVisCanvas"></canvas>
        <div class="music-ui">
          <div class="sub-header">
            <div class="sub-head-left">
              <button class="back-btn" id="btnBack">${iconSvg("ic_back")} Home</button>
              <div class="sub-title-wrap">
                <div class="sub-title">Music</div>
                <div class="sub-subtitle">Iridescent wave visualizer · Ignes Audio</div>
              </div>
            </div>
            <button class="pill-btn" id="btnMusicTheme">${isPlaying ? "Pause Audio" : "Play Ambient Demo"}</button>
          </div>

          <div class="music-footer">
            <div class="music-now">
              <div class="music-now-kicker" id="musKicker">${isPlaying ? "NOW PLAYING · SYNTH DEMO" : "PAUSED · TAP PLAY"}</div>
              <div class="music-now-title" id="musTitle">${track.title}</div>
              <div class="music-now-artist" id="musArtist">${track.artist}</div>
              <div class="progress-track" style="margin-top:10px; max-width:440px;">
                <div class="progress-fill" id="musProgFill" style="width:${(trackPos / track.dur) * 100}%"></div>
              </div>
            </div>
            <div class="music-transport">
              <button class="ctrl-btn" id="musPrev">${iconSvg("ic_prev")}</button>
              <button class="ctrl-btn play" style="width:52px;height:52px" id="musPlay">${iconSvg(isPlaying ? "ic_pause" : "ic_play")}</button>
              <button class="ctrl-btn" id="musNext">${iconSvg("ic_next")}</button>
            </div>
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("musPlay").onclick = togglePlay;
    $("btnMusicTheme").onclick = togglePlay;
    $("musPrev").onclick = () => changeTrack(-1);
    $("musNext").onclick = () => changeTrack(1);

    IgnisVisualizer.start($("musicVisCanvas"), (t) => IgnisAudio.getMusicEnergy(t, isPlaying));
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    if (isPlaying) {
      IgnisAudio.startMusicDemo(DEMO_TRACKS[trackIdx].bpm);
      showToast(`Playing: ${DEMO_TRACKS[trackIdx].title}`);
    } else {
      IgnisAudio.stopMusicDemo();
    }
    syncPlayerUi();
  }

  function changeTrack(dir) {
    trackIdx = (trackIdx + dir + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    trackPos = 0;
    if (isPlaying) IgnisAudio.startMusicDemo(DEMO_TRACKS[trackIdx].bpm);
    syncPlayerUi();
  }

  function adjustVol(delta) {
    IgnisAudio.setVolume(IgnisAudio.getVolume() + delta);
    const vf = $("volFill");
    if (vf) vf.style.width = `${Math.round(IgnisAudio.getVolume() * 100)}%`;
  }

  function syncPlayerUi() {
    const t = DEMO_TRACKS[trackIdx];
    const pct = `${Math.min(100, (trackPos / t.dur) * 100)}%`;
    if ($("btnPlay")) $("btnPlay").innerHTML = iconSvg(isPlaying ? "ic_pause" : "ic_play");
    if ($("musPlay")) $("musPlay").innerHTML = iconSvg(isPlaying ? "ic_pause" : "ic_play");
    if ($("homePlayerKicker")) $("homePlayerKicker").textContent = isPlaying ? "PLAYING" : "BLUETOOTH AUDIO";
    if ($("musKicker")) $("musKicker").textContent = isPlaying ? "NOW PLAYING · SYNTH DEMO" : "PAUSED · TAP PLAY";
    if ($("homeTrackTitle")) $("homeTrackTitle").textContent = t.title;
    if ($("homeTrackArtist")) $("homeTrackArtist").textContent = t.artist;
    if ($("musTitle")) $("musTitle").textContent = t.title;
    if ($("musArtist")) $("musArtist").textContent = t.artist;
    if ($("homeProgFill")) $("homeProgFill").style.width = pct;
    if ($("musProgFill")) $("musProgFill").style.width = pct;
    if ($("homeProgCur")) $("homeProgCur").textContent = fmtTimeMMSS(trackPos);
    if ($("btnMusicTheme")) $("btnMusicTheme").textContent = isPlaying ? "Pause Audio" : "Play Ambient Demo";
  }

  // ============ SCREEN: SPORT (SportActivity + Lt4) ============
  function renderSport(root) {
    const best = state.bestRuns[state.sportGoal];
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("SPORT", "Track & closed-road timer", `<div class="seg-tabs">${[60, 80, 100].map((g) => `<button class="seg-tab ${state.sportGoal === g ? "active" : ""}" data-goal="${g}">0–${g}</button>`).join("")}</div>`)}
        <div class="sub-body">
          <div class="sport-grid">
            <div class="sport-gauge-wrap">
              <canvas class="sport-tach" id="sportTachCanvas" width="460" height="360"></canvas>
            </div>
            <div class="sport-side">
              <div class="sport-timer-card glass-card">
                <div style="font-size:10px;letter-spacing:0.16em;color:var(--muted)">0–${state.sportGoal} KM/H TIMER</div>
                <div>
                  <span class="sport-big-time tnum" id="sportTime">${sportRun.elapsed.toFixed(1)}</span>
                  <span class="sport-big-unit">SECONDS</span>
                </div>
                <div class="sport-stats-row">
                  <div class="sport-stat">
                    <div class="sport-stat-lbl">BEST</div>
                    <div class="sport-stat-val tnum">${best ? best.toFixed(1) + " s" : "—"}</div>
                  </div>
                  <div class="sport-stat">
                    <div class="sport-stat-lbl">TOP RPM</div>
                    <div class="sport-stat-val tnum" id="sportTopRpm">${sportRun.topRpm || Math.round(tel.rpm)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button class="pill-btn accent" id="btnSportLaunch">${sportRun.state === "running" ? "Running…" : "Demo Launch Run"}</button>
                  <button class="pill-btn" id="btnSportReset">Reset</button>
                </div>
              </div>
              <div class="sport-note">Timer for a track or closed road only. Keep your eyes on the road.</div>
            </div>
          </div>
        </div>
      </div>
    `;
    bindBack();
    root.querySelectorAll("[data-goal]").forEach((b) => {
      b.onclick = () => {
        state.sportGoal = parseInt(b.dataset.goal, 10);
        saveState();
        renderSport(root);
      };
    });
    $("btnSportLaunch").onclick = () => {
      if (sportRun.state === "running") return;
      sportRun = { state: "running", startMs: performance.now(), elapsed: 0, topRpm: 0, result: null };
      showToast(`Launching 0–${state.sportGoal} km/h demo run!`);
    };
    $("btnSportReset").onclick = () => {
      sportRun = { state: "idle", startMs: 0, elapsed: 0, topRpm: 0, result: null };
      if ($("sportTime")) $("sportTime").textContent = "0.0";
    };
    drawSportTach();
  }

  function drawSportTach() {
    const c = $("sportTachCanvas");
    if (!c || currentScreen !== "sport") return;
    const ctx = c.getContext("2d");
    const W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.56, r = 148;
    const start = Math.PI * 0.78, sweep = Math.PI * 1.44;
    const maxRpm = 8000;
    const accent = getComputedStyle($("unitViewport")).getPropertyValue("--accent").trim() || "#0a84ff";

    // Outer track
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, r, start, start + sweep); ctx.stroke();

    // Active RPM arc
    const frac = Math.min(1, tel.rpm / maxRpm);
    const arcGrad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    arcGrad.addColorStop(0, accent);
    arcGrad.addColorStop(0.74, "#ffb020");
    arcGrad.addColorStop(1, "#ff453a");
    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, r, start, start + sweep * frac); ctx.stroke();

    // Tick marks 0..8
    for (let i = 0; i <= 8; i++) {
      const a = start + (i / 8) * sweep;
      const x1 = cx + Math.cos(a) * (r - 22);
      const y1 = cy + Math.sin(a) * (r - 22);
      const x2 = cx + Math.cos(a) * (r - 12);
      const y2 = cy + Math.sin(a) * (r - 12);
      ctx.strokeStyle = i >= 7 ? "#ff453a" : "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = i >= 7 ? "#ff8a82" : "#9a9aa0";
      ctx.font = "400 13px 'Figtree', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(i), cx + Math.cos(a) * (r - 36), cy + Math.sin(a) * (r - 36));
    }

    // Hero KM/H
    ctx.fillStyle = "#f2f2f7";
    ctx.font = "300 78px 'Figtree', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(Math.round(tel.speed)), cx, cy - 8);
    ctx.fillStyle = "#9a9aa0";
    ctx.font = "400 12px 'Figtree', sans-serif";
    ctx.fillText("KM/H", cx, cy + 36);
    ctx.fillStyle = accent;
    ctx.font = "400 13px 'Figtree', sans-serif";
    ctx.fillText(`${Math.round(tel.rpm)} RPM`, cx, cy + 62);
    ctx.fillStyle = "#5a5c62";
    ctx.font = "400 10px 'Figtree', sans-serif";
    ctx.fillText("RPM × 1000", cx, cy + 126);
  }

  // ============ SCREEN: ENGINE (EngineActivity) ============
  function renderEngine(root) {
    const tabs = `
      <div class="seg-tabs">
        ${[["gauges","Gauges"],["codes","Check engine"],["warnings","Warnings"]].map(([k, lbl]) =>
          `<button class="seg-tab ${engineTab === k ? "active" : ""}" data-etab="${k}">${lbl}</button>`
        ).join("")}
      </div>`;

    let bodyHtml = "";
    if (engineTab === "gauges") {
      const items = [
        ["coolant",  "COOLANT",     Math.round(tel.coolant), "°C",  tel.coolant / 120, tel.coolant >= state.warnHot ? "bad" : tel.coolant >= 98 ? "warn" : ""],
        ["volts",    "BATTERY",     tel.volts.toFixed(1),    "V",   (tel.volts - 10) / 5, tel.volts < 12 ? "bad" : ""],
        ["afr",      "AIR-FUEL",    tel.afr.toFixed(1),      ": 1", (tel.afr - 10) / 8, ""],
        ["stft",     "FUEL TRIM",   (tel.stft >= 0 ? "+" : "") + tel.stft.toFixed(1), "%", (tel.stft + 25) / 50, ""],
        ["ltft",     "LEARNED TRIM",(tel.ltft >= 0 ? "+" : "") + tel.ltft.toFixed(1), "%", (tel.ltft + 25) / 50, ""],
        ["timing",   "TIMING",      Math.round(tel.timing),  "°",   (tel.timing + 10) / 50, ""],
        ["throttle", "THROTTLE",    Math.round(tel.throttle),"%",   tel.throttle / 100, ""],
        ["intake",   "INTAKE AIR",  Math.round(tel.intake),  "°C",  tel.intake / 80, ""],
        ["map",      "INTAKE",      Math.round(tel.map),     "kPa", tel.map / 140, ""],
        ["maf",      "AIRFLOW",     tel.maf.toFixed(1),      "g/s", tel.maf / 120, ""],
        ["load",     "ENGINE LOAD", Math.round(tel.load),    "%",   tel.load / 100, ""],
        ["fuel",     "FUEL LEVEL",  Math.round(tel.fuel),    "%",   tel.fuel / 100, tel.fuel < 15 ? "warn" : ""],
      ];
      bodyHtml = `
        <div class="gauge-grid">
          ${items.map(([k, lbl, val, unit, pct, cls]) => `
            <button class="g-card ${cls}" data-gkey="${k}">
              <div class="g-lbl">${lbl}</div>
              <div class="g-val tnum" data-eval="${k}">${val}<span>${unit}</span></div>
              <div class="g-bar"><div class="g-bar-fill" style="width:${Math.max(4, Math.min(100, pct * 100))}%"></div></div>
            </button>`).join("")}
        </div>
        <div class="mean-banner" id="engineMean">
          ${engineSelectedKey ? GAUGE_INFO[engineSelectedKey] : "Tap a reading to see what it means. Only what your car reports is shown."}
        </div>`;
    } else if (engineTab === "codes") {
      bodyHtml = `
        <div class="codes-layout">
          <div class="cel-hero glass-card">
            <div style="font-size:10px;letter-spacing:0.16em;color:var(--muted)">CHECK ENGINE LIGHT</div>
            <div class="cel-status ${dtcs.length ? "fault" : ""}">${dtcs.length ? "ON · " + dtcs.length + " code" + (dtcs.length > 1 ? "s" : "") : "Off · Clear"}</div>
            <div style="font-size:12px;color:var(--muted);line-height:1.45">
              ${dtcs.length ? "A code tells you where to look, not which part to buy." : "The car's engine computer reports nothing wrong. Airbags, ABS and other systems may keep their own codes."}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <button class="pill-btn primary" id="btnScanDtc">Read again</button>
              <button class="pill-btn" id="btnSimDtc">${dtcs.length ? "Simulate Clear" : "Inject Sample Codes"}</button>
              ${dtcs.length ? `<button class="pill-btn danger" id="btnClearDtc">Clear codes</button>` : ""}
            </div>
          </div>
          <div class="dtc-list">
            ${dtcs.length ? dtcs.map((d) => `
              <div class="dtc-card">
                <div class="dtc-top"><span class="dtc-code">${d.code}</span><span class="dtc-sev">${d.sev}</span></div>
                <div class="dtc-desc">${d.desc}</div>
                <div class="dtc-hint">${d.hint}</div>
              </div>`).join("") : `
              <div class="glass-card" style="padding:26px;text-align:center;color:var(--muted)">
                <div style="font-size:18px;color:var(--ok);margin-bottom:6px">No faults found</div>
                <div style="font-size:12px">Tap “Inject Sample Codes” to preview Ignes's DTC explanation cards.</div>
              </div>`}
          </div>
        </div>`;
    } else {
      bodyHtml = `
        <div class="warn-rows">
          <div class="warn-row glass-card">
            <div>
              <div class="set-row-title">Engine too hot</div>
              <div class="set-row-sub">Warns when the coolant stays at or above this</div>
            </div>
            <div class="stepper">
              <button class="step-btn" id="hotMinus">−</button>
              <span class="tnum" style="min-width:54px;text-align:center">${state.warnHot}°C</span>
              <button class="step-btn" id="hotPlus">+</button>
            </div>
          </div>
          <div class="warn-row glass-card">
            <div>
              <div class="set-row-title">Shift light</div>
              <div class="set-row-sub">Lights across the top of Engine and Sport as you reach this rpm</div>
            </div>
            <div class="stepper">
              <button class="step-btn" id="rpmMinus">−</button>
              <span class="tnum" style="min-width:74px;text-align:center">${state.shiftRpm} rpm</span>
              <button class="step-btn" id="rpmPlus">+</button>
            </div>
          </div>
          <div class="warn-row glass-card">
            <div>
              <div class="set-row-title">Battery isn't charging</div>
              <div class="set-row-sub">Warns when it stays under 12 V with the engine running</div>
            </div>
            <button class="pill-btn" id="btnTestWarn">Show a test</button>
          </div>
        </div>`;
    }

    root.innerHTML = `<div class="sub-screen">${subHeader("ENGINE", "Live OBD-II diagnostics", tabs)}<div class="sub-body">${bodyHtml}</div></div>`;
    bindBack();
    root.querySelectorAll("[data-etab]").forEach((b) => b.onclick = () => { engineTab = b.dataset.etab; renderEngine(root); });
    root.querySelectorAll("[data-gkey]").forEach((b) => b.onclick = () => {
      engineSelectedKey = b.dataset.gkey;
      $("engineMean").textContent = GAUGE_INFO[engineSelectedKey] || "";
    });
    if ($("btnScanDtc")) $("btnScanDtc").onclick = () => showToast("OBD scan complete · 0 new errors");
    if ($("btnSimDtc")) $("btnSimDtc").onclick = () => { dtcs = dtcs.length ? [] : [...SAMPLE_DTCS]; renderEngine(root); };
    if ($("btnClearDtc")) $("btnClearDtc").onclick = () => showModal(
      "Clear the fault codes?",
      "This turns the light off and erases the details a workshop would use, so write the codes down first. It doesn't repair anything.",
      "Clear codes",
      () => { dtcs = []; showToast("Cleared."); renderEngine(root); },
      true
    );
    if ($("hotMinus")) $("hotMinus").onclick = () => { state.warnHot = Math.max(90, state.warnHot - 1); saveState(); renderEngine(root); };
    if ($("hotPlus")) $("hotPlus").onclick = () => { state.warnHot = Math.min(120, state.warnHot + 1); saveState(); renderEngine(root); };
    if ($("rpmMinus")) $("rpmMinus").onclick = () => { state.shiftRpm = Math.max(3500, state.shiftRpm - 250); saveState(); renderEngine(root); };
    if ($("rpmPlus")) $("rpmPlus").onclick = () => { state.shiftRpm = Math.min(7800, state.shiftRpm + 250); saveState(); renderEngine(root); };
    if ($("btnTestWarn")) $("btnTestWarn").onclick = () => showToast("⚠ Warning test: engine at 107°C");
  }

  // ============ SCREEN: CAR LIBRARY (LibraryActivity) ============
  function renderLibrary(root) {
    const makes = ["All", ...new Set(meta.cars.map((c) => c.make))];
    const list = libMakeFilter === "All" ? meta.cars : meta.cars.filter((c) => c.make === libMakeFilter);
    const car = getCar();

    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Car library", `${meta.cars.length} real studio cars with live paint & headlights`, `<button class="pill-btn primary" id="btnLibDone">Done</button>`)}
        <div class="sub-body" style="overflow:hidden">
          <div class="lib-layout">
            <div class="lib-preview-col">
              <div class="lib-stage">
                <canvas id="libCarCanvas" width="1200" height="710"></canvas>
              </div>
              <div class="swatch-row">
                ${IgnisRenderer.PAINT_PRESETS.map((p) => `
                  <button class="swatch ${state.paintHex === p.hex ? "active" : ""}"
                    style="background:${p.hex ? "#" + p.hex : "conic-gradient(#7d838b,#e8eaed,#4b4f56,#7d838b)"}"
                    title="${p.name}" data-paint="${p.hex}"></button>
                `).join("")}
                <label class="swatch" title="Custom paint colour" style="position:relative;overflow:hidden;background:conic-gradient(#ff3b30,#ffb020,#3ddc84,#4fc8ff,#a57bff,#ff3b30);display:inline-block;">
                  <input type="color" id="customPaint" value="#${state.paintHex || "6D7279"}" style="opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer;" />
                </label>
              </div>
            </div>
            <div class="lib-list-col">
              <div class="make-chips">
                ${makes.map((m) => `<button class="chip ${libMakeFilter === m ? "active" : ""}" data-make="${m}">${m}</button>`).join("")}
              </div>
              <div class="car-grid">
                ${list.map((c) => `
                  <button class="car-item ${c.id === state.carId ? "active" : ""}" data-cid="${c.id}">
                    <img class="car-thumb" src="assets/library/${c.id}/${c.images[0].file}" alt="${c.name}" loading="lazy" />
                    <div>
                      <div class="car-item-name">${c.make} ${c.name}</div>
                      <div class="car-item-yr">${c.years || "Studio edition"}</div>
                    </div>
                  </button>`).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("btnLibDone").onclick = () => navigate("home");
    IgnisRenderer.renderCar($("libCarCanvas"), car, carRenderOpts());

    root.querySelectorAll("[data-make]").forEach((b) => b.onclick = () => { libMakeFilter = b.dataset.make; renderLibrary(root); });
    root.querySelectorAll("[data-cid]").forEach((b) => b.onclick = () => {
      const picked = getCar(b.dataset.cid);
      state.carId = picked.id;
      state.carName = `${picked.make} ${picked.name}`;
      state.carSub = picked.years || state.carSub;
      state.welcomeBrand = picked.make.toLowerCase().replace(/[^a-z]/g, "") || state.welcomeBrand;
      saveState();
      renderLibrary(root);
    });
    root.querySelectorAll("[data-paint]").forEach((b) => b.onclick = () => {
      state.paintHex = b.dataset.paint;
      saveState();
      root.querySelectorAll("[data-paint]").forEach((s) => s.classList.toggle("active", s === b));
      IgnisRenderer.renderCar($("libCarCanvas"), getCar(), carRenderOpts());
    });
    $("customPaint").oninput = (e) => {
      state.paintHex = e.target.value.replace("#", "").toUpperCase();
      saveState();
      IgnisRenderer.renderCar($("libCarCanvas"), getCar(), carRenderOpts());
    };
  }

  // ============ SCREEN: RIMS (RimsActivity) ============
  function renderRims(root) {
    const car = getCar();
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Wheel customization", "6 spoke styles & 10 alloy finishes mapped to car geometry", `<button class="pill-btn primary" id="btnRimDone">Apply to car</button>`)}
        <div class="sub-body" style="overflow:hidden">
          <div class="lib-layout">
            <div class="lib-preview-col">
              <div class="lib-stage"><canvas id="rimCarCanvas" width="1200" height="710"></canvas></div>
              <div class="swatch-row">
                ${IgnisRenderer.RIM_COLOURS.map((c) => `
                  <button class="swatch ${state.rimRgb === c.hex ? "active" : ""}" style="background:#${c.hex}" title="${c.name}" data-rrgb="${c.hex}"></button>
                `).join("")}
              </div>
            </div>
            <div class="lib-list-col">
              <div class="rims-grid">
                ${IgnisRenderer.RIM_STYLES.map((r) => `
                  <button class="rim-card ${state.rimStyle === r.id ? "active" : ""}" data-rstyle="${r.id}">
                    <canvas width="64" height="64" data-rthumb="${r.id}"></canvas>
                    <div>
                      <div class="rim-name">${r.name}</div>
                      <div class="rim-desc">${r.desc}</div>
                    </div>
                  </button>`).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("btnRimDone").onclick = () => { showToast("Wheels updated"); navigate("home"); };
    IgnisRenderer.renderCar($("rimCarCanvas"), car, carRenderOpts());
    root.querySelectorAll("[data-rthumb]").forEach((cv) => IgnisRenderer.renderRimThumb(cv, cv.dataset.rthumb, state.rimRgb));

    root.querySelectorAll("[data-rstyle]").forEach((b) => b.onclick = () => {
      state.rimStyle = b.dataset.rstyle; saveState();
      root.querySelectorAll("[data-rstyle]").forEach((x) => x.classList.toggle("active", x === b));
      IgnisRenderer.renderCar($("rimCarCanvas"), car, carRenderOpts());
    });
    root.querySelectorAll("[data-rrgb]").forEach((b) => b.onclick = () => {
      state.rimRgb = b.dataset.rrgb; saveState();
      root.querySelectorAll("[data-rrgb]").forEach((x) => x.classList.toggle("active", x === b));
      root.querySelectorAll("[data-rthumb]").forEach((cv) => IgnisRenderer.renderRimThumb(cv, cv.dataset.rthumb, state.rimRgb));
      IgnisRenderer.renderCar($("rimCarCanvas"), car, carRenderOpts());
    });
  }

  // ============ SCREEN: PLATE (PlateActivity) ============
  function renderPlate(root) {
    const car = getCar();
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Number plate", "Perspective-warped Pakistani regional plates (Lm3)", `<button class="pill-btn primary" id="btnPlateDone">Done</button>`)}
        <div class="sub-body" style="overflow:hidden">
          <div class="plate-layout">
            <div class="lib-stage" style="height:100%"><canvas id="plateCarCanvas" width="1200" height="710"></canvas></div>
            <div class="plate-flat-preview glass-card">
              <canvas class="plate-flat-canvas" id="plateFlatCanvas" width="320" height="160"></canvas>
              <div style="width:100%">
                <label class="field-label">Registration</label>
                <input class="ignis-input" id="plateInput" maxlength="14" value="${state.plateText}" placeholder="e.g. LEA 20 4122" />
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">
                ${IgnisRenderer.PLATE_STYLES.map((p) => `<button class="chip ${state.plateStyle === p.id ? "active" : ""}" data-pstyle="${p.id}">${p.name}</button>`).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    bindBack();
    const refresh = () => {
      IgnisRenderer.renderFlatPlate($("plateFlatCanvas"), state.plateText, state.plateStyle);
      IgnisRenderer.renderCar($("plateCarCanvas"), car, carRenderOpts());
    };
    refresh();
    $("plateInput").oninput = (e) => {
      state.plateText = e.target.value.toUpperCase();
      saveState();
      refresh();
    };
    root.querySelectorAll("[data-pstyle]").forEach((b) => b.onclick = () => {
      state.plateStyle = b.dataset.pstyle;
      saveState();
      root.querySelectorAll("[data-pstyle]").forEach((x) => x.classList.toggle("active", x === b));
      refresh();
    });
    $("btnPlateDone").onclick = () => { showToast("Number plate saved"); navigate("home"); };
  }

  // ============ SCREEN: THEME (ThemeActivity) ============
  function renderTheme(root) {
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Colour theme", "Match the screen to your car or its interior lights", `<button class="pill-btn primary" id="btnThemeDone">Done</button>`)}
        <div class="sub-body">
          <div class="theme-grid">
            ${THEMES.map((t) => `
              <button class="theme-card ${state.theme === t.id ? "active" : ""}" style="--tc:${t.hex}" data-tid="${t.id}">
                <div class="theme-orb"></div>
                <div>
                  <div class="theme-name">${t.name}</div>
                  <div class="theme-hex">${t.hex}</div>
                  <div style="font-size:10.5px;color:var(--muted);margin-top:4px">${t.desc}</div>
                </div>
              </button>`).join("")}
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("btnThemeDone").onclick = () => navigate("home");
    root.querySelectorAll("[data-tid]").forEach((b) => b.onclick = () => {
      state.theme = b.dataset.tid;
      saveState();
      applyThemeAndUi();
      root.querySelectorAll("[data-tid]").forEach((x) => x.classList.toggle("active", x === b));
      showToast(`Theme: ${THEMES.find((t) => t.id === state.theme).name}`);
    });
  }

  // ============ SCREEN: WELCOME (WelcomeActivity) ============
  function renderWelcome(root) {
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Welcome sound", "Chimes, 40 brand voices, 94 names & airline mode", `
          <div style="display:flex;gap:8px;">
            <button class="pill-btn accent" id="btnPlayWelcome">▶ Play greeting</button>
            <button class="pill-btn" id="btnStopWelcome">■ Stop</button>
          </div>`)}
        <div class="sub-body">
          <div class="welcome-grid">
            <div class="welcome-panel glass-card">
              <div class="seg-tabs" style="align-self:flex-start">
                ${[["voice","Voice greeting"],["chime","Chime"],["airline","Airline greeting"]].map(([k,l]) =>
                  `<button class="seg-tab ${state.welcomeKind === k ? "active" : ""}" data-wkind="${k}">${l}</button>`
                ).join("")}
              </div>

              ${state.welcomeKind === "chime" ? `
                <div>
                  <label class="field-label">Select start-up chime</label>
                  <div style="display:flex;gap:8px;">
                    ${["glass","deep","rise"].map((ch) => `<button class="chip ${state.welcomeChime === ch ? "active" : ""}" data-chime="${ch}">${ch[0].toUpperCase() + ch.slice(1)}</button>`).join("")}
                  </div>
                </div>
              ` : `
                <div>
                  <label class="field-label">Brand (${meta.brands.length} recorded)</label>
                  <div class="name-chips" style="max-height:110px">
                    ${meta.brands.map((b) => `<button class="chip ${state.welcomeBrand === b ? "active" : ""}" data-brand="${b}">${b}</button>`).join("")}
                  </div>
                </div>
                ${state.welcomeKind === "voice" ? `
                  <div>
                    <label class="field-label">Name (${meta.names.length} recorded)</label>
                    <div class="name-chips">
                      <button class="chip ${!state.welcomeName ? "active" : ""}" data-wname="">Brand only</button>
                      ${meta.names.map((n) => `<button class="chip ${state.welcomeName === n ? "active" : ""}" data-wname="${n}">${n}</button>`).join("")}
                    </div>
                  </div>
                ` : ""}
              `}
            </div>

            <div class="welcome-panel glass-card">
              <label class="field-label">Driver Display Name</label>
              <input class="ignis-input" id="ownerInput" value="${state.ownerName}" placeholder="e.g. Ali" />
              <div style="font-size:12px;color:var(--muted);line-height:1.5;margin-top:6px">
                Preview phrase:<br/>
                <span style="color:var(--ink);font-size:15px">
                  ${state.welcomeKind === "airline"
                    ? `“Welcome aboard ${state.welcomeBrand.toUpperCase()} Airlines”`
                    : state.welcomeKind === "chime"
                      ? `Chime: ${state.welcomeChime.toUpperCase()}`
                      : `“Welcome to ${state.welcomeBrand.toUpperCase()}${state.welcomeName ? ", " + state.welcomeName[0].toUpperCase() + state.welcomeName.slice(1) : ""}”`}
                </span>
              </div>
              <button class="pill-btn" id="btnTriggerBootWithAudio">Run full start-up preview</button>
            </div>
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("btnPlayWelcome").onclick = () => IgnisAudio.playWelcome({
      kind: state.welcomeKind, chime: state.welcomeChime, brand: state.welcomeBrand,
      name: state.welcomeName, chimeUnder: state.welcomeChimeUnder,
    });
    $("btnStopWelcome").onclick = () => IgnisAudio.stopAll();
    $("btnTriggerBootWithAudio").onclick = () => triggerBoot(true);
    $("ownerInput").oninput = (e) => { state.ownerName = e.target.value || "Driver"; saveState(); };
    root.querySelectorAll("[data-wkind]").forEach((b) => b.onclick = () => { state.welcomeKind = b.dataset.wkind; saveState(); renderWelcome(root); });
    root.querySelectorAll("[data-chime]").forEach((b) => b.onclick = () => { state.welcomeChime = b.dataset.chime; saveState(); IgnisAudio.playFile(`assets/raw/chime_${state.welcomeChime}.mp3`); renderWelcome(root); });
    root.querySelectorAll("[data-brand]").forEach((b) => b.onclick = () => { state.welcomeBrand = b.dataset.brand; saveState(); renderWelcome(root); });
    root.querySelectorAll("[data-wname]").forEach((b) => b.onclick = () => {
      state.welcomeName = b.dataset.wname;
      if (state.welcomeName) state.ownerName = state.welcomeName[0].toUpperCase() + state.welcomeName.slice(1);
      saveState();
      renderWelcome(root);
    });
  }

  // ============ SCREEN: LOGO (LogoActivity) ============
  function renderLogo(root) {
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Start-up logo", "Glows in when you start the car", `<button class="pill-btn primary" id="btnLogoDone">Apply</button>`)}
        <div class="sub-body">
          <div style="display:flex;gap:8px;margin-bottom:12px;">
            <button class="chip ${state.introLogo === "auto" ? "active" : ""}" data-logo="auto">Automatic (${getCar().make})</button>
            <button class="chip ${state.introLogo === "initial" ? "active" : ""}" data-logo="initial">Your first initial in chrome</button>
          </div>
          <div class="logo-grid">
            ${meta.logos.map((lg) => `
              <button class="logo-tile ${state.introLogo === lg ? "active" : ""}" data-logo="${lg}">
                <img src="assets/logos/${lg}.webp" alt="${lg}" />
                <span>${lg}</span>
              </button>`).join("")}
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("btnLogoDone").onclick = () => { showToast("Start-up logo saved"); navigate("home"); };
    root.querySelectorAll("[data-logo]").forEach((b) => b.onclick = () => {
      state.introLogo = b.dataset.logo; saveState();
      root.querySelectorAll("[data-logo]").forEach((x) => x.classList.toggle("active", x === b));
    });
  }

  // ============ SCREEN: WIDGETS (WidgetsActivity) ============
  function renderWidgets(root) {
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Home widgets", "Tap a tile slot, then choose what it shows", `<button class="pill-btn primary" id="btnWidDone">Done</button>`)}
        <div class="sub-body">
          <div class="widgets-slots">
            ${state.widgets.map((k, idx) => `
              <button class="slot-card ${widgetActiveSlot === idx ? "active" : ""}" data-slot="${idx}">
                <div class="slot-idx">Tile ${idx + 1}</div>
                <div class="slot-name">${WIDGET_DEFS[k]?.label || k}</div>
              </button>`).join("")}
          </div>
          <div class="opt-grid">
            ${Object.entries(WIDGET_DEFS).map(([k, d]) => `
              <button class="opt-btn ${state.widgets[widgetActiveSlot] === k ? "active" : ""}" data-wopt="${k}">
                ${d.label}
                <small>${d.desc}</small>
              </button>`).join("")}
          </div>
        </div>
      </div>
    `;
    bindBack();
    $("btnWidDone").onclick = () => navigate("home");
    root.querySelectorAll("[data-slot]").forEach((b) => b.onclick = () => { widgetActiveSlot = parseInt(b.dataset.slot, 10); renderWidgets(root); });
    root.querySelectorAll("[data-wopt]").forEach((b) => b.onclick = () => {
      state.widgets[widgetActiveSlot] = b.dataset.wopt;
      saveState();
      renderWidgets(root);
    });
  }

  // ============ SCREEN: APPS (AppsActivity) ============
  function renderApps(root) {
    const apps = [
      { id: "home",     lbl: "Home",        ic: "ic_home",     bg: "linear-gradient(135deg,#2a3140,#14171f)" },
      { id: "nav",      lbl: "CarPlay",     ic: "ic_nav",      bg: "linear-gradient(135deg,#0a84ff,#004fa3)" },
      { id: "music",    lbl: "Music Waves", ic: "ic_music",    bg: "linear-gradient(135deg,#a55bff,#4d2498)" },
      { id: "sport",    lbl: "Sport Mode",  ic: "ic_gauge",    bg: "linear-gradient(135deg,#ff6a2b,#a82e0b)" },
      { id: "engine",   lbl: "Engine OBD",  ic: "ic_engine",   bg: "linear-gradient(135deg,#30d158,#106b29)" },
      { id: "library",  lbl: "Car Library", ic: "ic_car",      bg: "linear-gradient(135deg,#5a616d,#25282f)" },
      { id: "rims",     lbl: "Wheels",      ic: "ic_gauge",    bg: "linear-gradient(135deg,#8c6a3a,#3d2d18)" },
      { id: "plate",    lbl: "Plate",       ic: "ic_stat",     bg: "linear-gradient(135deg,#104c9c,#0a2b57)" },
      { id: "theme",    lbl: "Theme",       ic: "ic_turn",     bg: "linear-gradient(135deg,#ff3b30,#821610)" },
      { id: "welcome",  lbl: "Welcome",     ic: "ic_vol_high", bg: "linear-gradient(135deg,#4fc8ff,#0e5f87)" },
      { id: "logo",     lbl: "Logo",        ic: "ic_car",      bg: "linear-gradient(135deg,#c9cdd3,#45484d)" },
      { id: "widgets",  lbl: "Widgets",     ic: "ic_calendar", bg: "linear-gradient(135deg,#ffb020,#8f5400)" },
      { id: "phone",    lbl: "Phone",       ic: "ic_phone",    bg: "linear-gradient(135deg,#3ddc84,#146e3c)" },
      { id: "bt",       lbl: "BT Music",    ic: "ic_bt",       bg: "linear-gradient(135deg,#1f4fa8,#102652)" },
      { id: "settings", lbl: "Settings",    ic: "ic_settings", bg: "linear-gradient(135deg,#3a3d45,#17181c)" },
    ];
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Apps", "Head-unit app launcher drawer")}
        <div class="sub-body">
          <div class="apps-grid">
            ${apps.map((a) => `
              <button class="app-tile" data-app="${a.id}">
                <div class="app-icon-box" style="background:${a.bg}">${iconSvg(a.ic)}</div>
                <span class="app-label">${a.lbl}</span>
              </button>`).join("")}
          </div>
        </div>
      </div>
    `;
    bindBack();
    root.querySelectorAll("[data-app]").forEach((b) => b.onclick = () => {
      const id = b.dataset.app;
      if (id === "nav") showToast("DiPlay CarPlay receiver (separate GPL-3.0 app)");
      else if (id === "phone") showToast("Bluetooth Phone dialer");
      else if (id === "bt") navigate("music");
      else navigate(id);
    });
  }

  // ============ SCREEN: SETTINGS (SettingsActivity) ============
  function renderSettings(root) {
    const isPanel = document.body.classList.contains("panel-mode");
    root.innerHTML = `
      <div class="sub-screen">
        ${subHeader("Settings", "Ignes v1.0.0 · app.ignes.panel")}
        <div class="sub-body">
          <div class="settings-grid">
            <div class="set-section-lbl">Your Car</div>
            <button class="set-row" data-go="library"><div><div class="set-row-title">Car library</div><div class="set-row-sub">Pick from 32 studio models & 12 paints</div></div><span class="set-row-val">${state.carName} ›</span></button>
            <button class="set-row" data-go="rims"><div><div class="set-row-title">Wheel customization</div><div class="set-row-sub">6 spoke styles & 10 finishes</div></div><span class="set-row-val">${state.rimStyle || "Original"} ›</span></button>
            <button class="set-row" data-go="plate"><div><div class="set-row-title">Number plate</div><div class="set-row-sub">Islamabad, Punjab, Karachi, Plain</div></div><span class="set-row-val">${state.plateText} ›</span></button>
            <button class="set-row" id="setLights"><div><div class="set-row-title">Car headlights on screen</div><div class="set-row-sub">Night mode glow flares from manifest lamps</div></div><span class="set-row-val">${state.headlights ? "ON" : "OFF"}</span></button>

            <div class="set-section-lbl">Ignition Greeting & Look</div>
            <button class="set-row" data-go="theme"><div><div class="set-row-title">Colour theme</div><div class="set-row-sub">Match your car or cabin ambient lights</div></div><span class="set-row-val">${THEMES.find((t) => t.id === state.theme).name} ›</span></button>
            <button class="set-row" data-go="welcome"><div><div class="set-row-title">Welcome sound</div><div class="set-row-sub">Chimes, 40 brands, 94 names & airline mode</div></div><span class="set-row-val">${state.welcomeKind} ›</span></button>
            <button class="set-row" data-go="logo"><div><div class="set-row-title">Start-up logo</div><div class="set-row-sub">Auto brand badge or chrome initial</div></div><span class="set-row-val">${state.introLogo} ›</span></button>
            <button class="set-row" data-go="widgets"><div><div class="set-row-title">Home widgets</div><div class="set-row-sub">Customize the 4 telemetry tiles</div></div><span class="set-row-val">4 tiles ›</span></button>

            <div class="set-section-lbl">Panel Controls</div>
            <button class="set-row" id="setBoot"><div><div class="set-row-title">Play ignition greeting</div><div class="set-row-sub">Preview start-up logo, car reveal & voice</div></div><span class="set-row-val">Run ›</span></button>
            <button class="set-row" id="setDriveMode"><div><div class="set-row-title">Telemetry simulation</div><div class="set-row-sub">Toggle Demo Drive vs Parked idle</div></div><span class="set-row-val">${state.demoDrive ? "DEMO" : "PARK"}</span></button>
            <button class="set-row" id="setBye"><div><div class="set-row-title">Key-off summary</div><div class="set-row-sub">Show goodbye trip card & chime</div></div><span class="set-row-val">Preview ›</span></button>
            ${isPanel ? `<button class="set-row" id="setSys"><div><div class="set-row-title">Android settings</div><div class="set-row-sub">Open Wi-Fi, Bluetooth & display settings</div></div><span class="set-row-val">Open ›</span></button>` : ""}

            <div class="set-section-lbl">Display & About</div>
            <button class="set-row" id="setUiSize"><div><div class="set-row-title">Interface size</div><div class="set-row-sub">Standard, Smaller, Smallest</div></div><span class="set-row-val">${state.uiSize}</span></button>
            <button class="set-row" id="setAbout"><div><div class="set-row-title">About Ignes</div><div class="set-row-sub">app.ignes.panel · Android Head Unit Edition</div></div><span class="set-row-val">1.0.0 ›</span></button>
          </div>
        </div>
      </div>
    `;
    bindBack();
    root.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => navigate(b.dataset.go));
    $("setLights").onclick = () => { state.headlights = !state.headlights; saveState(); applyThemeAndUi(); renderSettings(root); };
    $("setBoot").onclick = () => triggerBoot(true);
    $("setDriveMode").onclick = () => { state.demoDrive = !state.demoDrive; saveState(); applyThemeAndUi(); renderSettings(root); };
    $("setBye").onclick = () => triggerBye();
    if ($("setSys")) $("setSys").onclick = () => {
      try { window.IgnesPanel?.openSystemSettings?.(); } catch {}
    };
    $("setUiSize").onclick = () => {
      const order = ["standard", "smaller", "smallest"];
      state.uiSize = order[(order.indexOf(state.uiSize) + 1) % order.length];
      saveState(); applyThemeAndUi(); renderSettings(root);
    };
    $("setAbout").onclick = () => showModal(
      "About Ignes v1.0.0",
      "Package: app.ignes.panel (Android Panel Edition)\nOffline dashboard featuring 32 studio car models, 12 glossy paints, 6 custom wheel styles, Pakistani number plates, 7 themes, 15 brand logos, 40 brand greetings, 94 name voices, 40 airline greetings, Sport mode, Engine OBD gauges & wave visualizer.",
      "Close",
      () => {}
    );
  }

  // ============ OVERLAYS ============
  function triggerBoot(withAudio = false) {
    clearTimeout(bootTimer);
    const ov = $("bootOverlay");
    const car = getCar();
    const logoSlug = state.introLogo === "initial" ? null : getBrandLogoSlug(car);
    $("bootLogoWrap").innerHTML = logoSlug
      ? `<img src="assets/logos/${logoSlug}.webp" alt="${car.make}" />`
      : `<div class="boot-chrome-initial">${(state.ownerName || "I")[0].toUpperCase()}</div>`;
    $("bootGreeting").textContent = state.welcomeKind === "airline" ? "BOARDING NOW" : timeGreeting();
    $("bootOwner").textContent = state.welcomeKind === "airline" ? `${car.make} Airlines` : state.ownerName;
    $("bootCar").textContent = state.carName;
    $("bootSub").textContent = state.welcomeKind === "airline" ? "WELCOME ABOARD" : "ALL SYSTEMS READY";

    $("bootLogoWrap").classList.remove("hidden");
    $("bootCopy").classList.remove("hidden");
    $("bootCarStage").classList.add("hidden");
    ov.classList.remove("hidden");

    if (withAudio) {
      IgnisAudio.playWelcome({
        kind: state.welcomeKind, chime: state.welcomeChime, brand: state.welcomeBrand,
        name: state.welcomeName, chimeUnder: state.welcomeChimeUnder,
      });
    }

    bootTimer = setTimeout(() => {
      $("bootLogoWrap").classList.add("hidden");
      $("bootCopy").classList.add("hidden");
      $("bootCarStage").classList.remove("hidden");
      IgnisRenderer.renderCar($("bootCarCanvas"), car, carRenderOpts({ headlights: true, lampIntensity: 1.25 }));
      bootTimer = setTimeout(() => ov.classList.add("hidden"), 1900);
    }, 1800);
  }

  function triggerBye() {
    IgnisAudio.playBye();
    const car = getCar();
    const h = Math.floor(tel.driveSec / 3600);
    const m = Math.floor((tel.driveSec % 3600) / 60);
    $("byeEyebrow").textContent = "SEE YOU SOON";
    $("byeTitle").textContent = state.welcomeKind === "airline"
      ? `Thank you for flying ${car.make} Airlines`
      : `Goodbye, ${state.ownerName}`;
    $("byeTrip").textContent = `TODAY'S DRIVE · ${h} H ${m} MIN · ${tel.tripKm.toFixed(1)} KM`;
    $("byeOverlay").classList.remove("hidden");
  }

  function showModal(title, body, okLabel, onOk, danger = false) {
    $("modalCard").innerHTML = `
      <div class="modal-title">${title}</div>
      <div class="modal-body" style="white-space:pre-line">${body}</div>
      <div class="modal-actions">
        ${danger ? `<button class="pill-btn" id="modCancel">Keep them</button>` : ""}
        <button class="pill-btn ${danger ? "danger" : "primary"}" id="modOk">${okLabel}</button>
      </div>`;
    $("modalOverlay").classList.remove("hidden");
    $("modOk").onclick = () => { $("modalOverlay").classList.add("hidden"); onOk?.(); };
    if ($("modCancel")) $("modCancel").onclick = () => $("modalOverlay").classList.add("hidden");
  }

  // ============ LIVE TELEMETRY LOOP ============
  function startTelemetryLoop() {
    setInterval(() => {
      tel.phase += 0.12;
      if (sportRun.state === "running") {
        const el = (performance.now() - sportRun.startMs) / 1000;
        sportRun.elapsed = el;
        // Crisp simulated acceleration curve
        const targetSpeed = Math.min(state.sportGoal + 6, el * el * 1.9 + el * 10.5);
        tel.speed = targetSpeed;
        const gearSpeed = targetSpeed % 36;
        tel.rpm = Math.min(7200, 2200 + gearSpeed * 135);
        sportRun.topRpm = Math.max(sportRun.topRpm, Math.round(tel.rpm));
        if ($("sportTime")) $("sportTime").textContent = el.toFixed(1);
        if ($("sportTopRpm")) $("sportTopRpm").textContent = String(sportRun.topRpm);
        if (targetSpeed >= state.sportGoal) {
          sportRun.state = "done";
          const prev = state.bestRuns[state.sportGoal];
          if (!prev || el < prev) {
            state.bestRuns[state.sportGoal] = Number(el.toFixed(1));
            saveState();
            showToast(`New best 0–${state.sportGoal}: ${el.toFixed(1)} s`);
          } else {
            showToast(`0–${state.sportGoal} complete: ${el.toFixed(1)} s`);
          }
          if (currentScreen === "sport") renderSport($("screenRoot"));
        }
      } else if (state.demoDrive) {
        tel.speed = 54 + Math.sin(tel.phase * 0.45) * 28 + Math.sin(tel.phase * 1.1) * 7;
        tel.rpm = 1850 + (tel.speed / 120) * 3200 + Math.sin(tel.phase * 1.7) * 240;
        tel.throttle = 16 + Math.max(0, Math.sin(tel.phase * 0.65) * 44);
        tel.load = 24 + tel.throttle * 0.9;
        tel.coolant = 88 + Math.sin(tel.phase * 0.12) * 3;
        tel.volts = 14.0 + Math.sin(tel.phase * 0.28) * 0.25;
        tel.afr = 14.5 + Math.sin(tel.phase * 0.9) * 0.5;
        tel.stft = Math.sin(tel.phase * 0.7) * 2.4;
        tel.ltft = 2.2 + Math.sin(tel.phase * 0.1) * 0.4;
        tel.timing = 14 + tel.rpm / 360;
        tel.map = 32 + tel.throttle * 0.95;
        tel.maf = 4.2 + (tel.rpm * tel.throttle) / 11000;
        tel.driveSec += 0.15;
        tel.tripKm += (tel.speed / 3600) * 0.15;
      } else {
        tel.speed = 0;
        tel.rpm = 780 + Math.sin(tel.phase * 2.3) * 18;
        tel.throttle = 11;
        tel.load = 18;
        tel.map = 28;
        tel.maf = 2.9;
      }

      if (isPlaying) {
        const dur = DEMO_TRACKS[trackIdx].dur;
        trackPos = (trackPos + 0.15) % dur;
        const pct = `${(trackPos / dur) * 100}%`;
        if ($("homeProgFill")) $("homeProgFill").style.width = pct;
        if ($("musProgFill")) $("musProgFill").style.width = pct;
        if ($("homeProgCur")) $("homeProgCur").textContent = fmtTimeMMSS(trackPos);
      }

      // Live DOM patching without re-render
      if (currentScreen === "home") {
        if ($("homeClock")) $("homeClock").textContent = fmtClock();
        if ($("mapSpeedBadge")) $("mapSpeedBadge").textContent = `${Math.round(tel.speed)} km/h`;
        document.querySelectorAll("[data-wval]").forEach((el) => {
          const k = el.dataset.wval;
          const [val, unit] = widgetValue(k);
          el.innerHTML = `${val}<span class="w-tile-unit">${unit}</span>`;
        });
      } else if (currentScreen === "sport") {
        drawSportTach();
      } else if (currentScreen === "engine" && engineTab === "gauges") {
        const map = {
          coolant: `${Math.round(tel.coolant)}<span>°C</span>`,
          volts: `${tel.volts.toFixed(1)}<span>V</span>`,
          afr: `${tel.afr.toFixed(1)}<span>: 1</span>`,
          stft: `${(tel.stft >= 0 ? "+" : "") + tel.stft.toFixed(1)}<span>%</span>`,
          ltft: `${(tel.ltft >= 0 ? "+" : "") + tel.ltft.toFixed(1)}<span>%</span>`,
          timing: `${Math.round(tel.timing)}<span>°</span>`,
          throttle: `${Math.round(tel.throttle)}<span>%</span>`,
          intake: `${Math.round(tel.intake)}<span>°C</span>`,
          map: `${Math.round(tel.map)}<span>kPa</span>`,
          maf: `${tel.maf.toFixed(1)}<span>g/s</span>`,
          load: `${Math.round(tel.load)}<span>%</span>`,
          fuel: `${Math.round(tel.fuel)}<span>%</span>`,
        };
        document.querySelectorAll("[data-eval]").forEach((el) => {
          if (map[el.dataset.eval]) el.innerHTML = map[el.dataset.eval];
        });
      }
      updateShiftBar();
    }, 150);
  }

  // Android Panel hardware back button handler
  window.IgnesBack = () => {
    if (!$("modalOverlay").classList.contains("hidden")) {
      $("modalOverlay").classList.add("hidden");
      return true;
    }
    if (!$("bootOverlay").classList.contains("hidden")) {
      clearTimeout(bootTimer); IgnisAudio.stopAll(); $("bootOverlay").classList.add("hidden");
      return true;
    }
    if (!$("byeOverlay").classList.contains("hidden")) {
      $("byeOverlay").classList.add("hidden");
      return true;
    }
    if (currentScreen !== "home") {
      navigate("home");
      return true;
    }
    return false;
  };

  window.IgnesPlayBoot = () => triggerBoot(true);
  window.IgnesPlayBye = () => triggerBye();

  // ============ INIT ============
  async function init() {
    const isPanel = Boolean(window.IgnesPanel) ||
      navigator.userAgent.includes("IgnesPanel") ||
      new URLSearchParams(location.search).get("panel") === "1";
    if (isPanel) {
      document.body.classList.add("panel-mode");
    }

    if (window.IGNIS_META) {
      meta = window.IGNIS_META;
    } else {
      const res = await fetch("data/ignis_meta.json");
      meta = await res.json();
    }

    applyThemeAndUi();
    renderStrip();
    renderScreen();
    startTelemetryLoop();

    // Auto-play greeting smoothly on Android Panel launch
    if (isPanel) {
      setTimeout(() => triggerBoot(true), 250);
    }

    // Outer simulator controls
    $("btnSimBoot").onclick = () => triggerBoot(true);
    $("btnSimLights").onclick = () => {
      state.headlights = !state.headlights;
      saveState(); applyThemeAndUi();
      if (currentScreen === "home") IgnisRenderer.renderCar($("homeCarCanvas"), getCar(), carRenderOpts());
      if (currentScreen === "library") IgnisRenderer.renderCar($("libCarCanvas"), getCar(), carRenderOpts());
      if (currentScreen === "rims") IgnisRenderer.renderCar($("rimCarCanvas"), getCar(), carRenderOpts());
      if (currentScreen === "plate") IgnisRenderer.renderCar($("plateCarCanvas"), getCar(), carRenderOpts());
    };
    $("btnSimDrive").onclick = () => {
      state.demoDrive = !state.demoDrive;
      saveState(); applyThemeAndUi();
      showToast(state.demoDrive ? "Demo Drive active" : "Parked (idle RPM)");
    };
    $("btnSimBye").onclick = () => triggerBye();
    $("btnSimFullscreen").onclick = () => $("unitBezel").classList.toggle("fullscreen");
    $("bootSkip").onclick = () => { clearTimeout(bootTimer); IgnisAudio.stopAll(); $("bootOverlay").classList.add("hidden"); };
    $("byeWake").onclick = () => { $("byeOverlay").classList.add("hidden"); triggerBoot(true); };
    $("modalOverlay").onclick = (e) => { if (e.target === $("modalOverlay")) $("modalOverlay").classList.add("hidden"); };
  }

  init().catch((err) => {
    console.error(err);
    $("screenRoot").innerHTML = `<div style="padding:32px;color:#ff453a">Failed to load Ignes data: ${err.message}</div>`;
  });
})();
