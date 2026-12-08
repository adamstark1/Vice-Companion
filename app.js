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
const PROF_INIT_SIZE = 3;
const data = {}, layers = {}, markers = {}, overviewMarkers = {};
const state = { letter: '', q: '', limit: PAGE_SIZE, profLimit: PROF_INIT_SIZE, subSteps: false, showFound: loadShowFound(), returnId: '' };
let map, focusLayer, revealObserver;
let fbAuth = null, fbDb = null, currentUser = loadCachedUser(), authMsg = '';
let activeThreadId = '';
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
  bradthestone: 'https://pbs.twimg.com/profile_images/1793891679763562496/n4yvA0oK_200x200.jpg'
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

function sanitizeIds(arr) {
  if (!Array.isArray(arr)) return [];
  const validKnown = data['easter-eggs'] ? new Set(data['easter-eggs'].map(i => i.id)) : null;
  const seen = new Set();
  const out = [];
  for (const x of arr) {
    if (typeof x === 'string' && VALID_ID_RE.test(x) && (!validKnown || validKnown.has(x)) && !seen.has(x)) {
      seen.add(x);
      out.push(x);
      if (out.length >= 2000) break;
    }
  }
  return out;
}

function getEEById(id) {
  const list = data['easter-eggs'];
  return list ? list.find(x => x.id === id) || null : null;
}

function getPointCount(item) {
  return item ? getPoints(item.pos).length : 0;
}

