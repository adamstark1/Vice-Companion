const $ = s => document.querySelector(s);
const REPO_URL = 'https://github.com/adamstark1/Vice-Companion';
const FOUND_COLOR = '#25f49a';
const FOUND_KEY = 'vc_found';
const SUB_FOUND_KEY = 'vc_sub_found';
const SHOW_FOUND_KEY = 'vc_show_found';
const USER_CACHE_KEY = 'vc_user';
const VALID_ID_RE = /^[a-z0-9-]{1,64}$/;
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCov1sMWSgNxd2fFNo_EydOk-9wrPKhvow',
  authDomain: 'vice-companion-eb235.firebaseapp.com',
  projectId: 'vice-companion-eb235',
  appId: '1:475500922455:web:6ebcf16962d0e462818512'
};
const CATS = {
  'easter-eggs': { label: 'Easter Eggs', color: '#ff4fa3' },
  outfits:       { label: 'Outfits',     color: '#19e3d1' },
  vehicles:      { label: 'Vehicles',    color: '#ff9a3d' }
};
const PAGE_TITLES = {
  'easter-eggs': 'Easter Eggs',
  outfits: 'Outfits',
  vehicles: 'Vehicles',
  map: 'Map',
  profile: 'Profile'
};
const SUBMIT_TYPES = {
  home: 'unspecified',
  'easter-eggs': 'easter egg',
  outfits: 'outfit',
  vehicles: 'vehicle',
  map: 'map location',
  profile: 'unspecified'
};
const PAGES = ['home', 'easter-eggs', 'outfits', 'vehicles', 'map', 'profile'];
const CDN_IMG_BASE = 'https://cdn.jsdelivr.net/gh/adamstark1/Vice-Companion@main/';
const USE_LOCAL_ASSETS = location.protocol === 'file:' || ['localhost', '127.0.0.1', ''].includes(location.hostname);
const ASSET_VERSIONS = {
  'images/vehicles/benefactor-drequans-dubsta.jpg': 2,
  'images/vehicles/benefactor-freddies-dubsta.jpg': 2,
  'images/vehicles/maibatsu-penumbra-paul-walker-tribute.jpg': 2,
  'images/vehicles/pfister-comet-s2-hardtop.jpg': 3
};
function resolveAssetUrl(path) {
  if (!path) return '';
  if (/^(?:https?:|data:|blob:)/i.test(path)) return path;
  const clean = String(path).replace(/^\/+/, '');
  const base = USE_LOCAL_ASSETS ? clean : CDN_IMG_BASE + clean;
  const v = ASSET_VERSIONS[clean];
  return v ? `${base}?v=${v}` : base;
}
const MAP_TILE_URL = 'https://cdn.jsdelivr.net/gh/rolux/gtadb.org@main/maps/tiles/6/day/{z}/{z},{y},{x}.jpg';
const MAP_RANGES = {
  0: [[0, 0], [2, 3]],
  1: [[1, 1], [5, 6]],
  2: [[2, 2], [10, 12]],
  3: [[4, 4], [20, 25]],
  4: [[8, 8], [41, 51]],
  5: [[17, 17], [83, 103]],
  6: [[34, 34], [167, 206]]
};
const PAGE_SIZE = 10;
const VEH_PAGE_SIZE = 6;
const PROF_INIT_SIZE = 3;
const data = {}, markers = {}, overviewMarkers = {};
const state = { letter: '', q: '', limit: PAGE_SIZE, vehLimit: VEH_PAGE_SIZE, profLimit: PROF_INIT_SIZE, vehProfLimit: VEH_PAGE_SIZE, subSteps: false, mapCats: new Set(Object.keys(CATS)), showFound: loadShowFound(), returnId: '', vehQ: '', vehClass: '', vehSort: 'date', vehReturnId: '' };
const vehTileCache = new Map();
let map, pinsLayer, focusLayer, activeClusters = [], builtPinLayers = [], mountedPinSet = new Set(), revealObserver;
let dayTileLayer = null, nightTileLayer = null, activeTileLayer = null;
let mapThemeTimer = 0, mapThemeRevealTimer = 0, mapThemeLoadTarget = null, mapThemeLoadHandler = null, mapThemeListening = false;
const mapThemeMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const mapReducedMotionMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
let fbAuth = null, fbDb = null, currentUser = loadCachedUser(), authMsg = '', authResolved = false;
let saveGarageCache = Object.create(null);
let sgCopyTimer = null;
let activeThreadId = '';
let activeThreadCat = '';
const foundSet = loadFoundSet();
const subFoundMap = loadSubFoundMap();

const AVATARS = {
  xgarbett: 'https://pbs.twimg.com/profile_images/1450888241033453581/m8C8Y9_J_normal.jpg',
  ign: 'https://pbs.twimg.com/profile_images/2125287135779696640/3wKamwrm_normal.jpg',
  sir_albs: 'https://pbs.twimg.com/profile_images/1879496601145581568/hLn_myJS_normal.jpg',
  ecto_fun: 'https://pbs.twimg.com/profile_images/2122592796200542208/yvYMe8Bq_normal.jpg',
  herdeirakirijo: 'https://pbs.twimg.com/profile_images/2111638759959584768/ZfW71NKk_normal.jpg',
  wastedclipscom: 'https://pbs.twimg.com/profile_images/2124858448848261120/Rsvno_1Z_normal.jpg',
  itsprisey: 'https://pbs.twimg.com/profile_images/1556844463611420674/cGH7oT8o_normal.jpg',
  gatorkeys_: 'https://pbs.twimg.com/profile_images/1937421344070619136/QgOYQTiG_normal.jpg',
  sicklytheninja: 'https://pbs.twimg.com/profile_images/2120342703334621184/3CsFKHzO_normal.jpg',
  whooisaakash: 'https://pbs.twimg.com/profile_images/2115293839498129408/GRwcuAhv_normal.jpg',
  gtabase: 'https://pbs.twimg.com/profile_images/2097353889385271296/GITYglP6_normal.jpg',
  mislead: 'https://pbs.twimg.com/profile_images/2100031901520068608/EcuZNO-m_normal.jpg',
  viztur: 'https://pbs.twimg.com/profile_images/2022219843030986756/WWWa1x0d_normal.jpg',
  chizplays: 'https://pbs.twimg.com/profile_images/1430615012264095752/GVSA8m_z_normal.jpg',
  discussingfilm: 'https://pbs.twimg.com/profile_images/1706429397467549696/hmvwfChQ_normal.jpg',
  asexybiscuit: 'https://pbs.twimg.com/profile_images/2107400400559013888/SwUGJM4G_normal.jpg',
  rileyralmuto: 'https://pbs.twimg.com/profile_images/1756369604002062336/WHMjPgyO_normal.jpg',
  pirat_nation: 'https://pbs.twimg.com/profile_images/1795139938586890240/fQtS5oQr_normal.jpg',
  rcd16_: 'https://pbs.twimg.com/profile_images/2123236577795080192/gNfPK1FI_normal.jpg',
  dogmanx31: 'https://pbs.twimg.com/profile_images/2122447663689805824/cZ7YFJzx_normal.jpg',
  realradec: 'https://pbs.twimg.com/profile_images/1661418446733574165/95jT4FpI_normal.jpg',
  gameroll_: 'https://pbs.twimg.com/profile_images/2105047821023875072/6mw8WRUN_normal.jpg',
  brewski77: 'https://pbs.twimg.com/profile_images/1904724320900816896/Vd-WQm5k_normal.jpg',
  dexerto: 'https://pbs.twimg.com/profile_images/1714301666445402112/5U5myYFv_normal.jpg',
  detonatedcom: 'https://pbs.twimg.com/profile_images/1647272180885987328/B9DwTwNq_normal.png',
  wilh_flashito: 'https://pbs.twimg.com/profile_images/2116558213210394624/Pf2ro8d1_normal.jpg',
  chumbucketdrama: 'https://pbs.twimg.com/profile_images/2107276649469501440/YZjIjAyg_normal.jpg',
  pilasto1: 'https://pbs.twimg.com/profile_images/2096651530497634307/A895oknL_normal.jpg',
  snowembrace: 'https://pbs.twimg.com/profile_images/1619997946681901056/fGakcfUg_normal.jpg',
  culturecrave: 'https://pbs.twimg.com/profile_images/1852343670455918593/s4KQ-54f_normal.jpg',
  memeioyt: 'https://pbs.twimg.com/profile_images/1952330685114707968/lmX4sgMI_normal.jpg',
  paramountgames: 'https://pbs.twimg.com/profile_images/2062903238836494336/afsAEJWN_normal.jpg',
  gtalphaintel: 'https://pbs.twimg.com/profile_images/2113647990380404736/qNDk_P8D_normal.jpg',
  gta6newshub: 'https://pbs.twimg.com/profile_images/2069761723142123520/Gr9qZgEw_normal.jpg',
  caspahz: 'https://pbs.twimg.com/profile_images/2124135317158707200/A3OE9M38_normal.jpg',
  pi5cesmoon: 'https://pbs.twimg.com/profile_images/2125695690781143040/uOsn9xcK_normal.jpg',
  cranefomo: 'https://pbs.twimg.com/profile_images/2066898165609971712/8U75tZ8r_normal.jpg',
  moontv8125: 'https://pbs.twimg.com/profile_images/2038022671972384768/xd9NW0bS_normal.jpg',
  kotaku: 'https://pbs.twimg.com/profile_images/1145899315006717952/ozxwJgmx_normal.png',
  kiminino72: 'https://pbs.twimg.com/profile_images/1931129817501446144/QrhSlN8O_normal.jpg',
  gtavi_countdown: 'https://pbs.twimg.com/profile_images/2067718703601352704/q-GdKYN7_normal.jpg',
  nuriiapikotre: 'https://pbs.twimg.com/profile_images/2121971529021878272/9ChmsNtU_normal.jpg',
  adnaanjnr: 'https://pbs.twimg.com/profile_images/2122027815449047040/6eg7uVQg_normal.jpg',
  poalalaje: 'https://pbs.twimg.com/profile_images/1262799040502280193/xbZBwEL2_normal.jpg',
  rockstationonx: 'https://pbs.twimg.com/profile_images/2094141414460317699/gRmZJmWg_normal.jpg',
  alex_windforce: 'https://pbs.twimg.com/profile_images/1724786224706244608/g1SD_HBr_normal.jpg',
  thehiddenoneac: 'https://pbs.twimg.com/profile_images/2084657776530206721/flxqODyb_normal.jpg',
  xzniko: 'https://pbs.twimg.com/profile_images/2124702957824585728/iC0ZqR0T_normal.jpg',
  ghbsmith: 'https://pbs.twimg.com/profile_images/1026613089339416579/bVEXUhQS_normal.jpg',
  iancarlo295: 'https://pbs.twimg.com/profile_images/2018874936816111616/6k1h5-13_normal.jpg',
  captainglack: 'https://pbs.twimg.com/profile_images/2061668222454108160/FnZPnfeK_normal.jpg',
  mortiswes: 'https://pbs.twimg.com/profile_images/1663302317108600845/JqxwjHIK_normal.jpg',
  rehwaldgf: 'https://pbs.twimg.com/profile_images/2124916539832848384/XpSXuEOd_normal.jpg',
  therealzephryss: 'https://pbs.twimg.com/profile_images/1837460123687522304/O-KlqUGv_normal.jpg',
  intermiamizone: 'https://pbs.twimg.com/profile_images/2076334958654746624/fblTuj3J_normal.jpg',
  radomski36368: 'https://pbs.twimg.com/profile_images/1851013658274349056/iNwE6yiM_normal.jpg',
  shaokahn3604: 'https://pbs.twimg.com/profile_images/2123742328628072448/fI2-M1Lv_normal.jpg',
  thebaronemerald: 'https://pbs.twimg.com/profile_images/2085059068134117376/bi3I9h-D_normal.jpg',
  its_faid: 'https://pbs.twimg.com/profile_images/1962046610591956992/zDslT3GG_normal.jpg',
  synthpotato: 'https://pbs.twimg.com/profile_images/2007883006791254016/TggAuZFW_normal.jpg',
  sourcevi: 'https://pbs.twimg.com/profile_images/2121785879215706112/itI1fRzY_normal.jpg',
  moreno1_angel: 'https://pbs.twimg.com/profile_images/2110045676457365504/NDPkwjVy_normal.jpg',
  volero87: 'https://pbs.twimg.com/profile_images/2118810479610966016/5i-6ZJxm_normal.jpg',
  ifvhsteinfeld: 'https://pbs.twimg.com/profile_images/2115718722115522561/OseeUM_L_normal.jpg',
  ijosephx2: 'https://pbs.twimg.com/profile_images/2110793428741103617/HOz1PT0Y_normal.jpg',
  kianchopper: 'https://pbs.twimg.com/profile_images/2118027951996317697/RRyRbcYT_normal.jpg',
  dayashiicc: 'https://pbs.twimg.com/profile_images/2091439090533076992/3ej6lj88_normal.jpg',
  videotech: 'https://pbs.twimg.com/profile_images/2085520510226493440/yDDUjiG3_normal.jpg',
  thegameverse: 'https://pbs.twimg.com/profile_images/2121454766610161664/Mjidt9qH_normal.jpg',
  techjunkie_aman: 'https://pbs.twimg.com/profile_images/1637031339244548096/O-iNPMQ6_normal.jpg',
  maybemoodz: 'https://pbs.twimg.com/profile_images/2109170546785038336/Z_Ct1qHS_normal.jpg',
  domthebomb: 'https://pbs.twimg.com/profile_images/1816636969327222784/1U4rcyWD_normal.jpg',
  the_sh4pe: 'https://pbs.twimg.com/profile_images/2129187878466994176/I1u09kks_normal.jpg',
  electronixpurge: 'https://pbs.twimg.com/profile_images/2127826219265826816/KP8h7wut_200x200.jpg',
  bluethunderreal: 'https://pbs.twimg.com/profile_images/2128182645792337920/3_ptu99C_200x200.jpg',
  afroteka: 'https://yt3.googleusercontent.com/M3LvUo164Myn5NtZwu2u3G9XvXyivOmPvauzbBziwp8zmvhRRXKu_oww6xEs9SWSKkZhmYIaY5c=s900-c-k-c0x00ffffff-no-rj',
  watchgtaclips: 'https://pbs.twimg.com/profile_images/2127160497963155456/b24MWCpa_normal.jpg',
  'vice rewind': 'https://yt3.googleusercontent.com/ie7Qp60AmvxNoioRlmxv64bmY49u-vESX1Hu5BaRMCmh1V3L24OXHt7DVioCh0VU3MniLXoZbw=s900-c-k-c0x00ffffff-no-rj',
  bradthestone: 'https://pbs.twimg.com/profile_images/1793891679763562496/n4yvA0oK_200x200.jpg',
  adamstark: 'https://github.com/adamstark1.png?size=96',
  adamstark1: 'https://github.com/adamstark1.png?size=96'
};
const pendingAvatars = {};

try {
  Object.assign(AVATARS, JSON.parse(localStorage.getItem('vc_avatars') || '{}'));
} catch {}

function loadShowFound() {
  try {
    const v = localStorage.getItem(SHOW_FOUND_KEY);
    if (v !== null) return v !== '0';
    return localStorage.getItem('vc_hide_found') !== '1';
  } catch {
    return true;
  }
}

function loadCachedUser() {
  try {
    const u = JSON.parse(localStorage.getItem(USER_CACHE_KEY) || 'null');
    return u && typeof u.uid === 'string' ? u : null;
  } catch {
    return null;
  }
}

function saveCachedUser(user) {
  try {
    if (user && user.uid) {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify({
        uid: user.uid,
        displayName: user.displayName || '',
        photoURL: user.photoURL || ''
      }));
    } else {
      localStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {}
}

const TRACKABLE_CATS = ['easter-eggs', 'vehicles'];
const isTrackableCat = k => TRACKABLE_CATS.includes(k);
const ID_ALIASES = {
  'lucia-topless-glitch-npc-reactions': 'lucia-topless-glitch',
  'lucia-bottomless-glitch-npc-reactions': 'lucia-bottomless-glitch',
  'waning-sands-scam-call-center': 'scam-call-center',
  'snapmatic-1010-grotti-cheetah': '1010-cheetah-collab',
  'andres-de-leon-rafa-birthday-easter-egg': 'rafa-birthday',
  'back-to-the-future-flx-pwrd-blista': 'back-to-the-future-blista'
};
const resolveAliasId = id => (typeof id === 'string' && ID_ALIASES[id]) ? ID_ALIASES[id] : id;

function hasTrackableData() {
  return Boolean(data['easter-eggs'] && data.vehicles);
}

function getKnownTrackableItems() {
  return [...(data['easter-eggs'] || []), ...(data.vehicles || [])];
}

function sanitizeIds(arr) {
  if (!Array.isArray(arr)) return [];
  const validKnown = hasTrackableData() ? new Set(getKnownTrackableItems().map(i => i.id)) : null;
  const seen = new Set();
  const out = [];
  for (const rawId of arr) {
    const x = resolveAliasId(rawId);
    if (typeof x === 'string' && VALID_ID_RE.test(x) && (!validKnown || validKnown.has(x)) && !seen.has(x)) {
      seen.add(x);
      out.push(x);
      if (out.length >= 2000) break;
    }
  }
  return out;
}

function getItemById(id, cat = '') {
  if (cat) {
    const list = data[cat];
    return list ? list.find(x => x.id === id) || null : null;
  }
  return getKnownTrackableItems().find(x => x.id === id) || null;
}

function getLinkedIds(id) {
  const seen = new Set();
  const queue = [id];
  const all = getKnownTrackableItems();
  while (queue.length) {
    const cur = queue.shift();
    if (!cur || seen.has(cur)) continue;
    seen.add(cur);
    for (const item of all) {
      if (item.id === cur) {
        if (typeof item.linkedId === 'string') queue.push(item.linkedId);
        if (Array.isArray(item.linkedIds)) item.linkedIds.forEach(x => queue.push(x));
      } else if (item.linkedId === cur || (Array.isArray(item.linkedIds) && item.linkedIds.includes(cur))) {
        queue.push(item.id);
      }
    }
  }
  return [...seen];
}

function getStepLinks(item) {
  if (!item || !item.stepLinks || typeof item.stepLinks !== 'object' || Array.isArray(item.stepLinks)) return [];
  const out = [];
  for (const [k, targetId] of Object.entries(item.stepLinks)) {
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && typeof targetId === 'string' && VALID_ID_RE.test(targetId)) {
      out.push([idx, targetId]);
    }
  }
  return out;
}

function getStepLinkedParents(targetId) {
  if (!targetId || !VALID_ID_RE.test(targetId)) return [];
  const out = [];
  for (const item of getKnownTrackableItems()) {
    for (const [idx, tId] of getStepLinks(item)) {
      if (tId === targetId) out.push([item, idx]);
    }
  }
  return out;
}

