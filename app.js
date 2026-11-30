/* ==========================================================================
   DEADWX — Vinyl Record Shop & Listening Room
   Stage 2: Spotify PKCE Login, Real Listening Data & Song-by-Song Navigation
   ========================================================================== */

const CLIENT_ID =
  window.DEADWX_CONFIG?.CLIENT_ID ||
  localStorage.getItem("deadwx_client_id") ||
  "YOUR_SPOTIFY_CLIENT_ID";
// Redirect automatically from localhost to 127.0.0.1 because Spotify rejects "localhost" redirect URIs
if (window.location.hostname === "localhost") {
  window.location.replace(
    window.location.href.replace("://localhost", "://127.0.0.1")
  );
}
const REDIRECT_URI = `${window.location.origin}${window.location.pathname}`;
const SPOTIFY_SCOPES = [
  "user-top-read",
  "user-read-recently-played",
  "user-read-currently-playing",
].join(" ");

const STORAGE_KEYS = {
  tokens: "deadwx_spotify_tokens",
  verifier: "deadwx_pkce_verifier",
  oauthState: "deadwx_pkce_state",
  clientId: "deadwx_client_id",
};

const SPINE_SWATCHES = [
  { bg: "#c95b2b", fg: "#140e0b", accent: "#d96b38" },
  { bg: "#dcd8cf", fg: "#151515", accent: "#b8b2a4" },
  { bg: "#ba3b2e", fg: "#f7efe4", accent: "#df533f" },
  { bg: "#252629", fg: "#ebe8e0", accent: "#d67b36" },
  { bg: "#2f5d62", fg: "#eef2ef", accent: "#4c8b91" },
  { bg: "#1c3454", fg: "#e7ecf2", accent: "#4874ab" },
  { bg: "#d6a444", fg: "#17130b", accent: "#e0b04f" },
  { bg: "#49694f", fg: "#f2f4ef", accent: "#6c9473" },
  { bg: "#223c63", fg: "#eef2f8", accent: "#4d78b8" },
  { bg: "#a84420", fg: "#f8ede3", accent: "#cc5c31" },
  { bg: "#cabfae", fg: "#191815", accent: "#a99e8d" },
  { bg: "#31363d", fg: "#e4e7ec", accent: "#657180" },
  { bg: "#b96e26", fg: "#171008", accent: "#d98938" },
  { bg: "#8a2b3f", fg: "#f7eaed", accent: "#b54259" },
];

/* ---------- Placeholder Demo Crate (Fallback / Logged-Out Preview) ---------- */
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
    tracks: [
      "Best Foot Forward",
      "Building Steam with a Grain of Salt",
      "The Number Song",
      "Changeling",
      "Midnight in a Perfect World",
    ],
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
    tracks: ["Xtal", "Tha", "Pulsewidth", "Ageispolis", "Heliosphan"],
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
    tracks: ["15 Step", "Bodysnatchers", "Nude", "Weird Fishes / Arpeggi", "Reckoner"],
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
    tracks: ["Accordion", "Meat Grinder", "Bistro", "Raid", "All Caps"],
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
    tracks: ["1/1", "2/1", "1/2", "2/2"],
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
    tracks: ["Mysterons", "Sour Times", "Strangers", "Roads", "Glory Box"],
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
    tracks: ["Movement 1", "Movement 2", "Movement 5", "Movement 6"],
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
    tracks: ["Nikes", "Ivy", "Pink + White", "Self Control", "White Ferrari"],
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
    tracks: ["So What", "Freddie Freeloader", "Blue in Green", "All Blues", "Flamenco Sketches"],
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
    tracks: ["Ready Lets Go", "Music Is Math", "Gyroscope", "Julie and Candy"],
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
    tracks: ["Hidden Place", "Cocoon", "It's Not Up to You", "Pagan Poetry"],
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
    tracks: ["Archangel", "Near Dark", "Ghost Hardware", "Etched Headplate"],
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
    tracks: ["Chameleon", "Watermelon Man", "Sly", "Vein Melter"],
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
    tracks: ["Only Shallow", "Loomer", "To Here Knows When", "When You Sleep", "Sometimes"],
  },
];

/* ---------- Procedural Cover Art Generator (Demo Mode) ---------- */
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

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.fillRect(22, size - 54, 72, 22);
  ctx.fillStyle = "#111113";
  ctx.font = "600 11px monospace";
  ctx.fillText(album.code, 30, size - 39);

  return canvas.toDataURL("image/png");
}

/* ---------- Application State ---------- */
const state = {
  mode: "logged_out", // "logged_out" | "spotify" | "demo"
  userProfile: null,
  timeRange: "medium_term", // "short_term" | "medium_term" | "long_term"
  albums: [],
  activeIndex: -1,
  activeTrackIndex: 0,
  isPlaying: false,
  isAnimatingFlight: false,
  viewMode: "shelf", // "shelf" | "pile"
  waveformPhase: 0,
  elapsedSeconds: 0,
  lastFrameTime: 0,
  refreshPromise: null,
  playbackRequestId: 0,
  audioStatus: "idle", // "idle" | "loading" | "playing" | "paused" | "no_preview" | "blocked" | "live_visual"
  loadedTrackKey: null,
  hasUserGesture: false,
  visualSyncOnly: false,
  crackleEnabled: true,
  liveSyncEnabled: true,
  liveSyncTimer: null,
  lastRemoteTrackId: null,
  lastRemoteIsPlaying: null,
  volume: 0.85,
  isMuted: false,
  filterQuery: "",
};

/* ---------- DOM References ---------- */
const dom = {
  recordShelf: document.getElementById("recordShelf"),
  shelfViewport: document.getElementById("shelfViewport"),
  btnViewShelf: document.getElementById("btnViewShelf"),
  btnViewPile: document.getElementById("btnViewPile"),
  collectionCountLabel: document.getElementById("collectionCountLabel"),
  timeRangeSwitch: document.getElementById("timeRangeSwitch"),
  collectionHint: document.getElementById("collectionHint"),

  digSearchWrap: document.getElementById("digSearchWrap"),
  digSearchBox: document.getElementById("digSearchBox"),
  crateSearchInput: document.getElementById("crateSearchInput"),
  btnClearSearch: document.getElementById("btnClearSearch"),
  catalogPopover: document.getElementById("catalogPopover"),
  btnCloseCatalogPopover: document.getElementById("btnCloseCatalogPopover"),
  catalogSearchStatus: document.getElementById("catalogSearchStatus"),
  catalogSearchResults: document.getElementById("catalogSearchResults"),

  turntable: document.getElementById("turntable"),
  vinylDisc: document.getElementById("vinylDisc"),
  vinylLabelArt: document.getElementById("vinylLabelArt"),
  vinylLabelCode: document.getElementById("vinylLabelCode"),
  vinylLabelTitle: document.getElementById("vinylLabelTitle"),
  deckStatusLabel: document.getElementById("deckStatusLabel"),
  activeTrackLine: document.getElementById("activeTrackLine"),
  waveformTimeLabel: document.getElementById("waveformTimeLabel"),
  trackStrip: document.getElementById("trackStrip"),
  btnPrevLp: document.getElementById("btnPrevLp"),
  btnNextLp: document.getElementById("btnNextLp"),
  btnCrackleToggle: document.getElementById("btnCrackleToggle"),

  playerCard: document.getElementById("playerCard"),
  playerCover: document.getElementById("playerCover"),
  btnSleeveNotes: document.getElementById("btnSleeveNotes"),
  playerEyebrow: document.getElementById("playerEyebrow"),
  playerTitle: document.getElementById("playerTitle"),
  playerArtist: document.getElementById("playerArtist"),
  btnOpenSpotify: document.getElementById("btnOpenSpotify"),
  btnPrev: document.getElementById("btnPrev"),
  btnPlayPause: document.getElementById("btnPlayPause"),
  btnNext: document.getElementById("btnNext"),
  btnMute: document.getElementById("btnMute"),
  volumeSlider: document.getElementById("volumeSlider"),
  volumeReadout: document.getElementById("volumeReadout"),

  btnLiveSync: document.getElementById("btnLiveSync"),
  liveSyncLabel: document.getElementById("liveSyncLabel"),
  statusPill: document.getElementById("statusPill"),
  statusText: document.getElementById("statusText"),
  btnAuthAction: document.getElementById("btnAuthAction"),

  sleeveModal: document.getElementById("sleeveModal"),
  sleeveModalCover: document.getElementById("sleeveModalCover"),
  sleeveModalCode: document.getElementById("sleeveModalCode"),
  sleeveModalTitle: document.getElementById("sleeveModalTitle"),
  sleeveModalArtist: document.getElementById("sleeveModalArtist"),
  sleeveModalStats: document.getElementById("sleeveModalStats"),
  sleeveModalTracks: document.getElementById("sleeveModalTracks"),
  btnCloseSleeve: document.getElementById("btnCloseSleeve"),
  sleeveModalSpotify: document.getElementById("sleeveModalSpotify"),

  authOverlay: document.getElementById("authOverlay"),
  authClientIdWrap: document.getElementById("authClientIdWrap"),
  clientIdInput: document.getElementById("clientIdInput"),
  authOverlayError: document.getElementById("authOverlayError"),
  btnConnectSpotify: document.getElementById("btnConnectSpotify"),
  btnUseDemo: document.getElementById("btnUseDemo"),

  errorBanner: document.getElementById("errorBanner"),
  errorBannerMsg: document.getElementById("errorBannerMsg"),
  btnDismissError: document.getElementById("btnDismissError"),

  flyingLayer: document.getElementById("flyingLayer"),
  waveformCanvas: document.getElementById("waveformCanvas"),
};

/* ---------- Initialization ---------- */
async function init() {
  bindEvents();
  startWaveformLoop();

  // Check if returning from Spotify OAuth redirect
  const callbackHandled = await handleOAuthCallback();
  if (callbackHandled === "error") {
    loadDemoCrate(false);
    showAuthOverlay();
    return;
  }

  const tokens = readCachedTokens();
  if (tokens && (tokens.access_token || tokens.refresh_token)) {
    await connectAndLoadSpotify();
  } else {
    loadDemoCrate(false);
    showAuthOverlay();
  }
}

/* ==========================================================================
   Spotify PKCE Authentication & Token Management
   ========================================================================== */

function generateRandomString(length) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

