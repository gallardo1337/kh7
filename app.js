"use strict";

const FALLBACK_TILES = [
  { id: "chatgpt", label: "ChatGPT", url: "https://chat.openai.com", icon_url: "images/chatgpt.png", icon_alt: "ChatGPT", hover_color: "#10a37f", category: "tools", position: 10, is_protected: false, icon_scale: 1, icon_invert: true },
  { id: "instagram", label: "Instagram", url: "https://instagram.com", icon_url: "https://cdn.simpleicons.org/instagram/FFFFFF", icon_alt: "Instagram", hover_color: "#df4996", category: "social", position: 20, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "twitter", label: "Twitter", url: "https://twitter.com", icon_url: "https://cdn.simpleicons.org/x/FFFFFF", icon_alt: "Twitter", hover_color: "#1da1f2", category: "social", position: 30, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "youtube", label: "YouTube", url: "https://youtube.com", icon_url: "https://cdn.simpleicons.org/youtube/FFFFFF", icon_alt: "YouTube", hover_color: "#ff0000", category: "medien", position: 40, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "twitch", label: "Twitch", url: "https://www.twitch.tv", icon_url: "https://cdn.simpleicons.org/twitch/FFFFFF", icon_alt: "Twitch", hover_color: "#9146ff", category: "medien", position: 50, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "cardmarket", label: "Cardmarket", url: "https://www.cardmarket.com", icon_url: "https://cdn.simpleicons.org/cardmarket/FFFFFF", icon_alt: "Cardmarket", hover_color: "#003366", category: "tools", position: 60, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "kicker", label: "Kicker", url: "https://www.kicker.de", icon_url: "images/kicker_k_white.png", icon_alt: "Kicker", hover_color: "#d60018", category: "medien", position: 70, is_protected: false, icon_scale: 1.3, icon_invert: false },
  { id: "kicktipp", label: "Kicktipp", url: "https://www.kicktipp.de", icon_url: "images/kt.png", icon_alt: "Kicktipp", hover_color: "#e50019", category: "medien", position: 80, is_protected: false, icon_scale: 0.95, icon_invert: false },
  { id: "bild", label: "Bild", url: "https://www.bild.de", icon_url: "images/bild_white.png", icon_alt: "Bild", hover_color: "#ed1c24", category: "medien", position: 90, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "transfermarkt", label: "Transfermarkt", url: "https://www.transfermarkt.de", icon_url: "images/tm.png", icon_alt: "Transfermarkt", hover_color: "#05396d", category: "medien", position: 100, is_protected: false, icon_scale: 0.95, icon_invert: false },
  { id: "amazon", label: "Amazon", url: "https://amazon.de", icon_url: "https://img.icons8.com/ios-filled/50/ffffff/amazon.png", icon_alt: "Amazon", hover_color: "#ff9900", category: "tools", position: 110, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "facebook", label: "Facebook", url: "https://facebook.com", icon_url: "https://cdn.simpleicons.org/facebook/FFFFFF", icon_alt: "Facebook", hover_color: "#1877f3", category: "social", position: 120, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "mydealz", label: "mydealz", url: "https://www.mydealz.de", icon_url: "images/mydealz_two_tone.png", icon_alt: "Mydealz", hover_color: "#4dc431", category: "tools", position: 130, is_protected: false, icon_scale: 1.2, icon_invert: false },
  { id: "nas", label: "NAS", url: "http://QuickConnect.to/ikanoNAS", icon_url: "https://img.icons8.com/ios-filled/50/ffffff/server.png", icon_alt: "NAS", hover_color: "#0051ff", category: "privat", position: 140, is_protected: false, icon_scale: 1, icon_invert: false },
  { id: "reddit", label: "Reddit", url: "https://www.reddit.com", icon_url: "https://cdn.simpleicons.org/reddit/FFFFFF", icon_alt: "Reddit", hover_color: "#ff4500", category: "social", position: 150, is_protected: false, icon_scale: 1, icon_invert: false },
];

const state = {
  client: null,
  user: null,
  isAdmin: false,
  tiles: [],
  draggedId: null,
  justDragged: false,
  suggestionIndex: -1,
  suggestions: [],
  suggestionRequest: 0,
  sessionToken: undefined,
  authMode: "login",
  activeCategory: "all",
  privacy: true,
  editingTileId: null,
  categoryTouched: false,
};