function setStepFoundDirect(item, idx, isChecked, touchedIds = null) {
  if (!item || !VALID_ID_RE.test(item.id)) return false;
  const id = item.id;
  const n = getPointCount(item);
  if (n <= 1 || idx < 0 || idx >= n) return false;
  let changed = false;
  if (isChecked) {
    if (!foundSet.has(id)) {
      if (!subFoundMap[id]) subFoundMap[id] = new Set();
      if (!subFoundMap[id].has(idx)) {
        subFoundMap[id].add(idx);
        changed = true;
      }
      if (subFoundMap[id].size >= n) {
        foundSet.add(id);
        delete subFoundMap[id];
        changed = true;
        for (const targetId of getLinkedIds(id)) {
          if (targetId !== id && getPointCount(getItemById(targetId)) <= 1 && !foundSet.has(targetId)) {
            foundSet.add(targetId);
            delete subFoundMap[targetId];
            if (touchedIds) touchedIds.add(targetId);
          }
        }
      }
    }
  } else {
    if (foundSet.has(id)) {
      foundSet.delete(id);
      changed = true;
      for (const targetId of getLinkedIds(id)) {
        if (targetId !== id && getPointCount(getItemById(targetId)) <= 1 && foundSet.has(targetId)) {
          foundSet.delete(targetId);
          delete subFoundMap[targetId];
          if (touchedIds) touchedIds.add(targetId);
        }
      }
      const next = new Set();
      for (let k = 0; k < n; k++) {
        if (k !== idx) next.add(k);
      }
      if (next.size) subFoundMap[id] = next;
    } else if (subFoundMap[id] && subFoundMap[id].has(idx)) {
      subFoundMap[id].delete(idx);
      if (subFoundMap[id].size === 0) delete subFoundMap[id];
      changed = true;
    }
  }
  if (changed && touchedIds) touchedIds.add(id);
  return changed;
}

function getCustomSteps(item) {
  if (!item || !Array.isArray(item.steps) || item.steps.length <= 1) return [];
  return item.steps.map(s => String(s || '').trim()).filter(Boolean);
}

function getPointCount(item) {
  if (!item) return 0;
  const custom = getCustomSteps(item);
  if (custom.length > 1) return custom.length;
  return getPoints(item.pos).length;
}

function sanitizeSubFoundRaw(raw) {
  const out = Object.create(null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const hasData = hasTrackableData();
  let count = 0;
  for (const [rawId, arr] of Object.entries(raw)) {
    if (count >= 2000) break;
    const id = resolveAliasId(rawId);
    if (!VALID_ID_RE.test(id) || !Array.isArray(arr)) continue;
    let maxN = 2000;
    if (hasData) {
      const item = getItemById(id);
      const n = getPointCount(item);
      if (!item || n <= 1) continue;
      maxN = n;
    }
    const clean = [...new Set(arr.filter(x => Number.isInteger(x) && x >= 0 && x < maxN))].sort((a, b) => a - b);
    if (clean.length) {
      if (!out[id]) {
        out[id] = new Set(clean);
        count++;
      } else {
        clean.forEach(x => out[id].add(x));
      }
    }
  }
  return out;
}

function normalizeAllFound() {
  let changed = false;
  const hasData = hasTrackableData();
  if (hasData) {
    const validIds = sanitizeIds([...foundSet]);
    if (validIds.length !== foundSet.size) changed = true;
    foundSet.clear();
    validIds.forEach(id => foundSet.add(id));
  }
  for (const id of Object.keys(subFoundMap)) {
    if (!VALID_ID_RE.test(id) || foundSet.has(id)) {
      delete subFoundMap[id];
      changed = true;
      continue;
    }
    const set = subFoundMap[id];
    if (!(set instanceof Set)) {
      delete subFoundMap[id];
      changed = true;
      continue;
    }
    if (!hasData) {
      const clean = [...set].filter(x => Number.isInteger(x) && x >= 0 && x < 2000);
      if (!clean.length) {
        delete subFoundMap[id];
        changed = true;
      } else if (clean.length !== set.size) {
        subFoundMap[id] = new Set(clean.sort((a, b) => a - b));
        changed = true;
      }
      continue;
    }
    const item = getItemById(id);
    const n = getPointCount(item);
    if (!item || n <= 1) {
      delete subFoundMap[id];
      changed = true;
      continue;
    }
    const clean = [...new Set([...set].filter(x => Number.isInteger(x) && x >= 0 && x < n))].sort((a, b) => a - b);
    if (!clean.length) {
      delete subFoundMap[id];
      changed = true;
    } else if (clean.length >= n) {
      foundSet.add(id);
      delete subFoundMap[id];
      changed = true;
    } else if (clean.length !== set.size) {
      subFoundMap[id] = new Set(clean);
      changed = true;
    }
  }
  if (hasData) {
    for (const item of getKnownTrackableItems()) {
      for (const [idx, targetId] of getStepLinks(item)) {
        const stepIsFound = foundSet.has(item.id) || Boolean(subFoundMap[item.id] && subFoundMap[item.id].has(idx));
        const targetIsFound = foundSet.has(targetId);
        if (stepIsFound && !targetIsFound) {
          foundSet.add(targetId);
          delete subFoundMap[targetId];
          changed = true;
        } else if (targetIsFound && !stepIsFound) {
          if (setStepFoundDirect(item, idx, true)) changed = true;
        }
      }
    }
    const seed = [...foundSet];
    for (const id of seed) {
      for (const targetId of getLinkedIds(id)) {
        if (!foundSet.has(targetId)) {
          foundSet.add(targetId);
          delete subFoundMap[targetId];
          changed = true;
        }
      }
    }
  }
  return changed;
}

function readCookieFound() {
  try {
    const row = document.cookie.split('; ').find(r => r.startsWith(FOUND_KEY + '='));
    if (!row) return [];
    return sanitizeIds(JSON.parse(decodeURIComponent(row.split('=').slice(1).join('='))));
  } catch {
    return [];
  }
}

function readLocalFound() {
  try {
    return sanitizeIds(JSON.parse(localStorage.getItem(FOUND_KEY) || '[]'));
  } catch {
    return [];
  }
}

function loadFoundSet() {
  return new Set([...readLocalFound(), ...readCookieFound()]);
}

function loadSubFoundMap() {
  try {
    const raw = JSON.parse(localStorage.getItem(SUB_FOUND_KEY) || '{}');
    const clean = sanitizeSubFoundRaw(raw);
    for (const id of Object.keys(clean)) {
      if (foundSet.has(id)) delete clean[id];
    }
    return clean;
  } catch {
    return Object.create(null);
  }
}

function serializeSubFound(mapObj = subFoundMap) {
  const out = {};
  for (const id of Object.keys(mapObj).sort()) {
    if (foundSet.has(id)) continue;
    const set = mapObj[id];
    if (!set || !set.size) continue;
    out[id] = [...set].sort((a, b) => a - b);
  }
  return out;
}

function isPointFound(id, idx) {
  if (foundSet.has(id)) return true;
  return Boolean(subFoundMap[id] && subFoundMap[id].has(idx));
}

function getSubFoundCount(id) {
  return subFoundMap[id] ? subFoundMap[id].size : 0;
}

function getFoundPointCount(item) {
  if (!item) return 0;
  const n = getPointCount(item);
  if (foundSet.has(item.id)) return n;
  return Math.min(n, getSubFoundCount(item.id));
}

function saveLocalFound() {
  const arr = sanitizeIds([...foundSet]);
  const raw = JSON.stringify(arr);
  try { localStorage.setItem(FOUND_KEY, raw); } catch {}
  try {
    document.cookie = `${FOUND_KEY}=${encodeURIComponent(raw)};path=/;max-age=31536000;SameSite=Lax`;
  } catch {}
  try {
    localStorage.setItem(SUB_FOUND_KEY, JSON.stringify(serializeSubFound()));
  } catch {}
}

function isFirebaseConfigured() {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && window.firebase);
}

function syncCloudFound() {
  if (!fbDb || !currentUser) return Promise.resolve();
  const cleanFound = sanitizeIds([...foundSet]);
  const cleanSubFound = serializeSubFound();
  return fbDb.collection('users').doc(currentUser.uid).set({
    found: cleanFound,
    subFound: cleanSubFound,
    updatedAt: Date.now()
  }).catch(() => {});
}

function updateNavProfile() {
  const link = $('#nav-profile');
  if (!link) return;
  if (currentUser) {
    const firstWord = (currentUser.displayName || 'Profile').split(' ')[0];
    const pic = currentUser.photoURL ? `<img class="nav-av" src="${currentUser.photoURL}" alt="" referrerpolicy="no-referrer">` : '';
    link.innerHTML = `${pic}<span>${firstWord}</span>`;
  } else {
    link.textContent = 'Profile';
  }
}

function refreshFoundUI(changedIds = null) {
  saveLocalFound();
  if (data['easter-eggs']) {
    renderPosts();
    renderVehicles();
    renderHome();
    updateMapPins(changedIds);
    renderProfile();
    if (activeThreadId) syncThreadFoundUI(activeThreadId, activeThreadCat);
  }
}

function setStepLinkTargetsFound(item, idx, isChecked, touchedIds = null) {
  for (const [stepIdx, childId] of getStepLinks(item)) {
    if (stepIdx !== idx) continue;
    for (const cId of getLinkedIds(childId)) {
      if (!VALID_ID_RE.test(cId)) continue;
      if (isChecked) {
        foundSet.add(cId);
        delete subFoundMap[cId];
      } else {
        foundSet.delete(cId);
        delete subFoundMap[cId];
      }
      if (touchedIds) touchedIds.add(cId);
    }
  }
}

function toggleFound(id, isChecked) {
  if (!VALID_ID_RE.test(id)) return;
  const linked = getLinkedIds(id);
  const touchedIds = new Set(linked);
  for (const targetId of linked) {
    if (!VALID_ID_RE.test(targetId)) continue;
    if (isChecked) {
      foundSet.add(targetId);
      delete subFoundMap[targetId];
    } else {
      foundSet.delete(targetId);
      delete subFoundMap[targetId];
    }
    const targetItem = getItemById(targetId);
    for (const [stepIdx] of getStepLinks(targetItem)) {
      setStepLinkTargetsFound(targetItem, stepIdx, isChecked, touchedIds);
    }
    for (const [parentItem, stepIdx] of getStepLinkedParents(targetId)) {
      setStepFoundDirect(parentItem, stepIdx, isChecked, touchedIds);
    }
  }
  refreshFoundUI([...touchedIds]);
  syncCloudFound();
}

function toggleSubFound(id, idx, isChecked) {
  if (!VALID_ID_RE.test(id) || !Number.isInteger(idx) || idx < 0) return;
  const item = getItemById(id);
  const n = getPointCount(item);
  if (n <= 1) {
    toggleFound(id, isChecked);
    return;
  }
  if (idx >= n) return;
  const touchedIds = new Set(getLinkedIds(id));
  setStepFoundDirect(item, idx, isChecked, touchedIds);
  setStepLinkTargetsFound(item, idx, isChecked, touchedIds);
  refreshFoundUI([...touchedIds]);
  syncCloudFound();
}

function initFirebase() {
  if (!isFirebaseConfigured()) {
    authResolved = true;
    syncVehicleSaveGarageBox();
    return;
  }
  try {
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();
    fbDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    fbAuth.onAuthStateChanged(async user => {
      authResolved = true;
      currentUser = user || null;
      saveCachedUser(currentUser);
      authMsg = '';
      if (!currentUser) saveGarageCache = Object.create(null);
      updateNavProfile();
      syncVehicleSaveGarageBox();
      if (currentUser && fbDb) {
        try {
          const snap = await fbDb.collection('users').doc(currentUser.uid).get();
          const cloudData = snap.exists ? snap.data() || {} : {};
          const cloudList = Array.isArray(cloudData.found) ? sanitizeIds(cloudData.found) : [];
          const cloudSet = new Set(cloudList);
          const cloudSub = sanitizeSubFoundRaw(cloudData.subFound);
          cloudSet.forEach(id => foundSet.add(id));
          for (const [id, cSet] of Object.entries(cloudSub)) {
            if (foundSet.has(id)) continue;
            if (!subFoundMap[id]) subFoundMap[id] = new Set();
            cSet.forEach(idx => subFoundMap[id].add(idx));
          }
          normalizeAllFound();
          let needsCloudSync = !snap.exists;
          if (!needsCloudSync) {
            foundSet.forEach(id => {
              if (!cloudSet.has(id)) needsCloudSync = true;
            });
          }
          if (!needsCloudSync) {
            for (const [id, lSet] of Object.entries(subFoundMap)) {
              const cSet = cloudSub[id];
              if (!cSet || cSet.size !== lSet.size || [...lSet].some(idx => !cSet.has(idx))) {
                needsCloudSync = true;
                break;
              }
            }
          }
          if (!needsCloudSync) {
            for (const id of Object.keys(cloudSub)) {
              if (foundSet.has(id) || !subFoundMap[id]) {
                needsCloudSync = true;
                break;
              }
            }
          }
          if (needsCloudSync) {
            await syncCloudFound();
          }
        } catch {}
      }
      refreshFoundUI();
    });
  } catch {
    authResolved = true;
    syncVehicleSaveGarageBox();
  }
}

async function signInWithGoogle() {
  if (!isFirebaseConfigured() || !fbAuth) {
    authMsg = 'Firebase config is not filled in yet. Add your Firebase project keys to FIREBASE_CONFIG in app.js.';
    console.error('[Auth]', authMsg);
    renderProfile();
    syncVehicleSaveGarageBox();
    return;
  }
  try {
    authMsg = '';
    const provider = new firebase.auth.GoogleAuthProvider();
    await fbAuth.signInWithPopup(provider);
  } catch (err) {
    console.error('[Auth] Google Sign-In failed:', err);
    authMsg = err?.message || 'Could not complete Google Sign-In.';
    renderProfile();
    syncVehicleSaveGarageBox();
  }
}

async function signOutUser() {
  if (!fbAuth) return;
  try {
    saveGarageCache = Object.create(null);
    saveCachedUser(null);
    await fbAuth.signOut();
    syncVehicleSaveGarageBox();
  } catch {}
}

function saveAvatar(key, url) {
  AVATARS[key] = url;
  try { localStorage.setItem('vc_avatars', JSON.stringify(AVATARS)); } catch {}
  document.querySelectorAll(`img[data-av-handle="${key}"]`).forEach(img => {
    img.src = url;
  });
}

function resolveAvatar(h, tweetId = '') {
  if (!h) return;
  const key = h.toLowerCase();
  if (AVATARS[key] || pendingAvatars[key]) return;
  const endpoint = tweetId
    ? `https://api.fxtwitter.com/${h}/status/${tweetId}`
    : `https://api.fxtwitter.com/${h}`;
  pendingAvatars[key] = fetch(endpoint)
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      const url = d?.tweet?.author?.avatar_url || d?.user?.avatar_url;
      if (url) saveAvatar(key, url);
    })
    .catch(() => {})
    .finally(() => { delete pendingAvatars[key]; });
}

function initMobileMenu() {
  const btn = $('#menu-toggle');
  const nav = $('#main-nav');
  if (!btn || !nav) return;
  const closeMenu = () => {
    btn.classList.remove('open');
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.onclick = e => {
    e.stopPropagation();
    const open = btn.classList.toggle('open');
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  document.addEventListener('click', e => {
    if (!e.target.closest('.bar')) closeMenu();
  });
}
initMobileMenu();
updateNavProfile();
route();
initFirebase();

const failed = [];

Promise.all(Object.keys(CATS).map(k =>
  (k === 'outfits'
    ? Promise.resolve([])
    : fetch(`data/${k}.json?v=${Date.now()}`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(() => { failed.push(k); return []; }))
    .then(j => data[k] = j)
)).then(() => {
  const normalizedChanged = normalizeAllFound();
  saveLocalFound();
  if (normalizedChanged && currentUser && fbDb) syncCloudFound();
  const outfitsEl = $('#l-outfits');
  if (outfitsEl) outfitsEl.innerHTML = '';
  buildAZ();
  buildVehControls();
  renderPosts();
  renderVehicles();
  renderHome();
  renderProfile();
  if (failed.length) {
    $('#l-easter-eggs').innerHTML = `<p class="empty">Could not load data/${failed.join('.json, data/')}.json. Open the site through a local server (python3 -m http.server) and make sure the data folder sits next to index.html.</p>`;
  }
  route();
});
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const vidTrig = e.target.closest('[data-video-modal]');
  if (vidTrig) {
    e.preventDefault();
    openVideoModal(vidTrig.dataset.videoModal, vidTrig.dataset.videoTitle, vidTrig);
    return;
  }
  if (e.target.closest('a[href="#/easter-eggs"]:not(.back)')) state.returnId = '';
  if (e.target.closest('a[href="#/vehicles"]:not(.back)')) state.vehReturnId = '';
});
document.addEventListener('keydown', handleVideoModalKey, true);

const first = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')[0].toUpperCase();

function ago(d) {
  const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d + 'T00:00:00')) / 864e5);
  if (n <= 0) return 'Today';
  if (n === 1) return 'Yesterday';
  if (n < 30) return n + ' days ago';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const tags = i => {
  const isFound = i.id && foundSet.has(i.id);
  const n = getPointCount(i);
  const subCount = !isFound && i.id && n > 1 ? getFoundPointCount(i) : 0;
  const list = [
    ...(isFound ? ['<span class="tag-found"><i>Found</i></span>'] : subCount > 0 ? [`<span class="tag-partial"><i>${subCount} / ${n} Found</i></span>`] : []),
    ...(i.tags || []).map(t => `<span><i>${t}</i></span>`)
  ];
  return list.length ? `<div class="tags">${list.join('')}</div>` : '';
};

