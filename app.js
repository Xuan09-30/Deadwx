/* ==========================================================================
   DEADWX — Vinyl Record Shop & Listening Room
   Stage 1: Shelf with placeholder albums & spine-to-turntable interaction
   ========================================================================== */

// Configured at the top for Stage 2 (Spotify PKCE OAuth)
const CLIENT_ID = "YOUR_SPOTIFY_CLIENT_ID";
const REDIRECT_URI = "http://127.0.0.1:5500/";

/* ---------- Placeholder Crate (Stage 1) ---------- */
const PLACEHOLDER_ALBUMS = [
  {
    id: "alb-01",
    code: "DWX-01",
    album: "Endtroducing.....",
    artist: "DJ Shadow",
    spineBg: "#c95b2b",
    spineFg: "#140e0b",
    accent: "#d96b38",
    style: "rings",
    palette: ["#c95b2b", "#181412", "#ede3d2"],
    tracks: ["Building Steam with a Grain of Salt", "Midnight in a Perfect World"],
  },
  {
    id: "alb-02",
    code: "DWX-02",
    album: "Selected Ambient Works 85-92",
    artist: "Aphex Twin",
    spineBg: "#dcd8cf",
    spineFg: "#151515",
    accent: "#b8b2a4",
    style: "symbol",
    palette: ["#dcd8cf", "#161618", "#8f8b82"],
    tracks: ["Xtal", "Tha", "Ageispolis"],
  },
  {
    id: "alb-03",
    code: "DWX-03",
    album: "In Rainbows",
    artist: "Radiohead",
    spineBg: "#ba3b2e",
    spineFg: "#f7efe4",
    accent: "#df533f",
    style: "stripes",
    palette: ["#151415", "#ba3b2e", "#e49d35", "#3d8b8c"],
    tracks: ["15 Step", "Weird Fishes / Arpeggi", "Nude"],
  },
  {
    id: "alb-04",
    code: "DWX-04",
    album: "Madvillainy",
    artist: "Madvillain",
    spineBg: "#252629",
    spineFg: "#ebe8e0",
    accent: "#d67b36",
    style: "duotone",
    palette: ["#1e1f22", "#d67b36", "#eae6dc"],
    tracks: ["Accordion", "Meat Grinder", "All Caps"],
  },
  {
    id: "alb-05",
    code: "DWX-05",
    album: "Music for Airports",
    artist: "Brian Eno",
    spineBg: "#2f5d62",
    spineFg: "#eef2ef",
    accent: "#4c8b91",
    style: "grid",
    palette: ["#2f5d62", "#e8ece8", "#172b2d"],
    tracks: ["1/1", "2/1"],
  },
  {
    id: "alb-06",
    code: "DWX-06",
    album: "Dummy",
    artist: "Portishead",
    spineBg: "#1c3454",
    spineFg: "#e7ecf2",
    accent: "#4874ab",
    style: "vignette",
    palette: ["#122138", "#4874ab", "#e7ecf2"],
    tracks: ["Mysterons", "Sour Times", "Glory Box"],
  },
  {
    id: "alb-07",
    code: "DWX-07",
    album: "Promises",
    artist: "Floating Points & Pharoah Sanders",
    spineBg: "#d6a444",
    spineFg: "#17130b",
    accent: "#e0b04f",
    style: "waves",
    palette: ["#141311", "#d6a444", "#efe7d6"],
    tracks: ["Movement 1", "Movement 6"],
  },
  {
    id: "alb-08",
    code: "DWX-08",
    album: "Blonde",
    artist: "Frank Ocean",
    spineBg: "#49694f",
    spineFg: "#f2f4ef",
    accent: "#6c9473",
    style: "minimal",
    palette: ["#ecece7", "#49694f", "#181d18"],
    tracks: ["Nikes", "Ivy", "Self Control"],
  },
  {
    id: "alb-09",
    code: "DWX-09",
    album: "Kind of Blue",
    artist: "Miles Davis",
    spineBg: "#223c63",
    spineFg: "#eef2f8",
    accent: "#4d78b8",
    style: "split",
    palette: ["#15233a", "#4d78b8", "#f0ede6"],
    tracks: ["So What", "Blue in Green"],
  },
  {
    id: "alb-10",
    code: "DWX-10",
    album: "Geogaddi",
    artist: "Boards of Canada",
    spineBg: "#a84420",
    spineFg: "#f8ede3",
    accent: "#cc5c31",
    style: "sun",
    palette: ["#a84420", "#e6b85c", "#1b120e"],
    tracks: ["Music Is Math", "Julie and Candy"],
  },
  {
    id: "alb-11",
    code: "DWX-11",
    album: "Vespertine",
    artist: "Björk",
    spineBg: "#cabfae",
    spineFg: "#191815",
    accent: "#a99e8d",
    style: "rings",
    palette: ["#e8e2d7", "#23211e", "#a99e8d"],
    tracks: ["Hidden Place", "Pagan Poetry"],
  },
  {
    id: "alb-12",
    code: "DWX-12",
    album: "Untrue",
    artist: "Burial",
    spineBg: "#31363d",
    spineFg: "#e4e7ec",
    accent: "#657180",
    style: "vignette",
    palette: ["#16181c", "#4f5863", "#d4d8de"],
    tracks: ["Archangel", "Etched Headplate"],
  },
  {
    id: "alb-13",
    code: "DWX-13",
    album: "Head Hunters",
    artist: "Herbie Hancock",
    spineBg: "#b96e26",
    spineFg: "#171008",
    accent: "#d98938",
    style: "stripes",
    palette: ["#1c150f", "#b96e26", "#e4c279"],
    tracks: ["Chameleon", "Watermelon Man"],
  },
  {
    id: "alb-14",
    code: "DWX-14",
    album: "Loveless",
    artist: "My Bloody Valentine",
    spineBg: "#8a2b3f",
    spineFg: "#f7eaed",
    accent: "#b54259",
    style: "waves",
    palette: ["#3a111b", "#8a2b3f", "#f0b9c4"],
    tracks: ["Only Shallow", "Sometimes"],
  },
];