const elements = {
  body: document.body,
  logo: document.getElementById("logo"),
  tiles: document.getElementById("tiles"),
  tilesStatus: document.getElementById("tiles-status"),
  categories: document.getElementById("categories"),
  categoryButtons: document.querySelectorAll(".category-tab"),
  lockButton: document.getElementById("lock-btn"),
  addTileButton: document.getElementById("add-tile-btn"),
  clock: document.getElementById("clock"),
  headerDate: document.getElementById("header-date"),
  dateLabel: document.getElementById("date-label"),
  loginModal: document.getElementById("login-modal"),
  loginForm: document.getElementById("login-form"),
  loginEmail: document.getElementById("login-email"),
  loginPassword: document.getElementById("login-password"),
  loginMessage: document.getElementById("login-message"),
  loginSubmit: document.getElementById("login-submit"),
  authModeToggle: document.getElementById("auth-mode-toggle"),
  tileModal: document.getElementById("tile-modal"),
  tileForm: document.getElementById("tile-form"),
  tileFormMessage: document.getElementById("tile-form-message"),
  tileSubmit: document.getElementById("tile-submit"),
  tileModalTitle: document.getElementById("tile-modal-title"),
  tileLabel: document.getElementById("tile-label"),
  tileUrl: document.getElementById("tile-url"),
  tileIconUrl: document.getElementById("tile-icon-url"),
  tileHoverColor: document.getElementById("tile-hover-color"),
  tileCategory: document.getElementById("tile-category"),
  changelogModal: document.getElementById("changelog-modal"),
  versionInfo: document.getElementById("version-info"),
  weatherInfo: document.getElementById("weather-info"),
  weatherPanel: document.getElementById("weather-panel"),
  searchForm: document.getElementById("search-form"),
  favoriteSearch: document.getElementById("favorite-search"),
  searchInput: document.getElementById("search-input"),
  searchSuggestions: document.getElementById("search-suggestions"),
  searchWrapper: document.querySelector(".search-wrapper"),
  toast: document.getElementById("toast"),
};

let toastTimer;
let suggestionTimer;

function databaseConfigured() {
  const config = window.KH7_CONFIG || {};
  return Boolean(config.supabaseUrl && config.supabasePublishableKey && window.supabase?.createClient);
}

function showToast(message, type = "info") {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.remove("hidden", "error");
  if (type === "error") elements.toast.classList.add("error");
  toastTimer = window.setTimeout(() => elements.toast.classList.add("hidden"), 3500);
}

function openModal(modal, focusTarget) {
  modal.classList.remove("hidden");
  window.setTimeout(() => focusTarget?.focus(), 40);
}

function closeModal(modal) {
  modal.classList.add("hidden");
}

function closeAllModals() {
  document.querySelectorAll(".modal:not(.hidden)").forEach((modal) => closeModal(modal));
}

function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  elements.clock.textContent = `${hours}:${minutes}`;
  const date = now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  elements.dateLabel.textContent = date;
  elements.headerDate.dataset.short = now.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  elements.headerDate.title = date + " · Kalender öffnen";
  elements.headerDate.setAttribute("aria-label", elements.headerDate.title);
}

function weatherIcon(code, isDay = true) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const attrs = { class: "weather-icon", viewBox: "0 0 24 24", width: 22, height: 22, role: "img",
    fill: "none", stroke: "currentColor", "stroke-width": 1.75, "stroke-linecap": "round", "stroke-linejoin": "round" };
  for (const [key, value] of Object.entries(attrs)) svg.setAttribute(key, value);
  const draw = (d, color = "currentColor") => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    path.setAttribute("stroke", color);
    svg.append(path);
  };
  const gold = "#ffd176", blue = "#83ccff";
  let label = "Bewölkt";
  if (code === 0) {
    label = isDay ? "Sonnig" : "Klare Nacht";
    if (isDay) draw("M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5", gold);
    else draw("M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z", "#cedeef");
  } else if ([1, 2, 3].includes(code)) {
    if (code !== 3) {
      label = "Leicht bewölkt";
      if (isDay) draw("M4.6 12.4A4.6 4.6 0 1 1 13 9M8.5 1.5v1.3M1 9h1.3m.9-5.3.9.9m9.7-.9-.9.9", gold);
      else draw("M5 13A6.2 6.2 0 0 1 8 2a5.6 5.6 0 0 0 4 5.5", "#cedeef");
    }
    draw("M7 20a3.7 3.7 0 0 1 .8-7.3 5.6 5.6 0 0 1 11 .4 3.5 3.5 0 0 1-.2 6.9Z");
  } else if ([45, 48].includes(code)) {
    label = "Nebel";
    draw("M4 6h12M7 10h14M3 14h13M8 18h12");
  } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
    label = "Schnee";
    draw("M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1.1-.6-3M20 14l-3 1.1.6 3M4 14l3 1.1-.6 3M20 10l-3-1.1.6-3", "#c5eaff");
  } else if (code >= 51 && code <= 99) {
    draw("M6 15a4 4 0 0 1 .4-8 6 6 0 0 1 11.5 0 4 4 0 0 1 .1 8");
    if (code >= 95) {
      label = "Gewitter";
      draw("M13 11l-4 6h6l-4 5", gold);
    } else {
      label = code < 60 ? "Nieselregen" : "Regen";
      draw("M10 14l-1 3m5-3-1 3m-7 2-1 2m6-2-1 2m6-2-1 2", blue);
    }
  } else {
    label = "Wetter nicht verfügbar";
    draw("M5 15a4 4 0 0 1 1-8 6 6 0 0 1 12 0 4 4 0 0 1 1 8M9 16h6");
  }
  svg.setAttribute("aria-label", label);
  return svg;
}