async function createCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function readCachedTokens() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.tokens);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveTokens(tokenPayload) {
  const existing = readCachedTokens() || {};
  const expiresIn = Number(tokenPayload.expires_in) || 3600;
  const cached = {
    access_token: tokenPayload.access_token,
    refresh_token: tokenPayload.refresh_token || existing.refresh_token || null,
    expires_at: Date.now() + expiresIn * 1000,
  };
  localStorage.setItem(STORAGE_KEYS.tokens, JSON.stringify(cached));
  return cached;
}

function clearTokens() {
  localStorage.removeItem(STORAGE_KEYS.tokens);
  localStorage.removeItem(STORAGE_KEYS.verifier);
  localStorage.removeItem(STORAGE_KEYS.oauthState);
}

function getEffectiveClientId() {
  const fromConfig = window.DEADWX_CONFIG?.CLIENT_ID;
  if (fromConfig && fromConfig !== "YOUR_SPOTIFY_CLIENT_ID") {
    return fromConfig.trim();
  }
  const fromStorage = localStorage.getItem(STORAGE_KEYS.clientId);
  if (fromStorage && fromStorage !== "YOUR_SPOTIFY_CLIENT_ID") {
    return fromStorage.trim();
  }
  if (CLIENT_ID && CLIENT_ID !== "YOUR_SPOTIFY_CLIENT_ID") {
    return CLIENT_ID.trim();
  }
  return "";
}

async function startSpotifyLogin() {
  hideAuthError();
  hideErrorBanner();

  if (dom.clientIdInput) {
    const typed = dom.clientIdInput.value.trim();
    if (typed && typed !== "YOUR_SPOTIFY_CLIENT_ID") {
      localStorage.setItem(STORAGE_KEYS.clientId, typed);
    }
  }

  const clientId = getEffectiveClientId();
  if (!clientId) {
    if (dom.authClientIdWrap) dom.authClientIdWrap.hidden = false;
    showAuthError("Please enter your Spotify Client ID above to connect.");
    dom.clientIdInput?.focus();
    return;
  }

  const verifier = generateRandomString(64);
  const challenge = await createCodeChallenge(verifier);
  const oauthState = generateRandomString(24);

  localStorage.setItem(STORAGE_KEYS.verifier, verifier);
  localStorage.setItem(STORAGE_KEYS.oauthState, oauthState);

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SPOTIFY_SCOPES,
    redirect_uri: REDIRECT_URI,
    state: oauthState,
    code_challenge_method: "S256",
    code_challenge: challenge,
  });

  window.location.assign(`https://accounts.spotify.com/authorize?${params.toString()}`);
}

async function handleOAuthCallback() {
  const params = new URLSearchParams(window.location.search);
  const error = params.get("error");
  const code = params.get("code");
  const returnedState = params.get("state");

  if (!error && !code) return "none";

  // Clean URL query params immediately
  window.history.replaceState({}, document.title, window.location.pathname);

  if (error) {
    showAuthError(
      error === "access_denied"
        ? "Spotify authorization was cancelled. Connect again whenever you're ready."
        : `Spotify login error: ${error}`
    );
    return "error";
  }

  const expectedState = localStorage.getItem(STORAGE_KEYS.oauthState);
  const verifier = localStorage.getItem(STORAGE_KEYS.verifier);

  if (!verifier || (expectedState && returnedState !== expectedState)) {
    clearTokens();
    showAuthError("Login session expired or did not match. Please click Connect Spotify again.");
    return "error";
  }

  try {
    const clientId = getEffectiveClientId();
    if (!clientId) {
      throw new Error("Missing Spotify Client ID. Enter it above and reconnect.");
    }

    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: verifier,
    });

    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error_description || data.error || "Could not exchange Spotify authorization code.");
    }

    saveTokens(data);
    localStorage.removeItem(STORAGE_KEYS.verifier);
    localStorage.removeItem(STORAGE_KEYS.oauthState);
    return "ok";
  } catch (err) {
    clearTokens();
    showAuthError(err.message || "Failed to complete Spotify login.");
    return "error";
  }
}

async function refreshAccessToken(refreshToken) {
  if (!refreshToken) throw new Error("Session expired. Please reconnect Spotify.");

  const clientId = getEffectiveClientId();
  if (!clientId) throw new Error("Please enter your Spotify Client ID to reconnect.");

  if (!state.refreshPromise) {
    state.refreshPromise = (async () => {
      const body = new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: clientId,
      });

      const res = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      const data = await res.json();
      if (!res.ok) {
        clearTokens();
        throw new Error(data.error_description || "Spotify session expired. Please reconnect.");
      }

      return saveTokens(data);
    })().finally(() => {
      state.refreshPromise = null;
    });
  }

  return state.refreshPromise;
}

async function getValidAccessToken(forceRefresh = false) {
  let tokens = readCachedTokens();
  if (!tokens) return null;

  const isExpiring = !tokens.expires_at || Date.now() >= tokens.expires_at - 60_000;
  if (forceRefresh || isExpiring || !tokens.access_token) {
    tokens = await refreshAccessToken(tokens.refresh_token);
  }
  return tokens.access_token;
}

async function spotifyFetch(endpoint, allowRetry = true) {
  const token = await getValidAccessToken(false);
  if (!token) {
    throw new Error("NOT_AUTHENTICATED");
  }

  const res = await fetch(`https://api.spotify.com${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (res.status === 204) return null;

  if (res.status === 401 && allowRetry) {
    await getValidAccessToken(true);
    return spotifyFetch(endpoint, false);
  }

  if (!res.ok) {
    let detail = "";
    try {
      const errJson = await res.json();
      detail = errJson?.error?.message || "";
    } catch {
      detail = "";
    }

    if (res.status === 401) {
      clearTokens();
      throw new Error("Spotify session expired. Please reconnect your account.");
    }
    if (res.status === 403) {
      throw new Error(
        "Spotify returned 403 Forbidden. In Spotify Developer Dashboard (Development Mode), make sure your Spotify account email is added under Settings -> User Management."
      );
    }
    if (res.status === 429) {
      throw new Error("Spotify rate limit reached. Please wait a few seconds and try again.");
    }
    throw new Error(detail || `Spotify API error (${res.status}). Please try again.`);
  }

  return res.json();
}

/* ==========================================================================
   Spotify Data Fetching & Album Grouping
   ========================================================================== */

async function connectAndLoadSpotify() {
  hideAuthOverlay();
  hideErrorBanner();
  dom.statusText.textContent = "SYNCING SPOTIFY...";
  dom.btnAuthAction.textContent = "DISCONNECT";
  dom.collectionCountLabel.textContent = "PRESSING YOUR CRATE...";

  try {
    const [profile, topTracksRes, recentRes, currentRes] = await Promise.all([
      spotifyFetch("/v1/me"),
      spotifyFetch(`/v1/me/top/tracks?limit=50&time_range=${state.timeRange}`),
      spotifyFetch("/v1/me/player/recently-played?limit=50"),
      spotifyFetch("/v1/me/player/currently-playing?additional_types=track").catch(() => null),
    ]);

    state.mode = "spotify";
    state.userProfile = profile;

    const displayName = profile?.display_name || profile?.id || "SPOTIFY USER";
    dom.statusText.textContent = displayName.toUpperCase();
    dom.btnAuthAction.textContent = "DISCONNECT";
    dom.timeRangeSwitch.hidden = false;
    dom.btnLiveSync.hidden = false;

    const groupedAlbums = groupTracksIntoAlbums(
      topTracksRes?.items || [],
      recentRes?.items || [],
      currentRes
    );

    if (!groupedAlbums.length) {
      showErrorBanner("No listening history returned for this time range yet. Try switching to 6 months or All time.");
      state.albums = [];
      renderCollection();
      return;
    }

    state.albums = groupedAlbums;
    state.activeIndex = -1;
    state.activeTrackIndex = 0;
    renderCollection();
    hydrateSpineColors(state.albums);

    // Auto-load currently playing album onto the turntable if user is listening now
    if (currentRes && currentRes.item && currentRes.item.album) {
      const currentAlbId = currentRes.item.album.id;
      const currentTrackId = currentRes.item.id;
      state.lastRemoteTrackId = currentTrackId;
      state.lastRemoteIsPlaying = currentRes.is_playing !== false;
      updateLiveBadge(state.lastRemoteIsPlaying);

      const albIdx = state.albums.findIndex((a) => a.spotifyId === currentAlbId);
      if (albIdx >= 0) {
        const trackIdx = Math.max(
          0,
          state.albums[albIdx].tracks.findIndex((t) => t.id === currentTrackId)
        );
        // Load visually on startup without tripping browser autoplay / AudioContext warnings
        loadAlbumOntoTurntable(
          albIdx,
          trackIdx,
          null,
          currentRes.is_playing !== false,
          !state.hasUserGesture
        );
      }
    } else {
      updateLiveBadge(false);
    }

    startLiveSync();
  } catch (err) {
    if (err.message === "NOT_AUTHENTICATED" || err.message.includes("reconnect")) {
      logoutToConnectScreen(err.message === "NOT_AUTHENTICATED" ? "" : err.message);
      return;
    }
    showErrorBanner(err.message || "Could not load your Spotify listening data.");
    if (!state.albums.length) {
      loadDemoCrate(false);
    }
  }
}

async function switchTimeRange(newRange) {
  if (state.mode !== "spotify" || state.timeRange === newRange) return;
  state.timeRange = newRange;
  syncTimeRangeUI();

  dom.collectionCountLabel.textContent = "UPDATING CRATE...";
  hideErrorBanner();

  try {
    const [topTracksRes, recentRes, currentRes] = await Promise.all([
      spotifyFetch(`/v1/me/top/tracks?limit=50&time_range=${state.timeRange}`),
      spotifyFetch("/v1/me/player/recently-played?limit=50"),
      spotifyFetch("/v1/me/player/currently-playing").catch(() => null),
    ]);

    const prevAlbumId = state.albums[state.activeIndex]?.spotifyId;
    const grouped = groupTracksIntoAlbums(
      topTracksRes?.items || [],
      recentRes?.items || [],
      currentRes
    );

    if (!grouped.length) {
      showErrorBanner("No albums found in this time range.");
      return;
    }

    state.albums = grouped;
    const keptIdx = prevAlbumId ? state.albums.findIndex((a) => a.spotifyId === prevAlbumId) : -1;
    state.activeIndex = keptIdx;
    renderCollection();
    hydrateSpineColors(state.albums);
  } catch (err) {
    showErrorBanner(err.message || "Failed to switch Spotify time range.");
  }
}

function groupTracksIntoAlbums(topTracks, recentItems, currentPlayback) {
  const albumMap = new Map();

  function upsertTrack(rawTrack, source) {
    if (!rawTrack || !rawTrack.album || !rawTrack.album.id) return;
    const alb = rawTrack.album;
    const albId = alb.id;

    if (!albumMap.has(albId)) {
      const idx = albumMap.size;
      const swatch = getDeterministicSwatch(albId, idx);
      const coverUrl =
        alb.images?.[0]?.url ||
        alb.images?.[1]?.url ||
        alb.images?.[2]?.url ||
        "";

      albumMap.set(albId, {
        id: `sp-${albId}`,
        spotifyId: albId,
        code: `DWX-${String(idx + 1).padStart(2, "0")}`,
        album: alb.name,
        artist: (alb.artists || []).map((a) => a.name).join(", ") || "Unknown Artist",
        coverUrl,
        albumUrl: alb.external_urls?.spotify || `https://open.spotify.com/album/${albId}`,
        totalTracks: alb.total_tracks || 1,
        releaseDate: alb.release_date || "",
        spineBg: swatch.bg,
        spineFg: swatch.fg,
        accent: swatch.accent,
        spineWidth: 35 + ((idx * 7) % 10),
        spineHeight: 158 + ((idx * 13) % 34),
        pileTilt: ((idx % 5) - 2) * 2.6,
        pileY: ((idx * 5) % 9) - 4,
        tracks: [],
        trackIds: new Set(),
        fullTracksLoaded: false,
      });
    }

    const entry = albumMap.get(albId);
    if (!entry.trackIds.has(rawTrack.id)) {
      entry.trackIds.add(rawTrack.id);
      entry.tracks.push({
        id: rawTrack.id,
        name: rawTrack.name,
        artist: (rawTrack.artists || []).map((a) => a.name).join(", ") || entry.artist,
        durationMs: rawTrack.duration_ms || 0,
        trackNumber: rawTrack.track_number || entry.tracks.length + 1,
        spotifyUrl: rawTrack.external_urls?.spotify || `https://open.spotify.com/track/${rawTrack.id}`,
        previewUrl: rawTrack.preview_url || null,
        played: true,
        source,
      });
    }
  }

  // Put currently playing track first so it sits at the front of the shelf
  if (currentPlayback && currentPlayback.item) {
    upsertTrack(currentPlayback.item, "currently-playing");
  }

  // Group top tracks for the selected time range
  topTracks.forEach((track) => upsertTrack(track, "top"));

  // Merge recently played tracks
  recentItems.forEach((item) => {
    if (item && item.track) upsertTrack(item.track, "recent");
  });

  // Sort tracks inside each album by trackNumber while cleaning helper Set
  return Array.from(albumMap.values()).map((entry, idx) => {
    entry.code = `DWX-${String(idx + 1).padStart(2, "0")}`;
    entry.tracks.sort((a, b) => a.trackNumber - b.trackNumber);
    delete entry.trackIds;
    return entry;
  });
}