/* ---------- Procedural Cover Art Generator (Stage 1) ---------- */
function generateSleeveCoverDataUrl(album) {
  const size = 360;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const [c0, c1, c2, c3] = album.palette;
  ctx.fillStyle = c0;
  ctx.fillRect(0, 0, size, size);

  switch (album.style) {
    case "rings": {
      ctx.strokeStyle = c2;
      for (let i = 0; i < 6; i++) {
        ctx.lineWidth = i === 2 ? 12 : 3;
        ctx.globalAlpha = 0.2 + i * 0.12;
        ctx.beginPath();
        ctx.arc(size * 0.52, size * 0.5, 34 + i * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = c1;
      ctx.fillRect(24, 24, 140, 28);
      break;
    }
    case "stripes": {
      const colors = [c1, c2, c3 || c1, c2];
      colors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, 56 + i * 62, size, 32);
      });
      break;
    }
    case "duotone": {
      ctx.fillStyle = c1;
      ctx.fillRect(size * 0.14, size * 0.14, size * 0.72, size * 0.72);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.52, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.fillRect(size * 0.42, size * 0.14, 22, size * 0.72);
      break;
    }
    case "grid": {
      ctx.strokeStyle = c1;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.5;
      for (let x = 36; x < size; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, x);
        ctx.lineTo(size, x);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = c2;
      ctx.fillRect(36, 144, 180, 72);
      break;
    }
    case "waves": {
      ctx.strokeStyle = c1;
      ctx.lineWidth = 5;
      for (let y = 70; y <= 290; y += 26) {
        ctx.beginPath();
        for (let x = 0; x <= size; x += 12) {
          const offset = Math.sin(x * 0.032 + y * 0.05) * 14;
          if (x === 0) ctx.moveTo(x, y + offset);
          else ctx.lineTo(x, y + offset);
        }
        ctx.stroke();
      }
      break;
    }
    case "sun": {
      const grad = ctx.createRadialGradient(size * 0.5, size * 0.45, 16, size * 0.5, size * 0.45, 160);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.55, c0);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      break;
    }
    case "split": {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, size * 0.52, size);
      ctx.fillStyle = c2;
      ctx.fillRect(size * 0.52, 0, size * 0.48, 86);
      break;
    }
    case "minimal": {
      ctx.fillStyle = c1;
      ctx.fillRect(46, 46, size - 92, size - 92);
      ctx.fillStyle = c2;
      ctx.fillRect(46, size - 94, size - 92, 48);
      break;
    }
    default: {
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, c0);
      grad.addColorStop(0.6, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "rgba(12,12,13,0.4)";
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, 90, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // Subtle editorial catalog stamp
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.fillRect(22, size - 54, 72, 22);
  ctx.fillStyle = "#111113";
  ctx.font = "600 11px monospace";
  ctx.fillText(album.code, 30, size - 39);

  // Subtle paper grain dots
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 600; i++) {
    const gx = (i * 73) % size;
    const gy = (i * 137) % size;
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }

  return canvas.toDataURL("image/png");
}