async function loadCurrentWeather() {
  const button = elements.weatherInfo;
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=51.6187&longitude=7.5287&current=temperature_2m,weathercode,is_day&timezone=Europe%2FBerlin");
    if (!response.ok) throw new Error("Wetter nicht erreichbar");
    const { current } = await response.json();
    if (!Number.isFinite(current.temperature_2m)) throw new Error("Keine Temperatur");
    const icon = weatherIcon(current.weathercode ?? current.weather_code, current.is_day !== 0);
    const temperature = document.createElement("span");
    temperature.textContent = current.temperature_2m.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " °C";
    button.replaceChildren(icon, temperature);
    button.title = icon.getAttribute("aria-label") + " · Fünf-Tage-Vorschau";
  } catch {
    button.replaceChildren(weatherIcon(null), "– °C");
    button.title = "Wetter nicht verfügbar · Fünf-Tage-Vorschau";
  }
  button.setAttribute("aria-label", button.title + ", " + button.textContent);
}

async function loadForecast() {
  elements.weatherPanel.textContent = "Vorhersage wird geladen …";
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=51.6187&longitude=7.5287&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=Europe%2FBerlin");
    if (!response.ok) throw new Error("Vorhersage nicht erreichbar");
    const data = await response.json();
    const fragment = document.createDocumentFragment();
    const title = document.createElement("div");
    title.className = "forecast-title";
    title.textContent = "Vorhersage";
    fragment.appendChild(title);

    const codes = data.daily.weathercode ?? data.daily.weather_code;
    const degrees = value => Number.isFinite(value) ? Math.round(value) + "°" : "–";
    data.daily.time.slice(0, 5).forEach((time, index) => {
      const row = document.createElement("div");
      row.className = "forecast-day";
      const weekday = document.createElement("span");
      weekday.textContent = new Date(`${time}T12:00:00`).toLocaleDateString("de-DE", { weekday: "short" });
      const range = document.createElement("span");
      range.textContent = degrees(data.daily.temperature_2m_max[index]) + " / " + degrees(data.daily.temperature_2m_min[index]);
      row.append(weekday, weatherIcon(codes[index]), range);
      fragment.appendChild(row);
    });
    elements.weatherPanel.replaceChildren(fragment);
  } catch {
    delete elements.weatherPanel.dataset.loaded;
    elements.weatherPanel.textContent = "Vorhersage momentan nicht verfügbar.";
  }
}

async function toggleWeather() {
  const opening = elements.weatherPanel.classList.contains("hidden");
  elements.weatherPanel.classList.toggle("hidden", !opening);
  elements.weatherInfo.setAttribute("aria-expanded", String(opening));
  if (opening && !elements.weatherPanel.dataset.loaded) {
    elements.weatherPanel.dataset.loaded = "true";
    await loadForecast();
  }
}

function applyAdminAppearance() {
  window.dispatchEvent(new CustomEvent("kh7-session", { detail: { isAdmin: state.isAdmin, userId: state.user?.id || null } }));
  elements.body.classList.toggle("admin-mode", state.isAdmin);
  elements.tiles.classList.toggle("hidden", !state.isAdmin);
  elements.tilesStatus.classList.toggle("hidden", !state.isAdmin);
  elements.categories.classList.toggle("hidden", !state.isAdmin);
  elements.addTileButton.classList.toggle("hidden", !state.isAdmin);
  elements.favoriteSearch.classList.toggle("hidden", !state.isAdmin);
  elements.searchInput.placeholder = state.isAdmin ? "Google & Favoriten" : "Google durchsuchen";
  elements.searchInput.setAttribute("aria-label", state.isAdmin ? "Google oder Favoriten durchsuchen" : "Google durchsuchen");
  if (!state.isAdmin) {
    hideSuggestions();
    if (elements.searchInput.value.trimStart().startsWith("@")) elements.searchInput.value = "";
    elements.favoriteSearch.setAttribute("aria-pressed", "false");
  }
  elements.lockButton.title = state.isAdmin ? "Abmelden" : "Anmelden";
  elements.lockButton.setAttribute("aria-label", state.isAdmin ? "Abmelden" : "Anmelden");
}

function safeHttpUrl(value, allowRelative = false) {
  const trimmed = value.trim();
  if (allowRelative && /^(images\/|\.\/images\/)[a-zA-Z0-9._/-]+$/.test(trimmed)) return trimmed;
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Die Adresse ist ungültig.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Nur HTTP- oder HTTPS-Adressen sind erlaubt.");
  if (allowRelative && parsed.hostname === "github.com") {
    const blobPath = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/);
    if (blobPath) {
      const [, owner, repository, branch, filePath] = blobPath;
      return `https://raw.githubusercontent.com/${owner}/${repository}/${branch}/${filePath}`;
    }
  }
  return parsed.href;
}