async function hydrateAlbumTracks(album) {
  if (!album || !album.spotifyId || album.fullTracksLoaded || state.mode !== "spotify") return;
  if (album.totalTracks <= album.tracks.length) {
    album.fullTracksLoaded = true;
    return;
  }

  try {
    const res = await spotifyFetch(`/v1/albums/${album.spotifyId}/tracks?limit=50`);
    const items = res?.items || [];
    if (!items.length) {
      album.fullTracksLoaded = true;
      return;
    }

    const existingMap = new Map(album.tracks.map((t) => [t.id, t]));
    const currentTrackId = album.tracks[state.activeTrackIndex]?.id;

    album.tracks = items.map((t) => {
      const prev = existingMap.get(t.id);
      return {
        id: t.id,
        name: t.name,
        artist: (t.artists || []).map((a) => a.name).join(", ") || album.artist,
        durationMs: t.duration_ms || 0,
        trackNumber: t.track_number || 1,
        spotifyUrl: t.external_urls?.spotify || prev?.spotifyUrl || `https://open.spotify.com/track/${t.id}`,
        previewUrl: t.preview_url || prev?.previewUrl || null,
        played: Boolean(prev),
        source: prev ? "played" : "album",
      };
    });
    album.fullTracksLoaded = true;

    // Keep the exact song selected if this album is still on the turntable
    if (state.albums[state.activeIndex]?.id === album.id) {
      const updatedIdx = currentTrackId
        ? album.tracks.findIndex((t) => t.id === currentTrackId)
        : 0;
      state.activeTrackIndex = updatedIdx >= 0 ? updatedIdx : 0;
      updateActiveTrackUI(album);
      if (!dom.sleeveModal.hidden) {
        renderSleeveModalContent(album);
      }
    }
  } catch {
    // Non-blocking: keep the played tracks if album tracklist lookup fails
    album.fullTracksLoaded = true;
  }
}

function getDeterministicSwatch(seedStr, fallbackIdx) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return SPINE_SWATCHES[(hash + fallbackIdx) % SPINE_SWATCHES.length];
}

/* ---------- Demo Crate Loader ---------- */
function loadDemoCrate(showStatusDemo = true) {
  stopLiveSync();
  state.mode = "demo";
  state.userProfile = null;
  state.lastRemoteTrackId = null;
  state.albums = PLACEHOLDER_ALBUMS.map((alb, idx) => ({
    ...alb,
    coverUrl: generateSleeveCoverDataUrl(alb),
    tracks: alb.tracks.map((name, tIdx) => ({
      id: `${alb.id}-t${tIdx + 1}`,
      name,
      artist: alb.artist,
      durationMs: 210000,
      trackNumber: tIdx + 1,
      played: true,
    })),
    fullTracksLoaded: true,
    spineWidth: 35 + ((idx * 7) % 10),
    spineHeight: 158 + ((idx * 13) % 34),
    pileTilt: ((idx % 5) - 2) * 2.6,
    pileY: ((idx * 5) % 9) - 4,
  }));

  state.activeIndex = -1;
  state.activeTrackIndex = 0;
  dom.timeRangeSwitch.hidden = true;
  dom.btnLiveSync.hidden = true;
  dom.statusText.textContent = showStatusDemo ? "GUEST CRATE · DEMO" : "NOT CONNECTED";
  dom.btnAuthAction.textContent = "CONNECT";
  renderCollection();
}

function logoutToConnectScreen(errorMessage = "") {
  stopLiveSync();
  clearTokens();
  setPlaying(false, true);
  applyRgbTheme(DEFAULT_THEME_RGB);
  loadDemoCrate(false);
  if (errorMessage) {
    showAuthError(errorMessage);
  } else {
    hideAuthError();
  }
  showAuthOverlay();
}

/* ==========================================================================
   Shelf & Pile Rendering + Turntable Interaction
   ========================================================================== */

function renderCollection() {
  dom.recordShelf.innerHTML = "";
  const count = state.albums.length;
  const labelSuffix = state.mode === "spotify" ? "SPOTIFY PRESSINGS" : "PRESSINGS IN CRATE";
  dom.collectionCountLabel.textContent = `${count} ${labelSuffix}`;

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
  applyCrateFilter(state.filterQuery);
}

function syncActiveSpineStyles() {
  const spines = dom.recordShelf.querySelectorAll(".record-spine");
  spines.forEach((el, idx) => {
    const isActive = idx === state.activeIndex;
    el.classList.toggle("is-active", isActive);
    el.classList.toggle("is-pulled", isActive && state.isPlaying);
  });
}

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

function syncTimeRangeUI() {
  const buttons = dom.timeRangeSwitch.querySelectorAll(".range-btn");
  buttons.forEach((btn) => {
    const active = btn.dataset.range === state.timeRange;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function handleSpineSelect(index, spineEl) {
  if (index < 0 || index >= state.albums.length) return;
  unlockAudioOnGesture();

  if (index === state.activeIndex && !state.isAnimatingFlight) {
    togglePlayPause();
    return;
  }

  loadAlbumOntoTurntable(index, 0, spineEl, true);
}

function loadAlbumOntoTurntable(
  index,
  trackIndex = 0,
  spineEl = null,
  shouldPlay = true,
  visualOnly = false
) {
  const album = state.albums[index];
  if (!album) return;

  state.activeIndex = index;
  state.activeTrackIndex = Math.max(0, Math.min(trackIndex, Math.max(0, album.tracks.length - 1)));
  state.elapsedSeconds = 0;
  state.loadedTrackKey = null;
  state.visualSyncOnly = Boolean(visualOnly);
  pauseAudio();
  dom.waveformTimeLabel.textContent = "00:00";

  // Pre-warm iTunes 30s preview lookup while the vinyl flies onto the platter
  const targetTrack = album.tracks?.[state.activeTrackIndex];
  if (targetTrack && shouldPlay && !visualOnly) {
    lookupItunesPreview(album, targetTrack);
  }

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
  animateRecordToTurntable(album, targetSpine, shouldPlay, visualOnly);
  hydrateAlbumTracks(album);
}

function animateRecordToTurntable(album, sourceEl, shouldPlay = true, visualOnly = false) {
  dom.flyingLayer.innerHTML = "";
  state.isAnimatingFlight = true;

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
    startScale = Math.max(0.22, Math.min(0.45, (srcRect.height / targetSize) * 0.6));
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

  updateActiveAlbumUI(album);

  anim.onfinish = () => {
    flyingDisc.remove();
    dom.vinylDisc.classList.remove("is-hidden-for-flight");
    dom.vinylDisc.classList.add("is-loaded");
    state.isAnimatingFlight = false;
    if (shouldPlay && !visualOnly) playNeedleDropSound();
    setPlaying(shouldPlay, false, visualOnly);
  };
}

function updateActiveAlbumUI(album) {
  dom.vinylLabelArt.src = album.coverUrl;
  dom.vinylLabelCode.textContent = album.code;
  dom.vinylLabelTitle.textContent = album.album;

  dom.playerCover.src = album.coverUrl;
  dom.playerCard.classList.add("has-album");

  applyAlbumColorTheme(album);
  updateActiveTrackUI(album);
}

/* ==========================================================================
   Stage 4: Dominant Cover Color Extraction & Page Theme Matching
   ========================================================================== */

const DEFAULT_THEME_RGB = { r: 217, g: 119, b: 69 };
const extractedColorCache = new Map();
let activeColorRequestId = 0;

function extractDominantColor(imageUrl) {
  if (!imageUrl) {
    return Promise.resolve({ ...DEFAULT_THEME_RGB });
  }
  if (extractedColorCache.has(imageUrl)) {
    return extractedColorCache.get(imageUrl);
  }

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const sampleSize = 48;
        const canvas = document.createElement("canvas");
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve({ ...DEFAULT_THEME_RGB });
          return;
        }

        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
        const dominant = computeDominantRgbFromPixels(data);
        resolve(dominant || { ...DEFAULT_THEME_RGB });
      } catch {
        resolve({ ...DEFAULT_THEME_RGB });
      }
    };

    img.onerror = () => resolve({ ...DEFAULT_THEME_RGB });
    img.src = imageUrl;
  });

  extractedColorCache.set(imageUrl, promise);
  return promise;
}