/* ---------- Application State ---------- */
const state = {
  albums: [],
  activeIndex: -1,
  isPlaying: false,
  isAnimatingFlight: false,
  viewMode: "shelf", // "shelf" | "pile"
  waveformPhase: 0,
  elapsedSeconds: 0,
  lastFrameTime: 0,
};

/* ---------- DOM References ---------- */
const dom = {
  recordShelf: document.getElementById("recordShelf"),
  shelfViewport: document.getElementById("shelfViewport"),
  btnViewShelf: document.getElementById("btnViewShelf"),
  btnViewPile: document.getElementById("btnViewPile"),
  collectionCountLabel: document.getElementById("collectionCountLabel"),

  turntable: document.getElementById("turntable"),
  vinylDisc: document.getElementById("vinylDisc"),
  vinylLabelArt: document.getElementById("vinylLabelArt"),
  vinylLabelCode: document.getElementById("vinylLabelCode"),
  vinylLabelTitle: document.getElementById("vinylLabelTitle"),
  deckStatusLabel: document.getElementById("deckStatusLabel"),
  activeTrackLine: document.getElementById("activeTrackLine"),
  waveformTimeLabel: document.getElementById("waveformTimeLabel"),

  playerCard: document.getElementById("playerCard"),
  playerCover: document.getElementById("playerCover"),
  playerEyebrow: document.getElementById("playerEyebrow"),
  playerTitle: document.getElementById("playerTitle"),
  playerArtist: document.getElementById("playerArtist"),
  btnPrev: document.getElementById("btnPrev"),
  btnPlayPause: document.getElementById("btnPlayPause"),
  btnNext: document.getElementById("btnNext"),

  statusPill: document.getElementById("statusPill"),
  statusText: document.getElementById("statusText"),
  flyingLayer: document.getElementById("flyingLayer"),
  waveformCanvas: document.getElementById("waveformCanvas"),
};

/* ---------- Initialization ---------- */
function init() {
  state.albums = PLACEHOLDER_ALBUMS.map((alb, idx) => ({
    ...alb,
    coverUrl: generateSleeveCoverDataUrl(alb),
    // Subtle organic vinyl sleeve dimensions
    spineWidth: 35 + ((idx * 7) % 10),
    spineHeight: 158 + ((idx * 13) % 34),
    pileTilt: ((idx % 5) - 2) * 2.6,
    pileY: ((idx * 5) % 9) - 4,
  }));

  renderCollection();
  bindEvents();
  startWaveformLoop();
}

/* ---------- Render Shelf / Pile ---------- */
function renderCollection() {
  dom.recordShelf.innerHTML = "";
  dom.collectionCountLabel.textContent = `${state.albums.length} PRESSINGS IN CRATE`;

  state.albums.forEach((album, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "record-spine";
    btn.setAttribute("role", "listitem");
    btn.dataset.index = String(index);
    btn.setAttribute("aria-label", `${album.album} by ${album.artist}`);
    btn.style.setProperty("--spine-bg", album.spineBg);
    btn.style.setProperty("--spine-fg", album.spineFg);
    btn.style.setProperty("--spine-width", `${album.spineWidth}px`);
    btn.style.setProperty("--spine-height", `${album.spineHeight}px`);
    btn.style.setProperty("--pile-tilt", `${album.pileTilt}deg`);
    btn.style.setProperty("--pile-y", `${album.pileY}px`);

    btn.innerHTML = `
      <span class="record-spine__cat">${album.code}</span>
      <span class="record-spine__text">
        <span class="record-spine__album">${escapeHtml(album.album)}</span>
        <span class="record-spine__artist">${escapeHtml(album.artist)}</span>
      </span>
      <span class="record-spine__pile-face">
        <img class="record-spine__pile-img" src="${album.coverUrl}" alt="" loading="lazy" />
        <span class="record-spine__pile-caption">${escapeHtml(album.album)}</span>
      </span>
    `;

    btn.addEventListener("click", () => handleSpineSelect(index, btn));
    dom.recordShelf.appendChild(btn);
  });

  syncActiveSpineStyles();
}

function syncActiveSpineStyles() {
  const spines = dom.recordShelf.querySelectorAll(".record-spine");
  spines.forEach((el, idx) => {
    const isActive = idx === state.activeIndex;
    el.classList.toggle("is-active", isActive);
    el.classList.toggle("is-pulled", isActive && state.isPlaying);
  });
}