function inferCategory(label, urlValue) {
  const value = `${label || ""} ${urlValue || ""}`.toLowerCase();
  let hostname = "";
  try {
    hostname = new URL(urlValue).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    // Während des Tippens ist die Adresse oft noch unvollständig.
  }
  const privateTerms = ["nas", "quickconnect", "my1337", "onlyfans", "planetsuzy", "pornbb", "f95zone"];
  const socialTerms = ["instagram", "twitter", "facebook", "reddit", "tiktok", "linkedin", "mastodon"];
  const mediaTerms = ["youtube", "youtu.be", "twitch", "kicker", "kicktipp", "bild.de", "transfermarkt", "spotify", "netflix", "primevideo", "disneyplus"];
  if (privateTerms.some((term) => value.includes(term))) return "privat";
  if (hostname === "x.com" || hostname.endsWith(".x.com")) return "social";
  if (socialTerms.some((term) => value.includes(term))) return "social";
  if (mediaTerms.some((term) => value.includes(term))) return "medien";
  return "tools";
}

function setActiveCategory(category) {
  state.activeCategory = category;
  elements.categoryButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  });
  renderTiles();
}

function closeTileMenu(restoreFocus = false) {
  const menu = elements.tiles.querySelector(".tile-menu[open]");
  if (!menu) return;
  menu.open = false;
  if (restoreFocus) menu.querySelector("summary").focus();
}

function tileMenu(tile) {
  const menu = document.createElement("details");
  menu.className = "tile-menu";
  menu.name = "tile-actions";
  const summary = document.createElement("summary");
  summary.setAttribute("aria-label", `Aktionen für ${tile.label}`);
  summary.title = "Bearbeiten oder löschen";
  const actions = document.createElement("div");
  actions.className = "tile-actions";
  for (const [label, action] of [["Bearbeiten", openEditTileModal], ["Löschen", deleteTile]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => {
      closeTileMenu(true);
      action(tile);
    });
    actions.append(button);
  }
  menu.append(summary, actions);
  menu.addEventListener("toggle", () => {
    if (!menu.open) return;
    const box = summary.getBoundingClientRect();
    actions.classList.toggle("above", box.bottom + actions.offsetHeight + 8 > window.innerHeight);
    actions.classList.toggle("align-left", box.right < actions.offsetWidth + 12);
  });
  menu.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  return menu;
}

function setDashboardPrivacy(enabled) {
  if (state.privacy === enabled) return;
  state.privacy = enabled;
  hideSuggestions();
  for (const button of elements.categoryButtons) {
    if (button.dataset.category === "privat") button.classList.toggle("hidden", enabled);
  }
  if (enabled && state.activeCategory === "privat") setActiveCategory("all");
  else renderTiles();
}

function renderTiles() {
  const fragment = document.createDocumentFragment();
  const visibleTiles = state.tiles.filter(tile => visibleFavorite(tile) &&
    (state.activeCategory === "all" || tile.category === state.activeCategory));
  visibleTiles.forEach((tile) => {
    const shell = document.createElement("div");
    shell.className = "tile-shell";
    shell.dataset.id = tile.id;

    const link = document.createElement("a");
    link.className = "tile";
    link.href = tile.url;
    link.style.setProperty("--tile-hover", tile.hover_color || "#444444");
    link.style.setProperty("--icon-scale", String(tile.icon_scale || 1));
    link.draggable = state.isAdmin && state.activeCategory === "all";

    const image = document.createElement("img");
    image.src = tile.icon_url || "images/link.svg";
    image.alt = "";
    image.loading = "lazy";
    if (tile.icon_invert) image.classList.add("inverted");
    image.addEventListener("error", () => {
      image.src = "images/link.svg";
      image.classList.remove("inverted");
    }, { once: true });

    const label = document.createElement("span");
    label.textContent = tile.label;
    link.title = tile.label;
    link.append(image, label);
    link.addEventListener("click", (event) => {
      if (state.justDragged) event.preventDefault();
    });
    shell.appendChild(link);

    if (state.isAdmin) {
      shell.appendChild(tileMenu(tile));
      if (state.activeCategory === "all") attachDragEvents(shell, link);
    }
    fragment.appendChild(shell);
  });
  elements.tiles.replaceChildren(fragment);
  elements.tilesStatus.textContent = state.isAdmin && !state.tiles.length
    ? "Noch keine Kacheln vorhanden."
    : state.isAdmin && !visibleTiles.length
      ? "Keine Kacheln in dieser Kategorie."
      : "";
}