function sanitizeSubFoundRaw(raw) {
  const out = Object.create(null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const hasData = Boolean(data['easter-eggs']);
  let count = 0;
  for (const [id, arr] of Object.entries(raw)) {
    if (count >= 2000) break;
    if (!VALID_ID_RE.test(id) || !Array.isArray(arr)) continue;
    let maxN = 2000;
    if (hasData) {
      const item = getEEById(id);
      const n = getPointCount(item);
      if (!item || n <= 1) continue;
      maxN = n;
    }
    const clean = [...new Set(arr.filter(x => Number.isInteger(x) && x >= 0 && x < maxN))].sort((a, b) => a - b);
    if (clean.length) {
      out[id] = new Set(clean);
      count++;
    }
  }
  return out;
}

function normalizeAllFound() {
  let changed = false;
  const hasData = Boolean(data['easter-eggs']);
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
    const item = getEEById(id);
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

function refreshFoundUI() {
  saveLocalFound();
  if (data['easter-eggs']) {
    renderPosts();
    renderHome();
    updateMapPins();
    renderProfile();
    if (activeThreadId) syncThreadFoundUI(activeThreadId);
  }
}

function toggleFound(id, isChecked) {
  if (!VALID_ID_RE.test(id)) return;
  if (isChecked) {
    foundSet.add(id);
    delete subFoundMap[id];
  } else {
    foundSet.delete(id);
    delete subFoundMap[id];
  }
  refreshFoundUI();
  syncCloudFound();
}

function toggleSubFound(id, idx, isChecked) {
  if (!VALID_ID_RE.test(id) || !Number.isInteger(idx) || idx < 0) return;
  const item = getEEById(id);
  const n = getPointCount(item);
  if (n <= 1) {
    toggleFound(id, isChecked);
    return;
  }
  if (idx >= n) return;
  if (isChecked) {
    if (!foundSet.has(id)) {
      if (!subFoundMap[id]) subFoundMap[id] = new Set();
      subFoundMap[id].add(idx);
      if (subFoundMap[id].size >= n) {
        foundSet.add(id);
        delete subFoundMap[id];
      }
    }
  } else {
    if (foundSet.has(id)) {
      foundSet.delete(id);
      const next = new Set();
      for (let k = 0; k < n; k++) {
        if (k !== idx) next.add(k);
      }
      if (next.size) subFoundMap[id] = next;
    } else if (subFoundMap[id]) {
      subFoundMap[id].delete(idx);
      if (subFoundMap[id].size === 0) delete subFoundMap[id];
    }
  }
  refreshFoundUI();
  syncCloudFound();
}

function initFirebase() {
  if (!isFirebaseConfigured()) return;
  try {
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();
    fbDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    fbAuth.onAuthStateChanged(async user => {
      currentUser = user || null;
      saveCachedUser(currentUser);
      authMsg = '';
      updateNavProfile();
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
  } catch {}
}

async function signInWithGoogle() {
  if (!isFirebaseConfigured() || !fbAuth) {
    authMsg = 'Firebase config is not filled in yet. Add your Firebase project keys to FIREBASE_CONFIG in app.js.';
    renderProfile();
    return;
  }
  try {
    authMsg = '';
    const provider = new firebase.auth.GoogleAuthProvider();
    await fbAuth.signInWithPopup(provider);
  } catch (err) {
    authMsg = err?.message || 'Could not complete Google Sign-In.';
    renderProfile();
  }
}

async function signOutUser() {
  if (!fbAuth) return;
  try {
    saveCachedUser(null);
    await fbAuth.signOut();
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
  fetch(`data/${k}.json?v=${Date.now()}`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(() => { failed.push(k); return []; })
    .then(j => data[k] = k === 'vehicles' ? [] : j)
)).then(() => {
  const normalizedChanged = normalizeAllFound();
  saveLocalFound();
  if (normalizedChanged && currentUser && fbDb) syncCloudFound();
  ['outfits', 'vehicles'].forEach(k => {
    $('#l-' + k).innerHTML = '';
  });
  buildAZ();
  renderPosts();
  renderHome();
  renderProfile();
  if (failed.length) {
    $('#l-easter-eggs').innerHTML = `<p class="empty">Could not load data/${failed.join('.json, data/')}.json. Open the site through a local server (python3 -m http.server) and make sure the data folder sits next to index.html.</p>`;
  }
  route();
});
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  if (e.target.closest('a[href="#/easter-eggs"]:not(.back)')) state.returnId = '';
});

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
  const { handle: h, tweetId } = sourceInfo(i);
  const key = h.toLowerCase();
  if (h && !i.avatar && !AVATARS[key]) resolveAvatar(h, tweetId);
  const primary = i.avatar || AVATARS[key] || (h ? `https://unavatar.io/x/${h}` : '');
  const fallback = h ? `https://unavatar.io/twitter/${h}` : '';
  const by = i.addedBy ? `<span class="added-by">· added by <b class="by">${i.addedBy}</b></span>` : '';
  return `<div class="meta">${avatar(primary, fallback, i.author, key)}<b>${i.author || 'Unknown'}</b>${i.date ? `<span>· ${ago(i.date)}</span>` : ''}${by}</div>`;
};

function post(i, extraClass = '', delay = 0) {
  const isFound = foundSet.has(i.id);
  const cls = ['post', isFound ? 'is-found' : '', extraClass].filter(Boolean).join(' ');
  const style = delay ? ` style="--d:${delay}s"` : '';
  return `<a class="${cls}" href="#/easter-eggs/${i.id}" data-id="${i.id}"${style}>
    <div class="post-main"><h3>${i.title}</h3><p>${i.description || ''}</p>${tags(i)}${meta(i)}</div>
    ${i.image ? `<img src="${i.image}" alt="" loading="lazy">` : ''}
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
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  }
  document.querySelectorAll('#p-home .reveal:not(.in)').forEach(el => revealObserver.observe(el));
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
    showFoundBtn.classList.toggle('on', state.showFound);
    showFoundBtn.setAttribute('aria-checked', state.showFound ? 'true' : 'false');
    showFoundBtn.onclick = () => {
      state.showFound = !state.showFound;
      try { localStorage.setItem(SHOW_FOUND_KEY, state.showFound ? '1' : '0'); } catch {}
      showFoundBtn.classList.toggle('on', state.showFound);
      showFoundBtn.setAttribute('aria-checked', state.showFound ? 'true' : 'false');
      state.limit = PAGE_SIZE;
      renderPosts();
    };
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
    <div class="posts recent-posts">${recentEE.map((i, idx) => post(i, 'reveal', idx * 0.08)).join('')}</div>

    <div class="recent-head reveal" style="--c:${CATS.vehicles.color}">
      <h2>Recently Added Vehicles</h2>
      <a href="#/vehicles">All Vehicles →</a>
    </div>
    <div class="grid">${recentVehicles.length ? recentVehicles.map((i, idx) => card('vehicles', i, 'reveal', idx * 0.08)).join('') : soonCard('vehicles')}</div>

    <div class="recent-head reveal" style="--c:${CATS.outfits.color}">
      <h2>Recently Added Outfits</h2>
      <a href="#/outfits">All Outfits →</a>
    </div>
    <div class="grid">${recentOutfits.length ? recentOutfits.map((i, idx) => card('outfits', i, 'reveal', idx * 0.08)).join('') : soonCard('outfits')}</div>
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
  const pct = totalEE ? Math.round((foundCount / totalEE) * 100) : 0;
  const remaining = Math.max(0, totalEE - foundCount);
  const mappedTotal = allEE.filter(hasPos).length;
  const mappedFound = foundItems.filter(hasPos).length;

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
      <div class="stat-box"><span class="stat-label">Completion Rate</span><span class="stat-num">${pct}%</span></div>
      <div class="stat-box"><span class="stat-label">Remaining to Find</span><span class="stat-num">${remaining}</span></div>
      <div class="stat-box"><span class="stat-label">Mapped Pins Found</span><span class="stat-num">${mappedFound} / ${mappedTotal}</span></div>
    </div>
    <div class="prog-wrap">
      <div class="prog-head"><span>Progress</span><span>${foundCount} / ${totalEE} (${pct}%)</span></div>
      <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="recent-head" style="--c:${FOUND_COLOR}">
      <h2>Found Easter Eggs (${foundCount})</h2>
      <a href="#/easter-eggs">All Easter Eggs →</a>
    </div>
    ${visibleFound.length ? `<div class="posts recent-posts">${visibleFound.map(i => post(i)).join('')}</div>${profBtns}` : '<p class="empty">You have not marked any Easter Eggs as found yet. Open any Easter Egg and check "Mark as Found" to track your progress.</p>'}
  `;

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

function embed(u) {
  const yt = (u || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (yt) {
    return `<div class="embed embed-yt"><iframe src="https://www.youtube.com/embed/${yt[1]}" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  }
  const m = (u || '').match(/(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/);
  if (!m) return '';
  const href = `https://x.com/${m[1]}/status/${m[2]}?ref_src=twsrc%5Etfw`;
  return `<div class="embed"><blockquote class="twitter-video" data-status="hidden" data-theme="dark" data-dnt="true"><a href="${href}">Watch the video on X ↗</a></blockquote></div>`;
}

function loadTweets() {
  if (window.twttr && twttr.widgets) { twttr.widgets.load($('#ee-thread')); return; }
  if (document.getElementById('x-widgets')) return;
  const s = document.createElement('script');
  s.id = 'x-widgets';
  s.async = true;
  s.src = 'https://platform.x.com/widgets.js';
  s.onload = () => twttr.widgets.load($('#ee-thread'));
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

function syncThreadFoundUI(id) {
  if (!id || activeThreadId !== id) return;
  const thread = $('#ee-thread');
  if (!thread || thread.hidden) return;
  const i = getEEById(id);
  if (!i) return;
  const isFound = foundSet.has(id);
  applyFoundToggleVisual(isFound);
  const tBox = $('#thread-tags');
  if (tBox) tBox.innerHTML = tags(i);
  const pts = getPoints(i.pos);
  if (pts.length > 1) {
    const foundPts = getFoundPointCount(i);
    const pct = Math.round((foundPts / pts.length) * 100);
    const box = $('#sub-steps-box');
    if (box) box.classList.toggle('is-done', foundPts >= pts.length);
    const pill = $('#sub-prog-pill');
    if (pill) {
      pill.textContent = `${foundPts} / ${pts.length} Found`;
      pill.className = 'sub-prog' + (foundPts >= pts.length ? ' done' : foundPts > 0 ? ' partial' : '');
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

function buildSubStepsChecklist(i, pts) {
  if (pts.length <= 1) return '';
  const foundPts = getFoundPointCount(i);
  const pct = Math.round((foundPts / pts.length) * 100);
  const isDone = foundPts >= pts.length;
  const progCls = isDone ? ' done' : foundPts > 0 ? ' partial' : '';
  const itemsHtml = pts.map((pt, idx) => {
    const ptFound = isPointFound(i.id, idx);
    const lblText = formatStepLabel(pt, idx);
    const searchVal = `${idx + 1} ${lblText}`.toLowerCase().replace(/"/g, '&quot;');
    return `<div class="sub-step-item${ptFound ? ' is-found' : ''}" data-idx="${idx}" data-search="${searchVal}">
      <label class="sub-check">
        <input type="checkbox" id="sub-cb-${idx}" data-sub-idx="${idx}"${ptFound ? ' checked' : ''}>
        <span class="found-box"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.3 6.2L5 8.9 9.8 3.3"/></svg></span>
      </label>
      <label class="sub-step-lbl" for="sub-cb-${idx}">${lblText}</label>
      <a class="sub-pin-go" href="#/map/easter-eggs:${i.id}:${idx}">Map →</a>
    </div>`;
  }).join('');
  const filterHtml = pts.length > 15
    ? '<input class="sub-filter" id="sub-filter" type="search" placeholder="Filter locations (# or name)..." autocomplete="off">'
    : '';
  return `<details class="sub-steps-box${isDone ? ' is-done' : ''}" id="sub-steps-box"${pts.length <= 15 ? ' open' : ''}>
    <summary class="sub-steps-head">
      <span class="sub-steps-title">Locations</span>
      <span class="sub-steps-meta">
        <span class="sub-prog${progCls}" id="sub-prog-pill">${foundPts} / ${pts.length} Found</span>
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

function showThread(id) {
  const list = data['easter-eggs'];
  if (!list) return false;
  const i = id ? list.find(x => x.id === id) : null;
  $('#ee-list').hidden = !!i;
  $('#ee-thread').hidden = !i;
  if (!i) {
    activeThreadId = '';
    $('#ee-thread').innerHTML = '';
    return restoreEasterEggScroll();
  }
  activeThreadId = i.id;
  state.returnId = i.id;
  const paras = renderBody(i.content, i.description);
  const pts = getPoints(i.pos);
  const isFound = foundSet.has(i.id);
  const mapBtnLabel = pts.length > 1 ? `Show ${pts.length} locations on map` : 'Show on map';
  $('#ee-thread').innerHTML = `<a class="back" href="#/easter-eggs">← All Easter Eggs</a>
    <h2>${i.title}</h2><div id="thread-tags">${tags(i)}</div>${meta(i)}
    ${i.image ? `<img class="hero-img" src="${i.image}" alt="${i.title}">` : ''}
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
    </div>`;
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
  if (/(?:x|twitter)\.com\/[^/]+\/status\/\d+/.test(i.embed || '')) loadTweets();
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
    ${i.image ? `<img src="${i.image}" alt="${i.title}" loading="lazy">` : ''}
    <div><span class="tag">${c.label}</span><h3>${i.title}</h3><p>${i.description || ''}</p>
    ${pts.length ? `<a class="loc" href="#/map/${k}:${i.id}">${locText}</a>` : ''}</div></article>`;
}

function route() {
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
  if (page !== 'easter-eggs') {
    state.returnId = '';
    activeThreadId = '';
  }
  if (page === 'home') initScrollAnimations();
  if (page === 'easter-eggs') handledScroll = showThread(arg);
  if (page === 'profile') {
    state.profLimit = PROF_INIT_SIZE;
    renderProfile();
  }
  if (page === 'map') {
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (data['easter-eggs']) initMap(arg);
  } else if (!handledScroll) scrollTo(0, 0);
}

function setDefaultMapView() {
  map.setView([-500, -2500], 1, { animate: false });
}

function buildPinIcon(k, id, stepNum = 0, idx = -1, totalPts = 1) {
  const isEE = k === 'easter-eggs';
  const fullFound = isEE && foundSet.has(id);
  const ptFound = isEE && (idx >= 0 ? isPointFound(id, idx) : fullFound);
  const isPartial = isEE && idx < 0 && !fullFound && totalPts > 1 && getSubFoundCount(id) > 0;
  const color = ptFound ? FOUND_COLOR : CATS[k].color;
  const cls = ptFound ? 'pin pin-found' : isPartial ? 'pin pin-partial' : 'pin';
  const numBadge = stepNum > 0 ? `<b class="pin-num" style="--c:${color}">${stepNum}</b>` : '';
  return L.divIcon({
    className: cls,
    html: `<i style="background:${color}"></i>${numBadge}`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -11]
  });
}

function buildPinPopup(k, i, pt, idx, totalPts, isOverview = false) {
  const c = CATS[k];
  const link = k === 'easter-eggs' ? `#/${k}/${i.id}` : `#/${k}`;
  const isEE = k === 'easter-eggs';
  const fullFound = isEE && foundSet.has(i.id);
  const ptFound = isEE && isPointFound(i.id, idx);
  const partialCount = isEE && !fullFound && totalPts > 1 ? getFoundPointCount(i) : 0;
  const isOvMulti = isOverview && totalPts > 1;
  const activeFound = isOvMulti ? fullFound : ptFound;
  const accent = activeFound ? FOUND_COLOR : c.color;
  let statusTag = '';
  if (isOvMulti) {
    if (fullFound) statusTag = '<span class="pop-tag pop-tag-found"><i>Found</i></span>';
    else if (partialCount > 0) statusTag = `<span class="pop-tag pop-tag-partial"><i>${partialCount} / ${totalPts} Found</i></span>`;
  } else {
    if (ptFound) statusTag = '<span class="pop-tag pop-tag-found"><i>Found</i></span>';
    else if (partialCount > 0) statusTag = `<span class="pop-tag pop-tag-partial"><i>${partialCount} / ${totalPts} Found</i></span>`;
  }
  const locLabel = totalPts > 1
    ? (isOverview ? `${totalPts} Locations · Start (#1)` : `Location ${idx + 1} / ${totalPts}`)
    : c.label;
  const catTag = `<span class="pop-tag"><i>${locLabel}</i></span>`;
  const stepNote = pt.label ? `<div class="pop-step">${pt.label}</div>` : '';
  let foundBtnHtml = '';
  if (isEE) {
    const btnLabel = isOvMulti
      ? (fullFound ? '✓ Found All' : 'Mark All Found')
      : (ptFound ? '✓ Found' : 'Mark Found');
    const subAttr = !isOvMulti && totalPts > 1 ? ` data-found-idx="${idx}"` : '';
    foundBtnHtml = `<button class="pop-found-btn${activeFound ? ' on' : ''}" type="button" data-found-id="${i.id}"${subAttr}>${btnLabel}</button>`;
  }
  return `<div class="pop-card" style="--c:${accent}">
    <div class="pop-tags">${statusTag}${catTag}</div>
    <h4 class="pop-title">${i.title}</h4>
    ${stepNote}
    ${i.description ? `<p class="pop-desc">${i.description}</p>` : ''}
    <div class="pop-acts">
      <a class="pop-btn" href="${link}">Open ${c.label} →</a>
      ${foundBtnHtml}
    </div>
  </div>`;
}

function updateMarkerVisual(m, icon, popupHtml) {
  const wasOpen = m.isPopupOpen();
  m.setIcon(icon);
  m.setPopupContent(popupHtml);
  if (wasOpen && !m.isPopupOpen()) m.openPopup();
}

function updateMapPins() {
  if (!map || !data['easter-eggs']) return;
  data['easter-eggs'].filter(hasPos).forEach(i => {
    const key = `easter-eggs:${i.id}`;
    const pts = getPoints(i.pos);
    const ov = overviewMarkers[key];
    if (ov && pts[0]) {
      updateMarkerVisual(
        ov,
        buildPinIcon('easter-eggs', i.id, 0, -1, pts.length),
        buildPinPopup('easter-eggs', i, pts[0], 0, pts.length, true)
      );
    }
    const itemMarkers = markers[key];
    if (!itemMarkers) return;
    itemMarkers.forEach((m, idx) => {
      if (!pts[idx]) return;
      updateMarkerVisual(
        m,
        buildPinIcon('easter-eggs', i.id, pts.length > 1 ? idx + 1 : 0, idx, pts.length),
        buildPinPopup('easter-eggs', i, pts[idx], idx, pts.length, false)
      );
    });
  });
}

function createLeonidaTileLayer() {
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
      return L.TileLayer.prototype.createTile.call(this, coords, done);
    }
  });

  const layer = new LeonidaTiles(MAP_TILE_URL, {
    tileSize: 128,
    minZoom: 0,
    maxZoom: 6,
    maxNativeZoom: 5,
    noWrap: true,
    keepBuffer: 2,
    updateWhenZooming: false
  });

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
      tile.src = tries === 2
        ? baseSrc.replace('https://cdn.jsdelivr.net/gh/rolux/gtadb.org@main/', 'https://raw.githubusercontent.com/rolux/gtadb.org/main/')
        : `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}r=${tries + 1}`;
    }, delay);
  });

  return layer;
}

function syncMapCategoryLayers() {
  if (!map) return;
  Object.keys(CATS).forEach(k => {
    if (!layers[k] || !data[k]) return;
    layers[k].clearLayers();
    data[k].filter(hasPos).forEach(i => {
      const key = `${k}:${i.id}`;
      const itemMarkers = markers[key] || [];
      if (state.subSteps && itemMarkers.length > 1) {
        itemMarkers.forEach(m => layers[k].addLayer(m));
      } else if (overviewMarkers[key]) {
        layers[k].addLayer(overviewMarkers[key]);
      }
    });
  });
}

function patchPopupAutoPan() {
  if (!window.L || !L.Popup || L.Popup.prototype._vcPatched) return;
  const origAdjustPan = L.Popup.prototype._adjustPan;
  if (typeof origAdjustPan !== 'function') return;
  L.Popup.prototype._vcPatched = true;
  L.Popup.prototype._adjustPan = function () {
    if (this._map === map && this._container && this.options.autoPan) {
      const m = this._map;
      const bar = $('.bar');
      const barBottom = bar ? Math.max(0, Math.ceil(bar.getBoundingClientRect().bottom)) : 0;
      const marginBottom = parseInt(getComputedStyle(this._container).marginBottom, 10) || 0;
      const popupH = (this._container.offsetHeight || 0) + marginBottom;
      const basePad = 24;

      let rect = m.getContainer().getBoundingClientRect();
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
    createLeonidaTileLayer().addTo(map);
    map.setMaxBounds([[-22000, -22000], [24000, 18000]]);
    focusLayer = L.layerGroup().addTo(map);
    $('#map').addEventListener('click', e => {
      const btn = e.target.closest('.pop-found-btn');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.foundId;
      if (!id) return;
      const nextChecked = !btn.classList.contains('on');
      if (btn.dataset.foundIdx !== undefined) {
        toggleSubFound(id, Number(btn.dataset.foundIdx), nextChecked);
      } else {
        toggleFound(id, nextChecked);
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
      const catMarkers = [];
      data[k].filter(hasPos).forEach(i => {
        const key = `${k}:${i.id}`;
        const pts = getPoints(i.pos);
        const startPt = pts[0];
        const ovMarker = L.marker([startPt.coord[1], startPt.coord[0]], {
          icon: buildPinIcon(k, i.id, 0, -1, pts.length)
        }).bindPopup(buildPinPopup(k, i, startPt, 0, pts.length, true), popupOpts);
        overviewMarkers[key] = ovMarker;
        catMarkers.push(ovMarker);

        const itemMarkers = pts.map((pt, idx) =>
          L.marker([pt.coord[1], pt.coord[0]], {
            icon: buildPinIcon(k, i.id, pts.length > 1 ? idx + 1 : 0, idx, pts.length)
          }).bindPopup(buildPinPopup(k, i, pt, idx, pts.length, false), popupOpts)
        );
        markers[key] = itemMarkers;
      });
      layers[k] = L.layerGroup(catMarkers).addTo(map);
    });
    $('#filters').innerHTML = Object.entries(CATS).map(([k, c]) =>
      `<button class="on" data-k="${k}" style="--c:${c.color}">${c.label}</button>`).join('') +
      `<button id="toggle-substeps" class="${state.subSteps ? 'on' : ''}" style="--c:#a855f7">Sub-steps</button>` +
      `<button class="show-all-pins" id="show-all-pins" hidden>Show all pins</button>`;
    $('#filters').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'show-all-pins') {
        location.hash = '#/map';
        return;
      }
      if (b.id === 'toggle-substeps') {
        state.subSteps = b.classList.toggle('on');
        map.closePopup();
        if (focusLayer && focusLayer.getLayers().length) {
          focusLayer.clearLayers();
          const showAllBtn = $('#show-all-pins');
          if (showAllBtn) showAllBtn.hidden = true;
          Object.keys(CATS).forEach(k => {
            if (!map.hasLayer(layers[k])) map.addLayer(layers[k]);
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
      map[b.classList.toggle('on') ? 'addLayer' : 'removeLayer'](layers[b.dataset.k]);
    };
    setDefaultMapView();
  }
  map.closePopup();
  map.invalidateSize({ animate: false });
  const showAllBtn = $('#show-all-pins');
  focusLayer.clearLayers();

  let markerKey = focus || '';
  let focusIdx = -1;
  if (markerKey && !markers[markerKey]) {
    const m = markerKey.match(/^(.+):(\d+)$/);
    if (m && markers[m[1]]) {
      markerKey = m[1];
      focusIdx = Number(m[2]);
    }
  }

  if (markerKey && markers[markerKey] && markers[markerKey].length) {
    Object.keys(CATS).forEach(k => {
      if (map.hasLayer(layers[k])) map.removeLayer(layers[k]);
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
      const ptPx = map.project(openTarget.getLatLng(), targetZoom);
      const centerLatLng = map.unproject([ptPx.x, ptPx.y - 110], targetZoom);
      map.setView(centerLatLng, targetZoom, { animate: false });
    } else {
      const groupBounds = L.latLngBounds(ms.map(m => m.getLatLng()));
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
      if (!map.hasLayer(layers[k])) map.addLayer(layers[k]);
      const btn = $(`#filters button[data-k="${k}"]`);
      if (btn) btn.classList.add('on');
    });
    syncMapCategoryLayers();
    const subBtn = $('#toggle-substeps');
    if (subBtn) subBtn.classList.toggle('on', state.subSteps);
    setDefaultMapView();
  }
}