const sourceInfo = i => {
  const m = (i.source || i.embed || '').match(/(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/);
  if (m) return { handle: m[1], tweetId: m[2] };
  const h = (i.author || '').replace(/^@/, '').trim();
  return { handle: h, tweetId: '' };
};

const avatar = (src, fallback, name, key) => {
  const fb = fallback ? `data-fb="${fallback}" onerror="if(this.dataset.fb){this.src=this.dataset.fb;delete this.dataset.fb}else{this.remove()}"` : 'onerror="this.remove()"';
  return `<span class="av">${(name || '?')[0].toUpperCase()}${src ? `<img src="${src}" data-av-handle="${key}" alt="" referrerpolicy="no-referrer" ${fb}>` : ''}</span>`;
};

const meta = i => {
  if (!i.author) {
    const uploader = (i.addedBy || 'AdamStark').trim();
    const key = (i.avatarHandle || uploader).toLowerCase();
    const primary = i.avatar || AVATARS[key] || `https://github.com/${uploader}.png?size=96`;
    const fallback = `https://unavatar.io/github/${uploader}`;
    return `<div class="meta">${avatar(primary, fallback, uploader, key)}<b>${uploader}</b>${i.date ? `<span>· ${ago(i.date)}</span>` : ''}</div>`;
  }
  const { handle: h, tweetId } = sourceInfo(i);
  const key = h.toLowerCase();
  if (h && !i.avatar && !AVATARS[key]) resolveAvatar(h, tweetId);
  const primary = i.avatar || AVATARS[key] || (h ? `https://unavatar.io/x/${h}` : '');
  const fallback = h ? `https://unavatar.io/twitter/${h}` : '';
  const by = i.addedBy ? `<span class="added-by">· added by <b class="by">${i.addedBy}</b></span>` : '';
  return `<div class="meta">${avatar(primary, fallback, i.author, key)}<b>${i.author}</b>${i.date ? `<span>· ${ago(i.date)}</span>` : ''}${by}</div>`;
};

function post(i, extraClass = '', delay = 0) {
  const isFound = foundSet.has(i.id);
  const cls = ['post', isFound ? 'is-found' : '', extraClass].filter(Boolean).join(' ');
  const style = delay ? ` style="--d:${delay}s"` : '';
  return `<a class="${cls}" href="#/easter-eggs/${i.id}" data-id="${i.id}"${style}>
    <div class="post-main"><h3>${i.title}</h3><p>${i.description || ''}</p>${tags(i)}${meta(i)}</div>
    ${i.image ? `<img src="${resolveAssetUrl(i.image)}" alt="" loading="lazy">` : ''}
    <span class="go">→</span></a>`;
}

function getPoints(pos) {
  if (!Array.isArray(pos) || !pos.length) return [];
  if (typeof pos[0] === 'number' && typeof pos[1] === 'number') return [{ coord: pos, label: '' }];
  return pos.map(p => {
    if (Array.isArray(p) && typeof p[0] === 'number') return { coord: [p[0], p[1]], label: p[2] || '' };
    if (p && Array.isArray(p.pos)) return { coord: p.pos, label: p.label || '' };
    return null;
  }).filter(Boolean);
}

function hasPos(i) {
  return getPoints(i.pos).length > 0;
}

function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.22, rootMargin: '0px 0px -12% 0px' });
  }
  document.querySelectorAll('#p-home .reveal:not(.in)').forEach(el => revealObserver.observe(el));
}

const VEH_PH_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.4 5.2C6.8 4.4 7.6 4 8.5 4h7c.9 0 1.7.4 2.1 1.2L19 8.2h1.2c.6 0 1 .4 1 1v.8c0 .5-.4.9-.9.9h-.8l.5 1.1v5.6c0 .8-.6 1.4-1.4 1.4h-1.2c-.8 0-1.4-.6-1.4-1.4V16H8v1.6c0 .8-.6 1.4-1.4 1.4H5.4C4.6 19 4 18.4 4 17.6V12l.5-1.1h-.8c-.5 0-.9-.4-.9-.9v-.8c0-.6.4-1 1-1H5l1.4-3ZM8.4 6 7 9.4h10L15.6 6H8.4ZM6 12.6a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Zm9.8 0a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Z"/></svg>';

function formatMoney(n) {
  return Number.isFinite(Number(n)) ? '$' + Number(n).toLocaleString('en-US') : '';
}

function buildVehTopBadges(v) {
  const isFound = v.id && foundSet.has(v.id);
  const n = getPointCount(v);
  const subCount = !isFound && v.id && n > 1 ? getFoundPointCount(v) : 0;
  const priceText = v.sellPrice ? formatMoney(v.sellPrice) : (v.sellNote || '');
  const statusBadge = isFound
    ? '<span class="veh-badge found"><i>Found</i></span>'
    : subCount > 0
      ? `<span class="veh-badge partial"><i>${subCount} / ${n} Found</i></span>`
      : '';
  const priceBadge = priceText ? `<span class="veh-badge price"><i>${priceText}</i></span>` : '';
  return `${statusBadge}${priceBadge}`;
}

function vehicleCard(v, extraClass = '', delay = 0) {
  const isFound = v.id && foundSet.has(v.id);
  const cls = ['veh-tile', isFound ? 'is-found' : '', extraClass].filter(Boolean).join(' ');
  const style = delay ? ` style="--d:${delay}s"` : '';
  const imgSrc = resolveAssetUrl(v.image);
  const imgFb = v.image ? String(v.image).replace(/^\/+/, '') : '';
  const fbAttr = imgFb && imgSrc !== imgFb ? ` data-fb="${imgFb}"` : '';
  const onErr = fbAttr
    ? 'onerror="if(this.dataset.fb){this.src=this.dataset.fb;delete this.dataset.fb}else{this.remove()}"'
    : 'onerror="this.remove()"';
  const subParts = [
    v.class || '',
    v.tracker ? `${v.tracker} Tracker` : '',
    (v.tags || []).find(t => t !== v.class && t !== 'Vehicle') || ''
  ].filter(Boolean);
  return `<a class="${cls}" href="#/vehicles/${v.id}" data-id="${v.id}"${style}>
    <div class="veh-media">
      <div class="veh-ph">${VEH_PH_SVG}<span class="veh-ph-cls">${v.class || 'Vehicle'}</span></div>
      ${imgSrc ? `<img src="${imgSrc}"${fbAttr} alt="${v.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="if(this.previousElementSibling)this.previousElementSibling.remove()" ${onErr}>` : ''}
    </div>
    <div class="veh-top">${buildVehTopBadges(v)}</div>
    <div class="veh-overlay">
      <h3 class="veh-title">${v.title}</h3>
      ${subParts.length ? `<span class="veh-sub">${subParts.join(' · ')}</span>` : ''}
    </div>
  </a>`;
}

function syncShowFoundButtons() {
  ['#show-found', '#show-found-veh'].forEach(sel => {
    const b = $(sel);
    if (!b) return;
    b.classList.toggle('on', state.showFound);
    b.setAttribute('aria-checked', state.showFound ? 'true' : 'false');
  });
}

function toggleShowFoundState() {
  state.showFound = !state.showFound;
  try { localStorage.setItem(SHOW_FOUND_KEY, state.showFound ? '1' : '0'); } catch {}
  syncShowFoundButtons();
  state.limit = PAGE_SIZE;
  state.vehLimit = VEH_PAGE_SIZE;
  renderPosts();
  renderVehicles();
}

function buildVehControls() {
  const allVeh = data.vehicles || [];
  const bar = $('#veh-bar');
  const qEl = $('#q-veh');
  if (qEl) {
    qEl.oninput = e => {
      state.vehQ = e.target.value.trim().toLowerCase().replace(/^#/, '');
      state.vehLimit = VEH_PAGE_SIZE;
      renderVehicles();
    };
  }
  const showBtn = $('#show-found-veh');
  if (showBtn) {
    syncShowFoundButtons();
    showBtn.onclick = toggleShowFoundState;
  }
  if (!bar) return;
  const classes = [...new Set(allVeh.map(v => v.class).filter(Boolean))].sort();
  const sortOpts = [
    ['date', 'Newest'],
    ['price-desc', 'Highest Price'],
    ['price-asc', 'Lowest Price'],
    ['name', 'Name (A–Z)']
  ];
  const curSortLbl = (sortOpts.find(o => o[0] === state.vehSort) || sortOpts[0])[1];
  bar.innerHTML = `<div class="veh-classes">
      <button class="veh-chip${!state.vehClass ? ' on' : ''}" type="button" data-veh-cls="">All</button>
      ${classes.map(c => `<button class="veh-chip${state.vehClass === c ? ' on' : ''}" type="button" data-veh-cls="${c}">${c}</button>`).join('')}
    </div>
    <div class="veh-sort" id="veh-sort">
      <button class="veh-sort-btn" id="veh-sort-btn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Sort vehicles">
        <span class="veh-sort-lbl">Sort</span>
        <span class="veh-sort-val" id="veh-sort-val">${curSortLbl}</span>
        <svg class="veh-sort-chev" viewBox="0 0 12 8" width="11" height="7" aria-hidden="true"><path d="M1.5 1.5L6 6l4.5-4.5"/></svg>
      </button>
      <div class="veh-sort-menu" id="veh-sort-menu" role="listbox" hidden>
        ${sortOpts.map(([val, lbl]) => `<button class="veh-sort-opt${state.vehSort === val ? ' on' : ''}" type="button" role="option" aria-selected="${state.vehSort === val ? 'true' : 'false'}" data-sort="${val}"><span>${lbl}</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.3 6.2L5 8.9 9.8 3.3"/></svg></button>`).join('')}
      </div>
    </div>`;
  const setSortMenuOpen = open => {
    const wrap = $('#veh-sort');
    const btn = $('#veh-sort-btn');
    const menu = $('#veh-sort-menu');
    if (!wrap || !btn || !menu) return;
    wrap.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
  };
  bar.onclick = e => {
    const sortBtn = e.target.closest('#veh-sort-btn');
    if (sortBtn) {
      const wrap = $('#veh-sort');
      setSortMenuOpen(!(wrap && wrap.classList.contains('open')));
      return;
    }
    const sortOpt = e.target.closest('button[data-sort]');
    if (sortOpt) {
      const val = sortOpt.dataset.sort;
      const opt = sortOpts.find(o => o[0] === val);
      if (opt) {
        state.vehSort = val;
        state.vehLimit = VEH_PAGE_SIZE;
        const valEl = $('#veh-sort-val');
        if (valEl) valEl.textContent = opt[1];
        bar.querySelectorAll('button[data-sort]').forEach(o => {
          const on = o.dataset.sort === val;
          o.classList.toggle('on', on);
          o.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderVehicles();
      }
      setSortMenuOpen(false);
      return;
    }
    const clsBtn = e.target.closest('button[data-veh-cls]');
    if (!clsBtn) return;
    const next = clsBtn.dataset.vehCls;
    state.vehClass = state.vehClass === next ? '' : next;
    state.vehLimit = VEH_PAGE_SIZE;
    bar.querySelectorAll('button[data-veh-cls]').forEach(b => b.classList.toggle('on', b.dataset.vehCls === state.vehClass));
    renderVehicles();
  };
  if (!document._vcSortDismissBound) {
    document._vcSortDismissBound = true;
    document.addEventListener('click', e => {
      const wrap = $('#veh-sort');
      if (wrap && wrap.classList.contains('open') && (!e.target || !e.target.closest || !e.target.closest('#veh-sort'))) {
        wrap.classList.remove('open');
        const btn = $('#veh-sort-btn'), menu = $('#veh-sort-menu');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (menu) menu.hidden = true;
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const wrap = $('#veh-sort');
        if (wrap && wrap.classList.contains('open')) {
          wrap.classList.remove('open');
          const btn = $('#veh-sort-btn'), menu = $('#veh-sort-menu');
          if (btn) btn.setAttribute('aria-expanded', 'false');
          if (menu) menu.hidden = true;
        }
      }
    });
  }
  const moreVehBtn = $('#more-veh');
  if (moreVehBtn) {
    moreVehBtn.onclick = () => {
      state.vehLimit += VEH_PAGE_SIZE;
      renderVehicles();
    };
  }
}

function getFilteredVehicles() {
  const allVeh = data.vehicles || [];
  return allVeh
    .filter(v => {
      const isFound = foundSet.has(v.id);
      if (!state.showFound && isFound && state.vehQ !== 'found') return false;
      const matchClass = !state.vehClass || v.class === state.vehClass;
      const matchQ = !state.vehQ || (state.vehQ === 'found'
        ? isFound
        : [v.title, v.description, v.class, v.standoutSet, v.tracker, v.author, ...(v.tags || []), ...(isFound ? ['found'] : [])].filter(Boolean).join(' ').toLowerCase().includes(state.vehQ));
      return matchClass && matchQ;
    })
    .sort((a, b) => {
      if (state.vehSort === 'price-desc') {
        const diff = (Number(b.sellPrice) || 0) - (Number(a.sellPrice) || 0);
        if (diff !== 0) return diff;
      } else if (state.vehSort === 'price-asc') {
        const diff = (Number(a.sellPrice) || Infinity) - (Number(b.sellPrice) || Infinity);
        if (diff !== 0) return diff;
      } else if (state.vehSort === 'name') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return (b.date || '').localeCompare(a.date || '');
    });
}

function syncVehTileNode(el, v) {
  el.classList.toggle('is-found', Boolean(v.id && foundSet.has(v.id)));
  const badgesHtml = buildVehTopBadges(v);
  if (el._badgesHtml !== badgesHtml) {
    el._badgesHtml = badgesHtml;
    const top = el.querySelector('.veh-top');
    if (top) top.innerHTML = badgesHtml;
  }
}

function getOrCreateVehTile(gridId, v) {
  const cacheKey = `${gridId}:${v.id}`;
  let el = v.id ? vehTileCache.get(cacheKey) : null;
  if (el) {
    syncVehTileNode(el, v);
    return el;
  }
  const tpl = document.createElement('template');
  tpl.innerHTML = vehicleCard(v);
  el = tpl.content ? tpl.content.firstElementChild : tpl.firstElementChild;
  if (el && v.id) {
    el._badgesHtml = buildVehTopBadges(v);
    vehTileCache.set(cacheKey, el);
  }
  return el;
}

function renderVehicleGridNodes(grid, visible) {
  if (!grid) return;
  if (typeof grid.appendChild === 'function' && typeof grid.insertBefore === 'function' && typeof document.createElement === 'function') {
    const emptyEl = grid.querySelector('.empty');
    if (emptyEl && typeof emptyEl.remove === 'function') emptyEl.remove();
    const gridId = grid.id || 'veh';
    const targetIds = new Set(visible.map(v => v.id));
    [...grid.children].forEach(ch => {
      if (!ch.classList || !ch.classList.contains('veh-tile') || !targetIds.has(ch.dataset.id)) {
        if (typeof ch.remove === 'function') ch.remove();
      }
    });
    visible.forEach((v, idx) => {
      const node = getOrCreateVehTile(gridId, v);
      if (!node) return;
      const curAtIdx = grid.children[idx] || null;
      if (curAtIdx !== node) grid.insertBefore(node, curAtIdx);
    });
    return;
  }
  const existing = [...grid.children].filter(el => el.classList && el.classList.contains('veh-tile'));
  const prefixMatches = existing.length > 0 && existing.length <= visible.length && existing.every((el, idx) => el.dataset.id === visible[idx].id);
  if (prefixMatches) {
    for (let idx = 0; idx < existing.length; idx++) syncVehTileNode(existing[idx], visible[idx]);
    if (visible.length > existing.length) {
      grid.insertAdjacentHTML('beforeend', visible.slice(existing.length).map(v => vehicleCard(v)).join(''));
    }
  } else {
    grid.innerHTML = visible.map(v => vehicleCard(v)).join('');
  }
}

function renderVehicles() {
  const grid = $('#l-vehicles');
  const countEl = $('#veh-count');
  if (!grid || !countEl) return;
  const allVeh = data.vehicles || [];
  const list = getFilteredVehicles();
  const visible = list.slice(0, state.vehLimit);
  const foundTotal = allVeh.filter(v => foundSet.has(v.id)).length;
  countEl.textContent = `Showing ${visible.length} of ${list.length} ${list.length === 1 ? 'vehicle' : 'vehicles'} · ${foundTotal} / ${allVeh.length} found`;
  const emptyText = !state.showFound && allVeh.length && foundTotal === allVeh.length && !state.vehClass && !state.vehQ
    ? 'All vehicles are marked as found!'
    : 'No vehicle matches your search.';
  if (!visible.length) {
    grid.innerHTML = `<p class="empty">${emptyText}</p>`;
  } else {
    renderVehicleGridNodes(grid, visible);
  }
  const moreBtn = $('#more-veh');
  if (moreBtn) {
    moreBtn.hidden = list.length <= visible.length;
    moreBtn.textContent = 'Show more';
  }
}

function restoreVehicleScroll() {
  const targetId = state.vehReturnId;
  if (!targetId) return false;
  state.vehReturnId = '';
  let list = getFilteredVehicles();
  let idx = list.findIndex(x => x.id === targetId);
  if (idx === -1 && (state.vehClass || state.vehQ)) {
    state.vehClass = '';
    state.vehQ = '';
    const qEl = $('#q-veh');
    if (qEl) qEl.value = '';
    document.querySelectorAll('#veh-bar button[data-veh-cls]').forEach(b => b.classList.toggle('on', b.dataset.vehCls === ''));
    list = getFilteredVehicles();
    idx = list.findIndex(x => x.id === targetId);
  }
  if (idx === -1) return false;
  const needed = Math.ceil((idx + 1) / VEH_PAGE_SIZE) * VEH_PAGE_SIZE;
  state.vehLimit = Math.max(state.vehLimit, needed);
  renderVehicles();
  const el = document.querySelector(`#l-vehicles .veh-tile[data-id="${targetId}"]`);
  if (!el) return false;
  el.scrollIntoView({ behavior: 'instant', block: 'center' });
  return true;
}

function buildAZ() {
  const have = new Set(data['easter-eggs'].map(i => first(i.title)));
  $('#az').innerHTML = '<button data-l="" class="on">All</button>' +
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<button data-l="${l}" ${have.has(l) ? '' : 'disabled'}>${l}</button>`).join('');
  $('#az').onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    state.letter = state.letter === b.dataset.l ? '' : b.dataset.l;
    state.limit = PAGE_SIZE;
    document.querySelectorAll('#az button').forEach(x => x.classList.toggle('on', x.dataset.l === state.letter));
    renderPosts();
  };
  $('#q').oninput = e => {
    state.q = e.target.value.trim().toLowerCase().replace(/^#/, '');
    state.limit = PAGE_SIZE;
    renderPosts();
  };
  const showFoundBtn = $('#show-found');
  if (showFoundBtn) {
    syncShowFoundButtons();
    showFoundBtn.onclick = toggleShowFoundState;
  }
  const moreBtn = $('#more-ee');
  if (moreBtn) {
    moreBtn.onclick = () => {
      state.limit += PAGE_SIZE;
      renderPosts();
    };
  }
}

function getFilteredEE() {
  const allEE = data['easter-eggs'] || [];
  return allEE
    .filter(i => {
      const isFound = foundSet.has(i.id);
      if (!state.showFound && isFound && state.q !== 'found') return false;
      const matchLetter = !state.letter || first(i.title) === state.letter;
      const matchQ = !state.q || (state.q === 'found'
        ? isFound
        : [i.title, i.description, i.author, ...(i.tags || []), ...(isFound ? ['found'] : [])].join(' ').toLowerCase().includes(state.q));
      return matchLetter && matchQ;
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function renderPosts() {
  const allEE = data['easter-eggs'] || [];
  const list = getFilteredEE();
  const visible = list.slice(0, state.limit);
  const foundTotal = allEE.filter(i => foundSet.has(i.id)).length;
  $('#count').textContent = `Showing ${visible.length} of ${list.length} ${list.length === 1 ? 'post' : 'posts'} · ${foundTotal} / ${allEE.length} found`;
  const emptyText = !state.showFound && allEE.length && foundTotal === allEE.length && !state.letter && !state.q
    ? 'All Easter Eggs are marked as found!'
    : 'No easter egg matches your search.';
  $('#l-easter-eggs').innerHTML = visible.length ? visible.map(i => post(i)).join('') : `<p class="empty">${emptyText}</p>`;
  const moreBtn = $('#more-ee');
  if (moreBtn) {
    moreBtn.hidden = list.length <= visible.length;
    moreBtn.textContent = 'Show more';
  }
}

function restoreEasterEggScroll() {
  const targetId = state.returnId;
  if (!targetId) return false;
  state.returnId = '';
  let list = getFilteredEE();
  let idx = list.findIndex(x => x.id === targetId);
  if (idx === -1 && (state.letter || state.q)) {
    state.letter = '';
    state.q = '';
    const qEl = $('#q');
    if (qEl) qEl.value = '';
    document.querySelectorAll('#az button').forEach(x => x.classList.toggle('on', x.dataset.l === ''));
    list = getFilteredEE();
    idx = list.findIndex(x => x.id === targetId);
  }
  if (idx === -1) return false;
  const needed = Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE;
  state.limit = Math.max(state.limit, needed);
  renderPosts();
  const el = document.querySelector(`#l-easter-eggs .post[data-id="${targetId}"]`);
  if (!el) return false;
  el.scrollIntoView({ behavior: 'instant', block: 'center' });
  return true;
}