function attachDragEvents(shell, dragHandle) {
  dragHandle.addEventListener("dragstart", (event) => {
    closeTileMenu();
    state.draggedId = shell.dataset.id;
    state.justDragged = false;
    shell.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", state.draggedId);
  });
  dragHandle.addEventListener("dragend", () => {
    shell.classList.remove("dragging");
    document.querySelectorAll(".tile-shell.drag-over").forEach((item) => item.classList.remove("drag-over"));
    state.justDragged = true;
    window.setTimeout(() => { state.justDragged = false; }, 100);
  });
  shell.addEventListener("dragover", (event) => {
    if (!state.draggedId || state.draggedId === shell.dataset.id) return;
    event.preventDefault();
    shell.classList.add("drag-over");
  });
  shell.addEventListener("dragleave", () => shell.classList.remove("drag-over"));
  shell.addEventListener("drop", async (event) => {
    event.preventDefault();
    shell.classList.remove("drag-over");
    if (!state.draggedId || state.draggedId === shell.dataset.id) return;
    const fromIndex = state.tiles.findIndex((tile) => tile.id === state.draggedId);
    const toIndex = state.tiles.findIndex((tile) => tile.id === shell.dataset.id);
    if (fromIndex < 0 || toIndex < 0) return;
    const [moved] = state.tiles.splice(fromIndex, 1);
    state.tiles.splice(toIndex, 0, moved);
    renderTiles();
    await persistTileOrder();
  });
}

async function persistTileOrder() {
  if (!state.client || !state.isAdmin) return;
  const updates = state.tiles.map((tile, index) => state.client.from("tiles").update({ position: (index + 1) * 10 }).eq("id", tile.id));
  const results = await Promise.all(updates);
  if (results.find((result) => result.error)) {
    showToast("Die neue Reihenfolge konnte nicht gespeichert werden.", "error");
    await loadTiles();
    return;
  }
  state.tiles.forEach((tile, index) => { tile.position = (index + 1) * 10; });
  showToast("Reihenfolge gespeichert.");
}

async function loadTiles() {
  if (!state.isAdmin) {
    state.tiles = [];
    renderTiles();
    return;
  }
  elements.tilesStatus.textContent = "Kacheln werden geladen …";
  if (!state.client) {
    state.tiles = FALLBACK_TILES.map((tile) => ({ ...tile }));
    renderTiles();
    return;
  }
  const { data, error } = await state.client
    .from("tiles")
    .select("id,label,url,icon_url,icon_alt,hover_color,category,position,is_protected,icon_scale,icon_invert")
    .order("position", { ascending: true });
  if (error) {
    state.tiles = FALLBACK_TILES.map((tile) => ({ ...tile }));
    renderTiles();
    showToast("Datenbank nicht erreichbar – Standardkacheln werden angezeigt.", "error");
    return;
  }
  state.tiles = data || [];
  renderTiles();
}

async function verifyAdmin(user) {
  if (!state.client || !user) return false;
  const { data, error } = await state.client.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  return !error && Boolean(data);
}

async function applySession(session) {
  const sessionToken = session?.access_token || null;
  if (state.sessionToken === sessionToken) return;
  state.sessionToken = sessionToken;
  if (!session?.user) {
    state.user = null;
    state.isAdmin = false;
    applyAdminAppearance();
    await loadTiles();
    return;
  }
  const isAdmin = await verifyAdmin(session.user);
  if (!isAdmin) {
    await state.client.auth.signOut();
    showToast("Dieses Konto besitzt keine Adminrechte.", "error");
    return;
  }
  state.user = session.user;
  state.isAdmin = true;
  applyAdminAppearance();
  await loadTiles();
}

async function initializeDatabase() {
  if (!databaseConfigured()) {
    state.client = null;
    await loadTiles();
    return;
  }
  const config = window.KH7_CONFIG;
  state.client = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  const { data, error } = await state.client.auth.getSession();
  if (error) showToast("Die Anmeldung konnte nicht geprüft werden.", "error");
  await applySession(data?.session || null);
  state.client.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => applySession(session), 0);
  });
}

async function handleLogin(event) {
  event.preventDefault();
  elements.loginMessage.textContent = "";
  if (!state.client) {
    elements.loginMessage.textContent = "Die Datenbank ist noch nicht verbunden.";
    return;
  }
  elements.loginSubmit.disabled = true;
  elements.loginSubmit.textContent = state.authMode === "signup" ? "Konto wird erstellt …" : "Anmeldung läuft …";

  if (state.authMode === "signup") {
    const { data, error } = await state.client.auth.signUp({
      email: elements.loginEmail.value.trim(),
      password: elements.loginPassword.value,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });
    elements.loginSubmit.disabled = false;
    elements.loginSubmit.textContent = "Konto einrichten";
    if (error || !data.user) {
      elements.loginMessage.textContent = error?.message || "Das Konto konnte nicht erstellt werden.";
      return;
    }
    if (data.session) await state.client.auth.signOut();
    elements.loginForm.reset();
    elements.loginMessage.classList.add("success");
    elements.loginMessage.textContent = "Konto erstellt. Bestätige gegebenenfalls die E-Mail und gib mir danach kurz Bescheid, damit ich die Adminrechte freischalte.";
    return;
  }

  const { data, error } = await state.client.auth.signInWithPassword({
    email: elements.loginEmail.value.trim(),
    password: elements.loginPassword.value,
  });
  elements.loginSubmit.disabled = false;
  elements.loginSubmit.textContent = "Anmelden";
  if (error || !data.session) {
    elements.loginMessage.textContent = "E-Mail oder Passwort ist nicht korrekt.";
    elements.loginPassword.select();
    return;
  }
  if (!await verifyAdmin(data.user)) {
    await state.client.auth.signOut();
    elements.loginMessage.textContent = "Dieses Konto besitzt keine Adminrechte.";
    return;
  }
  elements.loginForm.reset();
  closeModal(elements.loginModal);
  await applySession(data.session);
  showToast("Erfolgreich angemeldet.");
}

