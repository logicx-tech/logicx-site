import { auth, db } from "/js/config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const TABS = [
  {
    id: "explore",
    href: "/",
    label: "Explorer",
    icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>'
  },
  {
    id: "apps",
    href: "/?tab=apps",
    label: "Top Apps",
    icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
  },
  {
    id: "games",
    href: "/?tab=games",
    label: "Jeux",
    icon: '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/>'
  },
  {
    id: "library",
    href: "/mes-applications",
    label: "Bibliothèque",
    icon: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'
  }
];

export const REVIEW_HIGHLIGHT_OPTIONS = [
  "Rapide et fluide",
  "Interface claire",
  "Très utile au quotidien",
  "Faible consommation",
  "Support réactif"
];

const ACCENT_PALETTE = [
  "#0EA5E9",
  "#F97316",
  "#10B981",
  "#6366F1",
  "#0D9488",
  "#0284C7",
  "#E11D48",
  "#D97706"
];

export const esc = s =>
  String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

export function getLogoSvg(variant = "filled", size = 36) {
  const src = variant === "outline" ? "/assets/brand/logo-contour-aurora.png" : "/assets/brand/logo-plein.png";
  return `<img src="${src}" alt="" width="${size}" height="${size}" draggable="false" style="width:${size}px;height:${size}px;object-fit:contain;display:block;flex-shrink:0">`;
}

export function wordmarkHtml(mode = "header") {
  const isSplash = mode === "splash";
  return `<div class="brand-wordmark${isSplash ? " is-splash" : ""}">
    <span><span class="brand-logic">Logic</span><span class="brand-x">X</span></span>
    <span class="brand-store-sub">Store</span>
  </div>`;
}

let _loadingCount = 0;
let _hideTimer = null;

export function showLoadingOverlay(translucent = false) {
  _loadingCount += 1;
  if (_hideTimer) {
    clearTimeout(_hideTimer);
    _hideTimer = null;
  }
  let el = document.getElementById("logicx-splash");
  if (!el) {
    el = document.createElement("div");
    el.id = "logicx-splash";
    el.className = `splash-screen${translucent ? " is-translucent" : ""}`;
    el.setAttribute("aria-label", "Chargement en cours");
    el.innerHTML = `
      <div class="contour-loader-box" aria-hidden="true">
        <div class="contour-loader-flow"></div>
      </div>
      <span class="splash-label">Chargement...</span>
    `;
    document.body.appendChild(el);
  } else {
    el.classList.remove("is-fading");
    if (translucent) el.classList.add("is-translucent");
    else el.classList.remove("is-translucent");
  }
}

export function hideLoadingOverlay() {
  _loadingCount = Math.max(0, _loadingCount - 1);
  if (_loadingCount > 0) return;
  const el = document.getElementById("logicx-splash");
  if (!el) return;
  el.classList.add("is-fading");
  _hideTimer = setTimeout(() => {
    if (_loadingCount === 0) {
      el.remove();
    }
  }, 280);
}

export async function withLoading(task, translucent = true) {
  showLoadingOverlay(translucent);
  try {
    return await (typeof task === "function" ? task() : task);
  } finally {
    hideLoadingOverlay();
  }
}

// --- Color & Schema Normalization ---
function isVioletLike(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r > 90 && b > 140 && g < 110;
}

export function pickAccentColor(seed, preferred) {
  if (typeof preferred === "string" && /^#[0-9a-fA-F]{6}$/.test(preferred.trim()) && !isVioletLike(preferred.trim())) {
    return preferred.trim();
  }
  const str = String(seed || "logicx");
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
}

export const PERSON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;

export const GLOBE_ICON_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;

export const MONITOR_ICON_SVG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;