function renderHome() {
  const box = $('#home-recent');
  if (!box) return;
  const recentEE = [...(data['easter-eggs'] || [])]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 3);
  const recentCat = k => [...(data[k] || [])]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 3);
  const recentVehicles = recentCat('vehicles');
  const recentOutfits = recentCat('outfits');

  const soonCard = k => {
    const c = CATS[k];
    return `<article class="card card-soon reveal" style="--c:${c.color}"><div><span class="tag">${c.label} · Coming Soon</span><h3>Coming Soon</h3><p>New ${c.label.toLowerCase()} locations and unlock guides are being added soon.</p></div></article>`;
  };

  box.innerHTML = `
    <div class="recent-head reveal" style="--c:${CATS['easter-eggs'].color}">
      <h2>Recently Added Easter Eggs</h2>
      <a href="#/easter-eggs">All Easter Eggs →</a>
    </div>
    <div class="posts recent-posts">${recentEE.map((i, idx) => post(i, 'reveal', idx * 0.16)).join('')}</div>

    <div class="recent-head reveal" style="--c:${CATS.vehicles.color}">
      <h2>Recently Added Vehicles</h2>
      <a href="#/vehicles">All Vehicles →</a>
    </div>
    <div class="${recentVehicles.length ? 'veh-grid' : 'grid'}">${recentVehicles.length ? recentVehicles.map((i, idx) => vehicleCard(i, 'reveal', idx * 0.16)).join('') : soonCard('vehicles')}</div>

    <div class="recent-head reveal" style="--c:${CATS.outfits.color}">
      <h2>Recently Added Outfits</h2>
      <a href="#/outfits">All Outfits →</a>
    </div>
    <div class="grid">${recentOutfits.length ? recentOutfits.map((i, idx) => card('outfits', i, 'reveal', idx * 0.16)).join('') : soonCard('outfits')}</div>
  `;
  initScrollAnimations();
}

function renderProfile() {
  const box = $('#profile-box');
  if (!box) return;
  const allEE = data['easter-eggs'] || [];
  const foundItems = allEE
    .filter(i => foundSet.has(i.id))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const visibleFound = foundItems.slice(0, state.profLimit);
  const canShowMore = foundItems.length > visibleFound.length;
  const canShowLess = visibleFound.length > PROF_INIT_SIZE;
  const totalEE = allEE.length;
  const foundCount = foundItems.length;
  const eePct = totalEE ? Math.round((foundCount / totalEE) * 100) : 0;
  const allVeh = data.vehicles || [];
  const foundVehItems = allVeh
    .filter(i => foundSet.has(i.id))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const totalVeh = allVeh.length;
  const vehFoundCount = foundVehItems.length;
  const vehPct = totalVeh ? Math.round((vehFoundCount / totalVeh) * 100) : 0;
  const totalAll = totalEE + totalVeh;
  const foundAll = foundCount + vehFoundCount;
  const overallPct = totalAll ? Math.round((foundAll / totalAll) * 100) : 0;
  const mappedTotal = allEE.filter(hasPos).length + allVeh.filter(hasPos).length;
  const mappedFound = foundItems.filter(hasPos).length + foundVehItems.filter(hasPos).length;

  const userHtml = currentUser
    ? `<div class="prof-card synced">
        <div class="prof-user">
          ${currentUser.photoURL ? `<img class="prof-av" src="${currentUser.photoURL}" alt="" referrerpolicy="no-referrer">` : `<div class="prof-av">${(currentUser.displayName || 'U')[0]}</div>`}
          <div class="prof-info">
            <h3>${currentUser.displayName || 'Leonida Explorer'}</h3>
            <p class="prof-uid">ID: ${currentUser.uid}</p>
          </div>
        </div>
        <button class="btn" id="auth-out-btn" type="button">Sign Out</button>
      </div>`
    : `<div class="prof-card">
        <div class="prof-user">
          <div class="prof-av">VC</div>
          <div class="prof-info">
            <h3>Guest Explorer</h3>
            <p>Your progress is saved locally. Sign in with Google to sync across devices.</p>
            ${authMsg ? `<p class="prof-msg">${authMsg}</p>` : ''}
          </div>
        </div>
        <button class="google-btn" id="auth-in-btn" type="button">
          <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.3 0 10.6 0 12s.6 3.7 1.6 5.6l3.7-2.8z"/><path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.9 7.4 23 12 23z"/></svg>
          Sign in with Google
        </button>
      </div>`;

  const profBtns = (canShowMore || canShowLess)
    ? `<div class="more-wrap">${canShowMore ? `<button class="btn more-btn" id="more-prof" type="button">Show more</button>` : ''}${canShowLess ? `<button class="btn more-btn" id="less-prof" type="button">Show less</button>` : ''}</div>`
    : '';

  box.innerHTML = `
    <h2>Profile</h2>
    ${userHtml}
    <div class="stats-grid">
      <div class="stat-box"><span class="stat-label">Easter Eggs Found</span><span class="stat-num green">${foundCount} / ${totalEE}</span></div>
      <div class="stat-box"><span class="stat-label">Vehicles Found</span><span class="stat-num green">${vehFoundCount} / ${totalVeh}</span></div>
      <div class="stat-box"><span class="stat-label">Overall Completion</span><span class="stat-num">${overallPct}%</span></div>
      <div class="stat-box"><span class="stat-label">Mapped Pins Found</span><span class="stat-num">${mappedFound} / ${mappedTotal}</span></div>
    </div>
    <div class="prog-grid">
      <div class="prog-wrap prog-wrap-ee" style="--c:${CATS['easter-eggs'].color}">
        <div class="prog-head"><span>Easter Eggs Progress</span><span>${foundCount} / ${totalEE} (${eePct}%)</span></div>
        <div class="prog-bar"><div class="prog-fill" style="width:${eePct}%"></div></div>
      </div>
      <div class="prog-wrap prog-wrap-veh" style="--c:${CATS.vehicles.color}">
        <div class="prog-head"><span>Vehicles Progress</span><span>${vehFoundCount} / ${totalVeh} (${vehPct}%)</span></div>
        <div class="prog-bar"><div class="prog-fill" style="width:${vehPct}%"></div></div>
      </div>
    </div>
    <div class="recent-head" style="--c:${FOUND_COLOR}">
      <h2>Found Easter Eggs (${foundCount})</h2>
      <a href="#/easter-eggs">All Easter Eggs →</a>
    </div>
    ${visibleFound.length ? `<div class="posts recent-posts">${visibleFound.map(i => post(i)).join('')}</div>${profBtns}` : '<p class="empty">You have not marked any Easter Eggs as found yet. Open any Easter Egg and check "Mark as Found" to track your progress.</p>'}
    ${foundVehItems.length ? `<div class="recent-head" style="--c:${CATS.vehicles.color}">
      <h2>Found Vehicles (${foundVehItems.length})</h2>
      <a href="#/vehicles">All Vehicles →</a>
    </div>
    <div class="veh-grid" id="prof-veh-grid"></div>
    <div class="more-wrap veh-more-wrap" id="prof-veh-more-wrap" hidden></div>` : ''}
  `;

  function updateProfileVehiclesSection() {
    const pGrid = $('#prof-veh-grid');
    const pWrap = $('#prof-veh-more-wrap');
    if (!pGrid || !foundVehItems.length) return;
    const visibleVeh = foundVehItems.slice(0, state.vehProfLimit);
    renderVehicleGridNodes(pGrid, visibleVeh);
    if (!pWrap) return;
    const canMoreVeh = foundVehItems.length > visibleVeh.length;
    const canLessVeh = visibleVeh.length > VEH_PAGE_SIZE;
    pWrap.hidden = !(canMoreVeh || canLessVeh);
    pWrap.innerHTML = `${canMoreVeh ? '<button class="btn more-btn" id="more-prof-veh" type="button">Show more</button>' : ''}${canLessVeh ? '<button class="btn more-btn" id="less-prof-veh" type="button">Show less</button>' : ''}`;
    const moreVeh = $('#more-prof-veh');
    if (moreVeh) {
      moreVeh.onclick = () => {
        state.vehProfLimit += VEH_PAGE_SIZE;
        updateProfileVehiclesSection();
      };
    }
    const lessVeh = $('#less-prof-veh');
    if (lessVeh) {
      lessVeh.onclick = () => {
        state.vehProfLimit = VEH_PAGE_SIZE;
        updateProfileVehiclesSection();
      };
    }
  }
  updateProfileVehiclesSection();

  const inBtn = $('#auth-in-btn');
  if (inBtn) inBtn.onclick = signInWithGoogle;
  const outBtn = $('#auth-out-btn');
  if (outBtn) outBtn.onclick = signOutUser;
  const moreProf = $('#more-prof');
  if (moreProf) {
    moreProf.onclick = () => {
      state.profLimit += PAGE_SIZE;
      renderProfile();
    };
  }
  const lessProf = $('#less-prof');
  if (lessProf) {
    lessProf.onclick = () => {
      state.profLimit = PROF_INIT_SIZE;
      renderProfile();
    };
  }
}

let vidModalLastTrigger = null;
function ensureVideoModal() {
  let modal = $('#vid-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'vid-modal';
  modal.className = 'vid-modal';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'vid-modal-title');
  modal.innerHTML = `<div class="vid-modal-box" tabindex="-1">
    <div class="vid-modal-head">
      <div class="vid-modal-meta">
        <span class="vid-modal-badge"><i>Showcase</i></span>
        <span class="vid-modal-title" id="vid-modal-title"></span>
      </div>
      <button class="vid-modal-close" type="button" aria-label="Close video">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="vid-modal-stage is-loading">
      <div class="vid-modal-spin" aria-hidden="true"></div>
      <video class="vid-modal-player" controls playsinline preload="metadata"></video>
      <div class="vid-modal-err" hidden>Could not load video.</div>
    </div>
  </div>`;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('.vid-modal-close')) closeVideoModal();
  });
  const video = modal.querySelector('video');
  const stage = modal.querySelector('.vid-modal-stage');
  const errEl = modal.querySelector('.vid-modal-err');
  video.addEventListener('loadedmetadata', () => stage.classList.remove('is-loading'));
  video.addEventListener('loadeddata', () => stage.classList.remove('is-loading'));
  video.addEventListener('canplay', () => stage.classList.remove('is-loading'));
  video.addEventListener('error', () => {
    const fb = video.dataset.fallbackSrc;
    if (fb && video.getAttribute('src') !== fb) {
      video.dataset.fallbackSrc = '';
      video.src = fb;
      video.load();
      video.play().catch(() => {});
      return;
    }
    stage.classList.remove('is-loading');
    if (errEl) errEl.hidden = false;
  });
  return modal;
}

function openVideoModal(rawSrc, title, triggerEl = null) {
  if (!rawSrc) return;
  const modal = ensureVideoModal();
  const video = modal.querySelector('video');
  const stage = modal.querySelector('.vid-modal-stage');
  const errEl = modal.querySelector('.vid-modal-err');
  const titleEl = modal.querySelector('#vid-modal-title');
  vidModalLastTrigger = triggerEl || document.activeElement;
  const cleanSrc = String(rawSrc).replace(/^\/+/, '');
  const resolvedSrc = resolveAssetUrl(cleanSrc);
  video.dataset.fallbackSrc = resolvedSrc !== cleanSrc ? cleanSrc : '';
  if (titleEl) titleEl.textContent = title || 'Video Showcase';
  if (errEl) errEl.hidden = true;
  stage.classList.add('is-loading');
  video.src = resolvedSrc;
  modal.hidden = false;
  document.body.classList.add('has-vid-modal');
  const box = modal.querySelector('.vid-modal-box');
  if (box) box.focus({ preventScroll: true });
  video.play().catch(() => {});
}

function handleVideoModalKey(e) {
  const modal = $('#vid-modal');
  if (!modal || modal.hidden) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const video = modal.querySelector('video');
  const closeBtn = modal.querySelector('.vid-modal-close');
  if (e.key === 'Escape') {
    e.preventDefault();
    closeVideoModal();
    return true;
  }
  if (e.target === closeBtn && (e.key === 'Enter' || e.key === ' ')) return false;
  if (!video) return false;
  const k = e.key.toLowerCase();
  const dur = Number.isFinite(video.duration) ? video.duration : 0;
  if (e.key === ' ' || k === 'k') {
    e.preventDefault();
    e.stopPropagation();
    if (video.paused || video.ended) video.play().catch(() => {});
    else video.pause();
    return true;
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = Math.max(0, video.currentTime - 5);
    return true;
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = dur ? Math.min(dur, video.currentTime + 5) : video.currentTime + 5;
    return true;
  }
  if (k === 'j') {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = Math.max(0, video.currentTime - 10);
    return true;
  }
  if (k === 'l') {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = dur ? Math.min(dur, video.currentTime + 10) : video.currentTime + 10;
    return true;
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    e.stopPropagation();
    video.muted = false;
    video.volume = Math.min(1, +(video.volume + 0.1).toFixed(2));
    return true;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    e.stopPropagation();
    video.volume = Math.max(0, +(video.volume - 0.1).toFixed(2));
    return true;
  }
  if (k === 'm') {
    e.preventDefault();
    e.stopPropagation();
    video.muted = !video.muted;
    return true;
  }
  if (k === 'f') {
    e.preventDefault();
    e.stopPropagation();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    return true;
  }
  if (e.key === 'Home' || e.key === '0') {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = 0;
    return true;
  }
  if (e.key === 'End' && dur) {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = dur;
    return true;
  }
  if (/^[1-9]$/.test(e.key) && dur) {
    e.preventDefault();
    e.stopPropagation();
    video.currentTime = (Number(e.key) / 10) * dur;
    return true;
  }
  if ((e.key === ',' || e.key === '.') && video.paused) {
    e.preventDefault();
    e.stopPropagation();
    const step = e.key === ',' ? -(1 / 30) : (1 / 30);
    video.currentTime = Math.max(0, dur ? Math.min(dur, video.currentTime + step) : video.currentTime + step);
    return true;
  }
  return false;
}

function closeVideoModal() {
  const modal = $('#vid-modal');
  if (!modal || modal.hidden) return;
  const video = modal.querySelector('video');
  const stage = modal.querySelector('.vid-modal-stage');
  if (video) {
    video.pause();
    video.dataset.fallbackSrc = '';
    video.removeAttribute('src');
    video.load();
  }
  if (stage) stage.classList.remove('is-loading');
  modal.hidden = true;
  document.body.classList.remove('has-vid-modal');
  if (vidModalLastTrigger && typeof vidModalLastTrigger.focus === 'function') {
    vidModalLastTrigger.focus();
  }
  vidModalLastTrigger = null;
}

function embed(u) {
  const yt = (u || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (yt) {
    let startQs = '';
    const tm = (u || '').match(/[?&](?:t|start)=([0-9hms]+)/i);
    if (tm) {
      let secs = 0;
      if (/^\d+$/.test(tm[1])) secs = Number(tm[1]);
      else {
        const h = tm[1].match(/(\d+)h/i), m = tm[1].match(/(\d+)m/i), s = tm[1].match(/(\d+)s/i);
        if (h) secs += Number(h[1]) * 3600;
        if (m) secs += Number(m[1]) * 60;
        if (s) secs += Number(s[1]);
      }
      if (secs > 0) startQs = `?start=${secs}`;
    }
    return `<div class="embed embed-yt"><iframe src="https://www.youtube.com/embed/${yt[1]}${startQs}" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  }
  const m = (u || '').match(/(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/);
  if (!m) return '';
  const href = `https://x.com/${m[1]}/status/${m[2]}?ref_src=twsrc%5Etfw`;
  return `<div class="embed"><blockquote class="twitter-video" data-status="hidden" data-theme="dark" data-dnt="true"><a href="${href}">Watch the video on X ↗</a></blockquote></div>`;
}

function loadTweets(targetEl = $('#ee-thread')) {
  if (window.twttr && twttr.widgets) { twttr.widgets.load(targetEl); return; }
  if (document.getElementById('x-widgets')) return;
  const s = document.createElement('script');
  s.id = 'x-widgets';
  s.async = true;
  s.src = 'https://platform.x.com/widgets.js';
  s.onload = () => twttr.widgets.load(targetEl);
  document.body.appendChild(s);
}

function renderBody(content, fallback) {
  const arr = Array.isArray(content) ? content : [fallback || ''];
  const out = [];
  let listItems = [];
  const flushList = () => {
    if (!listItems.length) return;
    out.push(`<ol class="body-list">${listItems.map(t => `<li>${t}</li>`).join('')}</ol>`);
    listItems = [];
  };
  arr.forEach(p => {
    const m = typeof p === 'string' && p.match(/^\d+\.\s+(.*)$/);
    if (m) listItems.push(m[1]);
    else {
      flushList();
      out.push(`<p>${p}</p>`);
    }
  });
  flushList();
  return out.join('');
}

let foundWidthTimer = null;
function applyFoundToggleVisual(checked) {
  const cb = $('#found-cb');
  const lbl = $('#found-label');
  const txt = $('#found-text');
  if (cb) cb.checked = checked;
  if (txt && lbl && lbl.classList.contains('on') !== checked) {
    const startW = txt.offsetWidth;
    const nextSpan = txt.querySelector(checked ? '.ft-done' : '.ft-mark');
    const endW = nextSpan ? nextSpan.offsetWidth : startW;
    txt.style.width = `${startW}px`;
    txt.offsetWidth;
    txt.style.width = `${endW}px`;
    clearTimeout(foundWidthTimer);
    foundWidthTimer = setTimeout(() => { txt.style.width = ''; }, 300);
  }
  if (lbl) {
    const wasOn = lbl.classList.contains('on');
    lbl.classList.remove('unchecking');
    if (wasOn && !checked) {
      lbl.offsetWidth;
      lbl.classList.add('unchecking');
    }
    lbl.classList.toggle('on', checked);
  }
}

function syncThreadFoundUI(id, cat = activeThreadCat || 'easter-eggs') {
  if (!id || activeThreadId !== id) return;
  const thread = $(cat === 'vehicles' ? '#veh-thread' : '#ee-thread');
  if (!thread || thread.hidden) return;
  const i = getItemById(id, cat);
  if (!i) return;
  const anchor = thread.querySelector('#sub-steps-box') || thread.querySelector('.acts-row');
  const beforeTop = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect().top : 0;
  const isFound = foundSet.has(id);
  applyFoundToggleVisual(isFound);
  const tBox = $('#thread-tags');
  if (tBox) tBox.innerHTML = tags(i);
  if (anchor && anchor.getBoundingClientRect && typeof window.scrollBy === 'function') {
    const delta = anchor.getBoundingClientRect().top - beforeTop;
    if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, left: 0, behavior: 'instant' });
  }
  const totalSteps = getPointCount(i);
  if (totalSteps > 1) {
    const foundPts = getFoundPointCount(i);
    const pct = Math.round((foundPts / totalSteps) * 100);
    const box = $('#sub-steps-box');
    if (box) box.classList.toggle('is-done', foundPts >= totalSteps);
    const pill = $('#sub-prog-pill');
    if (pill) {
      pill.textContent = `${foundPts} / ${totalSteps} Found`;
      pill.className = 'sub-prog' + (foundPts >= totalSteps ? ' done' : foundPts > 0 ? ' partial' : '');
    }
    const fill = $('#sub-prog-fill');
    if (fill) fill.style.width = `${pct}%`;
    document.querySelectorAll('#sub-steps-list .sub-step-item').forEach(row => {
      const idx = Number(row.dataset.idx);
      const ptFound = isPointFound(id, idx);
      row.classList.toggle('is-found', ptFound);
      const subCb = row.querySelector('input[data-sub-idx]');
      if (subCb) subCb.checked = ptFound;
    });
  }
}