function computeDominantRgbFromPixels(data) {
  const buckets = new Map();
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let totalValid = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    sumR += r;
    sumG += g;
    sumB += b;
    totalValid++;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = max === 0 ? 0 : (max - min) / max;

    // Ignore near-pure black and blown-out white when picking characteristic color
    if (lum < 18 || lum > 242) continue;

    const qr = Math.round(r / 20) * 20;
    const qg = Math.round(g / 20) * 20;
    const qb = Math.round(b / 20) * 20;
    const key = `${qr},${qg},${qb}`;

    // Favor vibrant, mid-tone album hues while respecting dominant area
    const midWeight = 1 - Math.abs(lum - 130) / 145;
    const scoreWeight = 1 + sat * 3.2 + Math.max(0, midWeight) * 0.9;

    const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0, score: 0 };
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    bucket.count += 1;
    bucket.score += scoreWeight;
    buckets.set(key, bucket);
  }

  if (buckets.size === 0) {
    if (!totalValid) return null;
    return {
      r: Math.round(sumR / totalValid),
      g: Math.round(sumG / totalValid),
      b: Math.round(sumB / totalValid),
    };
  }

  let best = null;
  for (const bucket of buckets.values()) {
    if (!best || bucket.score > best.score) {
      best = bucket;
    }
  }

  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
  };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;

  if (h < 60) { rp = c; gp = x; }
  else if (h < 120) { rp = x; gp = c; }
  else if (h < 180) { gp = c; bp = x; }
  else if (h < 240) { gp = x; bp = c; }
  else if (h < 300) { rp = x; bp = c; }
  else { rp = c; bp = x; }

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

function applyRgbTheme({ r, g, b }) {
  const hsl = rgbToHsl(r, g, b);
  // Keep accents readable on the dark listening-room backdrop
  const accentL = Math.max(54, Math.min(72, hsl.l));
  const accentS = hsl.s < 12 ? hsl.s : Math.max(38, Math.min(82, hsl.s));
  const accent = hslToRgb(hsl.h, accentS, accentL);

  // Subtle dark editorial page tint derived from cover color mixed into #0c0c0d
  const bgR = Math.round(12 + r * 0.085);
  const bgG = Math.round(12 + g * 0.085);
  const bgB = Math.round(13 + b * 0.085);

  const root = document.documentElement;
  root.style.setProperty("--bg-base", `rgb(${bgR}, ${bgG}, ${bgB})`);
  root.style.setProperty("--ambient-rgb", `${accent.r}, ${accent.g}, ${accent.b}`);
  root.style.setProperty("--ambient-color", `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.2)`);
  root.style.setProperty("--accent-color", `rgb(${accent.r}, ${accent.g}, ${accent.b})`);
  root.style.setProperty("--accent-soft", `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.17)`);
}

async function applyAlbumColorTheme(album) {
  const reqId = ++activeColorRequestId;
  const rgb = await extractDominantColor(album?.coverUrl);
  if (reqId !== activeColorRequestId) return;
  applyRgbTheme(rgb || DEFAULT_THEME_RGB);
}

async function hydrateSpineColors(albums) {
  const queue = [...albums];
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const album = queue.shift();
      if (!album || !album.coverUrl) continue;
      const rgb = await extractDominantColor(album.coverUrl);
      if (!rgb) continue;

      const bgHex = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      const lum = 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
      const fgHex = lum > 148 ? "#141416" : "#f4f1ea";

      album.spineBg = bgHex;
      album.spineFg = fgHex;

      const idx = state.albums.indexOf(album);
      if (idx >= 0) {
        const el = dom.recordShelf.querySelector(`.record-spine[data-index="${idx}"]`);
        if (el) {
          el.style.setProperty("--spine-bg", bgHex);
          el.style.setProperty("--spine-fg", fgHex);
        }
      }
    }
  });
  await Promise.all(workers);
}

function updateActiveTrackUI(album) {
  const tracks = album.tracks || [];
  const track = tracks[state.activeTrackIndex] || tracks[0];
  const trackNum = state.activeTrackIndex + 1;
  const total = Math.max(1, tracks.length);

  dom.playerTitle.textContent = track ? track.name : album.album;
  dom.playerArtist.textContent = `${album.artist} · ${album.album}`;
  dom.activeTrackLine.textContent = track
    ? `${album.code} · ${String(trackNum).padStart(2, "0")}/${String(total).padStart(2, "0")} · ${track.name}`
    : `${album.code} · ${album.album}`;

  dom.playerEyebrow.textContent = `${state.isPlaying ? "NOW SPINNING" : "CUED ON DECK"} · ${trackNum}/${total}`;

  if (dom.btnOpenSpotify) {
    if (track?.spotifyUrl) {
      dom.btnOpenSpotify.href = track.spotifyUrl;
    } else if (album.albumUrl) {
      dom.btnOpenSpotify.href = album.albumUrl;
    } else {
      const q = encodeURIComponent(`${track?.name || album.album} ${album.artist}`);
      dom.btnOpenSpotify.href = `https://open.spotify.com/search/${q}`;
    }
    dom.btnOpenSpotify.hidden = false;
  }

  renderTrackStrip(album);
}

function renderTrackStrip(album) {
  const tracks = album.tracks || [];
  if (!tracks.length) {
    dom.trackStrip.hidden = true;
    dom.trackStrip.innerHTML = "";
    return;
  }

  dom.trackStrip.hidden = false;
  dom.trackStrip.innerHTML = "";

  tracks.forEach((t, idx) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "track-chip";
    if (idx === state.activeTrackIndex) chip.classList.add("is-active");
    chip.title = t.played ? `${t.name} (from your listening history)` : t.name;

    chip.innerHTML = `
      <span class="track-chip__num">${String(idx + 1).padStart(2, "0")}</span>
      <span class="track-chip__name">${escapeHtml(t.name)}</span>
      ${t.played ? '<span class="track-chip__played-dot" aria-hidden="true"></span>' : ""}
    `;

    chip.addEventListener("click", () => selectTrackOnActiveAlbum(idx));
    dom.trackStrip.appendChild(chip);
  });

  const activeChip = dom.trackStrip.querySelector(".track-chip.is-active");
  if (activeChip) {
    activeChip.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }
}

function selectTrackOnActiveAlbum(trackIdx, shouldPlay = true, visualOnly = false) {
  const album = state.albums[state.activeIndex];
  if (!album || !album.tracks.length) return;
  if (trackIdx < 0 || trackIdx >= album.tracks.length) return;

  if (!visualOnly) {
    unlockAudioOnGesture();
  }
  state.activeTrackIndex = trackIdx;
  state.elapsedSeconds = 0;
  state.loadedTrackKey = null;
  state.visualSyncOnly = Boolean(visualOnly);
  dom.waveformTimeLabel.textContent = "00:00";

  // Subtle tonearm cue hop when moving between songs on the same vinyl
  if (state.isPlaying) {
    dom.turntable.classList.remove("is-tonearm-engaged");
    setTimeout(() => {
      if (state.isPlaying) dom.turntable.classList.add("is-tonearm-engaged");
    }, 170);
  }

  updateActiveTrackUI(album);
  setPlaying(shouldPlay, false, visualOnly);
}

/* ==========================================================================
   Stage 3: Audio Engine (iTunes 30s Previews + Web Audio AnalyserNode)
   ========================================================================== */

const previewCache = new Map();

const audioEngine = {
  el: new Audio(),
  ctx: null,
  analyser: null,
  source: null,
  freqData: null,
  timeData: null,
  initialized: false,
};

audioEngine.el.crossOrigin = "anonymous";
audioEngine.el.preload = "auto";
audioEngine.el.volume = 0.85;

audioEngine.el.addEventListener("ended", () => {
  if (state.isPlaying && !state.visualSyncOnly) {
    stepTrack(1);
  }
});

audioEngine.el.addEventListener("error", () => {
  // Ignore spurious errors when src was intentionally cleared or paused
  if (!audioEngine.el.getAttribute("src")) return;
  if (state.isPlaying && !state.visualSyncOnly) {
    state.loadedTrackKey = null;
    state.audioStatus = "no_preview";
    updateDeckStatusText();
  }
});

function ensureAudioGraph() {
  if (audioEngine.initialized || !state.hasUserGesture) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.78;

  const source = ctx.createMediaElementSource(audioEngine.el);
  source.connect(analyser);
  analyser.connect(ctx.destination);

  audioEngine.ctx = ctx;
  audioEngine.analyser = analyser;
  audioEngine.source = source;
  audioEngine.freqData = new Uint8Array(analyser.frequencyBinCount);
  audioEngine.timeData = new Uint8Array(analyser.fftSize);
  audioEngine.initialized = true;
}

function unlockAudioOnGesture() {
  state.hasUserGesture = true;
  ensureAudioGraph();
  if (audioEngine.ctx && audioEngine.ctx.state === "suspended") {
    audioEngine.ctx.resume().catch(() => {});
  }
}

function getTrackCacheKey(album, track) {
  const artist = track?.artist || album?.artist || "";
  const title = track?.name || album?.album || "";
  return `${artist.toLowerCase()}::${title.toLowerCase()}`;
}

function normalizeText(str) {
  return String(str || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s*\((?:feat|ft|with|remaster|live|mono|stereo|deluxe|version|edit|acoustic|radio)[^)]*\)/gi, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/\s*-\s*(?:remaster|live|mono|stereo|single|radio edit|acoustic|deluxe).*$/gi, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasNonAsciiOrCjk(str) {
  return /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(String(str || ""));
}

async function fetchItunesResults(term, country = "") {
  const countryParam = country ? `&country=${country}` : "";
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=10${countryParam}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data.results) ? data.results : [];
}