export const PHONE_ICON_SVG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`;

export const DL_ICON_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

export function miniDlBtnHtml(app, rec, hasUpdate, isDone) {
  if (app.deviceTarget === "web") {
    return `<button type="button" class="btn-dl-mini" data-dl="${esc(app.id)}">${GLOBE_ICON_SVG}<span>Ouvrir</span></button>`;
  }
  if (hasUpdate) {
    return `<button type="button" class="btn-dl-mini is-update" data-dl="${esc(app.id)}">Maj v${esc(app.version)}</button>`;
  }
  if (isDone) {
    return `<button type="button" class="btn-dl-mini is-done" data-dl="${esc(app.id)}">✓ Téléchargé</button>`;
  }
  return `<button type="button" class="btn-dl-mini" data-dl="${esc(app.id)}">${DL_ICON_SVG}<span>Télécharger</span></button>`;
}

export function hexToTint(hex, alpha = 0.035) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return "rgba(37, 99, 235, 0.05)";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function validDownloadUrl(url) {
  if (typeof url !== "string" || !url.trim()) return "";
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return "";
    const allowedHosts = [
      "github.com",
      "release-assets.githubusercontent.com",
      "objects.githubusercontent.com",
      "firebasestorage.googleapis.com",
      "storage.googleapis.com"
    ];
    if (allowedHosts.includes(parsed.hostname) || parsed.hostname.endsWith(".github.io")) {
      return parsed.toString();
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

export function normalizeMediaSrc(val) {
  if (typeof val !== "string" || !val.trim()) return "";
  const v = val.trim();
  if (v.startsWith("http://") || v.startsWith("https://") || v.startsWith("data:") || v.startsWith("/")) {
    return v;
  }
  return `data:image/png;base64,${v}`;
}

export function formatBytes(octets) {
  const n = Number(octets);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 1024 * 1024 * 1024) return `${(n / (1024 * 1024 * 1024)).toFixed(1)} Go`;
  return `${(n / 1048576).toFixed(1)} Mo`;
}

function deriveShortDesc(desc, category) {
  const clean = String(desc || "").replace(/\s+/g, " ").trim();
  if (!clean) return `Application ${category || "LogicX"} fiable et optimisée.`;
  const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] || clean;
  if (firstSentence.length <= 115) return firstSentence;
  return firstSentence.slice(0, 112).trim() + "…";
}

export function normalizeApp(raw, docId = "") {
  const a = raw && typeof raw === "object" ? raw : {};
  const id = String(a.package || a.slug || docId || "").trim();
  const name = String(a.nom || a.name || id || "Application").trim();
  const category = String(a.categorie || a.category || "Applications").trim();
  const description = String(a.description || "").trim();
  const shortDesc = String(
    a.courteDescription || a.shortDescription || a.tagline || a.resume || deriveShortDesc(description, category)
  ).trim();
  const lienWeb = validDownloadUrl(a.lienWeb || a.webUrl);
  const lienPc = validDownloadUrl(a.lienPc || a.pcUrl);
  const lienApk = validDownloadUrl(a.lienApk || a.apkUrl);
  const genericUrl = validDownloadUrl(a.downloadUrl || a.lien);
  const downloadUrl = lienApk || lienPc || lienWeb || genericUrl;

  const rawPlat = String(a.plateforme || a.platform || a.os || a.deviceTarget || "").toLowerCase();
  const urlLower = (downloadUrl + " " + lienPc).toLowerCase();
  const looksPcUrl = /\.(exe|msi|dmg|pkg|appimage|deb|zip)(\?|$)/.test(urlLower);
  const isWebExplicit = /web|navigateur|browser|pwa|site/.test(rawPlat) || (Boolean(lienWeb) && !lienApk && !lienPc);
  const isPcExplicit = /pc|windows|mac|linux|desktop|multi/.test(rawPlat) || Boolean(lienPc) || looksPcUrl;
  const isAndroidExplicit = /android|mobile|apk|multi/.test(rawPlat) || Boolean(lienApk) || /\.apk(\?|$)/.test(urlLower);

  let deviceTarget = "android";
  let platformLabel = "Android";
  if (isWebExplicit && !isPcExplicit && !isAndroidExplicit) {
    deviceTarget = "web";
    platformLabel = "Web App";
  } else if (isPcExplicit && isAndroidExplicit) {
    deviceTarget = "multi";
    platformLabel = "Android & PC";
  } else if (isPcExplicit) {
    deviceTarget = "pc";
    if (/mac/.test(rawPlat) && !/win/.test(rawPlat)) platformLabel = "macOS";
    else if (/linux/.test(rawPlat) && !/win/.test(rawPlat)) platformLabel = "Linux";
    else platformLabel = "PC / Windows";
  } else if (a.plateforme || a.platform) {
    platformLabel = String(a.plateforme || a.platform).trim();
  }

  const minAndroid = String(a.androidMin || a.minAndroid || "5.0").trim();
  const compatLabel =
    deviceTarget === "web"
      ? "Navigateur Web"
      : deviceTarget === "pc"
        ? platformLabel
        : `Android ${minAndroid}+`;

  const sizeLabel =
    deviceTarget === "web"
      ? "Web"
      : (typeof a.taille === "string" && a.taille.trim()) ||
        (typeof a.size === "string" && a.size.trim()) ||
        formatBytes(a.tailleOctets || a.total) ||
        "--";

  const logoSrc = normalizeMediaSrc(a.logo);
  const accentColor = pickAccentColor(id || name, a.couleur || a.color || a.accentColor);
  const initials = String(a.initials || name.slice(0, 2)).toUpperCase();

  const captures = [];
  if (Array.isArray(a.capturesDesktop)) {
    for (const u of a.capturesDesktop) {
      const s = normalizeMediaSrc(u);
      if (s) captures.push({ src: s, device: "desktop" });
    }
  }
  if (Array.isArray(a.capturesPhone || a.capturesMobile)) {
    for (const u of (a.capturesPhone || a.capturesMobile)) {
      const s = normalizeMediaSrc(u);
      if (s) captures.push({ src: s, device: "phone" });
    }
  }
  if (Array.isArray(a.captures)) {
    for (const item of a.captures) {
      if (item && typeof item === "object") {
        const s = normalizeMediaSrc(item.url || item.src);
        if (s) captures.push({ src: s, device: item.device === "desktop" || item.aspect === "landscape" ? "desktop" : item.device === "phone" || item.aspect === "portrait" ? "phone" : null });
      } else {
        const s = normalizeMediaSrc(item);
        if (s) captures.push({ src: s, device: null });
      }
    }
  }

  const lowerCat = category.toLowerCase();
  const type =
    a.type === "game" || /jeu|game|arcade|puzzle|course/.test(lowerCat)
      ? "game"
      : "app";

  const pubMs = a.publishedAt?.toMillis
    ? a.publishedAt.toMillis()
    : a.publishedAt
      ? new Date(a.publishedAt).getTime() || 0
      : 0;

  return {
    id,
    docId,
    slug: id,
    name,
    version: String(a.version || "1.0").trim(),
    dev: String(a.developpeur || a.dev || "LogicX").trim(),
    category,
    type,
    description,
    shortDesc,
    logoSrc,
    initials,
    accentColor,
    downloadUrl,
    webUrl: lienWeb || (deviceTarget === "web" ? downloadUrl : ""),
    apkUrl: lienApk,
    pcUrl: lienPc,
    deviceTarget,
    platformLabel,
    compatLabel,
    minAndroid,
    sizeLabel,
    tailleOctets: Number(a.tailleOctets || a.total || 0),
    captures,
    age: String(a.age || "3+").trim(),
    featured: Boolean(a.featured || a.enVedette),
    publishedAtMs: pubMs,
    raw: a
  };
}

// --- Version Comparison ---
export function compareSemver(a, b) {
  const pa = String(a || "0").replace(/^v/i, "").split(".").map(n => parseInt(n, 10) || 0);
  const pb = String(b || "0").replace(/^v/i, "").split(".").map(n => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

// --- Account, Downloads & Saved Storage ---
const KEYS = {
  pseudo: "logicx_pseudo_v1",
  notify: "logicx_notify_updates_v1",
  saved: "logicx_saved_apps_v1",
  downloads: "downloads",
  helpful: "logicx_helpful_votes_v1",
  localReviews: "logicx_local_reviews_v1"
};

export function getDownloads() {
  try {
    const arr = JSON.parse(localStorage.getItem(KEYS.downloads) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveDownloadsList(list) {
  try {
    localStorage.setItem(KEYS.downloads, JSON.stringify(list));
  } catch {}
}

export function getDownloadsMap() {
  const map = {};
  for (const d of getDownloads()) {
    if (d && d.slug) map[d.slug] = d;
  }
  return map;
}

export function addDownload(appOrRaw) {
  const app = appOrRaw.id && appOrRaw.sizeLabel !== undefined ? appOrRaw : normalizeApp(appOrRaw);
  const list = getDownloads().filter(d => d.slug !== app.id);
  list.unshift({
    slug: app.id,
    name: app.name,
    logo: app.raw?.logo || "",
    logoSrc: app.logoSrc || "",
    color: app.accentColor,
    initials: app.initials,
    version: app.version,
    platformLabel: app.platformLabel,
    status: "terminé",
    progress: 100,
    total: app.tailleOctets || 0,
    sizeLabel: app.sizeLabel || "--",
    majAt: Date.now(),
    vu: false
  });
  saveDownloadsList(list);
  const user = auth.currentUser;
  if (user) {
    void syncCloudDownload(user.uid, app.id, app.version);
  }
}

export function removeDownload(slug) {
  saveDownloadsList(getDownloads().filter(d => d.slug !== slug));
}

export function markAllSeen() {
  saveDownloadsList(getDownloads().map(d => ({ ...d, vu: true })));
}

export function isInterrompu(d) {
  return d.status === "en cours" && Date.now() - (d.majAt || 0) > 4000;
}

export function getSavedAppIds() {
  try {
    const arr = JSON.parse(localStorage.getItem(KEYS.saved) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function setSavedAppIds(ids) {
  const clean = Array.from(new Set(ids)).slice(0, 60);
  try {
    localStorage.setItem(KEYS.saved, JSON.stringify(clean));
  } catch {}
  const user = auth.currentUser;
  if (user) {
    void updateCloudAccount(user.uid, { savedAppIds: clean });
  }
  return clean;
}

export function toggleSavedApp(appId) {
  const current = getSavedAppIds();
  const exists = current.includes(appId);
  const next = exists ? current.filter(id => id !== appId) : [appId, ...current];
  setSavedAppIds(next);
  return !exists;
}

export function getPseudo() {
  try {
    return (localStorage.getItem(KEYS.pseudo) || "").trim();
  } catch {
    return "";
  }
}

export function setPseudo(val) {
  const clean = String(val || "").trim().slice(0, 40);
  try {
    if (clean) localStorage.setItem(KEYS.pseudo, clean);
    else localStorage.removeItem(KEYS.pseudo);
  } catch {}
  const user = auth.currentUser;
  if (user && clean) {
    void updateCloudAccount(user.uid, { pseudo: clean });
  }
  return clean;
}

export function getNotifyUpdates() {
  try {
    const raw = localStorage.getItem(KEYS.notify);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function setNotifyUpdates(enabled) {
  try {
    localStorage.setItem(KEYS.notify, String(Boolean(enabled)));
  } catch {}
  const user = auth.currentUser;
  if (user) {
    void updateCloudAccount(user.uid, { notifyUpdates: Boolean(enabled) });
  }
}

export function getOutdatedDownloads(normalizedApps) {
  const dlMap = getDownloadsMap();
  const outdated = [];
  for (const app of normalizedApps) {
    const rec = dlMap[app.id];
    if (rec && compareSemver(app.version, rec.version) > 0) {
      outdated.push({ app, downloadedVersion: rec.version });
    }
  }
  return outdated;
}

async function updateCloudAccount(uid, patch) {
  try {
    await setDoc(doc(db, "users", uid), { ...patch, updatedAt: Date.now() }, { merge: true });
  } catch {}
}

async function syncCloudDownload(uid, appId, version) {
  try {
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    const prev = snap.exists() ? snap.data().downloads || {} : {};
    await setDoc(
      ref,
      {
        downloads: {
          ...prev,
          [appId]: { appId, version, updatedAt: Date.now() }
        },
        updatedAt: Date.now()
      },
      { merge: true }
    );
  } catch {}
}

export async function syncGoogleProfile(user, apps = []) {
  if (!user) return null;
  try {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    const data = snap.exists() ? snap.data() : {};

    // Merge saved apps
    const mergedSaved = Array.from(
      new Set([...(Array.isArray(data.savedAppIds) ? data.savedAppIds : []), ...getSavedAppIds()])
    );
    try {
      localStorage.setItem(KEYS.saved, JSON.stringify(mergedSaved));
    } catch {}

    // Merge notify setting
    if (typeof data.notifyUpdates === "boolean") {
      try {
        localStorage.setItem(KEYS.notify, String(data.notifyUpdates));
      } catch {}
    }

    // Merge downloads with cloud
    const localList = getDownloads();
    const localMap = getDownloadsMap();
    const cloudDownloads = data.downloads && typeof data.downloads === "object" ? data.downloads : {};
    let changed = false;
    for (const [slug, rec] of Object.entries(cloudDownloads)) {
      if (!localMap[slug] && rec?.version) {
        const matched = apps.find(a => a.id === slug);
        localList.push({
          slug,
          name: matched?.name || slug,
          logo: matched?.raw?.logo || "",
          logoSrc: matched?.logoSrc || "",
          color: matched?.accentColor || "#2563EB",
          initials: matched?.initials || slug.slice(0, 2).toUpperCase(),
          version: rec.version,
          platformLabel: matched?.platformLabel || "Android",
          status: "terminé",
          progress: 100,
          total: matched?.tailleOctets || 0,
          sizeLabel: matched?.sizeLabel || "--",
          majAt: rec.updatedAt || Date.now(),
          vu: true
        });
        changed = true;
      }
    }
    if (changed) saveDownloadsList(localList);

    const payloadDownloads = {};
    for (const d of localList) {
      payloadDownloads[d.slug] = {
        appId: d.slug,
        version: d.version,
        updatedAt: d.majAt || Date.now()
      };
    }

    await setDoc(
      ref,
      {
        uid: user.uid,
        displayName: user.displayName || "",
        email: user.email || "",
        photoURL: user.photoURL || "",
        pseudo: data.pseudo || getPseudo() || user.displayName || "",
        notifyUpdates: getNotifyUpdates(),
        savedAppIds: mergedSaved,
        downloads: payloadDownloads,
        updatedAt: Date.now()
      },
      { merge: true }
    );

    return { ...data, savedAppIds: mergedSaved };
  } catch {
    return null;
  }
}

// --- Local Reviews & Helpful Votes ---
export function getHelpfulVotes() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.helpful) || "{}") || {};
  } catch {
    return {};
  }
}

export function toggleHelpfulVote(appSlug, reviewId) {
  const key = `${appSlug}:${reviewId}`;
  const map = getHelpfulVotes();
  if (map[key]) delete map[key];
  else map[key] = true;
  try {
    localStorage.setItem(KEYS.helpful, JSON.stringify(map));
  } catch {}
  return map;
}

export function getLocalReviews(appSlug) {
  try {
    const all = JSON.parse(localStorage.getItem(KEYS.localReviews) || "{}") || {};
    return Array.isArray(all[appSlug]) ? all[appSlug] : [];
  } catch {
    return [];
  }
}

export function addLocalReview(appSlug, review) {
  try {
    const all = JSON.parse(localStorage.getItem(KEYS.localReviews) || "{}") || {};
    const list = Array.isArray(all[appSlug]) ? all[appSlug] : [];
    all[appSlug] = [review, ...list];
    localStorage.setItem(KEYS.localReviews, JSON.stringify(all));
  } catch {}
}

// --- Share & Toast ---
let toastTimer = null;

export function showToast(message) {
  let el = document.getElementById("logicx-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "logicx-toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><polyline points="20 6 9 17 4 12"/></svg><span>${esc(message)}</span>`;
  el.style.display = "flex";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.display = "none";
  }, 2800);
}