function formatStepLabel(pt, idx) {
  const raw = (pt.label || '').trim();
  if (!raw) return `Location #${idx + 1}`;
  if (/^(?:#?\d+\b|Step\s+\d+\b|Substation\s+\d+\b|Finale\b)/i.test(raw)) return raw;
  return `#${idx + 1} — ${raw}`;
}

function buildSubStepsChecklist(i, pts, cat = 'easter-eggs') {
  const customSteps = getCustomSteps(i);
  const isCustom = customSteps.length > 1;
  const rows = isCustom
    ? customSteps.map(lbl => ({ label: lbl, hasPin: false }))
    : pts.map((pt, idx) => ({ label: formatStepLabel(pt, idx), hasPin: true }));
  if (rows.length <= 1) return '';
  const foundPts = getFoundPointCount(i);
  const pct = Math.round((foundPts / rows.length) * 100);
  const isDone = foundPts >= rows.length;
  const progCls = isDone ? ' done' : foundPts > 0 ? ' partial' : '';
  const itemsHtml = rows.map((row, idx) => {
    const ptFound = isPointFound(i.id, idx);
    const lblText = row.label;
    const searchVal = `${idx + 1} ${lblText}`.toLowerCase().replace(/"/g, '&quot;');
    const mapLink = row.hasPin ? `<a class="sub-pin-go" href="#/map/${cat}:${i.id}:${idx}">Map →</a>` : '';
    return `<div class="sub-step-item${ptFound ? ' is-found' : ''}" data-idx="${idx}" data-search="${searchVal}">
      <label class="sub-check">
        <input type="checkbox" id="sub-cb-${idx}" data-sub-idx="${idx}"${ptFound ? ' checked' : ''}>
        <span class="found-box"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.3 6.2L5 8.9 9.8 3.3"/></svg></span>
      </label>
      <label class="sub-step-lbl" for="sub-cb-${idx}">${lblText}</label>
      ${mapLink}
    </div>`;
  }).join('');
  const filterHtml = rows.length > 15
    ? '<input class="sub-filter" id="sub-filter" type="search" placeholder="Filter locations (# or name)..." autocomplete="off">'
    : '';
  const boxTitle = isCustom ? (i.stepsTitle || 'Checklist') : 'Locations';
  return `<details class="sub-steps-box${isDone ? ' is-done' : ''}" id="sub-steps-box"${rows.length <= 15 ? ' open' : ''}>
    <summary class="sub-steps-head">
      <span class="sub-steps-title">${boxTitle}</span>
      <span class="sub-steps-meta">
        <span class="sub-prog${progCls}" id="sub-prog-pill">${foundPts} / ${rows.length} Found</span>
        <span class="sub-caret" aria-hidden="true"></span>
      </span>
    </summary>
    <div class="sub-prog-bar"><div class="sub-prog-fill" id="sub-prog-fill" style="width:${pct}%"></div></div>
    <div class="sub-steps-inner">
      ${filterHtml}
      <div class="sub-steps-list" id="sub-steps-list">${itemsHtml}</div>
    </div>
  </details>`;
}

function renderPatchMeta(i) {
  if (!i || (!i.patch && !i.patchStatus)) return '';
  const st = String(i.patchStatus || '').trim().toLowerCase();
  const verText = i.patch ? `Tested on Patch ${i.patch}` : '';
  const cls = st === 'working' ? 'is-working' : st === 'patched' ? 'is-patched' : '';
  const badge = st ? `<span class="patch-badge ${cls}">${st.toUpperCase()}</span>` : '';
  return `<div class="thread-patch">${verText}${verText && badge ? ' · ' : ''}${badge}</div>`;
}

function showThread(id) {
  const list = data['easter-eggs'];
  if (!list) return false;
  const vehThread = $('#veh-thread');
  if (vehThread) vehThread.innerHTML = '';
  const resolvedId = resolveAliasId(id);
  const i = resolvedId ? list.find(x => x.id === resolvedId) : null;
  $('#ee-list').hidden = !!i;
  $('#ee-thread').hidden = !i;
  if (!i) {
    activeThreadId = '';
    activeThreadCat = '';
    $('#ee-thread').innerHTML = '';
    return restoreEasterEggScroll();
  }
  activeThreadId = i.id;
  activeThreadCat = 'easter-eggs';
  state.returnId = i.id;
  const paras = renderBody(i.content, i.description);
  const pts = getPoints(i.pos);
  const isFound = foundSet.has(i.id);
  const mapBtnLabel = pts.length > 1 ? `Show ${pts.length} locations on map` : 'Show on map';
  $('#ee-thread').innerHTML = `<a class="back" href="#/easter-eggs">← All Easter Eggs</a>
    <h2>${i.title}</h2><div id="thread-tags">${tags(i)}</div>${meta(i)}
    ${i.image ? `<img class="hero-img" src="${resolveAssetUrl(i.image)}" alt="${i.title}">` : ''}
    <div class="body">${paras}</div>
    ${buildSubStepsChecklist(i, pts)}
    ${embed(i.embed)}
    <div class="acts-row">
      <label class="btn found-toggle ${isFound ? 'on' : ''}" id="found-label">
        <input type="checkbox" id="found-cb" ${isFound ? 'checked' : ''}>
        <span class="found-box"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.3 6.2L5 8.9 9.8 3.3"/></svg></span>
        <span class="found-text" id="found-text"><span class="ft-mark">Mark as Found</span><span class="ft-done">Found</span></span>
      </label>
      ${i.source ? `<a class="btn" href="${i.source}" target="_blank" rel="noopener noreferrer">Original post ↗</a>` : ''}
      ${pts.length ? `<a class="btn" href="#/map/easter-eggs:${i.id}">${mapBtnLabel}</a>` : ''}
      <a class="btn star-btn" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">★ Star Repo</a>
    </div>
    ${renderPatchMeta(i)}`;
  const cb = $('#found-cb');
  if (cb) {
    cb.onchange = () => {
      toggleFound(i.id, cb.checked);
    };
  }
  const subListEl = $('#sub-steps-list');
  if (subListEl) {
    subListEl.onchange = e => {
      const subCb = e.target.closest('input[data-sub-idx]');
      if (!subCb) return;
      toggleSubFound(i.id, Number(subCb.dataset.subIdx), subCb.checked);
    };
  }
  const subFilterEl = $('#sub-filter');
  if (subFilterEl) {
    subFilterEl.oninput = e => {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('#sub-steps-list .sub-step-item').forEach(row => {
        row.hidden = Boolean(q && !(row.dataset.search || '').includes(q));
      });
    };
  }
  if (/(?:x|twitter)\.com\/[^/]+\/status\/\d+/.test(i.embed || '')) loadTweets($('#ee-thread'));
  return false;
}

function buildVehSpecs(v) {
  const respRaw = v.respawns !== undefined ? (typeof v.respawns === 'boolean' ? (v.respawns ? 'Yes' : 'No') : String(v.respawns)) : '';
  const respCls = /^no\b/i.test(respRaw) ? 'no' : /^yes\b/i.test(respRaw) ? 'yes' : '';
  const rows = [
    v.sellPrice ? { lbl: 'Sell Price', val: v.sellNote || formatMoney(v.sellPrice), cls: 'price' } : (v.sellNote ? { lbl: 'Sell Price', val: v.sellNote, cls: 'price' } : null),
    v.registerCost ? { lbl: 'Register Cost', val: v.registerNote || formatMoney(v.registerCost), cls: 'orange' } : (v.registerNote ? { lbl: 'Register Cost', val: v.registerNote, cls: 'orange' } : null),
    v.class ? { lbl: 'Class', val: v.class, cls: '' } : null,
    v.tracker ? { lbl: 'Tracker', val: v.tracker, cls: '' } : null,
    respRaw ? { lbl: 'Respawns', val: respRaw, cls: respCls } : null
  ].filter(Boolean);
  if (!rows.length) return '';
  return `<div class="veh-kv-grid">${rows.map(r => `<div class="veh-kv"><span class="veh-kv-lbl">${r.lbl}</span><span class="veh-kv-val ${r.cls}">${r.val}</span></div>`).join('')}</div>`;
}

const VEH_STAT_ROWS = [
  ['speed', 'Speed'],
  ['acceleration', 'Acceleration'],
  ['asphalt', 'Asphalt Handling'],
  ['offroad', 'Off-Road Handling'],
  ['strength', 'Strength']
];

function buildVehPerfStats(v) {
  if (!v || !v.stats || typeof v.stats !== 'object') return '';
  const rows = VEH_STAT_ROWS.filter(([k]) => Number.isFinite(Number(v.stats[k])));
  if (!rows.length) return '';
  const rowsHtml = rows.map(([k, lbl]) => {
    const val = Math.max(0, Math.min(10, Number(v.stats[k])));
    const segs = Array.from({ length: 5 }, (_, idx) => {
      const fill = Math.max(0, Math.min(1, (val - idx * 2) / 2)) * 100;
      return `<span class="veh-perf-seg"><i style="width:${fill.toFixed(0)}%"></i></span>`;
    }).join('');
    return `<div class="veh-perf-row">
      <span class="veh-perf-lbl">${lbl}</span>
      <div class="veh-perf-segs" aria-hidden="true">${segs}</div>
      <span class="veh-perf-num">${val.toFixed(1)}</span>
    </div>`;
  }).join('');
  return `<div class="veh-perf">
    <div class="veh-perf-head"><h3>Performance</h3><span>Out of 10</span></div>
    <div class="veh-perf-list">${rowsHtml}</div>
  </div>`;
}

const COPY_ICON_SVG = '<svg class="sg-ico-copy" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_ICON_SVG = '<svg class="sg-ico-done" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l5 5L19 7"/></svg>';

async function copyTextToClipboard(text) {
  if (!text) return false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

async function loadSaveGarageCode(id) {
  if (!id || !VALID_ID_RE.test(id)) return;
  if (!fbAuth || !fbAuth.currentUser || !fbDb) {
    delete saveGarageCache[id];
    syncVehicleSaveGarageBox();
    return;
  }
  const existing = saveGarageCache[id];
  if (existing && (existing.status === 'loading' || existing.status === 'ready')) return;
  saveGarageCache[id] = { status: 'loading', code: '', msg: '' };
  syncVehicleSaveGarageBox();
  try {
    const snap = await fbDb.collection('saveGarageBuilds').doc(id).get({ source: 'server' });
    if (!fbAuth || !fbAuth.currentUser) {
      delete saveGarageCache[id];
      syncVehicleSaveGarageBox();
      return;
    }
    const raw = snap.exists ? snap.data() || {} : {};
    const code = typeof raw.importCode === 'string'
      ? raw.importCode.trim()
      : (typeof raw.code === 'string' ? raw.code.trim() : '');
    saveGarageCache[id] = code
      ? { status: 'ready', code, msg: '' }
      : { status: 'missing', code: '', msg: '' };
  } catch (err) {
    console.error('[SaveGarage] Failed to fetch import code:', err);
    if (!fbAuth || !fbAuth.currentUser) {
      delete saveGarageCache[id];
    } else {
      saveGarageCache[id] = { status: 'error', code: '', msg: '' };
    }
  }
  syncVehicleSaveGarageBox();
}

function renderSaveGarageBox(box, v) {
  if (!box || !v || !v.saveGarageImport) return;
  const authed = Boolean(fbAuth && fbAuth.currentUser);
  if (!authed) {
    box.hidden = false;
    if (isFirebaseConfigured() && currentUser && !authResolved) {
      box.className = 'save-garage-box';
      box.innerHTML = `<div class="save-garage-head">
          <span class="save-garage-title">Save Garage Import Code</span>
          <span class="save-garage-status">Verifying...</span>
        </div>
        <div class="save-garage-inner">
          <p class="save-garage-note">Verifying your Google session...</p>
        </div>`;
      return;
    }
    box.className = 'save-garage-box is-locked';
    box.innerHTML = `<div class="save-garage-head">
        <span class="save-garage-title">Save Garage Import Code</span>
        <span class="save-garage-status locked">Locked · Sign In Required</span>
      </div>
      <div class="save-garage-inner">
        <p class="save-garage-note"><button class="save-garage-link" id="sg-signin-btn" type="button">Sign in with Google</button> to unlock and copy the <strong>Save Garage</strong> import code for this build.</p>
      </div>`;
    const signInBtn = $('#sg-signin-btn');
    if (signInBtn) signInBtn.onclick = signInWithGoogle;
    return;
  }

  const entry = saveGarageCache[v.id];
  if (!entry) {
    loadSaveGarageCode(v.id);
    return;
  }

  if (entry.status === 'loading') {
    box.hidden = false;
    box.className = 'save-garage-box is-loading';
    box.innerHTML = `<div class="save-garage-head">
        <span class="save-garage-title">Save Garage Import Code</span>
        <span class="save-garage-status">Loading...</span>
      </div>
      <div class="save-garage-inner">
        <p class="save-garage-note">Fetching import code from server...</p>
      </div>`;
    return;
  }

  if (entry.status === 'ready') {
    box.hidden = false;
    box.className = 'save-garage-box is-unlocked';
    box.innerHTML = `<div class="save-garage-head">
        <span class="save-garage-title">Save Garage Import Code</span>
        <button class="save-garage-copy" id="sg-copy-btn" type="button" aria-label="Copy Import Code">
          <span class="sg-copy-ico" aria-hidden="true">${COPY_ICON_SVG}${CHECK_ICON_SVG}</span>
          <span class="sg-copy-txt"><span class="sg-lbl-copy">Copy</span><span class="sg-lbl-done">Copied!</span></span>
        </button>
      </div>
      <div class="save-garage-inner">
        <code class="save-garage-code" id="sg-code-text" tabindex="0"></code>
      </div>`;
    const codeEl = $('#sg-code-text');
    if (codeEl) codeEl.textContent = entry.code;
    const copyBtn = $('#sg-copy-btn');
    if (copyBtn) {
      const txt = copyBtn.querySelector('.sg-copy-txt');
      if (txt) {
        txt.addEventListener('transitionend', e => {
          if (e.target === txt && e.propertyName === 'width' && !copyBtn.classList.contains('is-copied')) {
            txt.style.width = '';
          }
        });
      }
      const setCopiedVisual = copied => {
        const wasCopied = copyBtn.classList.contains('is-copied');
        if (txt && wasCopied !== copied) {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            txt.style.width = '';
          } else {
            const startW = txt.getBoundingClientRect().width;
            const nextSpan = txt.querySelector(copied ? '.sg-lbl-done' : '.sg-lbl-copy');
            const endW = nextSpan ? nextSpan.getBoundingClientRect().width : startW;
            txt.style.width = `${startW}px`;
            txt.offsetWidth;
            txt.style.width = `${endW}px`;
          }
        }
        copyBtn.classList.toggle('is-copied', copied);
      };
      copyBtn.onclick = async () => {
        const ok = await copyTextToClipboard(entry.code);
        if (!ok) return;
        setCopiedVisual(true);
        clearTimeout(sgCopyTimer);
        sgCopyTimer = setTimeout(() => setCopiedVisual(false), 2000);
      };
    }
    return;
  }

  if (entry.status === 'missing') {
    box.hidden = false;
    box.className = 'save-garage-box is-soon';
    box.innerHTML = `<div class="save-garage-head">
        <span class="save-garage-title">Save Garage Import Code</span>
        <span class="save-garage-status soon">Coming Soon</span>
      </div>
      <div class="save-garage-inner">
        <p class="save-garage-note">The Save Garage import code for this build has not been uploaded yet — check back soon.</p>
      </div>`;
    return;
  }

  box.hidden = true;
  box.innerHTML = '';
}

function syncVehicleSaveGarageBox() {
  if (activeThreadCat !== 'vehicles' || !activeThreadId) return;
  const thread = $('#veh-thread');
  if (!thread || thread.hidden) return;
  const box = $('#save-garage-box');
  if (!box) return;
  const v = getItemById(activeThreadId, 'vehicles');
  if (!v || !v.saveGarageImport) return;
  renderSaveGarageBox(box, v);
}

function showVehicleThread(id) {
  const list = data.vehicles;
  if (!list) return false;
  const eeThread = $('#ee-thread');
  if (eeThread) eeThread.innerHTML = '';
  const v = id ? list.find(x => x.id === id) : null;
  const listEl = $('#veh-list');
  const threadEl = $('#veh-thread');
  if (!listEl || !threadEl) return false;
  listEl.hidden = !!v;
  threadEl.hidden = !v;
  if (!v) {
    activeThreadId = '';
    activeThreadCat = '';
    threadEl.innerHTML = '';
    return restoreVehicleScroll();
  }
  activeThreadId = v.id;
  activeThreadCat = 'vehicles';
  state.vehReturnId = v.id;
  const paras = renderBody(v.content, v.description);
  const pts = getPoints(v.pos);
  const isFound = foundSet.has(v.id);
  const mapBtnLabel = pts.length > 1 ? `Show ${pts.length} locations on map` : 'Show on map';
  threadEl.innerHTML = `<a class="back" href="#/vehicles">← All Vehicles</a>
    <h2>${v.title}</h2><div id="thread-tags">${tags(v)}</div>${meta(v)}
    <div class="body">${paras}</div>
    ${v.saveGarageImport ? '<section class="save-garage-box" id="save-garage-box"></section>' : ''}
    ${buildSubStepsChecklist(v, pts, 'vehicles')}
    ${(buildVehSpecs(v) || buildVehPerfStats(v)) ? `<section class="veh-data-box">${buildVehSpecs(v)}${buildVehPerfStats(v)}</section>` : ''}
    <div class="acts-row">
      <label class="btn found-toggle ${isFound ? 'on' : ''}" id="found-label">
        <input type="checkbox" id="found-cb" ${isFound ? 'checked' : ''}>
        <span class="found-box"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.3 6.2L5 8.9 9.8 3.3"/></svg></span>
        <span class="found-text" id="found-text"><span class="ft-mark">Mark as Found</span><span class="ft-done">Found</span></span>
      </label>
      ${pts.length ? `<a class="btn" href="#/map/vehicles:${v.id}">${mapBtnLabel}</a>` : ''}
      <a class="btn star-btn" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">★ Star Repo</a>
    </div>`;
  const cb = $('#found-cb');
  if (cb) cb.onchange = () => toggleFound(v.id, cb.checked);
  const subListEl = $('#sub-steps-list');
  if (subListEl) {
    subListEl.onchange = e => {
      const subCb = e.target.closest('input[data-sub-idx]');
      if (!subCb) return;
      toggleSubFound(v.id, Number(subCb.dataset.subIdx), subCb.checked);
    };
  }
  const subFilterEl = $('#sub-filter');
  if (subFilterEl) {
    subFilterEl.oninput = e => {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('#sub-steps-list .sub-step-item').forEach(row => {
        row.hidden = Boolean(q && !(row.dataset.search || '').includes(q));
      });
    };
  }
  if (v.saveGarageImport) {
    if (saveGarageCache[v.id] && saveGarageCache[v.id].status !== 'ready' && saveGarageCache[v.id].status !== 'loading') {
      delete saveGarageCache[v.id];
    }
    syncVehicleSaveGarageBox();
  }
  return false;
}

function updateSubmitLink(page) {
  const btn = $('#submit-link');
  if (!btn) return;
  const type = SUBMIT_TYPES[page] || 'unspecified';
  const title = `[submit: ${type}] Title here`;
  const body = [
    `### Category`,
    type,
    ``,
    `### Title`,
    `Enter the name of the ${type === 'unspecified' ? 'discovery (Easter Egg / Outfit / Vehicle)' : type}`,
    ``,
    `### Short Description`,
    `1-2 sentence summary shown on the card`,
    ``,
    `### Full Guide / Content`,
    `Detailed steps, location in Leonida, and any rewards (Weapon, Clothing, Money, Boost)`,
    ``,
    `### Source / Video Link (X / Twitter)`,
    `https://x.com/...`,
    ``,
    `### Map Coordinates or In-Game Area (Optional)`,
    `e.g. Key Lento, Vice Beach, Port Gellhorn or [x, y]`,
    ``,
    `### Your Name / Handle (Added By)`,
    ``
  ].join('\n');
  btn.href = `${REPO_URL}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

function card(k, i, extraClass = '', delay = 0) {
  const c = CATS[k];
  const cls = ['card', extraClass].filter(Boolean).join(' ');
  const style = `--c:${c.color}${delay ? `;--d:${delay}s` : ''}`;
  const pts = getPoints(i.pos);
  const locText = pts.length > 1 ? `Show ${pts.length} locations on map →` : 'Show on map →';
  return `<article class="${cls}" style="${style}">
    ${i.image ? `<img src="${resolveAssetUrl(i.image)}" alt="${i.title}" loading="lazy">` : ''}
    <div><span class="tag">${c.label}</span><h3>${i.title}</h3><p>${i.description || ''}</p>
    ${pts.length ? `<a class="loc" href="#/map/${k}:${i.id}">${locText}</a>` : ''}</div></article>`;
}

function route() {
  document.documentElement.classList.remove('boot-home');
  closeVideoModal();
  const [p, arg] = location.hash.slice(2).split('/');
  const page = PAGES.includes(p) ? p : 'home';
  document.querySelectorAll('.page').forEach(s => {
    const active = s.id === 'p-' + page;
    if (active && s.hidden) {
      s.style.animation = 'none';
      s.offsetHeight;
      s.style.animation = '';
    }
    s.hidden = !active;
  });
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.p === page));
  const btn = $('#menu-toggle'), nav = $('#main-nav');
  if (btn && nav) { btn.classList.remove('open'); nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  document.title = PAGE_TITLES[page] ? `${PAGE_TITLES[page]} | Vice Companion` : 'Vice Companion';
  updateSubmitLink(page);
  let handledScroll = false;
  if (page !== 'easter-eggs') state.returnId = '';
  if (page !== 'vehicles') state.vehReturnId = '';
  if (page !== 'easter-eggs' && page !== 'vehicles') {
    activeThreadId = '';
    activeThreadCat = '';
  }
  if (page === 'home') initScrollAnimations();
  if (page === 'easter-eggs') handledScroll = showThread(arg);
  if (page === 'vehicles') handledScroll = showVehicleThread(arg);
  if (page === 'profile') {
    state.profLimit = PROF_INIT_SIZE;
    state.vehProfLimit = VEH_PAGE_SIZE;
    renderProfile();
  }
  if (page !== 'map' && map) map.closePopup();
  if (page === 'map') {
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (data['easter-eggs']) initMap(arg);
  } else if (!handledScroll) scrollTo(0, 0);
}

function setDefaultMapView() {
  map.setView([-500, -2500], 1, { animate: false });
}

function buildPinIcon(k, id, stepNum = 0, idx = -1, totalPts = 1) {
  const canTrack = isTrackableCat(k);
  const item = canTrack ? getItemById(id, k) : null;
  const totalSteps = item ? getPointCount(item) : totalPts;
  const fullFound = canTrack && foundSet.has(id);
  const isCombinedMulti = idx < 0 || (totalPts <= 1 && totalSteps > 1);
  const ptFound = canTrack && (isCombinedMulti ? fullFound : isPointFound(id, idx));
  const isPartial = canTrack && isCombinedMulti && !fullFound && totalSteps > 1 && getSubFoundCount(id) > 0;
  const color = ptFound ? FOUND_COLOR : CATS[k].color;
  const cls = ptFound ? 'pin pin-found' : isPartial ? 'pin pin-partial' : 'pin';
  const numAttr = stepNum > 0 ? ` data-n="${stepNum}" style="background:${color};--c:${color}"` : ` style="background:${color}"`;
  return L.divIcon({
    className: cls,
    html: `<i${numAttr}></i>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -11]
  });
}