function pickBestItunesMatch(results, trackName, artistName, albumName = "", allowLooseTitleOnly = false) {
  const targetTitle = normalizeText(trackName);
  const targetArtist = normalizeText((artistName || "").split(",")[0]);
  const targetAlbum = normalizeText(albumName);

  let best = null;
  let bestScore = -1;

  for (const item of results) {
    if (!item.previewUrl) continue;
    const itemTitle = normalizeText(item.trackName);
    const itemArtist = normalizeText(item.artistName);
    const itemAlbum = normalizeText(item.collectionName);
    if (!itemTitle) continue;

    let titleScore = 0;
    if (targetTitle && itemTitle === targetTitle) titleScore = 8;
    else if (targetTitle && (itemTitle.includes(targetTitle) || targetTitle.includes(itemTitle))) titleScore = 4;

    let artistScore = 0;
    if (targetArtist && itemArtist === targetArtist) artistScore = 7;
    else if (targetArtist && (itemArtist.includes(targetArtist) || targetArtist.includes(itemArtist))) artistScore = 4;

    let albumScore = 0;
    if (targetAlbum && itemAlbum && (itemAlbum.includes(targetAlbum) || targetAlbum.includes(itemAlbum))) {
      albumScore = 3;
    }

    // Require meaningful title match + (artist or album match, unless loose exact-title fallback is allowed)
    if (titleScore === 0) continue;
    if (artistScore === 0 && albumScore === 0) {
      if (!allowLooseTitleOnly || titleScore < 8) continue;
    }

    const totalScore = titleScore + artistScore + albumScore;
    if (totalScore > bestScore) {
      bestScore = totalScore;
      best = item;
    }
  }

  return best?.previewUrl || null;
}

async function lookupItunesPreview(album, track) {
  if (track?.previewUrl) {
    return track.previewUrl;
  }

  const key = getTrackCacheKey(album, track);
  if (previewCache.has(key)) {
    return previewCache.get(key);
  }

  const rawArtist = (track?.artist || album?.artist || "").split(",")[0].trim();
  const rawTitle = (track?.name || album?.album || "").trim();
  const cleanTitle = normalizeText(rawTitle) || rawTitle.toLowerCase();
  const cleanArtist = normalizeText(rawArtist) || rawArtist.toLowerCase();
  const albumTitle = album?.album || "";

  const promise = (async () => {
    const queries = [
      { term: `${rawTitle} ${rawArtist}`, country: "", loose: false },
    ];

    if (cleanTitle !== rawTitle.toLowerCase() || cleanArtist !== rawArtist.toLowerCase()) {
      queries.push({ term: `${cleanTitle} ${cleanArtist}`, country: "", loose: false });
    }

    // Regional storefronts help significantly for Cantonese/Mandarin/Japanese/Korean pressings
    if (hasNonAsciiOrCjk(`${rawTitle} ${rawArtist}`)) {
      queries.push({ term: `${cleanTitle} ${cleanArtist}`, country: "HK", loose: true });
      queries.push({ term: `${cleanTitle} ${cleanArtist}`, country: "TW", loose: true });
      queries.push({ term: `${cleanTitle} ${cleanArtist}`, country: "JP", loose: true });
      queries.push({ term: cleanTitle, country: "HK", loose: true });
    }

    // Title-only fallback when Spotify uses Romanized/Hanzi artist vs iTunes
    queries.push({ term: cleanTitle, country: "", loose: true });

    let hadNetworkError = false;

    for (const q of queries) {
      if (!q.term.trim()) continue;
      try {
        const results = await fetchItunesResults(q.term, q.country);
        const match = pickBestItunesMatch(results, rawTitle, rawArtist, albumTitle, q.loose);
        if (match) {
          return match;
        }
      } catch {
        hadNetworkError = true;
      }
    }

    // Never poison cache on transient network errors so retrying later works
    if (hadNetworkError) {
      previewCache.delete(key);
    }
    return null;
  })();

  previewCache.set(key, promise);
  const resolved = await promise;
  if (!resolved) {
    previewCache.delete(key);
  }
  return resolved;
}

async function playActiveTrackAudio() {
  const album = state.albums[state.activeIndex];
  if (!album) return;
  const track = album.tracks?.[state.activeTrackIndex] || { name: album.album, artist: album.artist };
  const trackKey = getTrackCacheKey(album, track);
  const reqId = ++state.playbackRequestId;

  // Resume existing loaded track cleanly
  if (state.loadedTrackKey === trackKey && audioEngine.el.getAttribute("src")) {
    try {
      ensureAudioGraph();
      if (audioEngine.ctx?.state === "suspended") {
        await audioEngine.ctx.resume();
      }
      await audioEngine.el.play();
      if (reqId !== state.playbackRequestId) return;
      state.audioStatus = "playing";
      updateDeckStatusText();
    } catch (err) {
      if (reqId !== state.playbackRequestId) return;
      handleAudioPlayError(err);
    }
    return;
  }

  // Stop previous track cleanly without triggering spurious empty-src errors
  audioEngine.el.pause();
  state.audioStatus = "loading";
  updateDeckStatusText();

  const previewUrl = await lookupItunesPreview(album, track);
  if (reqId !== state.playbackRequestId || !state.isPlaying) return;

  if (!previewUrl) {
    state.loadedTrackKey = null;
    state.audioStatus = "no_preview";
    updateDeckStatusText();
    return;
  }

  try {
    ensureAudioGraph();
    if (audioEngine.ctx?.state === "suspended") {
      await audioEngine.ctx.resume();
    }

    audioEngine.el.src = previewUrl;
    audioEngine.el.currentTime = 0;
    state.loadedTrackKey = trackKey;

    await audioEngine.el.play();
    if (reqId !== state.playbackRequestId) return;
    state.audioStatus = "playing";
    updateDeckStatusText();
  } catch (err) {
    if (reqId !== state.playbackRequestId) return;
    handleAudioPlayError(err);
  }
}

function handleAudioPlayError(err) {
  if (err?.name === "AbortError") return;
  if (err?.name === "NotAllowedError") {
    state.audioStatus = "blocked";
    setPlaying(false);
    return;
  }
  state.loadedTrackKey = null;
  state.audioStatus = "no_preview";
  updateDeckStatusText();
}

function pauseAudio() {
  state.playbackRequestId++;
  if (!audioEngine.el.paused) {
    audioEngine.el.pause();
  }
  if (state.audioStatus === "playing" || state.audioStatus === "loading") {
    state.audioStatus = "paused";
  }
}

function updateDeckStatusText() {
  const album = state.albums[state.activeIndex];
  if (!album) {
    dom.deckStatusLabel.textContent = "DECK IDLE · SELECT A SPINE";
    return;
  }

  if (!state.isPlaying) {
    dom.deckStatusLabel.textContent =
      state.audioStatus === "blocked"
        ? "CUED · CLICK PLAY FOR AUDIO"
        : `PAUSED · ${album.code}`;
    return;
  }

  if (state.visualSyncOnly) {
    dom.deckStatusLabel.textContent = `LIVE ON SPOTIFY · ${album.code} · PRESS PLAY TO PREVIEW`;
    return;
  }

  switch (state.audioStatus) {
    case "loading":
      dom.deckStatusLabel.textContent = `TUNING PREVIEW · ${album.code}`;
      break;
    case "playing":
      dom.deckStatusLabel.textContent = `SPINNING · ${album.code} · 30S PREVIEW`;
      break;
    case "no_preview":
      dom.deckStatusLabel.textContent = `NO 30S PREVIEW · USE SPOTIFY ↗`;
      break;
    default:
      dom.deckStatusLabel.textContent = `SPINNING · ${album.code}`;
      break;
  }
}

/* ---------- Playback State & Song-by-Song / Shelf Navigation ---------- */
function setPlaying(playing, silentIfUnloaded = false, visualOnly = false) {
  if (state.activeIndex < 0) {
    if (!silentIfUnloaded && state.albums.length) {
      handleSpineSelect(0);
    }
    return;
  }

  state.isPlaying = playing;
  state.visualSyncOnly = Boolean(visualOnly && playing);

  dom.turntable.classList.toggle("is-spinning", playing);
  dom.turntable.classList.toggle("is-paused", !playing);
  dom.turntable.classList.toggle("is-tonearm-engaged", playing);

  // Show Pause icon only when local preview audio is playing; keep Play icon in visual-sync mode
  dom.playerCard.classList.toggle("is-playing", playing && !state.visualSyncOnly);
  dom.statusPill.classList.toggle("is-playing", playing);

  const album = state.albums[state.activeIndex];
  if (album) {
    const trackNum = state.activeTrackIndex + 1;
    const total = Math.max(1, album.tracks.length);
    dom.playerEyebrow.textContent = `${playing ? "NOW SPINNING" : "CUED ON DECK"} · ${trackNum}/${total}`;
  }

  if (playing && !state.visualSyncOnly) {
    if (state.audioStatus === "blocked" || state.audioStatus === "live_visual") {
      state.audioStatus = "loading";
    }
    playActiveTrackAudio();
  } else if (playing && state.visualSyncOnly) {
    pauseAudio();
    state.audioStatus = "live_visual";
  } else {
    pauseAudio();
  }

  syncCrackleLoop();
  updateDeckStatusText();
  syncActiveSpineStyles();
  if (!dom.sleeveModal.hidden && album) {
    renderSleeveModalContent(album);
  }
}

/* ==========================================================================
   Feature 1: Web Audio Analog Needle Drop & Subtle Vinyl Crackle
   ========================================================================== */

const crackleNodes = {
  buffer: null,
  source: null,
  gain: null,
};

function ensureCrackleBuffer(ctx) {
  if (crackleNodes.buffer) return crackleNodes.buffer;
  const length = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.03 * white) / 1.03;
    let sample = lastOut * 1.4;
    if (Math.random() < 0.00055) {
      sample += (Math.random() * 2 - 1) * 0.55;
    }
    data[i] = sample;
  }
  crackleNodes.buffer = buffer;
  return buffer;
}

function playNeedleDropSound() {
  if (!state.crackleEnabled || state.isMuted || !state.hasUserGesture) return;
  if (!audioEngine.ctx || audioEngine.ctx.state !== "running") return;

  const ctx = audioEngine.ctx;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const thudGain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(105, now);
  osc.frequency.exponentialRampToValueAtTime(38, now + 0.09);

  thudGain.gain.setValueAtTime(0.001, now);
  thudGain.gain.linearRampToValueAtTime(0.08 * state.volume, now + 0.008);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

  osc.connect(thudGain);
  thudGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);

  const tickLen = Math.floor(ctx.sampleRate * 0.025);
  const tickBuf = ctx.createBuffer(1, tickLen, ctx.sampleRate);
  const ch = tickBuf.getChannelData(0);
  for (let i = 0; i < tickLen; i++) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (tickLen * 0.22));
  }
  const tickSrc = ctx.createBufferSource();
  tickSrc.buffer = tickBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1900;
  const tickGain = ctx.createGain();
  tickGain.gain.value = 0.06 * state.volume;
  tickSrc.connect(bp);
  bp.connect(tickGain);
  tickGain.connect(ctx.destination);
  tickSrc.start(now);
}