export function formatReviewShareText(appName, review) {
  const stars = "★".repeat(Math.round(review.rating)) + "☆".repeat(Math.max(0, 5 - Math.round(review.rating)));
  const tags = Array.isArray(review.highlights) && review.highlights.length ? ` (${review.highlights.join(", ")})` : "";
  const body = review.text ? `\n« ${review.text} »` : "";
  return `Avis sur ${appName} — ${stars}${tags} par ${review.name || "Utilisateur LogicX"}${body}`;
}

export async function shareContent({ title, text, url }) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch {}
  }
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
      return "copied";
    } catch {}
  }
  return "failed";
}

// --- Shell Layout (Topbar + Tabbar) ---
export function ensureShell() {
  let frame = document.querySelector(".app-frame");
  if (!frame) {
    frame = document.createElement("div");
    frame.className = "app-frame";
    const main = document.querySelector("main.page");
    if (main) {
      main.parentNode.insertBefore(frame, main);
      frame.appendChild(main);
    } else {
      document.body.appendChild(frame);
    }
  }
  return frame;
}

export function updateProfileButton(user, updateCount = 0) {
  const btn = document.getElementById("logicx-profile-btn");
  if (!btn) return;
  const badgeHtml =
    updateCount > 0 && getNotifyUpdates()
      ? `<span class="profile-badge">${updateCount}</span>`
      : "";
  if (user) {
    btn.classList.add("is-google");
    if (user.photoURL) {
      btn.innerHTML = `<img src="${esc(user.photoURL)}" alt="${esc(user.displayName || "Profil")}" referrerpolicy="no-referrer">${badgeHtml}`;
    } else {
      const initial = (getPseudo() || user.displayName || "U").charAt(0).toUpperCase();
      btn.innerHTML = `<span style="font-size:13px;font-weight:800">${esc(initial)}</span>${badgeHtml}`;
    }
  } else {
    // Le bouton icône personne persiste tant que l'utilisateur n'est pas connecté avec Google
    btn.classList.remove("is-google");
    btn.innerHTML = `${PERSON_SVG}${badgeHtml}`;
  }
}