function getPinEntryState(entry) {
  const { k, item, idx, totalPts, isOverview } = entry;
  const canTrack = isTrackableCat(k);
  const fullFound = canTrack && foundSet.has(item.id);
  const customSteps = getCustomSteps(item);
  const isCustomMulti = customSteps.length > 1 && totalPts <= 1;
  const totalSteps = isCustomMulti ? customSteps.length : totalPts;
  const isOvMulti = isOverview && totalPts > 1;
  const isCombinedMulti = isOvMulti || isCustomMulti;
  const ptFound = canTrack && (isCombinedMulti ? fullFound : isPointFound(item.id, idx));
  const partialCount = canTrack && !fullFound && totalSteps > 1 ? getFoundPointCount(item) : 0;
  const isPartial = canTrack && isCombinedMulti && !fullFound && partialCount > 0;
  const color = ptFound ? FOUND_COLOR : CATS[k].color;
  return { canTrack, fullFound, isOvMulti, isCustomMulti, isCombinedMulti, totalSteps, customSteps, ptFound, partialCount, isPartial, color };
}

function buildSplitPinIcon(entries) {
  const states = entries.map(getPinEntryState);
  const allFound = states.every(s => s.ptFound);
  const anyFound = states.some(s => s.ptFound || s.isPartial);
  const cls = allFound ? 'pin pin-split pin-found' : anyFound ? 'pin pin-split pin-partial' : 'pin pin-split';
  const colors = states.map(s => s.color);
  let bg = '';
  if (colors.length === 2) {
    bg = `linear-gradient(135deg, ${colors[0]} 0 calc(50% - 0.9px), rgba(255,255,255,.95) calc(50% - 0.9px) calc(50% + 0.9px), ${colors[1]} calc(50% + 0.9px) 100%)`;
  } else {
    const step = 360 / colors.length;
    const halfSep = Math.min(7, step * 0.14);
    const stops = [];
    colors.forEach((col, i) => {
      const a0 = +(i * step).toFixed(2);
      const a1 = +((i + 1) * step).toFixed(2);
      stops.push(`rgba(255,255,255,.95) ${a0}deg ${+(a0 + halfSep).toFixed(2)}deg`);
      stops.push(`${col} ${+(a0 + halfSep).toFixed(2)}deg ${+(a1 - halfSep).toFixed(2)}deg`);
      stops.push(`rgba(255,255,255,.95) ${+(a1 - halfSep).toFixed(2)}deg ${a1}deg`);
    });
    bg = `conic-gradient(${stops.join(',')})`;
  }
  return L.divIcon({
    className: cls,
    html: `<i style="background:${bg}"></i>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -11]
  });
}

function buildPopupItemHtml(entry, compact = false) {
  const { k, item: i, pt, idx, totalPts, isOverview } = entry;
  const c = CATS[k];
  const st = getPinEntryState(entry);
  const link = st.canTrack ? `#/${k}/${i.id}` : `#/${k}`;
  const accent = st.ptFound ? FOUND_COLOR : c.color;
  let statusTag = '';
  if (st.ptFound) statusTag = '<span class="pop-tag pop-tag-found"><i>Found</i></span>';
  else if (st.partialCount > 0) statusTag = `<span class="pop-tag pop-tag-partial"><i>${st.partialCount} / ${st.totalSteps} Found</i></span>`;
  const locLabel = totalPts > 1
    ? (isOverview ? `${totalPts} Locations · Start (#1)` : `Location ${idx + 1} / ${totalPts}`)
    : c.label;
  const catTag = compact && totalPts > 1
    ? `<span class="pop-tag"><i>${c.label}</i></span><span class="pop-tag"><i>${locLabel}</i></span>`
    : `<span class="pop-tag"><i>${locLabel}</i></span>`;
  const stepText = pt.label ? (totalPts > 1 ? formatStepLabel(pt, idx) : pt.label) : '';
  const stepNote = stepText ? `<div class="pop-step">${stepText}</div>` : '';
  const foundBox = '<span class="pop-found-box" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.3 6.2L5 8.9 9.8 3.3"/></svg></span>';
  let subActsHtml = '';
  if (st.canTrack && st.isCustomMulti) {
    subActsHtml = `<div class="pop-sub-acts">${st.customSteps.map((lbl, sIdx) => {
      const done = isPointFound(i.id, sIdx);
      return `<button class="pop-found-btn pop-sub-btn${done ? ' on' : ''}" type="button" data-found-id="${i.id}" data-found-idx="${sIdx}">${foundBox}<span class="pop-found-txt">${lbl}</span></button>`;
    }).join('')}</div>`;
  }
  let foundBtnHtml = '';
  if (st.canTrack) {
    const markLbl = st.isCombinedMulti ? 'Mark All Found' : 'Mark Found';
    const doneLbl = st.isCombinedMulti ? 'Found All' : 'Found';
    const subAttr = !st.isCombinedMulti && totalPts > 1 ? ` data-found-idx="${idx}"` : '';
    foundBtnHtml = `<button class="pop-found-btn${st.ptFound ? ' on' : ''}" type="button" data-found-id="${i.id}"${subAttr}><span class="pop-found-sizer" aria-hidden="true">${foundBox}<span>${markLbl}</span></span><span class="pop-found-inner">${foundBox}<span class="pop-found-txt"><span class="pf-mark">${markLbl}</span><span class="pf-done">${doneLbl}</span></span></span></button>`;
  }
  let vehMediaHtml = '';
  if (k === 'vehicles' && i.image) {
    const imgSrc = resolveAssetUrl(i.image);
    const imgFb = String(i.image).replace(/^\/+/, '');
    const isCached = loadedVehMediaSet.has(imgSrc) || (imgFb && loadedVehMediaSet.has(imgFb));
    const fbAttr = imgFb && imgSrc !== imgFb ? ` data-fb="${imgFb}"` : '';
    const onErr = fbAttr
      ? 'onerror="if(this.dataset.fb){this.src=this.dataset.fb;delete this.dataset.fb}else{this.parentElement.remove()}"'
      : 'onerror="this.parentElement.remove()"';
    vehMediaHtml = `<div class="pop-veh-media${isCached ? '' : ' is-loading'}"><span class="pop-veh-spin" aria-hidden="true"></span><img src="${imgSrc}"${fbAttr} alt="${i.title}" decoding="async" referrerpolicy="no-referrer" onload="vcMarkVehMediaLoaded(this)" ${onErr}></div>`;
  }
  const wrapCls = compact ? 'pop-multi-item' : 'pop-card';
  return `<div class="${wrapCls}" style="--c:${accent}">
    <div class="pop-tags">${statusTag}${catTag}</div>
    <h4 class="pop-title">${i.title}</h4>
    ${vehMediaHtml}
    ${stepNote}
    ${i.description ? `<p class="pop-desc">${i.description}</p>` : ''}
    ${subActsHtml}
    <div class="pop-acts">
      <a class="pop-btn" href="${link}">Open ${c.label} →</a>
      ${foundBtnHtml}
    </div>
  </div>`;
}

function buildPinPopup(k, i, pt, idx, totalPts, isOverview = false) {
  return buildPopupItemHtml({ k, item: i, pt, idx, totalPts, isOverview }, false);
}

function buildClusterPopup(entries) {
  const hasMedia = entries.some(e => e.k === 'vehicles' && e.item && e.item.image);
  return `<div class="pop-card pop-multi${hasMedia ? ' has-media' : ''}">
    <div class="pop-multi-head">${entries.length} Pins at this Location</div>
    <div class="pop-multi-list">${entries.map(entry => buildPopupItemHtml(entry, true)).join('')}</div>
  </div>`;
}

const loadedVehMediaSet = new Set();
let animatePinToggle = false;

function vcMarkVehMediaLoaded(img) {
  if (!img) return;
  const src = img.getAttribute('src');
  if (src) loadedVehMediaSet.add(src);
  if (img.currentSrc) loadedVehMediaSet.add(img.currentSrc);
  if (img.parentElement) img.parentElement.classList.remove('is-loading');
}

function patchOpenPopupDom(m, nextHtml) {
  const popup = m && m.getPopup ? m.getPopup() : null;
  const el = popup && popup.getElement ? popup.getElement() : null;
  const contentNode = el ? el.querySelector('.leaflet-popup-content') : null;
  if (!contentNode || typeof nextHtml !== 'string') return false;

  const tpl = document.createElement('template');
  tpl.innerHTML = nextHtml;
  const getItems = root => {
    const multi = root.querySelectorAll('.pop-multi-item');
    if (multi.length) return [...multi];
    const single = root.querySelector('.pop-card');
    return single ? [single] : [];
  };
  const curItems = getItems(contentNode);
  const newItems = getItems(tpl.content);
  if (!curItems.length || curItems.length !== newItems.length) return false;

  for (let idx = 0; idx < curItems.length; idx++) {
    const cur = curItems[idx];
    const nxt = newItems[idx];
    const nextColor = nxt.style.getPropertyValue('--c');
    if (nextColor) cur.style.setProperty('--c', nextColor);

    const curTags = cur.querySelector('.pop-tags');
    const nxtTags = nxt.querySelector('.pop-tags');
    if (curTags && nxtTags) {
      const prevStatus = curTags.querySelector('.pop-tag-found') ? 'f' : curTags.querySelector('.pop-tag-partial') ? 'p' : '';
      const nextStatus = nxtTags.querySelector('.pop-tag-found') ? 'f' : nxtTags.querySelector('.pop-tag-partial') ? 'p' : '';
      curTags.innerHTML = nxtTags.innerHTML;
      if (nextStatus && nextStatus !== prevStatus) {
        const badge = curTags.querySelector('.pop-tag-found, .pop-tag-partial');
        if (badge) badge.classList.add('is-pop');
      }
    }

    const syncPopBtns = (curWrap, nxtWrap) => {
      const curBtns = [...curWrap.querySelectorAll('.pop-found-btn')];
      const nxtBtns = [...nxtWrap.querySelectorAll('.pop-found-btn')];
      if (curBtns.length !== nxtBtns.length) return false;
      for (let b = 0; b < curBtns.length; b++) {
        const cb = curBtns[b];
        const nb = nxtBtns[b];
        if (cb.dataset.foundId !== nb.dataset.foundId || (cb.dataset.foundIdx ?? '') !== (nb.dataset.foundIdx ?? '')) return false;
        const wasOn = cb.classList.contains('on');
        const nextOn = nb.classList.contains('on');
        const cm = cb.querySelector('.pf-mark');
        const cd = cb.querySelector('.pf-done');
        const nm = nb.querySelector('.pf-mark');
        const nd = nb.querySelector('.pf-done');
        const cSizer = cb.querySelector('.pop-found-sizer>span:last-child');
        const nSizer = nb.querySelector('.pop-found-sizer>span:last-child');
        if (cSizer && nSizer && cSizer.textContent !== nSizer.textContent) cSizer.textContent = nSizer.textContent;
        const txt = cb.querySelector('.pop-found-txt');
        if (cm && cd && nm && nd) {
          if (cm.textContent !== nm.textContent) cm.textContent = nm.textContent;
          if (cd.textContent !== nd.textContent) cd.textContent = nd.textContent;
          if (txt && wasOn !== nextOn) {
            const startW = txt.getBoundingClientRect().width;
            const nextSpan = nextOn ? cd : cm;
            const endW = nextSpan ? nextSpan.getBoundingClientRect().width : startW;
            txt.style.width = `${startW}px`;
            txt.offsetWidth;
            txt.style.width = `${endW}px`;
            clearTimeout(cb._vcWidthTimer);
            cb._vcWidthTimer = setTimeout(() => { txt.style.width = ''; }, 280);
          }
        } else {
          const ct = cb.querySelector('.pop-found-txt');
          const nt = nb.querySelector('.pop-found-txt');
          if (ct && nt) ct.textContent = nt.textContent;
          else cb.innerHTML = nb.innerHTML;
        }
        cb.classList.toggle('on', nextOn);
        if (wasOn !== nextOn) {
          cb.classList.remove('is-pop', 'is-unpop');
          cb.offsetWidth;
          const animCls = nextOn ? 'is-pop' : 'is-unpop';
          cb.classList.add(animCls);
          clearTimeout(cb._vcAnimTimer);
          cb._vcAnimTimer = setTimeout(() => cb.classList.remove('is-pop', 'is-unpop'), 450);
        }
      }
      return true;
    };

    const curActs = cur.querySelector('.pop-acts');
    const nxtActs = nxt.querySelector('.pop-acts');
    if (curActs && nxtActs && !syncPopBtns(curActs, nxtActs)) curActs.innerHTML = nxtActs.innerHTML;

    const curSub = cur.querySelector('.pop-sub-acts');
    const nxtSub = nxt.querySelector('.pop-sub-acts');
    if (curSub && nxtSub && !syncPopBtns(curSub, nxtSub)) curSub.innerHTML = nxtSub.innerHTML;
    else if (curSub && !nxtSub) curSub.remove();
    else if (!curSub && nxtSub && curActs) curActs.before(nxtSub.cloneNode(true));
  }
  return true;
}

function updateMarkerVisual(m, icon, popupFactory) {
  const mapEl = $('#p-map');
  const mapVisible = Boolean(map && !(mapEl && mapEl.hidden));
  const wasOpen = mapVisible && m.isPopupOpen();
  const prevIconCls = m.options && m.options.icon && m.options.icon.options ? (m.options.icon.options.className || '') : '';
  const nextIconCls = icon && icon.options ? (icon.options.className || '') : '';
  m.setIcon(icon);
  if (animatePinToggle && mapVisible && prevIconCls !== nextIconCls) {
    const pinEl = m.getElement ? m.getElement() : null;
    if (pinEl) {
      const animCls = nextIconCls.includes('pin-found')
        ? 'pin-anim-found'
        : nextIconCls.includes('pin-partial')
          ? 'pin-anim-partial'
          : 'pin-anim-unfound';
      pinEl.classList.remove('pin-anim-found', 'pin-anim-partial', 'pin-anim-unfound');
      pinEl.offsetWidth;
      pinEl.classList.add(animCls);
      clearTimeout(pinEl._vcAnimTimer);
      pinEl._vcAnimTimer = setTimeout(() => pinEl.classList.remove('pin-anim-found', 'pin-anim-partial', 'pin-anim-unfound'), 520);
    }
  }
  if (wasOpen) {
    const nextHtml = typeof popupFactory === 'function' ? popupFactory() : popupFactory;
    if (!patchOpenPopupDom(m, nextHtml)) {
      m.setPopupContent(nextHtml);
      const el = m.getPopup && m.getPopup() && m.getPopup().getElement ? m.getPopup().getElement() : null;
      if (el) {
        el.querySelectorAll('.pop-veh-media img').forEach(img => {
          if (img.complete && img.naturalWidth > 0) vcMarkVehMediaLoaded(img);
        });
      }
    }
    if (!m.isPopupOpen()) m.openPopup();
  } else if (!mapVisible && m.isPopupOpen() && typeof m.closePopup === 'function') {
    m.closePopup();
  }
}

function updateMapPins(changedIds = null) {
  if (!map) return;
  const filterSet = Array.isArray(changedIds) && changedIds.length ? new Set(changedIds) : null;
  TRACKABLE_CATS.forEach(k => {
    if (!data[k]) return;
    data[k].filter(hasPos).forEach(i => {
      if (filterSet && !filterSet.has(i.id)) return;
      const key = `${k}:${i.id}`;
      const pts = getPoints(i.pos);
      const ov = overviewMarkers[key];
      if (ov && pts[0]) {
        updateMarkerVisual(
          ov,
          buildPinIcon(k, i.id, 0, -1, pts.length),
          () => buildPinPopup(k, i, pts[0], 0, pts.length, true)
        );
      }
      const itemMarkers = markers[key];
      if (!itemMarkers) return;
      itemMarkers.forEach((m, idx) => {
        if (!pts[idx]) return;
        updateMarkerVisual(
          m,
          buildPinIcon(k, i.id, pts.length > 1 ? idx + 1 : 0, idx, pts.length),
          () => buildPinPopup(k, i, pts[idx], idx, pts.length, false)
        );
      });
    });
  });
  activeClusters.forEach(cm => {
    if (filterSet && !cm.entries.some(e => e.item && filterSet.has(e.item.id))) return;
    updateMarkerVisual(cm.marker, buildSplitPinIcon(cm.entries), () => buildClusterPopup(cm.entries));
  });
}

const nightTileCache = new Map();
const NIGHT_TILE_CACHE_MAX = 1200;
let nightScratchCanvas = null;
let nightGlState = null;

function initNightWebGL() {
  if (nightGlState !== null) return nightGlState;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true
    });
    if (!gl) { nightGlState = false; return false; }

    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision mediump float;
      uniform sampler2D u_tex;
      uniform vec2 u_texel;
      varying vec2 v_uv;
      float calcLum(vec3 c) {
        return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      }
      void main() {
        vec3 c = texture2D(u_tex, v_uv).rgb;
        float mx = max(c.r, max(c.g, c.b));
        float mn = min(c.r, min(c.g, c.b));
        float diff = mx - mn;
        float sat = mx > 1e-5 ? diff / mx : 0.0;
        float lum = calcLum(c);

        float hue = 0.0;
        if (diff > 1e-5) {
          if (mx == c.r) hue = mod((c.g - c.b) / diff, 6.0);
          else if (mx == c.g) hue = (c.b - c.r) / diff + 2.0;
          else hue = (c.r - c.g) / diff + 4.0;
          hue *= 60.0;
          if (hue < 0.0) hue += 360.0;
        }

        float waterW = (hue >= 165.0 && hue <= 235.0 && sat > 0.24 && lum < 0.62)
          ? min(1.0, (sat - 0.24) / 0.16) : 0.0;

        float lumL = calcLum(texture2D(u_tex, v_uv - vec2(u_texel.x, 0.0)).rgb);
        float lumR = calcLum(texture2D(u_tex, v_uv + vec2(u_texel.x, 0.0)).rgb);
        float lumU = calcLum(texture2D(u_tex, v_uv - vec2(0.0, u_texel.y)).rgb);
        float lumD = calcLum(texture2D(u_tex, v_uv + vec2(0.0, u_texel.y)).rgb);
        float avgLum = 0.25 * (lumL + lumR + lumU + lumD);
        float detail = clamp((lum - avgLum) * 1.55, -0.14, 0.18) * (1.0 - waterW);

        float landShade = clamp((lum - 0.22) / 0.54, 0.0, 1.0);
        float isBldg = (hue >= 185.0 && hue <= 235.0 && sat > 0.06 && lum > 0.48 && lum < 0.77)
          ? min(1.0, (sat - 0.06) / 0.09) * (1.0 - waterW) : 0.0;
        vec3 col = vec3(0.058, 0.082, 0.135)
          + landShade * vec3(0.135, 0.155, 0.190)
          + isBldg * vec3(0.064, 0.078, 0.098)
          + detail * vec3(0.468, 0.523, 0.578);

        if (waterW > 0.0) {
          float depth = clamp((lum - 0.39) / 0.19, 0.0, 1.0);
          vec3 wcol = vec3(0.014, 0.042, 0.098) + depth * vec3(0.068, 0.135, 0.235);
          col = mix(col, wcol, waterW);
        }

        if (lum > 0.75 && waterW < 0.5) {
          bool isSand = hue >= 25.0 && hue <= 68.0 && sat > 0.23 && lum < 0.78;
          if (!isSand) {
            float roadRaw = clamp((lum - 0.75) / 0.12, 0.0, 1.0);
            float satMask = max(0.0, 1.0 - max(0.0, (sat - 0.22) * 2.5));
            float rw = clamp(roadRaw * satMask, 0.0, 1.0) * (1.0 - waterW);
            col = mix(col, vec3(0.48, 0.57, 0.70), rw);
          }
        }

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) { nightGlState = false; return false; }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { nightGlState = false; return false; }

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const texelLoc = gl.getUniformLocation(prog, 'u_texel');

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      nightGlState = null;
    });

    nightGlState = { canvas, gl, tex, texelLoc };
    return nightGlState;
  } catch {
    nightGlState = false;
    return false;
  }
}