function syncCrackleLoop() {
  const shouldRun =
    state.isPlaying &&
    !state.visualSyncOnly &&
    state.crackleEnabled &&
    !state.isMuted &&
    audioEngine.ctx &&
    audioEngine.ctx.state === "running";

  if (!shouldRun) {
    if (crackleNodes.source) {
      try { crackleNodes.source.stop(); } catch {}
      try { crackleNodes.source.disconnect(); } catch {}
      crackleNodes.source = null;
    }
    return;
  }

  if (crackleNodes.source) {
    if (crackleNodes.gain) {
      crackleNodes.gain.gain.setTargetAtTime(0.024 * state.volume, audioEngine.ctx.currentTime, 0.05);
    }
    return;
  }

  const ctx = audioEngine.ctx;
  const src = ctx.createBufferSource();
  src.buffer = ensureCrackleBuffer(ctx);
  src.loop = true;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 340;

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 4200;

  const gain = ctx.createGain();
  gain.gain.value = 0.024 * state.volume;

  src.connect(hp);
  hp.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);
  src.start();

  crackleNodes.source = src;
  crackleNodes.gain = gain;
}

function toggleCrackle() {
  unlockAudioOnGesture();
  state.crackleEnabled = !state.crackleEnabled;
  dom.btnCrackleToggle.classList.toggle("is-active", state.crackleEnabled);
  dom.btnCrackleToggle.setAttribute("aria-pressed", String(state.crackleEnabled));
  syncCrackleLoop();
}

/* ==========================================================================
   Feature 3: Real-Time Live "Now Playing" Auto-Sync (3.5s + focus/visibility)
   ========================================================================== */

function updateLiveBadge(isRemotePlaying) {
  if (!dom.liveSyncLabel) return;
  if (!state.liveSyncEnabled) {
    dom.liveSyncLabel.textContent = "LIVE OFF";
    dom.btnLiveSync.classList.remove("is-active");
    return;
  }
  dom.btnLiveSync.classList.add("is-active");
  dom.liveSyncLabel.textContent = isRemotePlaying ? "LIVE · ON AIR" : "LIVE";
}

function startLiveSync() {
  stopLiveSync();
  if (state.mode !== "spotify" || !state.liveSyncEnabled) return;
  state.liveSyncTimer = window.setInterval(pollCurrentlyPlaying, 3500);
}

function stopLiveSync() {
  if (state.liveSyncTimer) {
    clearInterval(state.liveSyncTimer);
    state.liveSyncTimer = null;
  }
}

function toggleLiveSync() {
  state.liveSyncEnabled = !state.liveSyncEnabled;
  dom.btnLiveSync.setAttribute("aria-pressed", String(state.liveSyncEnabled));
  updateLiveBadge(Boolean(state.lastRemoteIsPlaying));
  if (state.liveSyncEnabled && state.mode === "spotify") {
    startLiveSync();
    pollCurrentlyPlaying();
  } else {
    stopLiveSync();
  }
}

async function pollCurrentlyPlaying() {
  if (state.mode !== "spotify" || !state.liveSyncEnabled || document.hidden) return;
  try {
    const currentRes = await spotifyFetch(
      "/v1/me/player/currently-playing?additional_types=track"
    );

    if (!currentRes || !currentRes.item || !currentRes.item.album) {
      if (state.lastRemoteIsPlaying) {
        state.lastRemoteIsPlaying = false;
        updateLiveBadge(false);
        if (state.visualSyncOnly && state.isPlaying) {
          setPlaying(false, true);
        }
      }
      return;
    }

    const track = currentRes.item;
    const remotePlaying = currentRes.is_playing !== false;
    updateLiveBadge(remotePlaying);

    const trackChanged = track.id !== state.lastRemoteTrackId;
    const playStateChanged = remotePlaying !== state.lastRemoteIsPlaying;
    if (!trackChanged && !playStateChanged) return;

    state.lastRemoteTrackId = track.id;
    state.lastRemoteIsPlaying = remotePlaying;

    // Keep local audio running only if the user is actively listening to a DEADWX preview
    const keepLocalPreview = !audioEngine.el.paused && !state.visualSyncOnly;
    const useVisualOnly = !keepLocalPreview;

    // If only play/pause changed on the same currently synced track, mirror it cleanly
    const activeAlbum = state.albums[state.activeIndex];
    const activeTrack = activeAlbum?.tracks?.[state.activeTrackIndex];
    if (!trackChanged && playStateChanged && activeTrack?.id === track.id) {
      if (useVisualOnly) {
        setPlaying(remotePlaying, true, true);
      }
      return;
    }

    const albId = track.album.id;
    let albIdx = state.albums.findIndex((a) => a.spotifyId === albId);

    if (albIdx < 0) {
      const merged = groupTracksIntoAlbums([], [], currentRes);
      if (merged.length) {
        state.albums.unshift(merged[0]);
        state.albums.forEach((a, i) => {
          a.code = `DWX-${String(i + 1).padStart(2, "0")}`;
        });
        renderCollection();
        hydrateSpineColors([state.albums[0]]);
        albIdx = 0;
      }
    }

    if (albIdx >= 0) {
      const album = state.albums[albIdx];
      let trackIdx = album.tracks.findIndex((t) => t.id === track.id);
      if (trackIdx < 0) {
        album.tracks.unshift({
          id: track.id,
          name: track.name,
          artist: (track.artists || []).map((a) => a.name).join(", ") || album.artist,
          durationMs: track.duration_ms || 0,
          trackNumber: track.track_number || 1,
          spotifyUrl: track.external_urls?.spotify || `https://open.spotify.com/track/${track.id}`,
          previewUrl: track.preview_url || null,
          played: true,
          source: "currently-playing",
        });
        trackIdx = 0;
      }

      // If same vinyl is already on the platter, switch tracks smoothly without re-flying the disc
      if (albIdx === state.activeIndex && !state.isAnimatingFlight) {
        selectTrackOnActiveAlbum(trackIdx, remotePlaying, useVisualOnly);
      } else {
        loadAlbumOntoTurntable(albIdx, trackIdx, null, remotePlaying, useVisualOnly);
      }
    }
  } catch {
    // Silent background polling
  }
}

/* ==========================================================================
   Feature 4: Back-Sleeve Liner Notes Modal
   ========================================================================== */

function openSleeveModal() {
  const album = state.albums[state.activeIndex];
  if (!album) return;
  renderSleeveModalContent(album);
  dom.sleeveModal.hidden = false;
  hydrateAlbumTracks(album);
}

function closeSleeveModal() {
  dom.sleeveModal.hidden = true;
}

function renderSleeveModalContent(album) {
  dom.sleeveModalCover.src = album.coverUrl;
  dom.sleeveModalCode.textContent = album.code;
  dom.sleeveModalTitle.textContent = album.album;
  dom.sleeveModalArtist.textContent = album.artist;

  const year = album.releaseDate ? album.releaseDate.slice(0, 4) : "PRESSING";
  const playedCount = (album.tracks || []).filter((t) => t.played).length;
  const totalTracks = album.totalTracks || album.tracks?.length || 1;
  dom.sleeveModalStats.textContent = `${year} · ${totalTracks} TRACKS · ${playedCount} IN YOUR ROTATION`;

  if (album.albumUrl) {
    dom.sleeveModalSpotify.href = album.albumUrl;
  } else {
    dom.sleeveModalSpotify.href = `https://open.spotify.com/search/${encodeURIComponent(`${album.album} ${album.artist}`)}`;
  }

  dom.sleeveModalTracks.innerHTML = "";
  (album.tracks || []).forEach((t, idx) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "sleeve-track-row";
    if (idx === state.activeTrackIndex) row.classList.add("is-active");

    const durLabel = t.durationMs ? formatTime(t.durationMs / 1000) : "00:30";
    row.innerHTML = `
      <span class="sleeve-track-row__num">${String(idx + 1).padStart(2, "0")}</span>
      <span class="sleeve-track-row__name">${escapeHtml(t.name)}</span>
      <span>${t.played ? '<span class="sleeve-track-row__played" title="In your Spotify listening history"></span>' : ""}</span>
      <span class="sleeve-track-row__dur">${durLabel}</span>
    `;
    row.addEventListener("click", () => {
      selectTrackOnActiveAlbum(idx);
      closeSleeveModal();
    });
    dom.sleeveModalTracks.appendChild(row);
  });
}

/* ==========================================================================
   Feature 5: Volume / Mute & Quick Crate Filter
   ========================================================================== */

function applyVolumeSettings() {
  const effectiveVol = state.isMuted ? 0 : state.volume;
  audioEngine.el.volume = effectiveVol;
  audioEngine.el.muted = state.isMuted;

  dom.volumeSlider.value = String(state.isMuted ? 0 : state.volume);
  dom.volumeReadout.textContent = state.isMuted ? "MUTE" : `${Math.round(state.volume * 100)}%`;
  dom.playerCard.classList.toggle("is-muted", state.isMuted || state.volume === 0);
  syncCrackleLoop();
}

function setVolume(val) {
  const clamped = Math.max(0, Math.min(1, Number(val)));
  state.volume = clamped;
  state.isMuted = clamped === 0;
  applyVolumeSettings();
}

function toggleMute() {
  unlockAudioOnGesture();
  if (state.isMuted) {
    state.isMuted = false;
    if (state.volume === 0) state.volume = 0.85;
  } else {
    state.isMuted = true;
  }
  applyVolumeSettings();
}

function applyCrateFilter(query) {
  state.filterQuery = query;
  const q = String(query || "").trim().toLowerCase();
  dom.btnClearSearch.hidden = q.length === 0;

  const spines = dom.recordShelf.querySelectorAll(".record-spine");
  let visibleCount = 0;

  spines.forEach((el) => {
    const idx = Number(el.dataset.index);
    const alb = state.albums[idx];
    const matches =
      !q ||
      (alb && (alb.album.toLowerCase().includes(q) || alb.artist.toLowerCase().includes(q)));
    el.classList.toggle("is-filtered-out", !matches);
    if (matches) visibleCount++;
  });

  const total = state.albums.length;
  const labelSuffix = state.mode === "spotify" ? "SPOTIFY PRESSINGS" : "PRESSINGS IN CRATE";
  dom.collectionCountLabel.textContent = q
    ? `${visibleCount} / ${total} MATCHING`
    : `${total} ${labelSuffix}`;
}