function setAuthMode(mode) {
  state.authMode = mode;
  const signup = mode === "signup";
  document.getElementById("login-title").textContent = signup ? "Admin-Konto einrichten" : "Anmelden";
  elements.loginSubmit.textContent = signup ? "Konto einrichten" : "Anmelden";
  elements.authModeToggle.textContent = signup ? "Zurück zur Anmeldung" : "Erstes Admin-Konto einrichten";
  elements.loginMessage.textContent = "";
  elements.loginMessage.classList.remove("success");
}

async function handleLockButton() {
  if (!state.isAdmin) {
    setAuthMode("login");
    openModal(elements.loginModal, elements.loginEmail);
    return;
  }
  if (state.client) await state.client.auth.signOut();
  showToast("Abgemeldet.");
}

function updateSuggestedCategory() {
  if (state.editingTileId || state.categoryTouched) return;
  elements.tileCategory.value = inferCategory(elements.tileLabel.value, elements.tileUrl.value);
}

function openAddTileModal() {
  state.editingTileId = null;
  state.categoryTouched = false;
  elements.tileForm.reset();
  elements.tileHoverColor.value = "#444444";
  elements.tileCategory.value = "tools";
  elements.tileFormMessage.textContent = "";
  elements.tileModalTitle.textContent = "Kachel hinzufügen";
  elements.tileSubmit.textContent = "Kachel speichern";
  openModal(elements.tileModal, elements.tileLabel);
}

function openEditTileModal(tile) {
  state.editingTileId = tile.id;
  state.categoryTouched = true;
  elements.tileLabel.value = tile.label;
  elements.tileUrl.value = tile.url;
  elements.tileIconUrl.value = tile.icon_url || "";
  elements.tileHoverColor.value = tile.hover_color || "#444444";
  elements.tileCategory.value = tile.category || inferCategory(tile.label, tile.url);
  elements.tileFormMessage.textContent = "";
  elements.tileModalTitle.textContent = "Kachel bearbeiten";
  elements.tileSubmit.textContent = "Änderungen speichern";
  openModal(elements.tileModal, elements.tileLabel);
}

async function handleTileSubmit(event) {
  event.preventDefault();
  if (!state.client || !state.isAdmin) return;
  elements.tileFormMessage.textContent = "";
  let url;
  let iconUrl = "images/link.svg";
  try {
    url = safeHttpUrl(elements.tileUrl.value);
    if (elements.tileIconUrl.value.trim()) iconUrl = safeHttpUrl(elements.tileIconUrl.value, true);
  } catch (error) {
    elements.tileFormMessage.textContent = error.message;
    return;
  }
  elements.tileSubmit.disabled = true;
  elements.tileSubmit.textContent = "Wird gespeichert …";
  const existingTile = state.tiles.find((tile) => tile.id === state.editingTileId);
  const payload = {
    label: elements.tileLabel.value.trim(),
    url,
    icon_url: iconUrl,
    icon_alt: elements.tileLabel.value.trim(),
    hover_color: elements.tileHoverColor.value,
    category: elements.tileCategory.value,
    is_protected: true,
    icon_scale: existingTile?.icon_scale || 1,
    icon_invert: true,
  };
  let result;
  if (state.editingTileId) {
    result = await state.client.from("tiles").update(payload).eq("id", state.editingTileId);
  } else {
    const maxPosition = state.tiles.reduce((max, tile) => Math.max(max, Number(tile.position) || 0), 0);
    result = await state.client.from("tiles").insert({ ...payload, position: maxPosition + 10 });
  }
  elements.tileSubmit.disabled = false;
  elements.tileSubmit.textContent = state.editingTileId ? "Änderungen speichern" : "Kachel speichern";
  if (result.error) {
    elements.tileFormMessage.textContent = "Die Kachel konnte nicht gespeichert werden.";
    return;
  }
  const wasEditing = Boolean(state.editingTileId);
  state.editingTileId = null;
  elements.tileForm.reset();
  elements.tileHoverColor.value = "#444444";
  closeModal(elements.tileModal);
  await loadTiles();
  showToast(wasEditing ? "Kachel aktualisiert." : "Kachel hinzugefügt.");
}