function renderNightTile(img, onReady) {
  const w = img.naturalWidth || 128;
  const h = img.naturalHeight || 128;
  let targetCanvas = null;
  const glState = initNightWebGL();
  if (glState) {
    try {
      const { canvas, gl, tex, texelLoc } = glState;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      if (texelLoc) gl.uniform2f(texelLoc, 1.0 / w, 1.0 / h);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      targetCanvas = canvas;
    } catch {
      targetCanvas = null;
    }
  }
  if (!targetCanvas) {
    if (!nightScratchCanvas) nightScratchCanvas = document.createElement('canvas');
    remapNightTileCanvas(img, nightScratchCanvas);
    targetCanvas = nightScratchCanvas;
  }

  if (typeof targetCanvas.toBlob === 'function') {
    try {
      targetCanvas.toBlob(blob => {
        if (blob) {
          onReady(URL.createObjectURL(blob), true);
          return;
        }
        try {
          onReady(targetCanvas.toDataURL('image/jpeg', 0.92), false);
        } catch {
          onReady(null, false);
        }
      }, 'image/jpeg', 0.92);
      return;
    } catch {}
  }

  try {
    onReady(targetCanvas.toDataURL('image/jpeg', 0.92), false);
  } catch {
    onReady(null, false);
  }
}