/* ---------- View Mode Toggle: Shelf / Pile ---------- */
function setViewMode(mode) {
  if (state.viewMode === mode) return;
  state.viewMode = mode;

  const isPile = mode === "pile";
  dom.recordShelf.classList.toggle("is-pile", isPile);

  dom.btnViewShelf.classList.toggle("is-active", !isPile);
  dom.btnViewShelf.setAttribute("aria-pressed", String(!isPile));

  dom.btnViewPile.classList.toggle("is-active", isPile);
  dom.btnViewPile.setAttribute("aria-pressed", String(isPile));
}

/* ---------- Spine Click -> Slide Out -> Land on Turntable -> Spin ---------- */
function handleSpineSelect(index, spineEl) {
  if (index < 0 || index >= state.albums.length) return;

  // Clicking the already loaded record toggles play/pause
  if (index === state.activeIndex && !state.isAnimatingFlight) {
    togglePlayPause();
    return;
  }

  const album = state.albums[index];
  state.activeIndex = index;
  state.elapsedSeconds = 0;

  const targetSpine =
    spineEl || dom.recordShelf.querySelector(`.record-spine[data-index="${index}"]`);

  if (targetSpine) {
    targetSpine.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  syncActiveSpineStyles();
  animateRecordToTurntable(album, targetSpine);
}

function animateRecordToTurntable(album, sourceEl) {
  // Cancel any in-flight animation cleanly
  dom.flyingLayer.innerHTML = "";
  state.isAnimatingFlight = true;

  // Retract tonearm briefly while swapping records
  dom.turntable.classList.remove("is-tonearm-engaged", "is-spinning", "is-paused");
  dom.vinylDisc.classList.add("is-hidden-for-flight");
  dom.deckStatusLabel.textContent = "LOADING PRESSING...";

  const discRect = dom.vinylDisc.getBoundingClientRect();
  const targetSize = discRect.width || 240;
  const targetCenterX = discRect.left + discRect.width / 2;
  const targetCenterY = discRect.top + discRect.height / 2;

  let startCenterX = targetCenterX;
  let startCenterY = window.innerHeight - 120;
  let startScale = 0.28;

  if (sourceEl) {
    const srcRect = sourceEl.getBoundingClientRect();
    startCenterX = srcRect.left + srcRect.width / 2;
    startCenterY = srcRect.top + 18;
    startScale = Math.max(0.22, Math.min(0.45, srcRect.height / targetSize * 0.6));
  }

  const flyingDisc = document.createElement("div");
  flyingDisc.className = "flying-disc";
  flyingDisc.style.width = `${targetSize}px`;
  flyingDisc.style.height = `${targetSize}px`;
  flyingDisc.style.left = `${targetCenterX - targetSize / 2}px`;
  flyingDisc.style.top = `${targetCenterY - targetSize / 2}px`;
  flyingDisc.innerHTML = `
    <div class="flying-disc__grooves"></div>
    <div class="flying-disc__label">
      <img src="${album.coverUrl}" alt="" />
    </div>
  `;
  dom.flyingLayer.appendChild(flyingDisc);

  const dx = startCenterX - targetCenterX;
  const dy = startCenterY - targetCenterY;

  // Step 1: Slide up out of the spine, Step 2: Arc smoothly onto the platter
  const anim = flyingDisc.animate(
    [
      {
        transform: `translate(${dx}px, ${dy + 56}px) scale(${startScale * 0.86}) rotate(-25deg)`,
        opacity: 0.4,
      },
      {
        transform: `translate(${dx}px, ${dy - 46}px) scale(${startScale}) rotate(15deg)`,
        opacity: 1,
        offset: 0.34,
      },
      {
        transform: "translate(0px, 0px) scale(1) rotate(180deg)",
        opacity: 1,
      },
    ],
    {
      duration: 680,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );

  // Immediately update metadata on player card for snappy feedback
  updateActiveAlbumUI(album);

  anim.onfinish = () => {
    flyingDisc.remove();
    dom.vinylDisc.classList.remove("is-hidden-for-flight");
    dom.vinylDisc.classList.add("is-loaded");
    state.isAnimatingFlight = false;
    setPlaying(true);
  };
}

function updateActiveAlbumUI(album) {
  dom.vinylLabelArt.src = album.coverUrl;
  dom.vinylLabelCode.textContent = album.code;
  dom.vinylLabelTitle.textContent = album.album;

  dom.playerCover.src = album.coverUrl;
  dom.playerTitle.textContent = album.album;
  dom.playerArtist.textContent = album.artist;
  dom.playerCard.classList.add("has-album");

  const leadTrack = album.tracks?.[0] || album.album;
  dom.activeTrackLine.textContent = `${album.code} · ${leadTrack}`;

  // Subtle accent preview for Stage 1 (Stage 4 will extract from canvas)
  document.documentElement.style.setProperty("--accent-color", album.accent || "#d97745");
}

/* ---------- Playback State & Tonearm ---------- */
function setPlaying(playing) {
  if (state.activeIndex < 0) {
    // If user presses Play before picking a spine, start with the first record
    handleSpineSelect(0);
    return;
  }

  state.isPlaying = playing;

  dom.turntable.classList.toggle("is-spinning", playing);
  dom.turntable.classList.toggle("is-paused", !playing);
  dom.turntable.classList.toggle("is-tonearm-engaged", playing);

  dom.playerCard.classList.toggle("is-playing", playing);
  dom.statusPill.classList.toggle("is-playing", playing);

  dom.playerEyebrow.textContent = playing ? "NOW SPINNING" : "CUED ON DECK";
  dom.deckStatusLabel.textContent = playing
    ? `SPINNING · ${state.albums[state.activeIndex].code}`
    : `PAUSED · ${state.albums[state.activeIndex].code}`;

  syncActiveSpineStyles();
}

function togglePlayPause() {
  if (state.activeIndex < 0) {
    handleSpineSelect(0);
    return;
  }
  setPlaying(!state.isPlaying);
}

function stepShelf(delta) {
  if (!state.albums.length) return;
  const nextIdx =
    state.activeIndex < 0
      ? 0
      : (state.activeIndex + delta + state.albums.length) % state.albums.length;
  handleSpineSelect(nextIdx);
}

/* ---------- Canvas Waveform (Stage 1 Standby / Preview Trace) ---------- */
function startWaveformLoop() {
  const canvas = dom.waveformCanvas;
  const ctx = canvas.getContext("2d");

  function drawFrame(now) {
    if (!state.lastFrameTime) state.lastFrameTime = now;
    const dt = Math.min(0.05, (now - state.lastFrameTime) / 1000);
    state.lastFrameTime = now;

    if (state.isPlaying) {
      state.waveformPhase += dt * 4.2;
      state.elapsedSeconds += dt;
      dom.waveformTimeLabel.textContent = formatTime(state.elapsedSeconds);
    }

    const w = canvas.width;
    const h = canvas.height;
    const midY = h / 2;

    ctx.clearRect(0, 0, w, h);

    // Subtle center baseline
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    // Waveform bars / trace
    const accent = getComputedStyle(document.documentElement)
      .getPropertyValue("--accent-color")
      .trim() || "#d97745";

    const barCount = 76;
    const step = w / barCount;

    for (let i = 0; i < barCount; i++) {
      const x = i * step + step * 0.5;
      let amp = 2;

      if (state.isPlaying) {
        const waveA = Math.sin(i * 0.24 + state.waveformPhase);
        const waveB = Math.cos(i * 0.11 - state.waveformPhase * 1.4);
        const envelope = Math.sin((i / (barCount - 1)) * Math.PI);
        amp = 4 + Math.abs(waveA * 0.65 + waveB * 0.35) * 28 * envelope;
      } else if (state.activeIndex >= 0) {
        amp = 3 + Math.abs(Math.sin(i * 0.35)) * 3;
      }

      ctx.strokeStyle = state.isPlaying ? accent : "rgba(242, 239, 233, 0.24)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, midY - amp);
      ctx.lineTo(x, midY + amp);
      ctx.stroke();
    }

    requestAnimationFrame(drawFrame);
  }

  requestAnimationFrame(drawFrame);
}

/* ---------- Event Listeners ---------- */
function bindEvents() {
  dom.btnViewShelf.addEventListener("click", () => setViewMode("shelf"));
  dom.btnViewPile.addEventListener("click", () => setViewMode("pile"));

  dom.btnPlayPause.addEventListener("click", togglePlayPause);
  dom.btnPrev.addEventListener("click", () => stepShelf(-1));
  dom.btnNext.addEventListener("click", () => stepShelf(1));

  dom.vinylDisc.addEventListener("click", togglePlayPause);
  dom.vinylDisc.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePlayPause();
    }
  });

  // Horizontal wheel scrolling convenience for the shelf
  dom.shelfViewport.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        dom.shelfViewport.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Keyboard navigation
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlayPause();
    } else if (e.code === "ArrowRight") {
      stepShelf(1);
    } else if (e.code === "ArrowLeft") {
      stepShelf(-1);
    }
  });
}

/* ---------- Utilities ---------- */
function formatTime(sec) {
  const s = Math.floor(sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

init();