function togglePlayPause() {
  unlockAudioOnGesture();
  if (state.activeIndex < 0) {
    if (state.albums.length) handleSpineSelect(0);
    return;
  }
  if (state.isPlaying && state.visualSyncOnly) {
    state.visualSyncOnly = false;
    setPlaying(true, false, false);
    playNeedleDropSound();
    return;
  }
  setPlaying(!state.isPlaying);
}

function stepTrack(delta) {
  unlockAudioOnGesture();
  if (!state.albums.length) return;
  if (state.activeIndex < 0) {
    handleSpineSelect(0);
    return;
  }

  const album = state.albums[state.activeIndex];
  const tracks = album.tracks || [];
  const nextTrackIdx = state.activeTrackIndex + delta;

  if (nextTrackIdx >= 0 && nextTrackIdx < tracks.length) {
    selectTrackOnActiveAlbum(nextTrackIdx);
    return;
  }

  const nextAlbumIdx = (state.activeIndex + (delta > 0 ? 1 : -1) + state.albums.length) % state.albums.length;
  const targetAlbum = state.albums[nextAlbumIdx];
  const landingTrackIdx = delta > 0 ? 0 : Math.max(0, (targetAlbum.tracks?.length || 1) - 1);
  loadAlbumOntoTurntable(nextAlbumIdx, landingTrackIdx, null, true);
}

function stepShelf(delta) {
  unlockAudioOnGesture();
  if (!state.albums.length) return;
  const nextIdx =
    state.activeIndex < 0
      ? 0
      : (state.activeIndex + delta + state.albums.length) % state.albums.length;
  handleSpineSelect(nextIdx);
}

/* ---------- Overlay & Error Helpers ---------- */
function showAuthOverlay() {
  if (dom.authClientIdWrap) {
    dom.authClientIdWrap.hidden = false;
    const currentId = getEffectiveClientId();
    if (dom.clientIdInput && currentId && !dom.clientIdInput.value) {
      dom.clientIdInput.value = currentId;
    }
  }
  dom.authOverlay.hidden = false;
}

function hideAuthOverlay() {
  dom.authOverlay.hidden = true;
}

function showAuthError(msg) {
  dom.authOverlayError.textContent = msg;
  dom.authOverlayError.hidden = false;
}

function hideAuthError() {
  dom.authOverlayError.textContent = "";
  dom.authOverlayError.hidden = true;
}

function showErrorBanner(msg) {
  dom.errorBannerMsg.textContent = msg;
  dom.errorBanner.hidden = false;
}

function hideErrorBanner() {
  dom.errorBannerMsg.textContent = "";
  dom.errorBanner.hidden = true;
}

/* ---------- Live Canvas Waveform (Web Audio API AnalyserNode) ---------- */
function startWaveformLoop() {
  const canvas = dom.waveformCanvas;
  const ctx = canvas.getContext("2d");

  function drawFrame(now) {
    if (!state.lastFrameTime) state.lastFrameTime = now;
    const dt = Math.min(0.05, (now - state.lastFrameTime) / 1000);
    state.lastFrameTime = now;

    const hasLiveAudio =
      state.isPlaying &&
      !state.visualSyncOnly &&
      audioEngine.initialized &&
      audioEngine.analyser &&
      !audioEngine.el.paused;

    const audioDur = Number.isFinite(audioEngine.el.duration) && audioEngine.el.duration > 0
      ? audioEngine.el.duration
      : 30;
    const audioCur = audioEngine.el.currentTime || 0;

    if (hasLiveAudio) {
      dom.waveformTimeLabel.textContent = `${formatTime(audioCur)} / ${formatTime(audioDur)}`;
    } else if (state.isPlaying) {
      state.waveformPhase += dt * 4.2;
      state.elapsedSeconds += dt;
      dom.waveformTimeLabel.textContent = formatTime(state.elapsedSeconds);
    }

    const w = canvas.width;
    const h = canvas.height;
    const midY = h / 2;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue("--accent-color").trim() ||
      "#d97745";

    const barCount = 72;
    const step = w / barCount;

    if (hasLiveAudio) {
      audioEngine.analyser.getByteFrequencyData(audioEngine.freqData);
      audioEngine.analyser.getByteTimeDomainData(audioEngine.timeData);

      for (let i = 0; i < barCount; i++) {
        const x = i * step + step * 0.5;
        const freqIdx = Math.min(
          audioEngine.freqData.length - 1,
          Math.floor((i / barCount) * (audioEngine.freqData.length * 0.72))
        );
        const timeIdx = Math.min(
          audioEngine.timeData.length - 1,
          Math.floor((i / barCount) * audioEngine.timeData.length)
        );

        const freqNorm = audioEngine.freqData[freqIdx] / 255;
        const timeNorm = Math.abs(audioEngine.timeData[timeIdx] - 128) / 128;
        const combined = Math.min(1, freqNorm * 0.75 + timeNorm * 0.65);
        const amp = 3 + combined * (h * 0.41);

        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, midY - amp);
        ctx.lineTo(x, midY + amp);
        ctx.stroke();
      }

      const progress = Math.max(0, Math.min(1, audioCur / audioDur));
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(0, h - 3, w * progress, 3);
      ctx.globalAlpha = 1;
    } else {
      for (let i = 0; i < barCount; i++) {
        const x = i * step + step * 0.5;
        let amp = 2;

        if (state.isPlaying && (state.audioStatus === "loading" || state.visualSyncOnly)) {
          amp = 3 + Math.abs(Math.sin(i * 0.25 + state.waveformPhase)) * (state.visualSyncOnly ? 10 : 8);
        } else if (state.activeIndex >= 0) {
          amp = 3 + Math.abs(Math.sin(i * 0.35)) * 2.5;
        }

        ctx.strokeStyle =
          state.isPlaying && (state.audioStatus === "loading" || state.visualSyncOnly)
            ? accent
            : "rgba(242, 239, 233, 0.24)";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, midY - amp);
        ctx.lineTo(x, midY + amp);
        ctx.stroke();
      }
    }

    requestAnimationFrame(drawFrame);
  }

  requestAnimationFrame(drawFrame);
}

/* ==========================================================================
   Unified Dig Search & Spotify Catalog Popover (/v1/search?type=album,track)
   ========================================================================== */

let catalogSearchDebounce = null;
let catalogSearchSeq = 0;

function closeCatalogPopover() {
  dom.catalogPopover.hidden = true;
}

function handleDigSearchInput(rawQuery) {
  applyCrateFilter(rawQuery);
  window.clearTimeout(catalogSearchDebounce);

  const q = String(rawQuery || "").trim();
  if (!q) {
    catalogSearchSeq++;
    dom.catalogSearchResults.innerHTML = "";
    closeCatalogPopover();
    return;
  }

  dom.catalogPopover.hidden = false;

  if (state.mode !== "spotify") {
    renderDemoSearchResults(q);
    return;
  }

  dom.catalogSearchStatus.textContent = `SEARCHING SPOTIFY CATALOG FOR "${q.toUpperCase()}"...`;
  catalogSearchDebounce = window.setTimeout(() => runCatalogSearch(q), 280);
}

function renderDemoSearchResults(query) {
  const q = query.toLowerCase();
  const matches = state.albums
    .map((alb, idx) => ({ alb, idx }))
    .filter(
      ({ alb }) =>
        alb.album.toLowerCase().includes(q) ||
        alb.artist.toLowerCase().includes(q) ||
        alb.tracks.some((t) => t.name.toLowerCase().includes(q))
    );

  dom.catalogSearchResults.innerHTML = "";
  dom.catalogSearchStatus.textContent = matches.length
    ? `${matches.length} DEMO CRATE MATCHES (CONNECT SPOTIFY FOR FULL CATALOG)`
    : "NO DEMO MATCHES — CONNECT SPOTIFY TO SEARCH ALL SONGS & ALBUMS";

  matches.forEach(({ alb, idx }) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "search-result-row";
    row.innerHTML = `
      <img class="search-result-row__art" src="${alb.coverUrl}" alt="" />
      <div class="search-result-row__info">
        <div class="search-result-row__title">${escapeHtml(alb.album)}</div>
        <div class="search-result-row__sub">${escapeHtml(alb.artist)}</div>
      </div>
      <span class="search-result-row__action">SPIN LP</span>
    `;
    row.addEventListener("click", () => {
      unlockAudioOnGesture();
      clearSearchAndClose();
      loadAlbumOntoTurntable(idx, 0, null, true);
    });
    dom.catalogSearchResults.appendChild(row);
  });
}

async function runCatalogSearch(query) {
  const seq = ++catalogSearchSeq;
  try {
    const data = await spotifyFetch(
      `/v1/search?q=${encodeURIComponent(query)}&type=album,track&limit=6`
    );
    if (seq !== catalogSearchSeq) return;

    const albums = data?.albums?.items || [];
    const tracks = data?.tracks?.items || [];
    renderSpotifySearchResults(albums, tracks, query);
  } catch (err) {
    if (seq !== catalogSearchSeq) return;
    dom.catalogSearchStatus.textContent = err.message || "Search failed. Please try again.";
    dom.catalogSearchResults.innerHTML = "";
  }
}