async function deleteTile(tile) {
  if (!state.client || !state.isAdmin) return;
  if (!window.confirm(`„${tile.label}“ wirklich löschen?`)) return;
  const { error } = await state.client.from("tiles").delete().eq("id", tile.id);
  if (error) {
    showToast("Die Kachel konnte nicht gelöscht werden.", "error");
    return;
  }
  state.tiles = state.tiles.filter((item) => item.id !== tile.id);
  renderTiles();
  await persistTileOrder();
  showToast("Kachel gelöscht.");
}

function hideSuggestions() {
  window.clearTimeout(suggestionTimer);
  state.suggestionRequest += 1;
  state.suggestions = [];
  elements.searchSuggestions.replaceChildren();
  elements.searchSuggestions.classList.add("hidden");
  elements.searchWrapper.classList.remove("suggestions-open");
  elements.searchInput.setAttribute("aria-expanded", "false");
  elements.searchInput.removeAttribute("aria-activedescendant");
  state.suggestionIndex = -1;
}

function updateSuggestionSelection() {
  const items = elements.searchSuggestions.querySelectorAll(".search-suggestion");
  items.forEach((item, index) => {
    item.classList.toggle("active", index === state.suggestionIndex);
    item.setAttribute("aria-selected", String(index === state.suggestionIndex));
  });
  if (state.suggestionIndex >= 0 && items[state.suggestionIndex]) {
    elements.searchInput.setAttribute("aria-activedescendant", items[state.suggestionIndex].id);
    items[state.suggestionIndex].scrollIntoView({ block: "nearest" });
  } else {
    elements.searchInput.removeAttribute("aria-activedescendant");
  }
}

function visibleFavorite(tile) {
  return !state.privacy || tile.category !== "privat";
}

function favoriteSuggestions(query, limit) {
  if (!state.isAdmin) return [];
  const term = query.toLowerCase();
  const hits = [];
  for (const tile of state.tiles) {
    if (!visibleFavorite(tile)) continue;
    let url;
    try { url = new URL(safeHttpUrl(tile.url)); } catch { continue; }
    const host = url.hostname.replace(/^www\./, "");
    if (!tile.label.toLowerCase().includes(term) && !host.includes(term)) continue;
    hits.push({ tile, host, href: url.href });
    if (hits.length >= limit) break;
  }
  return hits;
}

function chooseSuggestion(suggestion) {
  hideSuggestions();
  if (typeof suggestion !== "string") {
    if (state.isAdmin && state.tiles.includes(suggestion.tile) && visibleFavorite(suggestion.tile)) window.location.assign(suggestion.href);
    return;
  }
  elements.searchInput.value = suggestion;
  elements.searchForm.requestSubmit();
}

function renderFavorite(item, { tile, host }) {
  item.classList.add("search-favorite");
  const icon = document.createElement("img");
  icon.className = "search-favorite-icon";
  icon.alt = "";
  icon.referrerPolicy = "no-referrer";
  if (tile.icon_invert) icon.classList.add("inverted");
  icon.addEventListener("error", () => { icon.classList.remove("inverted"); icon.src = "images/link.svg"; }, { once: true });
  try { icon.src = safeHttpUrl(tile.icon_url, true); } catch { icon.src = "images/link.svg"; }
  const label = document.createElement("span");
  label.className = "search-favorite-label";
  label.textContent = tile.label;
  const domain = document.createElement("small");
  domain.className = "search-favorite-host";
  domain.textContent = host;
  item.setAttribute("aria-label", `Favorit: ${tile.label}, ${host}`);
  item.append(icon, label, domain);
}

// Append Google's results without replacing a focused or pressed favorite.
function appendSuggestions(suggestions, emptyText = "") {
  if (!suggestions.length && !emptyText) return;
  const fragment = document.createDocumentFragment();
  if (emptyText && !suggestions.length) {
    const message = document.createElement("li");
    message.className = "search-empty";
    message.role = "presentation";
    message.textContent = emptyText;
    fragment.appendChild(message);
  }
  for (const suggestion of suggestions.slice(0, 8 - state.suggestions.length)) {
    const item = document.createElement("li");
    item.id = `search-suggestion-${state.suggestions.length}`;
    item.className = "search-suggestion";
    item.role = "option";
    item.setAttribute("aria-selected", "false");
    if (typeof suggestion === "string") item.textContent = suggestion;
    else renderFavorite(item, suggestion);
    item.addEventListener("mousedown", (event) => event.preventDefault());
    item.addEventListener("click", () => chooseSuggestion(suggestion));
    fragment.appendChild(item);
    state.suggestions.push(suggestion);
  }
  elements.searchSuggestions.appendChild(fragment);
  elements.searchSuggestions.classList.remove("hidden");
  elements.searchWrapper.classList.add("suggestions-open");
  elements.searchInput.setAttribute("aria-expanded", "true");
}