export function renderTopbar(rightExtraHtml = "") {
  if (!document.querySelector('link[rel="icon"]')) {
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/png";
    icon.href = "/assets/brand/logo-contour-aurora.png";
    document.head.appendChild(icon);
  }
  const frame = ensureShell();
  let header = document.querySelector(".topbar");
  if (!header) {
    header = document.createElement("header");
    header.className = "topbar";
    frame.prepend(header);
  }
  header.innerHTML = `
    <a class="brand" href="/">
      <span id="logicx-brand-icon" class="brand-icon">${getLogoSvg("outline", 36)}</span>
      ${wordmarkHtml()}
    </a>
    <div class="topbar-right">
      ${rightExtraHtml}
      <a id="logicx-profile-btn" href="/compte" class="profile-btn" title="Compte Google & mises à jour" aria-label="Compte et mises à jour">
        ${PERSON_SVG}
      </a>
    </div>
  `;
  onAuthStateChanged(auth, user => {
    updateProfileButton(user);
  });
}

export function renderTabbar(activeId, appsList = []) {
  const frame = ensureShell();
  let nav = document.querySelector(".tabbar");
  if (!nav) {
    nav = document.createElement("nav");
    nav.className = "tabbar";
    nav.setAttribute("aria-label", "Navigation principale");
    frame.appendChild(nav);
  }
  const dl = getDownloads();
  const saved = getSavedAppIds();
  const outdated = appsList.length ? getOutdatedDownloads(appsList) : [];
  const notifyOn = getNotifyUpdates();
  const libraryCount =
    notifyOn && outdated.length > 0
      ? outdated.length
      : new Set([...saved, ...dl.map(d => d.slug)]).size;

  nav.innerHTML = TABS.map(t => `
    <a href="${t.href}" class="tab"${t.id === activeId ? ' aria-current="page"' : ""}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${t.icon}</svg>
      <span>${t.label}</span>
      ${t.id === "library" && libraryCount > 0
        ? `<span class="badge${notifyOn && outdated.length > 0 ? " is-amber" : ""}">${libraryCount}</span>`
        : ""}
    </a>
  `).join("");

  if (outdated.length > 0) {
    updateProfileButton(auth.currentUser, outdated.length);
  }
}

export function renderStarsInline(rating, size = 12) {
  const rounded = Math.round(Number(rating) || 0);
  return Array.from({ length: 5 }, (_, i) =>
    `<span style="color:${i < rounded ? "#F59E0B" : "#CBD5E1"};font-size:${size}px;line-height:1">★</span>`
  ).join("");
}

export function tileHtml(app, extraClass = "") {
  const accent = app.accentColor || "#0EA5E9";
  if (app.logoSrc) {
    return `<div class="tile ${extraClass}" style="background:#FFFFFF"><img src="${esc(app.logoSrc)}" alt=""></div>`;
  }
  const bg = hexToTint(accent, 0.12);
  const border = hexToTint(accent, 0.24);
  return `<div class="tile ${extraClass}" style="background:${bg};color:${esc(accent)};border:1px solid ${border}">${esc(app.initials || "AP")}</div>`;
}