function renderSpotifySearchResults(albums, tracks, query) {
  dom.catalogSearchResults.innerHTML = "";
  const total = albums.length + tracks.length;
  dom.catalogSearchStatus.textContent = total
    ? `SPOTIFY CATALOG · ${albums.length} ALBUMS · ${tracks.length} SONGS`
    : `NO SPOTIFY RESULTS FOR "${query.toUpperCase()}"`;

  if (albums.length) {
    const group = document.createElement("div");
    group.innerHTML = `<div class="search-group__label mono-label">ALBUMS</div>`;
    albums.forEach((alb) => {
      const cover = alb.images?.[2]?.url || alb.images?.[1]?.url || alb.images?.[0]?.url || "";
      const artist = (alb.artists || []).map((a) => a.name).join(", ") || "Unknown Artist";
      const year = alb.release_date ? alb.release_date.slice(0, 4) : "";
      const row = document.createElement("button");
      row.type = "button";
      row.className = "search-result-row";
      row.innerHTML = `
        <img class="search-result-row__art" src="${cover}" alt="" />
        <div class="search-result-row__info">
          <div class="search-result-row__title">${escapeHtml(alb.name)}</div>
          <div class="search-result-row__sub">${escapeHtml(artist)}${year ? ` · ${year}` : ""}</div>
        </div>
        <span class="search-result-row__action">SPIN LP</span>
      `;
      row.addEventListener("click", () => selectSearchedAlbum(alb));
      group.appendChild(row);
    });
    dom.catalogSearchResults.appendChild(group);
  }

  if (tracks.length) {
    const group = document.createElement("div");
    group.innerHTML = `<div class="search-group__label mono-label">SONGS</div>`;
    tracks.forEach((tr) => {
      const cover =
        tr.album?.images?.[2]?.url ||
        tr.album?.images?.[1]?.url ||
        tr.album?.images?.[0]?.url ||
        "";
      const artist = (tr.artists || []).map((a) => a.name).join(", ") || "Unknown Artist";
      const albumName = tr.album?.name || "";
      const row = document.createElement("button");
      row.type = "button";
      row.className = "search-result-row";
      row.innerHTML = `
        <img class="search-result-row__art" src="${cover}" alt="" />
        <div class="search-result-row__info">
          <div class="search-result-row__title">${escapeHtml(tr.name)}</div>
          <div class="search-result-row__sub">${escapeHtml(artist)}${albumName ? ` · ${escapeHtml(albumName)}` : ""}</div>
        </div>
        <span class="search-result-row__action">SPIN SONG</span>
      `;
      row.addEventListener("click", () => selectSearchedTrack(tr));
      group.appendChild(row);
    });
    dom.catalogSearchResults.appendChild(group);
  }
}

function clearSearchAndClose() {
  dom.crateSearchInput.value = "";
  applyCrateFilter("");
  closeCatalogPopover();
}

async function selectSearchedAlbum(rawAlbum) {
  unlockAudioOnGesture();
  clearSearchAndClose();

  let albIdx = state.albums.findIndex((a) => a.spotifyId === rawAlbum.id);
  if (albIdx < 0) {
    const coverUrl =
      rawAlbum.images?.[0]?.url ||
      rawAlbum.images?.[1]?.url ||
      rawAlbum.images?.[2]?.url ||
      "";
    const swatch = getDeterministicSwatch(rawAlbum.id, 0);
    const newEntry = {
      id: `sp-${rawAlbum.id}`,
      spotifyId: rawAlbum.id,
      code: "DWX-01",
      album: rawAlbum.name,
      artist: (rawAlbum.artists || []).map((a) => a.name).join(", ") || "Unknown Artist",
      coverUrl,
      albumUrl: rawAlbum.external_urls?.spotify || `https://open.spotify.com/album/${rawAlbum.id}`,
      totalTracks: rawAlbum.total_tracks || 1,
      releaseDate: rawAlbum.release_date || "",
      spineBg: swatch.bg,
      spineFg: swatch.fg,
      accent: swatch.accent,
      spineWidth: 40,
      spineHeight: 176,
      pileTilt: -1.5,
      pileY: 0,
      tracks: [],
      fullTracksLoaded: false,
    };

    try {
      const res = await spotifyFetch(`/v1/albums/${rawAlbum.id}/tracks?limit=50`);
      const items = res?.items || [];
      newEntry.tracks = items.map((t) => ({
        id: t.id,
        name: t.name,
        artist: (t.artists || []).map((a) => a.name).join(", ") || newEntry.artist,
        durationMs: t.duration_ms || 0,
        trackNumber: t.track_number || 1,
        spotifyUrl: t.external_urls?.spotify || `https://open.spotify.com/track/${t.id}`,
        previewUrl: t.preview_url || null,
        played: false,
        source: "search",
      }));
      newEntry.fullTracksLoaded = true;
    } catch {
      newEntry.tracks = [
        {
          id: rawAlbum.id,
          name: rawAlbum.name,
          artist: newEntry.artist,
          durationMs: 30000,
          trackNumber: 1,
          spotifyUrl: newEntry.albumUrl,
          previewUrl: null,
          played: false,
          source: "search",
        },
      ];
    }

    state.albums.unshift(newEntry);
    state.albums.forEach((a, i) => {
      a.code = `DWX-${String(i + 1).padStart(2, "0")}`;
    });
    renderCollection();
    hydrateSpineColors([newEntry]);
    albIdx = 0;
  }

  loadAlbumOntoTurntable(albIdx, 0, null, true);
}

function selectSearchedTrack(rawTrack) {
  unlockAudioOnGesture();
  clearSearchAndClose();

  if (!rawTrack?.album?.id) return;

  const albId = rawTrack.album.id;
  let albIdx = state.albums.findIndex((a) => a.spotifyId === albId);

  if (albIdx < 0) {
    const merged = groupTracksIntoAlbums([], [], { item: rawTrack });
    if (!merged.length) return;
    merged[0].tracks.forEach((t) => {
      t.played = false;
      t.source = "search";
    });
    state.albums.unshift(merged[0]);
    state.albums.forEach((a, i) => {
      a.code = `DWX-${String(i + 1).padStart(2, "0")}`;
    });
    renderCollection();
    hydrateSpineColors([state.albums[0]]);
    albIdx = 0;
  }

  const album = state.albums[albIdx];
  let trackIdx = album.tracks.findIndex((t) => t.id === rawTrack.id);
  if (trackIdx < 0) {
    album.tracks.unshift({
      id: rawTrack.id,
      name: rawTrack.name,
      artist: (rawTrack.artists || []).map((a) => a.name).join(", ") || album.artist,
      durationMs: rawTrack.duration_ms || 0,
      trackNumber: rawTrack.track_number || 1,
      spotifyUrl: rawTrack.external_urls?.spotify || `https://open.spotify.com/track/${rawTrack.id}`,
      previewUrl: rawTrack.preview_url || null,
      played: false,
      source: "search",
    });
    trackIdx = 0;
  }

  loadAlbumOntoTurntable(albIdx, trackIdx, null, true);
}

/* ---------- Event Listeners ---------- */
function bindEvents() {
  window.addEventListener(
    "pointerdown",
    () => {
      state.hasUserGesture = true;
    },
    { passive: true }
  );

  dom.btnViewShelf.addEventListener("click", () => setViewMode("shelf"));
  dom.btnViewPile.addEventListener("click", () => setViewMode("pile"));

  dom.btnPlayPause.addEventListener("click", togglePlayPause);
  dom.btnPrev.addEventListener("click", () => stepTrack(-1));
  dom.btnNext.addEventListener("click", () => stepTrack(1));
  dom.btnPrevLp.addEventListener("click", () => stepShelf(-1));
  dom.btnNextLp.addEventListener("click", () => stepShelf(1));

  dom.btnCrackleToggle.addEventListener("click", toggleCrackle);
  dom.btnLiveSync.addEventListener("click", toggleLiveSync);

  // Sync immediately when returning from the Spotify app to this browser tab
  window.addEventListener("focus", () => {
    if (state.mode === "spotify" && state.liveSyncEnabled) {
      pollCurrentlyPlaying();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.mode === "spotify" && state.liveSyncEnabled) {
      pollCurrentlyPlaying();
    }
  });

  // Unified Dig / Spotify Catalog Search
  dom.digSearchBox.addEventListener("click", () => dom.crateSearchInput.focus());
  dom.crateSearchInput.addEventListener("focus", () => {
    if (dom.crateSearchInput.value.trim()) {
      dom.catalogPopover.hidden = false;
    }
  });
  dom.crateSearchInput.addEventListener("input", (e) => handleDigSearchInput(e.target.value));
  dom.btnClearSearch.addEventListener("click", (e) => {
    e.stopPropagation();
    clearSearchAndClose();
    dom.crateSearchInput.focus();
  });
  dom.btnCloseCatalogPopover.addEventListener("click", closeCatalogPopover);
  document.addEventListener("click", (e) => {
    if (!dom.digSearchWrap.contains(e.target) && !dom.catalogPopover.contains(e.target)) {
      closeCatalogPopover();
    }
  });

  dom.btnSleeveNotes.addEventListener("click", openSleeveModal);
  dom.btnCloseSleeve.addEventListener("click", closeSleeveModal);
  dom.sleeveModal.addEventListener("click", (e) => {
    if (e.target === dom.sleeveModal) closeSleeveModal();
  });

  dom.volumeSlider.addEventListener("input", (e) => setVolume(e.target.value));
  dom.btnMute.addEventListener("click", toggleMute);

  dom.waveformCanvas.addEventListener("click", (e) => {
    if (!audioEngine.el.getAttribute("src")) return;
    const dur = audioEngine.el.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const rect = dom.waveformCanvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audioEngine.el.currentTime = ratio * dur;
  });

  dom.vinylDisc.addEventListener("click", togglePlayPause);
  dom.vinylDisc.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePlayPause();
    }
  });

  // Auth controls
  dom.btnConnectSpotify.addEventListener("click", startSpotifyLogin);
  dom.btnUseDemo.addEventListener("click", () => {
    hideAuthOverlay();
    loadDemoCrate(true);
  });

  dom.btnAuthAction.addEventListener("click", () => {
    if (state.mode === "spotify") {
      logoutToConnectScreen();
    } else {
      hideAuthError();
      showAuthOverlay();
    }
  });

  dom.btnDismissError.addEventListener("click", hideErrorBanner);

  // Time-range switch
  dom.timeRangeSwitch.querySelectorAll(".range-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTimeRange(btn.dataset.range));
  });

  // Horizontal wheel scrolling for the shelf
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

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    state.hasUserGesture = true;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      if (!dom.authOverlay.hidden) return;
      e.preventDefault();
      dom.crateSearchInput.focus();
      return;
    }

    if (e.key === "Escape") {
      if (!dom.sleeveModal.hidden) {
        closeSleeveModal();
        return;
      }
      if (!dom.catalogPopover.hidden || document.activeElement === dom.crateSearchInput) {
        clearSearchAndClose();
        dom.crateSearchInput.blur();
        return;
      }
    }

    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (!dom.authOverlay.hidden || !dom.sleeveModal.hidden) return;

    if (e.key === "/" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      dom.crateSearchInput.focus();
    } else if (e.key === "m" || e.key === "M") {
      toggleMute();
    } else if (e.code === "Space") {
      e.preventDefault();
      togglePlayPause();
    } else if (e.code === "ArrowRight") {
      if (e.shiftKey) stepShelf(1);
      else stepTrack(1);
    } else if (e.code === "ArrowLeft") {
      if (e.shiftKey) stepShelf(-1);
      else stepTrack(-1);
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