function remapNightTileCanvas(img, canvas) {
  const w = img.naturalWidth || 128;
  const h = img.naturalHeight || 128;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  let imgData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return;
  }
  const d = imgData.data;
  const lumBuf = new Float32Array(w * h);
  for (let p = 0, i = 0; p < lumBuf.length; p++, i += 4) {
    lumBuf[p] = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
  }
  for (let y = 0; y < h; y++) {
    const ym = y > 0 ? y - 1 : 0;
    const yp = y < h - 1 ? y + 1 : h - 1;
    for (let x = 0; x < w; x++) {
      const xm = x > 0 ? x - 1 : 0;
      const xp = x < w - 1 ? x + 1 : w - 1;
      const p = y * w + x;
      const i = p * 4;
      const r0 = d[i] / 255;
      const g0 = d[i + 1] / 255;
      const b0 = d[i + 2] / 255;
      const mx = r0 > g0 ? (r0 > b0 ? r0 : b0) : (g0 > b0 ? g0 : b0);
      const mn = r0 < g0 ? (r0 < b0 ? r0 : b0) : (g0 < b0 ? g0 : b0);
      const diff = mx - mn;
      const sat = mx > 1e-5 ? diff / mx : 0;
      const lum = lumBuf[p];

      let hue = 0;
      if (diff > 1e-5) {
        if (mx === r0) hue = ((g0 - b0) / diff) % 6;
        else if (mx === g0) hue = (b0 - r0) / diff + 2;
        else hue = (r0 - g0) / diff + 4;
        hue *= 60;
        if (hue < 0) hue += 360;
      }

      const waterW = (hue >= 165 && hue <= 235 && sat > 0.24 && lum < 0.62)
        ? Math.min(1, (sat - 0.24) / 0.16) : 0;

      const avgLum = 0.25 * (lumBuf[y * w + xm] + lumBuf[y * w + xp] + lumBuf[ym * w + x] + lumBuf[yp * w + x]);
      let detail = (lum - avgLum) * 1.55;
      if (detail < -0.14) detail = -0.14;
      else if (detail > 0.18) detail = 0.18;
      detail *= (1 - waterW);

      let landShade = (lum - 0.22) / 0.54;
      if (landShade < 0) landShade = 0;
      else if (landShade > 1) landShade = 1;
      const isBldg = (hue >= 185 && hue <= 235 && sat > 0.06 && lum > 0.48 && lum < 0.77)
        ? Math.min(1, (sat - 0.06) / 0.09) * (1 - waterW) : 0;
      let br = 0.058 + landShade * 0.135 + isBldg * 0.064 + detail * 0.468;
      let bg = 0.082 + landShade * 0.155 + isBldg * 0.078 + detail * 0.523;
      let bb = 0.135 + landShade * 0.190 + isBldg * 0.098 + detail * 0.578;

      if (waterW > 0) {
        let depth = (lum - 0.39) / 0.19;
        if (depth < 0) depth = 0;
        else if (depth > 1) depth = 1;
        const wr = 0.014 + depth * 0.068;
        const wg = 0.042 + depth * 0.135;
        const wb = 0.098 + depth * 0.235;
        br = br * (1 - waterW) + wr * waterW;
        bg = bg * (1 - waterW) + wg * waterW;
        bb = bb * (1 - waterW) + wb * waterW;
      }

      if (lum > 0.75 && waterW < 0.5) {
        const isSand = hue >= 25 && hue <= 68 && sat > 0.23 && lum < 0.78;
        if (!isSand) {
          let roadRaw = (lum - 0.75) / 0.12;
          if (roadRaw > 1) roadRaw = 1;
          const satMask = 1 - Math.max(0, (sat - 0.22) * 2.5);
          let rw = roadRaw * (satMask > 0 ? satMask : 0);
          if (rw > 1) rw = 1;
          rw *= (1 - waterW);
          br = br * (1 - rw) + 0.48 * rw;
          bg = bg * (1 - rw) + 0.57 * rw;
          bb = bb * (1 - rw) + 0.70 * rw;
        }
      }

      d[i] = Math.round(Math.max(0, Math.min(1, br)) * 255);
      d[i + 1] = Math.round(Math.max(0, Math.min(1, bg)) * 255);
      d[i + 2] = Math.round(Math.max(0, Math.min(1, bb)) * 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function createLeonidaTileLayer(mode = 'day') {
  const isNight = mode === 'night';
  const LeonidaTiles = L.TileLayer.extend({
    getTileUrl(coords) {
      const tz = coords.z + 1;
      return L.Util.template(this._url, { z: tz, x: coords.x, y: coords.y });
    },
    createTile(coords, done) {
      const tz = coords.z + 1;
      const range = MAP_RANGES[tz];
      if (!range || coords.x < range[0][0] || coords.x > range[1][0] || coords.y < range[0][1] || coords.y > range[1][1]) {
        const empty = document.createElement('div');
        empty.className = 'leaflet-tile';
        setTimeout(() => done(null, empty), 0);
        return empty;
      }
      if (!isNight) return L.TileLayer.prototype.createTile.call(this, coords, done);

      const tile = document.createElement('img');
      tile.alt = '';
      tile.setAttribute('role', 'presentation');
      tile._vcAborted = false;
      const baseSrc = this.getTileUrl(coords);
      const cached = nightTileCache.get(baseSrc);
      if (cached) {
        nightTileCache.delete(baseSrc);
        nightTileCache.set(baseSrc, cached);
        tile.onload = () => {
          if (!tile._vcAborted) done(null, tile);
        };
        tile.onerror = () => {
          if (!tile._vcAborted) done(new Error('Tile load failed'), tile);
        };
        tile.src = cached;
        return tile;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      let tries = 0;

      img.onload = () => {
        if (tile._vcAborted) return;
        renderNightTile(img, (tileUrl, isBlob) => {
          if (tileUrl) {
            if (nightTileCache.has(baseSrc)) {
              const prev = nightTileCache.get(baseSrc);
              if (prev && prev !== tileUrl && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
              nightTileCache.delete(baseSrc);
            } else if (nightTileCache.size >= NIGHT_TILE_CACHE_MAX) {
              const oldestKey = nightTileCache.keys().next().value;
              if (oldestKey !== undefined) {
                const oldVal = nightTileCache.get(oldestKey);
                if (oldVal && oldVal.startsWith('blob:')) URL.revokeObjectURL(oldVal);
                nightTileCache.delete(oldestKey);
              }
            }
            nightTileCache.set(baseSrc, tileUrl);
          }
          if (tile._vcAborted) return;
          tile.onload = () => {
            if (!tile._vcAborted) done(null, tile);
          };
          tile.onerror = () => {
            if (!tile._vcAborted) done(new Error('Tile load failed'), tile);
          };
          tile.src = tileUrl || img.src;
        });
      };
      img.onerror = () => {
        if (tile._vcAborted) return;
        if (tries >= 3) {
          done(new Error('Tile load failed'), tile);
          return;
        }
        const curTry = tries++;
        const delay = curTry === 0 ? 350 : curTry === 1 ? 1000 : 2200;
        setTimeout(() => {
          if (tile._vcAborted) return;
          if (curTry === 2) {
            img.src = baseSrc.replace('https://cdn.jsdelivr.net/gh/rolux/gtadb.org@main/', 'https://raw.githubusercontent.com/rolux/gtadb.org/main/');
          } else {
            img.src = `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}r=${curTry + 1}`;
          }
        }, delay);
      };
      img.src = baseSrc;
      return tile;
    }
  });

  const layer = new LeonidaTiles(MAP_TILE_URL, {
    tileSize: 128,
    minZoom: 0,
    maxZoom: 6,
    maxNativeZoom: 5,
    noWrap: true,
    keepBuffer: 2,
    updateWhenZooming: false,
    crossOrigin: 'anonymous'
  });

  if (isNight) {
    layer.on('tileunload', e => {
      if (e.tile) e.tile._vcAborted = true;
    });
  } else {
    layer.on('tileerror', e => {
      const tile = e.tile;
      if (!tile || !tile.isConnected || !tile.src || tile.src.startsWith('data:')) return;
      const tries = Number(tile.dataset.retry || 0);
      if (tries >= 3) return;
      tile.dataset.retry = String(tries + 1);
      const baseSrc = tile.dataset.origSrc || tile.src;
      tile.dataset.origSrc = baseSrc;
      const delay = tries === 0 ? 350 : tries === 1 ? 1000 : 2200;
      setTimeout(() => {
        if (!tile.isConnected || !tile.src || tile.src.startsWith('data:')) return;
        if (tries === 2) {
          tile.src = baseSrc.replace('https://cdn.jsdelivr.net/gh/rolux/gtadb.org@main/', 'https://raw.githubusercontent.com/rolux/gtadb.org/main/');
        } else {
          tile.src = `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}r=${tries + 1}`;
        }
      }, delay);
    });
  }

  return layer;
}

const isDarkMap = () => Boolean(mapThemeMq && mapThemeMq.matches);

function clearMapThemeTransition() {
  if (mapThemeTimer) { clearTimeout(mapThemeTimer); mapThemeTimer = 0; }
  if (mapThemeRevealTimer) { clearTimeout(mapThemeRevealTimer); mapThemeRevealTimer = 0; }
  if (mapThemeLoadTarget && mapThemeLoadHandler) {
    mapThemeLoadTarget.off('load', mapThemeLoadHandler);
  }
  mapThemeLoadTarget = null;
  mapThemeLoadHandler = null;
}

function getTileLayerForTheme(dark) {
  if (dark) {
    if (!nightTileLayer) nightTileLayer = createLeonidaTileLayer('night');
    return nightTileLayer;
  }
  if (!dayTileLayer) dayTileLayer = createLeonidaTileLayer('day');
  return dayTileLayer;
}

function applyMapTheme(dark = isDarkMap(), animate = true) {
  if (!map) return;
  const mapPage = $('#p-map');
  map.getContainer().classList.toggle('map-dark', dark);

  const nextLayer = getTileLayerForTheme(dark);
  const prevLayer = dark ? dayTileLayer : nightTileLayer;
  if (activeTileLayer === nextLayer && map.hasLayer(nextLayer) && (!prevLayer || !map.hasLayer(prevLayer))) return;

  clearMapThemeTransition();
  const reducedMotion = Boolean(mapReducedMotionMq && mapReducedMotionMq.matches);
  const shouldAnimate = animate && !reducedMotion && !(mapPage && mapPage.hidden) && Boolean(prevLayer && map.hasLayer(prevLayer));

  if (!shouldAnimate) {
    if (prevLayer && map.hasLayer(prevLayer)) map.removeLayer(prevLayer);
    nextLayer.options.opacity = 1;
    if (!map.hasLayer(nextLayer)) nextLayer.addTo(map);
    else nextLayer.setOpacity(1);
    nextLayer.setZIndex(1);
    activeTileLayer = nextLayer;
    return;
  }

  if (map.hasLayer(nextLayer) && prevLayer && map.hasLayer(prevLayer)) {
    activeTileLayer = nextLayer;
    const nextIsBase = Number(nextLayer.options.opacity) >= 1 && Number(prevLayer.options.zIndex || 1) >= Number(nextLayer.options.zIndex || 1);
    if (nextIsBase) {
      nextLayer.setZIndex(1);
      nextLayer.setOpacity(1);
      prevLayer.setZIndex(2);
      prevLayer.setOpacity(0);
    } else {
      prevLayer.setZIndex(1);
      prevLayer.setOpacity(1);
      nextLayer.setZIndex(2);
      nextLayer.setOpacity(1);
    }
    mapThemeTimer = setTimeout(() => {
      mapThemeTimer = 0;
      if (!map || activeTileLayer !== nextLayer) return;
      if (map.hasLayer(prevLayer)) map.removeLayer(prevLayer);
      nextLayer.setZIndex(1);
    }, 680);
    return;
  }

  activeTileLayer = nextLayer;
  prevLayer.setZIndex(1);
  nextLayer.options.opacity = 0;
  nextLayer.setZIndex(2);
  nextLayer.addTo(map);
  nextLayer.setOpacity(0);

  let revealed = false;
  const reveal = () => {
    if (revealed || activeTileLayer !== nextLayer) return;
    revealed = true;
    clearMapThemeTransition();
    const c = nextLayer.getContainer();
    if (c) void c.offsetHeight;
    nextLayer.setOpacity(1);
    mapThemeTimer = setTimeout(() => {
      mapThemeTimer = 0;
      if (!map || activeTileLayer !== nextLayer) return;
      if (prevLayer && map.hasLayer(prevLayer)) map.removeLayer(prevLayer);
      nextLayer.setZIndex(1);
    }, 680);
  };

  if (typeof nextLayer.isLoading === 'function' && !nextLayer.isLoading()) {
    requestAnimationFrame(reveal);
  } else {
    mapThemeLoadTarget = nextLayer;
    mapThemeLoadHandler = reveal;
    nextLayer.once('load', reveal);
    mapThemeRevealTimer = setTimeout(reveal, 450);
  }
}

function bindMapThemeListener() {
  if (!mapThemeMq || mapThemeListening) return;
  mapThemeListening = true;
  const onChange = () => applyMapTheme(isDarkMap(), true);
  if (typeof mapThemeMq.addEventListener === 'function') mapThemeMq.addEventListener('change', onChange);
  else if (typeof mapThemeMq.addListener === 'function') mapThemeMq.addListener(onChange);
}

const SAME_SPOT_UNITS = 20;
const SAME_SPOT_UNITS_SQ = SAME_SPOT_UNITS * SAME_SPOT_UNITS;
const MAP_CAT_ORDER = Object.keys(CATS);

function syncPinsToViewport() {
  if (!map || !pinsLayer) return;
  if (focusLayer && focusLayer.getLayers().length) {
    if (mountedPinSet.size) {
      pinsLayer.clearLayers();
      mountedPinSet.clear();
    }
    return;
  }
  const useCull = map.getZoom() >= 2 && builtPinLayers.length > 220;
  let desired = builtPinLayers;
  if (useCull) {
    const bounds = map.getBounds().pad(0.5);
    desired = builtPinLayers.filter(m => bounds.contains(m._baseLatLng || m.getLatLng()) || m.isPopupOpen());
  }
  const desiredSet = new Set(desired);
  mountedPinSet.forEach(m => {
    if (!desiredSet.has(m)) {
      pinsLayer.removeLayer(m);
      mountedPinSet.delete(m);
    }
  });
  desired.forEach(m => {
    if (!mountedPinSet.has(m)) {
      pinsLayer.addLayer(m);
      mountedPinSet.add(m);
    }
  });
}

function syncMapCategoryLayers() {
  if (!map || !pinsLayer) return;
  activeClusters = [];
  builtPinLayers = [];
  if (focusLayer && focusLayer.getLayers().length) {
    syncPinsToViewport();
    return;
  }

  const activeItems = [];
  MAP_CAT_ORDER.forEach(k => {
    if (!state.mapCats.has(k) || !data[k]) return;
    data[k].filter(hasPos).forEach(i => {
      const key = `${k}:${i.id}`;
      const itemMarkers = markers[key] || [];
      if (state.subSteps && itemMarkers.length > 1) {
        itemMarkers.forEach(m => {
          if (m && m._baseLatLng && m._vcMeta) activeItems.push({ m, ll: m._baseLatLng, meta: m._vcMeta });
        });
      } else if (overviewMarkers[key]) {
        const ov = overviewMarkers[key];
        if (ov._baseLatLng && ov._vcMeta) activeItems.push({ m: ov, ll: ov._baseLatLng, meta: ov._vcMeta });
      }
    });
  });

  const grid = new Map();
  for (let i = 0; i < activeItems.length; i++) {
    const ll = activeItems[i].ll;
    const cx = Math.floor(ll.lng / SAME_SPOT_UNITS);
    const cy = Math.floor(ll.lat / SAME_SPOT_UNITS);
    const gk = `${cx},${cy}`;
    let bucket = grid.get(gk);
    if (!bucket) { bucket = []; grid.set(gk, bucket); }
    bucket.push(i);
  }

  const visited = new Uint8Array(activeItems.length);
  const popupOpts = { autoPanPaddingTopLeft: [24, 24], autoPanPaddingBottomRight: [24, 24] };
  for (let i = 0; i < activeItems.length; i++) {
    if (visited[i]) continue;
    visited[i] = 1;
    const cluster = [activeItems[i]];
    for (let q = 0; q < cluster.length; q++) {
      const cur = cluster[q];
      const cx = Math.floor(cur.ll.lng / SAME_SPOT_UNITS);
      const cy = Math.floor(cur.ll.lat / SAME_SPOT_UNITS);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const bucket = grid.get(`${cx + dx},${cy + dy}`);
          if (!bucket) continue;
          for (let b = 0; b < bucket.length; b++) {
            const j = bucket[b];
            if (visited[j]) continue;
            const dLat = activeItems[j].ll.lat - cur.ll.lat;
            const dLng = activeItems[j].ll.lng - cur.ll.lng;
            if (dLat * dLat + dLng * dLng <= SAME_SPOT_UNITS_SQ) {
              visited[j] = 1;
              cluster.push(activeItems[j]);
            }
          }
        }
      }
    }
    if (cluster.length === 1) {
      builtPinLayers.push(cluster[0].m);
      continue;
    }
    cluster.sort((a, b) => {
      const cDiff = MAP_CAT_ORDER.indexOf(a.meta.k) - MAP_CAT_ORDER.indexOf(b.meta.k);
      if (cDiff !== 0) return cDiff;
      return (a.m._vcOrder || '').localeCompare(b.m._vcOrder || '');
    });
    let sumLat = 0, sumLng = 0;
    cluster.forEach(x => { sumLat += x.ll.lat; sumLng += x.ll.lng; });
    const avgLat = sumLat / cluster.length;
    const avgLng = sumLng / cluster.length;
    const entries = cluster.map(x => x.meta);
    const splitMarker = L.marker([avgLat, avgLng], {
      icon: buildSplitPinIcon(entries),
      riseOnHover: true
    }).bindPopup(() => buildClusterPopup(entries), popupOpts);
    splitMarker._baseLatLng = L.latLng(avgLat, avgLng);
    builtPinLayers.push(splitMarker);
    activeClusters.push({ marker: splitMarker, entries });
  }
  syncPinsToViewport();
}

function patchPopupAutoPan() {
  if (!window.L || !L.Popup || L.Popup.prototype._vcPatched) return;
  const origAdjustPan = L.Popup.prototype._adjustPan;
  if (typeof origAdjustPan !== 'function') return;
  L.Popup.prototype._vcPatched = true;
  L.Popup.prototype._adjustPan = function () {
    if (this._map === map && this._container && this.options.autoPan) {
      const m = this._map;
      const container = m.getContainer();
      const mapPage = $('#p-map');
      let rect = container.getBoundingClientRect();
      if ((mapPage && mapPage.hidden) || rect.width === 0 || rect.height === 0) return;
      const bar = $('.bar');
      const barBottom = bar ? Math.max(0, Math.ceil(bar.getBoundingClientRect().bottom)) : 0;
      const marginBottom = parseInt(getComputedStyle(this._container).marginBottom, 10) || 0;
      const popupH = (this._container.offsetHeight || 0) + marginBottom;
      const basePad = rect.width <= 640 ? 14 : 24;
      let topCovered = Math.max(0, barBottom - rect.top);
      let bottomCovered = Math.max(0, rect.bottom - window.innerHeight);
      let visibleTop = Math.max(rect.top, barBottom);
      let visibleBottom = Math.min(rect.bottom, window.innerHeight);
      let visibleH = visibleBottom - visibleTop;

      if (topCovered > 0 && visibleH < popupH + basePad * 2) {
        const scrollUp = Math.min(topCovered, Math.ceil(popupH + basePad * 2 - visibleH));
        window.scrollTo({ left: window.scrollX, top: Math.max(0, window.scrollY - scrollUp), behavior: 'instant' });
        rect = m.getContainer().getBoundingClientRect();
        topCovered = Math.max(0, barBottom - rect.top);
        bottomCovered = Math.max(0, rect.bottom - window.innerHeight);
      } else if (bottomCovered > 0 && visibleH < popupH + basePad * 2) {
        const scrollDown = Math.min(bottomCovered, Math.ceil(popupH + basePad * 2 - visibleH));
        window.scrollTo({ left: window.scrollX, top: window.scrollY + scrollDown, behavior: 'instant' });
        rect = m.getContainer().getBoundingClientRect();
        topCovered = Math.max(0, barBottom - rect.top);
        bottomCovered = Math.max(0, rect.bottom - window.innerHeight);
      }

      const maxH = m.getSize().y;
      let padTop = Math.round(topCovered + basePad);
      let padBottom = Math.round(bottomCovered + basePad);
      const slack = maxH - popupH;
      if (slack > 0 && padTop + padBottom > slack) {
        if (topCovered > 0 && padTop <= slack) {
          padBottom = Math.max(8, Math.floor(slack - padTop));
        } else {
          const ratio = slack / (padTop + padBottom);
          padTop = Math.max(8, Math.floor(padTop * ratio));
          padBottom = Math.max(8, Math.floor(slack - padTop));
        }
      } else if (slack <= 0) {
        padTop = Math.round(topCovered + 12);
        padBottom = 12;
      }

      const popupW = this._containerWidth || this._container.offsetWidth || 300;
      const padX = Math.min(basePad, Math.max(12, Math.floor((rect.width - popupW) / 2)));
      this.options.autoPanPaddingTopLeft = L.point(padX, padTop);
      this.options.autoPanPaddingBottomRight = L.point(padX, padBottom);
    }
    return origAdjustPan.call(this);
  };
}

function initMap(focus) {
  const popupOpts = { autoPanPaddingTopLeft: [24, 24], autoPanPaddingBottomRight: [24, 24] };
  if (!map) {
    patchPopupAutoPan();
    const leonidaCRS = L.extend({}, L.CRS.Simple, {
      transformation: new L.Transformation(1 / 32, 512, -1 / 32, 512)
    });
    map = L.map('map', {
      crs: leonidaCRS,
      minZoom: 0,
      maxZoom: 6,
      zoomSnap: 1,
      zoomDelta: 1,
      wheelPxPerZoomLevel: 100,
      preferCanvas: true,
      attributionControl: false
    });
    applyMapTheme(isDarkMap(), false);
    bindMapThemeListener();
    map.setMaxBounds([[-22000, -22000], [24000, 18000]]);
    pinsLayer = L.layerGroup().addTo(map);
    focusLayer = L.layerGroup().addTo(map);
    map.on('moveend', () => syncPinsToViewport());
    map.on('popupopen', e => {
      const mapEl = $('#map');
      if (mapEl) mapEl.classList.add('has-popup');
      const el = e.popup && e.popup.getElement ? e.popup.getElement() : null;
      if (!el) return;
      el.querySelectorAll('.pop-veh-media img').forEach(img => {
        if (img.complete && img.naturalWidth > 0) vcMarkVehMediaLoaded(img);
      });
    });
    map.on('popupclose', () => {
      requestAnimationFrame(() => {
        const mapEl = $('#map');
        if (mapEl && (!map._popup || !map._popup.isOpen())) mapEl.classList.remove('has-popup');
      });
    });
    $('#map').addEventListener('click', e => {
      const btn = e.target.closest('.pop-found-btn');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.foundId;
      if (!id) return;
      const nextChecked = !btn.classList.contains('on');
      animatePinToggle = true;
      try {
        if (btn.dataset.foundIdx !== undefined) {
          toggleSubFound(id, Number(btn.dataset.foundIdx), nextChecked);
        } else {
          toggleFound(id, nextChecked);
        }
      } finally {
        animatePinToggle = false;
      }
    }, true);
    map.on('click', e => {
      if (!e.originalEvent || !e.originalEvent.shiftKey) return;
      const x = Math.round(e.latlng.lng);
      const y = Math.round(e.latlng.lat);
      const coordText = `[${x}, ${y}]`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(coordText).catch(() => {});
      }
      L.popup(popupOpts)
        .setLatLng(e.latlng)
        .setContent(`<div class="pop-card" style="--c:${FOUND_COLOR}"><div class="pop-tags"><span class="pop-tag pop-tag-found"><i>Copied to clipboard</i></span></div><h4 class="pop-title">${coordText}</h4></div>`)
        .openOn(map);
    });
    Object.entries(CATS).forEach(([k, c]) => {
      data[k].filter(hasPos).forEach(i => {
        const key = `${k}:${i.id}`;
        const pts = getPoints(i.pos);
        const startPt = pts[0];
        const ovMarker = L.marker([startPt.coord[1], startPt.coord[0]], {
          icon: buildPinIcon(k, i.id, 0, -1, pts.length),
          riseOnHover: true
        }).bindPopup(() => buildPinPopup(k, i, startPt, 0, pts.length, true), popupOpts);
        ovMarker._baseLatLng = L.latLng(startPt.coord[1], startPt.coord[0]);
        ovMarker._vcOrder = `${k}:${i.id}:ov`;
        ovMarker._vcMeta = { k, item: i, pt: startPt, idx: 0, totalPts: pts.length, isOverview: true };
        overviewMarkers[key] = ovMarker;

        const itemMarkers = pts.map((pt, idx) => {
          const m = L.marker([pt.coord[1], pt.coord[0]], {
            icon: buildPinIcon(k, i.id, pts.length > 1 ? idx + 1 : 0, idx, pts.length),
            riseOnHover: true
          }).bindPopup(() => buildPinPopup(k, i, pt, idx, pts.length, false), popupOpts);
          m._baseLatLng = L.latLng(pt.coord[1], pt.coord[0]);
          m._vcOrder = `${k}:${i.id}:${idx}`;
          m._vcMeta = { k, item: i, pt, idx, totalPts: pts.length, isOverview: false };
          return m;
        });
        markers[key] = itemMarkers;
      });
    });
    $('#filters').innerHTML = Object.entries(CATS).map(([k, c]) =>
      `<button class="${state.mapCats.has(k) ? 'on' : ''}" data-k="${k}" style="--c:${c.color}">${c.label}</button>`).join('') +
      `<button id="toggle-substeps" class="${state.subSteps ? 'on' : ''}" style="--c:#a855f7">Sub-steps</button>` +
      `<button class="show-all-pins" id="show-all-pins" hidden>Show all pins</button>`;
    $('#filters').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'show-all-pins') {
        location.hash = '#/map';
        return;
      }
      map.closePopup();
      if (b.id === 'toggle-substeps') {
        state.subSteps = b.classList.toggle('on');
        if (focusLayer && focusLayer.getLayers().length) {
          focusLayer.clearLayers();
          const showAllBtn = $('#show-all-pins');
          if (showAllBtn) showAllBtn.hidden = true;
          Object.keys(CATS).forEach(k => {
            state.mapCats.add(k);
            const btn = $(`#filters button[data-k="${k}"]`);
            if (btn) btn.classList.add('on');
          });
        }
        syncMapCategoryLayers();
        return;
      }
      if (focusLayer) {
        focusLayer.clearLayers();
        const showAllBtn = $('#show-all-pins');
        if (showAllBtn) showAllBtn.hidden = true;
      }
      const k = b.dataset.k;
      if (k && CATS[k]) {
        if (b.classList.toggle('on')) state.mapCats.add(k);
        else state.mapCats.delete(k);
      }
      syncMapCategoryLayers();
    };
    setDefaultMapView();
  }
  applyMapTheme(isDarkMap(), false);
  map.closePopup();
  map.invalidateSize({ animate: false });
  const showAllBtn = $('#show-all-pins');
  focusLayer.clearLayers();

  let markerKey = focus || '';
  let focusIdx = -1;
  if (markerKey && !markers[markerKey]) {
    const aliasFocus = markerKey.replace(/^([^:]+):([^:]+)(.*)$/, (_, cat, itemId, rest) => `${cat}:${resolveAliasId(itemId)}${rest}`);
    if (markers[aliasFocus]) markerKey = aliasFocus;
    else {
      const m = aliasFocus.match(/^(.+):(\d+)$/);
      if (m && markers[m[1]]) {
        markerKey = m[1];
        focusIdx = Number(m[2]);
      }
    }
  }

  if (markerKey && markers[markerKey] && markers[markerKey].length) {
    pinsLayer.clearLayers();
    mountedPinSet.clear();
    activeClusters = [];
    Object.keys(CATS).forEach(k => {
      state.mapCats.delete(k);
      const btn = $(`#filters button[data-k="${k}"]`);
      if (btn) btn.classList.remove('on');
    });
    if (showAllBtn) showAllBtn.hidden = false;

    const ms = markers[markerKey];
    ms.forEach(m => focusLayer.addLayer(m));
    const hasValidIdx = focusIdx >= 0 && focusIdx < ms.length;
    const openTarget = hasValidIdx ? ms[focusIdx] : ms[0];

    if (hasValidIdx || ms.length === 1) {
      const targetZoom = hasValidIdx && ms.length > 1 ? 4 : 3;
      const ptPx = map.project(openTarget._baseLatLng || openTarget.getLatLng(), targetZoom);
      const centerLatLng = map.unproject([ptPx.x, ptPx.y - 110], targetZoom);
      map.setView(centerLatLng, targetZoom, { animate: false });
    } else {
      const groupBounds = L.latLngBounds(ms.map(m => m._baseLatLng || m.getLatLng()));
      map.fitBounds(groupBounds, {
        paddingTopLeft: [70, 220],
        paddingBottomRight: [70, 70],
        maxZoom: 3,
        animate: false
      });
    }
    requestAnimationFrame(() => {
      map.invalidateSize({ animate: false });
      openTarget.openPopup();
    });
  } else {
    if (showAllBtn) showAllBtn.hidden = true;
    Object.keys(CATS).forEach(k => {
      state.mapCats.add(k);
      const btn = $(`#filters button[data-k="${k}"]`);
      if (btn) btn.classList.add('on');
    });
    syncMapCategoryLayers();
    const subBtn = $('#toggle-substeps');
    if (subBtn) subBtn.classList.toggle('on', state.subSteps);
    setDefaultMapView();
  }
}