function requestGoogleSuggestions(query) {
  const requestId = state.suggestionRequest;
  const callbackName = `kh7GoogleSuggestions_${Date.now()}_${requestId}`;
  const script = document.createElement("script");
  let timeout;
  const cleanup = () => {
    window.clearTimeout(timeout);
    script.remove();
    delete window[callbackName];
  };
  window[callbackName] = (payload) => {
    cleanup();
    if (requestId !== state.suggestionRequest) return;
    const suggestions = Array.isArray(payload?.[1]) ? payload[1].filter((item) => typeof item === "string") : [];
    appendSuggestions(suggestions);
  };
  script.charset = "ISO-8859-1";
  script.async = true;
  script.src = `https://suggestqueries.google.com/complete/search?client=chrome&hl=de&callback=${encodeURIComponent(callbackName)}&q=${encodeURIComponent(query)}`;
  script.addEventListener("error", cleanup);
  timeout = window.setTimeout(cleanup, 4500);
  document.head.appendChild(script);
}

function handleSearchInput() {
  hideSuggestions();
  const query = elements.searchInput.value.trim();
  elements.favoriteSearch.setAttribute("aria-pressed", String(query.startsWith("@")));
  if (!query) return;
  if (query.startsWith("@")) {
    appendSuggestions(favoriteSuggestions(query.slice(1).trim(), 8),
      state.isAdmin ? "Keine passenden Favoriten." : "Melde dich an, um deine Favoriten zu durchsuchen.");
    return;
  }
  appendSuggestions(favoriteSuggestions(query, 3));
  if (query.length >= 2) suggestionTimer = window.setTimeout(() => requestGoogleSuggestions(query), 180);
}

function handleSearchSubmit(event) {
  // Keep a local-only search local, including mobile keyboards and the submit button.
  const query = elements.searchInput.value.trim();
  if (!query.startsWith("@")) return;
  event.preventDefault();
  const favorite = state.suggestions[Math.max(state.suggestionIndex, 0)];
  if (query.length > 1 && favorite?.tile) chooseSuggestion(favorite);
  else handleSearchInput();
}

function handleSearchKeys(event) {
  if (event.isComposing) return;
  if (event.key === "Escape" || event.key === "Tab") {
    if (event.key === "Escape" && !elements.searchSuggestions.classList.contains("hidden")) event.preventDefault();
    hideSuggestions();
    return;
  }
  if (elements.searchSuggestions.classList.contains("hidden")) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    state.suggestionIndex = Math.min(state.suggestionIndex + 1, state.suggestions.length - 1);
    updateSuggestionSelection();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    state.suggestionIndex = Math.max(state.suggestionIndex - 1, -1);
    updateSuggestionSelection();
  } else if (event.key === "Enter" && state.suggestionIndex >= 0) {
    event.preventDefault();
    chooseSuggestion(state.suggestions[state.suggestionIndex]);
  }
}

function bindEvents() {
  elements.weatherInfo.addEventListener("click", toggleWeather);
  elements.lockButton.addEventListener("click", handleLockButton);
  elements.authModeToggle.classList.toggle("hidden", !window.KH7_CONFIG?.allowSignup);
  elements.authModeToggle.addEventListener("click", () => setAuthMode(state.authMode === "login" ? "signup" : "login"));
  elements.addTileButton.addEventListener("click", () => {
    if (window.KH7_OPEN_ADD_MENU) window.KH7_OPEN_ADD_MENU();
    else openAddTileModal();
  });
  elements.loginForm.addEventListener("submit", handleLogin);
  elements.tileForm.addEventListener("submit", handleTileSubmit);
  elements.tileLabel.addEventListener("input", updateSuggestedCategory);
  elements.tileUrl.addEventListener("input", updateSuggestedCategory);
  elements.tileCategory.addEventListener("change", () => { state.categoryTouched = true; });
  elements.categoryButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveCategory(button.dataset.category));
  });
  elements.versionInfo.addEventListener("click", () => openModal(elements.changelogModal));
  elements.searchInput.addEventListener("input", handleSearchInput);
  elements.searchInput.addEventListener("keydown", handleSearchKeys);
  elements.searchInput.addEventListener("focus", handleSearchInput);
  elements.searchForm.addEventListener("submit", handleSearchSubmit);
  elements.favoriteSearch.addEventListener("click", () => {
    const input = elements.searchInput;
    const value = input.value.trimStart();
    input.value = value.startsWith("@") ? "" : "@" + value;
    if (document.activeElement === input) handleSearchInput();
    else input.focus();
  });
  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => closeModal(button.closest(".modal")));
  });
  document.addEventListener("pointerdown", (event) => {
    if (!elements.searchWrapper.contains(event.target)) hideSuggestions();
    if (!event.target.closest(".tile-menu[open]")) closeTileMenu();
    if (!event.target.closest("#weather-info, #weather-panel") && !elements.weatherPanel.classList.contains("hidden")) toggleWeather();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeTileMenu(true);
      if (!elements.weatherPanel.classList.contains("hidden")) toggleWeather();
      closeAllModals();
    }
  });
}

async function initialize() {
  localStorage.removeItem("tilesOrder");
  bindEvents();
  updateClock();
  window.setInterval(updateClock, 1000);
  loadCurrentWeather();
  await initializeDatabase();
}

initialize();
