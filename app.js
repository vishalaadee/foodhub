(() => {
'use strict';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const arr = v => Array.isArray(v) ? v : [];
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const now = () => Date.now();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const newId = p => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const hashStr = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const plural = (n, one, many) => n === 1 ? one : (many || one + 's');
const fmtNum = n => { n = Math.round(num(n)); if (n < 1000) return String(n); const k = n / 1000; return (k >= 10 ? Math.round(k) : Math.round(k * 10) / 10) + 'k'; };
const inr = n => '₹' + Math.round(num(n)).toLocaleString('en-IN');
const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max) : '';
const clean = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
const clampInt = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const RID = /^[A-Za-z0-9-]{3,40}$/;
const validAsset = id => typeof id === 'string' && /^[A-Za-z0-9_-]{8,80}$/.test(id) ? id : null;
const DAY = 86400000;
function ago(ts) {
  const s = Math.max(0, (now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 7 * 86400) return Math.floor(s / 86400) + 'd ago';
  return new Date(ts).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'});
}
const fmtClock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 2.8 2.9 5.9 6.4.9-4.6 4.5 1.1 6.4L12 17.5l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9z"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  crown: '<path d="m2 7 4 10h12l4-10-6 4-4-7-4 7z"/><path d="M6 21h12"/>',
  pot: '<path d="M3 11h18M19 11v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7M8 7.5c0-1.5 1-2 1-3.5M12 7.5c0-1.5 1-2 1-3.5M16 7.5c0-1.5 1-2 1-3.5"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
};
const ic = (name, size = 20, filled = false) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ---------- product rules ---------- */
const CATS = ['Breakfast', 'Main course', 'Rice & biryani', 'Street food', 'Snacks', 'Sweets', 'Drinks'];
const DIETS = {veg: 'Veg', egg: 'Egg', nonveg: 'Non-veg'};
const LEVELS_COOK = ['Easy', 'Medium', 'Hard'];
const UNITS = ['', 'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'pinch', 'inch', 'cloves', 'to taste'];
const LEVELS = [{n: 'Naya Cook', min: 0}, {n: 'Home Chef', min: 100}, {n: 'Rasoi Star', min: 300}, {n: 'Ustaad', min: 750}, {n: 'Legend', min: 1500}];
const PTS = {post: 20, likeIn: 2, commentIn: 3, madeIn: 10, orderIn: 15, follower: 5, madeOut: 5, commentOut: 1};
const EARN = [
  ['Post a recipe', PTS.post],
  ['Someone likes your recipe', PTS.likeIn],
  ['Someone comments on your recipe', PTS.commentIn],
  ['Someone cooks it and taps “I made this”', PTS.madeIn],
  ['You accept an order for your dish or kit', PTS.orderIn],
  ['Someone follows your kitchen', PTS.follower],
  ['You cook someone else’s recipe', PTS.madeOut],
  ['You comment on a recipe (once per recipe)', PTS.commentOut]
];
const BOOST = {cost: 50, hours: 24};
const STATUSES = ['accepted', 'declined', 'ready', 'done'];
const STATUS_LABEL = {sent: 'Waiting for the cook', accepted: 'Accepted', ready: 'Ready', done: 'Delivered', declined: 'Declined', demo: 'Sample kitchen · demo'};
const PAL = [
  {name: 'Haldi', bg: '#E3A008', fg: '#2A1B00', pc: 'rgba(42,27,0,.16)'},
  {name: 'Mirchi', bg: '#B8321B', fg: '#FFF2E4', pc: 'rgba(255,242,228,.18)'},
  {name: 'Curry leaf', bg: '#2C6A3E', fg: '#EEF6E8', pc: 'rgba(238,246,232,.16)'},
  {name: 'Neel', bg: '#233F78', fg: '#EEF2FB', pc: 'rgba(238,242,251,.16)'},
  {name: 'Kesar', bg: '#DD6420', fg: '#221000', pc: 'rgba(34,16,0,.15)'},
  {name: 'Jamun', bg: '#57284F', fg: '#FBEFF8', pc: 'rgba(251,239,248,.15)'},
  {name: 'Imli', bg: '#6A3D24', fg: '#F8ECDD', pc: 'rgba(248,236,221,.15)'},
  {name: 'Pista', bg: '#9CB257', fg: '#1C230B', pc: 'rgba(28,35,11,.15)'}
];
const PATS = ['dots', 'gingham', 'jaali', 'stripes', 'sun'];
const PAT_NAMES = ['Dots', 'Gingham', 'Jaali', 'Stripes', 'Sunburst'];
const FILTERS = [{k: 'veg', label: 'Veg only'}, {k: 'quick', label: '30 min or less'}, {k: 'easy', label: 'Easy'}, {k: 'order', label: 'Can order'}];
const TAB_DEF = [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['post', 'Post', 'plus'], ['rewards', 'Tadka', 'flame'], ['me', 'Me', 'user']];
const TABS = TAB_DEF.map(t => t[0]);
const ME_TABS = [['recipes', 'My recipes'], ['orders', 'Orders'], ['activity', 'Activity'], ['saved', 'Saved'], ['cooked', 'Cooked']];

/* ---------- site settings (config.js) ---------- */
const CFG = window.FOODHUB_CONFIG || {};
const FB_VER = '12.18.0';
const ADMIN_UIDS = arr(CFG.adminUids).filter(x => typeof x === 'string' && x && !/paste|your/i.test(x));
const SHOW_SAMPLES = CFG.showSamples !== false;
function configured() {
  const f = CFG.firebase || {};
  const ok = v => typeof v === 'string' && v.trim() && !/paste|your_|xxxx/i.test(v);
  return ok(f.apiKey) && ok(f.projectId) && ok(f.authDomain) && ok(f.appId);
}

/* ---------- words: Hinglish-aware matching ---------- */
const SYN_MULTI = [['hari mirch', 'green chilli'], ['shimla mirch', 'capsicum'], ['kali mirch', 'black pepper'], ['chai patti', 'tea leaf'], ['lal mirch', 'red chilli']];
const SYN_ONE = new Map([['pyaaz', 'onion'], ['pyaz', 'onion'], ['kanda', 'onion'], ['tamatar', 'tomato'], ['aloo', 'potato'], ['alu', 'potato'], ['batata', 'potato'], ['adrak', 'ginger'], ['lehsun', 'garlic'], ['lahsun', 'garlic'], ['lasun', 'garlic'], ['dahi', 'curd'], ['yogurt', 'curd'], ['yoghurt', 'curd'], ['doodh', 'milk'], ['chawal', 'rice'], ['anda', 'egg'], ['ande', 'egg'], ['haldi', 'turmeric'], ['jeera', 'cumin'], ['jira', 'cumin'], ['rai', 'mustard'], ['sarson', 'mustard'], ['mirchi', 'chilli'], ['mirch', 'chilli'], ['chili', 'chilli'], ['dhaniya', 'coriander'], ['dhania', 'coriander'], ['pudina', 'mint'], ['makhan', 'butter'], ['makkhan', 'butter'], ['malai', 'cream'], ['cheeni', 'sugar'], ['chini', 'sugar'], ['namak', 'salt'], ['kaju', 'cashew'], ['matar', 'pea'], ['gobhi', 'cauliflower'], ['gobi', 'cauliflower'], ['nimbu', 'lemon'], ['gur', 'jaggery'], ['gud', 'jaggery'], ['elaichi', 'cardamom'], ['laung', 'clove'], ['dalchini', 'cinnamon'], ['saunf', 'fennel'], ['murgh', 'chicken'], ['murg', 'chicken'], ['murgi', 'chicken'], ['biriyani', 'biryani'], ['briyani', 'biryani'], ['pohe', 'poha'], ['panner', 'paneer']]);
const DESC = new Set(['fresh', 'chopped', 'finely', 'thinly', 'sliced', 'boiled', 'hard', 'medium', 'large', 'small', 'thick', 'grated', 'crushed', 'soaked', 'ripe', 'whole', 'halved', 'cubed', 'slit', 'roughly', 'dry', 'dried', 'raw', 'plus', 'more', 'for', 'the', 'of', 'or', 'a', 'approximately', 'made', 'into', 'some', 'few']);
const STOP = new Set(['how', 'to', 'make', 'recipe', 'recipes', 'kaise', 'banaye', 'banate', 'banaen', 'banaye', 'bnaye', 'hai', 'ki', 'ka', 'ke', 'the', 'a', 'an', 'with', 'best', 'way', 'ways', 'easy', 'simple', 'quick', 'ghar', 'par', 'pe', 'me', 'mein', 'and', 'aur']);
const STAPLES = ['salt', 'water', 'sugar', 'oil', 'turmeric', 'red chilli powder', 'kashmiri red chilli powder', 'cumin seed', 'mustard seed', 'hing', 'garam masala', 'ghee'];
const GENERIC = new Set(['powder', 'seed', 'leaf', 'paste', 'green', 'red', 'masala', 'flour', 'sauce', 'spice', 'water']);
const normText = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function sing(w) {
  if (w.length <= 3) return w;
  if (w === 'leaves') return 'leaf';
  if (w === 'halves') return 'half';
  if (/oes$/.test(w)) return w.slice(0, -2);
  if (/ies$/.test(w)) return w.slice(0, -3) + 'i';
  if (/(ss|us|is)$/.test(w)) return w;
  if (/s$/.test(w)) return w.slice(0, -1);
  return w;
}
function applySyn(words) {
  let s = ' ' + words.join(' ') + ' ';
  for (const [a, b] of SYN_MULTI) s = s.split(' ' + a + ' ').join(' ' + b + ' ');
  return s.trim().split(' ').filter(Boolean).map(w => SYN_ONE.get(w) || w);
}
const normPhrase = s => applySyn(normText(s).split(' ').filter(Boolean).map(sing)).join(' ');
const normIng = s => applySyn(normText(s).split(' ').filter(w => w && !DESC.has(w)).map(sing)).join(' ');
const STAPLE_KEYS = STAPLES.map(normIng);
function ingKeys(name) {
  let s = String(name || '').toLowerCase();
  const parens = [];
  s = s.replace(/\(([^)]*)\)/g, (_, p) => { parens.push(p); return ' '; });
  const keys = [normIng(s.split(',')[0])];
  for (const p of parens) for (const part of p.split(/,|\bor\b|\band\b/)) {
    const k = normIng(part);
    if (k && k.split(' ').length <= 3 && !/\d/.test(k)) keys.push(k);
  }
  return keys.filter((k, i, a) => k && a.indexOf(k) === i);
}
function termMatch(key, term) {
  if (!key || !term) return false;
  if (key === term) return true;
  const k = ' ' + key + ' ', t = ' ' + term + ' ';
  return k.includes(t) || t.includes(k);
}
const dishKey = d => normPhrase(d);
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v); if (v < low) low = v;
    }
    if (low > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
function tokMatch(q, t) {
  if (t === q) return 1;
  if (q.length >= 2 && t.startsWith(q)) return 0.8;
  const max = q.length >= 7 ? 2 : q.length >= 4 ? 1 : 0;
  return max && lev(q, t, max) <= max ? 0.6 : 0;
}

/* ---------- quantities ---------- */
function fmtQty(q, u) {
  if (!(q > 0)) return '';
  let s;
  if (u === 'g' || u === 'ml') s = String(q < 20 ? Math.round(q) : q < 100 ? Math.round(q / 5) * 5 : Math.round(q / 10) * 10);
  else if (u === 'kg' || u === 'l') s = String(Math.round(q * 100) / 100);
  else {
    const step = (u === '' || u === 'cloves' || u === 'pinch' || u === 'inch') ? 0.5 : 0.25;
    let v = Math.round(q / step) * step; if (v === 0) v = step;
    const whole = Math.floor(v), frac = v - whole;
    s = (whole ? String(whole) : '') + (frac === 0.25 ? '¼' : frac === 0.5 ? '½' : frac === 0.75 ? '¾' : '');
  }
  const many = q > 1;
  const unit = u === '' || u === 'to taste' ? '' : u === 'pinch' ? (many ? 'pinches' : 'pinch') : u === 'cup' ? (many ? 'cups' : 'cup') : u === 'cloves' ? (many ? 'cloves' : 'clove') : u;
  return unit ? s + ' ' + unit : s;
}
function ingLine(x, f) {
  if (x.u === 'to taste' || !(x.q > 0)) return {qty: '', name: x.n + (x.u === 'to taste' ? ', to taste' : '')};
  return {qty: fmtQty(x.q * f, x.u), name: x.n};
}
function parseQty(v) {
  const s = String(v == null ? '' : v).trim().replace(',', '.');
  if (!s) return null;
  const map = {'¼': 0.25, '½': 0.5, '¾': 0.75};
  let m = s.match(/^(\d+)?\s*([¼½¾])$/);
  if (m) return (m[1] ? +m[1] : 0) + map[m[2]];
  m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m && +m[3]) return +m[1] + m[2] / m[3];
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m && +m[2]) return m[1] / m[2];
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 100000) : null;
}

/* ---------- state ---------- */
function newDraft() {
  return {dish: '', title: '', cat: 'Main course', level: 'Easy', diet: 'veg', mins: '30', serves: '2', cost: '',
    ing: [{q: '', u: '', n: ''}, {q: '', u: '', n: ''}, {q: '', u: '', n: ''}], steps: ['', ''], tip: '', aka: '',
    sellOn: false, sell: {price: '', per: 'plate', area: '', note: ''}, kitOn: false, kit: {price: '', has: ''},
    photo: null, photoBlob: null, photoPreview: '', cover: {p: Math.floor(Math.random() * PAL.length), t: Math.floor(Math.random() * PATS.length)}, kitchen: '', city: ''};
}
const S = {
  tab: 'home', open: null, status: 'init', slow: false,
  db: null, me: null, meInfo: null, isOwner: false, readOnly: true, authReady: false, profileSynced: false, dbErr: '', loadErr: '',
  loaded: {}, def: {}, starters: [], members: {}, kitchens: {}, saves: [], ordersIn: [], ordersOut: [], demoOrders: [],
  heroQ: '', q: '', mode: 'dish', filters: {}, compare: null, have: [], haveIn: '', assumeStaples: true,
  feedCat: 'All', feedSort: 'popular', serves: {}, checked: {}, cdraft: {},
  draft: newDraft(), editing: null, formErr: '', busy: false, pf: null, meTab: 'recipes', lbTab: 'week',
  modal: null, cook: null, timer: null, welcomeOff: false
};
try { S.welcomeOff = localStorage.getItem('fh-welcome-off') === '1'; } catch (e) { /* storage unavailable */ }
let dataVersion = 0, D = null, derivedAt = -1;
const exists = {members: false, kitchens: false};
const serverMine = {members: null, kitchens: null};
const pending = {members: 0, kitchens: 0, saves: 0};
const Q = {members: Promise.resolve(), kitchens: Promise.resolve(), saves: Promise.resolve()};

/* ---------- sanitising shared data (it comes from other people) ---------- */
function offerOf(v, kind) {
  if (!v || typeof v !== 'object') return null;
  const price = clampInt(v.price, 0, 100000, 0);
  if (!price) return null;
  return kind === 'sell' ? {price, per: str(v.per, 40), area: str(v.area, 60), note: str(v.note, 80)} : {price, has: str(v.has, 100)};
}
function sanRecipe(x, sample) {
  if (!x || typeof x !== 'object' || !RID.test(x.id || '')) return null;
  const dish = str(x.dish, 60).trim();
  if (!dish) return null;
  const ing = arr(x.ing).slice(0, 40).map(i => i && typeof i === 'object' ? {q: Number.isFinite(i.q) && i.q > 0 ? Math.min(i.q, 100000) : null, u: UNITS.includes(i.u) ? i.u : '', n: str(i.n, 80).trim()} : null).filter(i => i && i.n);
  const o = {
    id: x.id, dish, title: str(x.title, 80).trim() || 'Home style',
    cat: CATS.includes(x.cat) ? x.cat : 'Main course', diet: DIETS[x.diet] ? x.diet : 'veg', level: LEVELS_COOK.includes(x.level) ? x.level : 'Easy',
    mins: clampInt(x.mins, 1, 1440, 30), serves: clampInt(x.serves, 1, 50, 2), cost: clampInt(x.cost, 0, 100000, 0),
    aka: arr(x.aka).slice(0, 8).map(a => str(a, 30).trim()).filter(Boolean),
    ing, steps: arr(x.steps).slice(0, 25).map(s => str(s, 600).trim()).filter(Boolean), tip: str(x.tip, 300).trim(),
    photo: validAsset(x.photo), cover: x.cover && typeof x.cover === 'object' ? {p: clampInt(x.cover.p, 0, PAL.length - 1, 0), t: clampInt(x.cover.t, 0, PATS.length - 1, 0)} : null,
    sell: offerOf(x.sell, 'sell'), kit: offerOf(x.kit, 'kit'), at: num(x.at), edited: num(x.edited) || 0
  };
  if (sample) {
    const b = x.base && typeof x.base === 'object' ? x.base : {};
    o.sample = true; o.kitchen = str(x.kitchen, 40).trim() || 'Sample kitchen'; o.city = str(x.city, 40).trim();
    o.base = {likes: clampInt(b.likes, 0, 1e6, 0), made: clampInt(b.made, 0, 1e6, 0), stars: Math.min(5, Math.max(0, num(b.stars)))};
  }
  for (const i of o.ing) {
    i.ks = ingKeys(i.n); i.k = i.ks[0] || '';
    i.staple = i.ks.some(k => STAPLE_KEYS.some(s => termMatch(k, s)));
    i.dw = (i.k.split(' ').find(w => w.length >= 4 && !GENERIC.has(w))) || '';
  }
  return o;
}
function storeRecipe(r) {
  const o = {id: r.id, dish: r.dish, title: r.title, cat: r.cat, diet: r.diet, level: r.level, mins: r.mins, serves: r.serves, cost: r.cost,
    aka: r.aka || [], ing: r.ing.map(i => ({q: i.q, u: i.u, n: i.n})), steps: r.steps, tip: r.tip || '', photo: r.photo || null,
    cover: r.cover || null, sell: r.sell || null, kit: r.kit || null, at: r.at || now()};
  if (r.edited) o.edited = r.edited;
  return o;
}
function sanMember(x) {
  x = x && typeof x === 'object' ? x : {};
  return {
    role: x.role === 'cook' || x.role === 'foodie' ? x.role : '', kitchen: str(x.kitchen, 40).trim(), city: str(x.city, 40).trim(), bio: str(x.bio, 160).trim(),
    likes: arr(x.likes).filter(l => l && RID.test(l.r || '')).map(l => ({r: l.r, at: num(l.at)})),
    comments: arr(x.comments).filter(c => c && RID.test(c.r || '') && typeof c.t === 'string').map(c => ({id: str(c.id, 40), r: c.r, t: str(c.t, 500), at: num(c.at)})),
    made: arr(x.made).filter(m => m && RID.test(m.r || '')).map(m => ({r: m.r, s: clampInt(m.s, 1, 5, 5), n: str(m.n, 200), at: num(m.at)})),
    follows: arr(x.follows).filter(f => f && typeof f.u === 'string' && f.u).map(f => ({u: str(f.u, 200), at: num(f.at)})),
    boosts: arr(x.boosts).filter(b => b && RID.test(b.r || '')).map(b => ({r: b.r, at: num(b.at), until: num(b.until)})),
    sales: arr(x.sales).filter(s => s && RID.test(s.o || '')).map(s => ({o: s.o, at: num(s.at)})),
    name: str(x.name, 60).trim(), photo: safePhotoUrl(x.photo)
  };
}
function safePhotoUrl(u) { return typeof u === 'string' && /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\/[^\s"'<>]{1,600}$/i.test(u) ? u : ''; }
function sanOrder(id, x) {
  if (!x || typeof x !== 'object' || !RID.test(x.r || '') || !RID.test(id || '')) return null;
  return {id, buyer: str(x.buyer, 128), seller: str(x.seller, 128), r: x.r, dish: str(x.dish, 60), title: str(x.title, 80), kind: x.kind === 'kit' ? 'kit' : 'dish',
    qty: clampInt(x.qty, 1, 50, 1), price: clampInt(x.price, 0, 100000, 0), when: str(x.when, 60), note: str(x.note, 300), at: num(x.at),
    status: STATUSES.includes(x.status) ? x.status : 'sent', statusAt: num(x.statusAt)};
}
const sanKitchen = x => ({recipes: arr(x && x.recipes).slice(0, 200).map(r => sanRecipe(r, false)).filter(Boolean)});
const myMember = () => (S.me && S.members[S.me]) || sanMember({});
const myKitchen = () => (S.me && S.kitchens[S.me]) || {recipes: []};

/* ---------- people ---------- */
const personName = uid => (S.members[uid] && S.members[uid].name) || (uid && uid === S.me && S.meInfo ? S.meInfo.name : '') || '';
const displayName = uid => (S.members[uid] && S.members[uid].kitchen) || personName(uid) || (uid === S.me ? 'You' : 'A FoodHub cook');
const kitchenName = r => r.sample ? r.kitchen : displayName(r.owner);
const BAD_AV = new Set();
function initialAv(name, size, h) {
  const p = PAL[h % PAL.length];
  return `<span class="av" style="width:${size}px;height:${size}px;background:${p.bg};color:${p.fg};font-size:${Math.round(size * 0.44)}px" aria-hidden="true">${esc((String(name || '?').trim().charAt(0) || '?').toUpperCase())}</span>`;
}
function avatar(uid, size) {
  const url = (S.members[uid] && S.members[uid].photo) || (uid && uid === S.me && S.meInfo ? safePhotoUrl(S.meInfo.photo) : '');
  if (url && !BAD_AV.has(url)) return `<img class="av" src="${esc(url)}" width="${size}" height="${size}" style="width:${size}px;height:${size}px" alt="" referrerpolicy="no-referrer" data-av="${esc(uid)}">`;
  return initialAv(displayName(uid), size, hashStr(uid || ''));
}

/* ---------- derived data ---------- */
function derive() {
  if (D && derivedAt === dataVersion) return D;
  const t = now();
  const raw = [];
  for (const s of S.starters) raw.push({...s, owner: null});
  for (const [uid, k] of Object.entries(S.kitchens)) {
    const m = S.members[uid];
    for (const r of k.recipes) raw.push({...r, owner: uid, city: (m && m.city) || ''});
  }
  const byId = new Map(), all = [];
  for (const r of raw) if (!byId.has(r.id)) { byId.set(r.id, r); all.push(r); }
  const L = new Map(), C = new Map(), M = new Map(), followers = new Map();
  const push = (map, k, v) => { const a = map.get(k); if (a) a.push(v); else map.set(k, [v]); };
  for (const [uid, m] of Object.entries(S.members)) {
    const seenL = new Set(), seenM = new Set();
    for (const l of m.likes) if (byId.has(l.r) && !seenL.has(l.r)) { seenL.add(l.r); push(L, l.r, {u: uid, at: l.at}); }
    for (const c of m.comments) if (byId.has(c.r)) push(C, c.r, {u: uid, id: c.id, t: c.t, at: c.at});
    for (const x of m.made) if (byId.has(x.r) && !seenM.has(x.r)) { seenM.add(x.r); push(M, x.r, {u: uid, s: x.s, n: x.n, at: x.at}); }
    const seenF = new Set();
    for (const f of m.follows) if (f.u !== uid && !seenF.has(f.u)) { seenF.add(f.u); push(followers, f.u, {u: uid, at: f.at}); }
  }
  for (const r of all) {
    const b = r.base || {likes: 0, made: 0, stars: 0};
    const Lr = L.get(r.id) || [], Cr = C.get(r.id) || [], Mr = M.get(r.id) || [];
    const rated = b.made + Mr.length;
    const stars = rated ? (b.stars * b.made + Mr.reduce((a, x) => a + x.s, 0)) / rated : 0;
    r.st = {likes: b.likes + Lr.length, comments: Cr.length, made: b.made + Mr.length, stars, rated, L: Lr, C: Cr, M: Mr};
    r.score = r.st.likes + 2 * r.st.comments + 5 * r.st.made + (rated >= 3 ? Math.round((stars - 3) * 20) : 0);
    r.wins = [];
    const kn = r.sample ? r.kitchen : ((S.members[r.owner] && S.members[r.owner].kitchen) || '');
    r.ix = {dish: normPhrase(r.dish).split(' '), aka: normPhrase(r.aka.join(' ')).split(' ').filter(Boolean), title: normPhrase(r.title).split(' '),
      cat: normPhrase(r.cat).split(' '), kitchen: normPhrase(kn).split(' ').filter(Boolean), ing: [...new Set(r.ing.flatMap(i => i.ks.join(' ').split(' ')))].filter(Boolean)};
    r.dk = dishKey(r.dish);
  }
  const groups = new Map();
  for (const r of all) { let g = groups.get(r.dk); if (!g) { g = {key: r.dk, dish: r.dish, items: []}; groups.set(r.dk, g); } g.items.push(r); }
  for (const g of groups.values()) {
    g.items.sort((a, b) => b.score - a.score || (a.at || 0) - (b.at || 0));
    g.items.forEach((r, i) => { r.rank = i + 1; r.ways = g.items.length; });
    g.score = g.items.reduce((a, r) => a + r.score, 0);
    g.dish = g.items[0].dish;
    if (g.items.length > 1) {
      const win = (label, val, better, ok = () => true) => {
        const c = g.items.filter(ok); if (c.length < 2) return;
        const best = c.reduce((a, r) => better(val(r), val(a)) ? r : a, c[0]);
        if (c.filter(r => val(r) === val(best)).length === 1) best.wins.push(label);
      };
      win('Most made', r => r.st.made, (x, y) => x > y, r => r.st.made > 0);
      win('Top rated', r => Math.round(r.st.stars * 10), (x, y) => x > y, r => r.st.rated >= 3);
      win('Quickest', r => r.mins, (x, y) => x < y);
      win('Most loved', r => r.st.likes, (x, y) => x > y, r => r.st.likes > 0);
      win('Cheapest', r => Math.round(r.cost / r.serves), (x, y) => x < y, r => r.cost > 0);
    }
  }
  const boosts = [];
  for (const [uid, m] of Object.entries(S.members)) for (const b of m.boosts) { const r = byId.get(b.r); if (r && r.owner === uid && b.until > t && !boosts.some(x => x.r === b.r)) boosts.push({...b, u: uid}); }
  D = {all, byId, groups, followers, boosts};
  derivedAt = dataVersion;
  return D;
}
const statusOf = o => o.demo ? 'demo' : (STATUSES.includes(o.status) ? o.status : 'sent');
function pointsFor(uid, since = 0) {
  const d = derive();
  const p = {post: 0, likeIn: 0, commentIn: 0, madeIn: 0, orderIn: 0, follower: 0, madeOut: 0, commentOut: 0};
  for (const r of d.all) {
    if (r.owner !== uid) continue;
    if ((r.at || 0) >= since) p.post += PTS.post;
    for (const l of r.st.L) if (l.u !== uid && l.at >= since) p.likeIn += PTS.likeIn;
    for (const c of r.st.C) if (c.u !== uid && c.at >= since) p.commentIn += PTS.commentIn;
    for (const m of r.st.M) if (m.u !== uid && m.at >= since) p.madeIn += PTS.madeIn;
  }
  for (const f of (d.followers.get(uid) || [])) if (f.at >= since) p.follower += PTS.follower;
  const m = S.members[uid];
  if (m) {
    const seenM = new Set();
    for (const x of m.made) { const r = d.byId.get(x.r); if (r && r.owner !== uid && !seenM.has(x.r)) { seenM.add(x.r); if (x.at >= since) p.madeOut += PTS.madeOut; } }
    const seenC = new Set();
    for (const c of m.comments) { const r = d.byId.get(c.r); if (r && r.owner !== uid && !seenC.has(c.r)) { seenC.add(c.r); if (c.at >= since) p.commentOut += PTS.commentOut; } }
    const seenS = new Set();
    for (const s of m.sales) if (!seenS.has(s.o)) { seenS.add(s.o); if (s.at >= since) p.orderIn += PTS.orderIn; }
  }
  const total = Object.values(p).reduce((a, b) => a + b, 0);
  const spent = since ? 0 : (m ? m.boosts.length * BOOST.cost : 0);
  return {total, spent, balance: Math.max(0, total - spent), p};
}
function levelOf(total) {
  let i = 0;
  for (let j = 0; j < LEVELS.length; j++) if (total >= LEVELS[j].min) i = j;
  const cur = LEVELS[i], next = LEVELS[i + 1] || null;
  const pct = next ? Math.round((total - cur.min) / (next.min - cur.min) * 100) : 100;
  return {cur, next, pct};
}
const isLiked = id => myMember().likes.some(l => l.r === id);
const isFollowing = uid => myMember().follows.some(f => f.u === uid);
const myMadeOf = id => myMember().made.find(m => m.r === id);

/* ---------- search ---------- */
function searchScore(r, toks, qn) {
  const W = {dish: 6, aka: 5, title: 3, cat: 2, kitchen: 2, ing: 1};
  let total = 0;
  for (const q of toks) {
    let best = 0;
    for (const f in W) for (const t of r.ix[f]) { const m = tokMatch(q, t) * W[f]; if (m > best) best = m; }
    if (!best) return 0;
    total += best;
  }
  if ((' ' + r.ix.dish.join(' ') + ' ').includes(' ' + qn + ' ')) total += 10;
  return total;
}
const passFilters = r => (!S.filters.veg || r.diet === 'veg') && (!S.filters.quick || r.mins <= 30) && (!S.filters.easy || r.level === 'Easy') && (!S.filters.order || r.sell || r.kit);

/* ---------- building blocks ---------- */
const dietMark = d => `<span class="diet ${DIETS[d] ? d : 'veg'}" role="img" aria-label="${DIETS[d] || 'Veg'}"></span>`;
function coverOf(r) {
  const h = hashStr(r.id || r.dish || 'x');
  const c = r.cover;
  return {p: PAL[c && PAL[c.p] ? c.p : h % PAL.length], t: PATS[c && PATS[c.t] ? c.t : (h >>> 7) % PATS.length]};
}
function cover(r, size) {
  const {p, t} = coverOf(r);
  const style = `--bg-c:${p.bg};--fg-c:${p.fg};--pc:${p.pc}`;
  const src = r.preview ? '' : photoSrc(r.photo);
  const photo = !!src;
  const img = src ? `<img src="${esc(src)}" alt="${esc(r.dish)}: ${esc(r.title)}" loading="lazy" data-fb="1">` : '';
  if (size === 'thumb') return `<div class="cover thumb pat-${t}" style="${style}"><span class="thumb-l">${esc((r.dish || '?').trim().charAt(0).toUpperCase())}</span>${img}</div>`;
  const sticker = r.sell ? `<span class="sticker" aria-label="Order for ${inr(r.sell.price)}">Order<b>${inr(r.sell.price)}</b></span>` : '';
  return `<div class="cover ${size} pat-${t}${photo ? ' photo' : ''}" style="${style}">${img}<div class="cover-frame" aria-hidden="${photo ? 'true' : 'false'}"><span class="cover-kicker">${esc(kitchenName(r))}</span><span class="cover-dish">${esc(r.dish)}</span><span class="cover-sub">${esc(r.title)}</span></div>${sticker}</div>`;
}
function card(r, o = {}) {
  const liked = isLiked(r.id);
  return `<article class="rcard" role="button" tabindex="0" data-act="open" data-id="${esc(r.id)}" aria-label="${esc(r.dish)}, ${esc(r.title)}">
    ${cover(r, 'card')}
    <div class="rcard-body">
      ${r.rank === 1 && r.ways > 1 ? `<span class="best-tag">${ic('crown', 12)} Best way</span>` : ''}
      <div class="rcard-dish">${dietMark(r.diet)}<span>${esc(r.dish)}</span></div>
      <div class="rcard-title">${esc(r.title)}</div>
      <div class="rcard-by">${esc(kitchenName(r))}${r.sample && !r.preview ? ' <span class="tag">Sample</span>' : ''}${o.promo ? ' <span class="tag tag-promo">Promoted</span>' : ''}${o.fresh ? ' <span class="tag">New</span>' : ''}</div>
      <div class="rcard-meta">${ic('clock', 13)}<span>${r.mins} min</span><span aria-hidden="true">·</span><span>${esc(r.level)}</span></div>
      <div class="rcard-eng">
        <button class="eng${liked ? ' on' : ''}" data-act="like" data-id="${esc(r.id)}" aria-pressed="${liked}" aria-label="Like, ${r.st.likes} likes">${ic('heart', 16, liked)}<span>${fmtNum(r.st.likes)}</span></button>
        <span class="eng" title="People who made it">${ic('pot', 16)}<span>${fmtNum(r.st.made)}</span><span class="sr"> made it</span></span>
        ${r.st.rated ? `<span class="eng">${ic('star', 14, true)}<span>${r.st.stars.toFixed(1)}</span></span>` : ''}
      </div>
    </div>
  </article>`;
}
const emptyBox = (h, p, btn = '') => `<div class="empty"><h3>${h}</h3><p>${p}</p>${btn}</div>`;
const skeletonGrid = () => `<div class="grid" aria-busy="true" aria-label="Loading recipes">${'<div class="rcard"><div class="skel" style="aspect-ratio:4/3;border-radius:0"></div><div class="rcard-body"><div class="skel" style="height:12px;width:60%"></div><div class="skel" style="height:15px;width:85%;margin-top:6px"></div><div class="skel" style="height:12px;width:45%;margin-top:6px"></div></div></div>'.repeat(4)}</div>`;
function withTimers(text) {
  return text.replace(/(\d+(?:\.\d+)?)(?:\s*(?:–|-|to)\s*(\d+))?\s*(minutes?|mins?|hours?|hrs?)\b/gi, (m, a, b, unit) => {
    const secs = Math.round(parseFloat(a) * (/^h/i.test(unit) ? 3600 : 60));
    if (!secs || secs > 6 * 3600) return m;
    return `<button type="button" class="tchip" data-act="timer" data-s="${secs}" data-l="${esc(m)}" aria-label="Start a ${esc(m)} timer">${ic('clock', 13)}${m}</button>`;
  });
}
function stepIngs(r, text) {
  const t = ' ' + normText(text).split(' ').map(sing).join(' ') + ' ';
  return r.ing.filter(x => x.ks.some(k => t.includes(' ' + k + ' ')) || (x.dw && t.includes(' ' + x.dw + ' ')));
}
function waLink(r) {
  const lines = [`*${r.dish}*: ${r.title}`, `by ${kitchenName(r)} on FoodHub`, `${r.mins} min · serves ${r.serves} · ${r.level}`, '', 'Ingredients:'];
  for (const x of r.ing) { const L = ingLine(x, 1); lines.push(`• ${L.qty ? L.qty + ' ' : ''}${L.name}`); }
  lines.push('', 'Method:');
  r.steps.slice(0, 8).forEach((s, i) => lines.push(`${i + 1}. ${s}`));
  if (r.steps.length > 8) lines.push('…full method on FoodHub');
  if (r.sell) lines.push('', `Order it: ${inr(r.sell.price)} / ${r.sell.per || 'plate'}${r.sell.area ? ', ' + r.sell.area : ''}`);
  if (/^https?:$/.test(location.protocol)) lines.push('', 'Full recipe: ' + location.origin + location.pathname + '#recipe-' + r.id);
  return 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n').slice(0, 3500));
}

/* ---------- views ---------- */
function vNoData() {
  if (S.status === 'init') return `<section class="hero"><h1 class="hero-q">Aaj kya banana hai?</h1><p class="hero-sub">Loading FoodHub…</p></section><section class="sec">${skeletonGrid()}</section>`;
  if (S.status === 'setup') return `<section class="pad stack">
    <h1 class="h1">Connect FoodHub to Firebase</h1>
    <p class="lead">One-time setup, about 10 minutes and free. After this, people sign in with Google and everything they post is saved for everyone.</p>
    <ol class="setup">
      <li>Open <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer">console.firebase.google.com</a> and create a project.</li>
      <li>In <b>Authentication</b>, open <b>Sign-in method</b> and turn on <b>Google</b>.</li>
      <li>In Authentication <b>Settings → Authorized domains</b>, add <b>${esc(location.hostname || 'your website’s domain')}</b>.</li>
      <li>Create a <b>Firestore Database</b> (production mode, a region near you such as asia-south1 Mumbai). In its <b>Rules</b> tab, paste <b>firestore.rules</b> and click Publish.</li>
      <li>In <b>Project settings → Your apps</b>, add a Web app. Copy its config into <b>config.js</b> and redeploy.</li>
    </ol>
    <p class="hint">The full steps are in README.md, next to index.html.</p>
  </section>`;
  return emptyBox('FoodHub couldn’t connect', esc(S.loadErr || 'Check your internet connection and reload the page.'), '<button class="btn" data-act="reload">Reload</button>');
}
function welcomeCard() {
  const m = S.me && S.members[S.me];
  if (!S.me) {
    if (S.welcomeOff || !S.authReady) return '';
    return `<section class="welcome" aria-label="Welcome">
      <div class="row-between"><h2 class="h2">Welcome to FoodHub</h2><button class="icon-btn sm" data-act="welcome-off" aria-label="Dismiss">${ic('close', 18)}</button></div>
      <p class="lead">Browse and search freely. Sign in to post recipes, sell your food, like, comment and earn Tadka points.</p>
      <button class="btn btn-ink" data-act="signin">Continue with Google</button>
    </section>`;
  }
  if (!S.def.members || (m && m.role) || S.welcomeOff) return '';
  return `<section class="welcome" aria-label="Welcome">
    <div class="row-between"><h2 class="h2">Welcome to FoodHub</h2><button class="icon-btn sm" data-act="welcome-off" aria-label="Dismiss">${ic('close', 18)}</button></div>
    <p class="lead">What brings you here? You can switch any time.</p>
    <div class="role-btns">
      <button class="role" data-act="role" data-v="cook"><b>I cook</b><span>Share recipes, sell dishes and kits, earn Tadka</span></button>
      <button class="role" data-act="role" data-v="foodie"><b>I’m hungry</b><span>Find the best way to make anything</span></button>
    </div>
  </section>`;
}
function vHome() {
  if (S.status !== 'loading') return vNoData();
  const d = derive();
  const loading = !(S.loaded.starter && S.loaded.kitchens);
  const groups = [...d.groups.values()].sort((a, b) => b.score - a.score).slice(0, 10);
  const follows = new Set(myMember().follows.map(f => f.u));
  const cats = ['All', ...(follows.size ? ['Following'] : []), ...CATS];
  if (!cats.includes(S.feedCat)) S.feedCat = 'All';
  const t = now();
  const trend = r => (r.score + 8) / Math.pow((t - (r.at || 0)) / 3600000 + 24, 0.4);
  const list = d.all.filter(r => S.feedCat === 'All' || (S.feedCat === 'Following' ? follows.has(r.owner) : r.cat === S.feedCat));
  list.sort(S.feedSort === 'new' ? (a, b) => (b.at || 0) - (a.at || 0) : (a, b) => trend(b) - trend(a));
  const promo = d.boosts.map(b => d.byId.get(b.r)).filter(Boolean);
  const promoIds = new Set(promo.map(r => r.id));
  const fresh = d.all.filter(r => !r.sample && !promoIds.has(r.id) && t - (r.at || 0) < 3 * DAY).sort((a, b) => b.at - a.at).slice(0, 8);
  return `${welcomeCard()}
  <section class="hero">
    <h1 class="hero-q">Aaj kya banana hai?</h1>
    <p class="hero-sub">Search any dish and see every way people cook it, ranked by the ones who actually made it.</p>
    <form class="searchbar" data-form="hero" role="search">
      ${ic('search', 20)}
      <input id="hero-q" type="search" placeholder="Biryani, poha, paneer…" autocomplete="off" enterkeyhint="search" value="${esc(S.heroQ)}" data-bind="heroQ" aria-label="Search for a dish">
      <button class="btn btn-primary btn-sm" type="submit">Search</button>
    </form>
    ${groups.length ? `<div class="chips scroll-x" aria-label="Popular dishes">${groups.map(g => `<button class="chip" data-act="find" data-q="${esc(g.dish)}">${esc(g.dish)}<span class="chip-n">${g.items.length} ${plural(g.items.length, 'way')}</span></button>`).join('')}</div>` : ''}
  </section>
  ${promo.length ? `<section class="sec"><div class="sec-title"><h2 class="h2">Promoted by cooks</h2><span class="hint">Paid with Tadka points</span></div><div class="promo">${promo.map(r => card(r, {promo: true})).join('')}</div></section>` : ''}
  ${fresh.length ? `<section class="sec"><div class="sec-title"><h2 class="h2">Just posted</h2></div><div class="promo">${fresh.map(r => card(r, {fresh: true})).join('')}</div></section>` : ''}
  <section class="sec">
    <div class="sec-title"><h2 class="h2">From the kitchens</h2>
      <div class="seg" role="group" aria-label="Sort recipes">${[['popular', 'Popular'], ['new', 'New']].map(([v, l]) => `<button aria-pressed="${S.feedSort === v}" data-act="feed-sort" data-v="${v}">${l}</button>`).join('')}</div>
    </div>
    <div class="chips scroll-x" role="group" aria-label="Category">${cats.map(c => `<button class="chip" aria-pressed="${S.feedCat === c}" data-act="feed-cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    ${loading ? skeletonGrid() : list.length ? `<div class="grid">${list.map(r => card(r)).join('')}</div>`
      : emptyBox(S.feedCat === 'Following' ? 'Nothing from kitchens you follow yet' : `No ${esc(S.feedCat === 'All' ? '' : S.feedCat.toLowerCase() + ' ')}recipes yet`, 'Be the first to share one. The first recipe for a dish starts as its best way.', `<button class="btn btn-primary" data-act="tab" data-tab="post">${ic('plus', 16)} Share a recipe</button>`)}
  </section>`;
}

function vSearch() {
  if (S.status !== 'loading') return vNoData();
  const dishMode = S.mode === 'dish';
  return `<section class="pad stack">
    <h1 class="h1">Find the best way to make it</h1>
    <div class="seg seg-wide" role="group" aria-label="Search by">
      <button aria-pressed="${dishMode}" data-act="mode" data-v="dish">By dish</button>
      <button aria-pressed="${!dishMode}" data-act="mode" data-v="ing">By what’s in my kitchen</button>
    </div>
    ${dishMode ? `
    <form class="searchbar" data-form="search" role="search">${ic('search', 20)}
      <input id="q" type="search" placeholder="Search a dish: biryani, poha, dal…" autocomplete="off" enterkeyhint="search" value="${esc(S.q)}" data-bind="q" data-live="results" aria-label="Search for a dish">
    </form>
    <div class="chips" role="group" aria-label="Filters">${FILTERS.map(f => `<button class="chip chip-sm" aria-pressed="${!!S.filters[f.k]}" data-act="filter" data-v="${f.k}">${f.label}</button>`).join('')}</div>
    <div id="results" class="results">${dishResults()}</div>` : `
    <form class="searchbar" data-form="have">${ic('plus', 20)}
      <input id="have-in" type="text" placeholder="Add: paneer, tamatar, pyaaz…" autocomplete="off" enterkeyhint="done" value="${esc(S.haveIn)}" data-bind="haveIn" list="ing-list" aria-label="Add an ingredient you have">
      <button class="btn btn-primary btn-sm" type="submit">Add</button>
    </form>
    <datalist id="ing-list">${ingSuggestions().map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
    ${S.have.length ? `<div class="chips">${S.have.map((h, i) => `<button class="chip chip-x" aria-pressed="true" data-act="have-rm" data-i="${i}" aria-label="Remove ${esc(h)}">${esc(h)} ${ic('close', 14)}</button>`).join('')}<button class="link small" data-act="have-clear">Clear all</button></div>` : ''}
    <div class="chips"><span class="hint">Quick add:</span>${quickAdd().map(n => `<button class="chip chip-sm" data-act="have-add" data-v="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>
    <label class="toggle"><input type="checkbox" id="staples" data-check="assumeStaples" ${S.assumeStaples ? 'checked' : ''}> <span>I have the basics: salt, oil, sugar, haldi, jeera, mirchi powder</span></label>
    <div id="ing-results" class="results">${ingResults()}</div>`}
  </section>`;
}
function dishResults() {
  const d = derive();
  if (!(S.loaded.starter && S.loaded.kitchens)) return `<div class="skel" style="height:120px;margin-top:12px"></div>`;
  const qn = normPhrase(S.q);
  const toks = qn ? qn.split(' ').filter(w => w && !STOP.has(w)) : [];
  if (!toks.length) {
    const gs = [...d.groups.values()].map(g => ({...g, items: g.items.filter(passFilters)})).filter(g => g.items.length).sort((a, b) => b.score - a.score);
    if (!gs.length) return emptyBox('Nothing matches these filters', 'Turn a filter off to see more.');
    return `<p class="hint" style="margin-top:4px">${gs.length} ${plural(gs.length, 'dish', 'dishes')} on FoodHub. Every way of making a dish is ranked by likes, ratings and how many people cooked it.</p>${gs.map(groupBlock).join('')}`;
  }
  const rel = new Map();
  for (const r of d.all) { if (!passFilters(r)) continue; const s = searchScore(r, toks, toks.join(' ')); if (s > 0) rel.set(r.dk, Math.max(rel.get(r.dk) || 0, s)); }
  if (!rel.size) {
    const label = clean(S.q, 60);
    return emptyBox(`No one has shared “${esc(label)}” yet`, 'Be the first. Your recipe becomes the best way until someone beats it.', `<button class="btn btn-primary" data-act="post-dish" data-q="${esc(label)}">${ic('plus', 16)} Share your recipe</button>`);
  }
  const gs = [...rel.entries()].map(([k, s]) => { const g = d.groups.get(k); return {...g, items: g.items.filter(passFilters), rel: s}; }).sort((a, b) => b.rel - a.rel || b.score - a.score);
  return gs.map(groupBlock).join('');
}
function groupBlock(g) {
  const made = g.items.reduce((a, r) => a + r.st.made, 0);
  const open = S.compare === g.key;
  return `<section class="group" aria-label="${esc(g.dish)}">
    <header class="group-head"><h2 class="group-dish">${esc(g.dish)}</h2><span class="group-n">${g.items.length} ${plural(g.items.length, 'way')} · ${fmtNum(made)} made it</span></header>
    <ol class="ways">${g.items.map(wayRow).join('')}</ol>
    <div class="group-foot">
      ${g.items.length > 1 ? `<button class="btn btn-sm" data-act="compare" data-k="${esc(g.key)}" aria-expanded="${open}">${open ? 'Hide comparison' : `Compare the ${g.items.length} ways`}</button>` : ''}
      <button class="btn btn-sm" data-act="post-dish" data-q="${esc(g.dish)}">${ic('plus', 15)} Add your way</button>
    </div>
    ${open ? compareTable(g) : ''}
  </section>`;
}
function wayRow(r) {
  const best = r.rank === 1 && r.ways > 1;
  return `<li class="way${best ? ' best' : ''}" role="button" tabindex="0" data-act="open" data-id="${esc(r.id)}">
    <span class="way-rank" aria-label="Rank ${r.rank}">${r.rank}</span>
    <div class="way-main">
      ${best ? `<span class="best-tag">${ic('crown', 12)} Best way</span>` : ''}
      <div class="way-title">${dietMark(r.diet)}<span>${esc(r.title)}</span></div>
      <div class="way-by">${esc(kitchenName(r))}${r.city ? ' · ' + esc(r.city) : ''}${r.sample ? ' <span class="tag">Sample</span>' : ''}</div>
      <div class="way-meta">${r.mins} min · ${esc(r.level)}${r.cost ? ` · ${inr(r.cost / r.serves)}/serving` : ''}${r.sell ? ` · <b>Order ${inr(r.sell.price)}</b>` : r.kit ? ` · <b>Kit ${inr(r.kit.price)}</b>` : ''}</div>
      ${r.wins.length ? `<div>${r.wins.map(w => `<span class="why">${esc(w)}</span>`).join('')}</div>` : ''}
    </div>
    <div class="way-score">${r.st.rated ? `<b>${r.st.stars.toFixed(1)}★</b>` : '<b>New</b>'}${fmtNum(r.st.made)} made</div>
  </li>`;
}
function compareTable(g) {
  const items = g.items;
  const sets = items.map(r => new Set(r.ing.map(x => x.k)));
  const only = items.map((r, i) => r.ing.filter(x => !x.staple && sets.every((s, j) => j === i || !s.has(x.k))).map(x => x.k).slice(0, 4));
  const rows = [
    ['Kitchen', r => esc(kitchenName(r))],
    ['Time', r => `${r.mins} min`],
    ['Level', r => esc(r.level)],
    ['Cost', r => r.cost ? `${inr(r.cost / r.serves)} / serving` : '–'],
    ['Rating', r => r.st.rated ? `${r.st.stars.toFixed(1)}★ (${fmtNum(r.st.rated)})` : '–'],
    ['Made it', r => fmtNum(r.st.made)],
    ['Ingredients', r => String(r.ing.length)],
    ['Only in this way', (r, i) => only[i].length ? esc(only[i].join(', ')) : '–']
  ];
  return `<div class="cmp-wrap"><table class="cmp"><thead><tr><th scope="col"><span class="sr">Detail</span></th>${items.map(r => `<th scope="col">${r.rank}. ${esc(r.title)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, f]) => `<tr><th scope="row">${label}</th>${items.map((r, i) => `<td>${f(r, i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function ingSuggestions() {
  const c = new Map();
  for (const r of derive().all) for (const x of r.ing) if (!x.staple && x.k) c.set(x.k, (c.get(x.k) || 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 60).map(e => e[0]);
}
function quickAdd() {
  const have = new Set(S.have.map(normIng));
  return ['paneer', 'tomato', 'onion', 'potato', 'rice', 'egg', 'chicken', 'curd', 'milk', 'poha', 'besan', 'butter'].filter(n => !have.has(n)).slice(0, 8);
}
function ingResults() {
  if (!S.have.length) return emptyBox('What’s in your kitchen?', 'Add 2 or 3 things from your fridge. We’ll show what you can cook and what’s missing.');
  const have = S.have.map(normIng).filter(Boolean);
  const rows = [];
  for (const r of derive().all) {
    const need = r.ing.filter(x => !(S.assumeStaples && x.staple));
    if (!need.length) continue;
    let got = 0; const miss = [];
    for (const x of need) { if (x.ks.some(k => have.some(h => termMatch(k, h)))) got++; else miss.push(x.k); }
    if (got) rows.push({r, got, total: need.length, miss});
  }
  rows.sort((a, b) => (a.miss.length - b.miss.length) || (b.got / b.total - a.got / a.total) || (b.r.score - a.r.score));
  if (!rows.length) return emptyBox('No matches yet', 'None of the recipes use those. Try adding a few more basics like onion or tomato.');
  return `<ul class="list">${rows.slice(0, 30).map(({r, got, total, miss}) => `<li class="list-row"><div class="lr-hit" role="button" tabindex="0" data-act="open" data-id="${esc(r.id)}">
    ${cover(r, 'thumb')}
    <div class="lr-main">
      <div class="lr-title">${dietMark(r.diet)} ${esc(r.dish)}</div>
      <div class="lr-sub">${esc(r.title)} · ${esc(kitchenName(r))}</div>
      <div class="match"><span class="match-bar"><span style="width:${Math.round(got / total * 100)}%"></span></span><span class="match-t">${miss.length ? `Need ${miss.length}: ${esc(miss.slice(0, 4).join(', '))}${miss.length > 4 ? '…' : ''}` : 'You have everything'}</span></div>
    </div>
    <span class="lr-pct num" aria-label="${got} of ${total} ingredients">${got}/${total}</span></div></li>`).join('')}</ul>`;
}

function vDetail(id) {
  const d = derive();
  const r = d.byId.get(id);
  const bar = (title, extra = '') => `<div class="sheet-bar"><button class="icon-btn" data-act="close" aria-label="Back">${ic('back')}</button><span class="sheet-title">${title}</span>${extra}</div>`;
  if (!r) {
    const loading = S.status === 'init' || !(S.loaded.starter && S.loaded.kitchens);
    return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Recipe">${bar('Recipe')}<div class="sheet-body">${loading ? '<div class="pad"><div class="skel" style="aspect-ratio:16/10"></div></div>' : emptyBox('This recipe isn’t here any more', 'The cook may have removed it.', '<button class="btn" data-act="close">Back</button>')}</div></div>`;
  }
  const serves = S.serves[id] || r.serves;
  const f = serves / r.serves;
  const liked = isLiked(id), saved = S.saves.includes(id);
  const mine = !!r.owner && r.owner === S.me;
  const kn = kitchenName(r);
  const checked = S.checked[id] || [];
  const toBuy = r.ing.filter((x, i) => !checked.includes(i) && !x.staple).length;
  const comments = [...r.st.C].sort((a, b) => b.at - a.at);
  const others = (d.groups.get(r.dk) || {items: []}).items.filter(x => x.id !== id);
  const follows = r.owner && isFollowing(r.owner);
  const sub = r.sample ? `${r.city ? esc(r.city) + ' · ' : ''}Sample kitchen` : [r.city && esc(r.city), (S.members[r.owner] && S.members[r.owner].kitchen && personName(r.owner)) ? esc(personName(r.owner)) : '', 'posted ' + ago(r.at)].filter(Boolean).join(' · ');
  return `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(r.dish)}">
  ${bar(esc(r.dish), `<button class="icon-btn${saved ? ' on' : ''}" data-act="save" data-id="${esc(id)}" aria-pressed="${saved}" aria-label="${saved ? 'Saved' : 'Save recipe'}">${ic('bookmark', 20, saved)}</button><a class="icon-btn" href="${waLink(r)}" target="_blank" rel="noopener noreferrer" aria-label="Send on WhatsApp">${ic('share')}</a>`)}
  <div class="sheet-body" id="sheet-body">
    <div class="d-cover">${cover(r, 'detail')}</div>
    <div class="d-head">
      ${r.ways > 1 ? (r.rank === 1 ? `<span class="bestline">${ic('crown', 15)} Best way to make ${esc(r.dish)} · #1 of ${r.ways}</span>` : `<span class="rankline">Ranked #${r.rank} of ${r.ways} ways · <button class="link" data-act="find" data-q="${esc(r.dish)}">See all</button></span>`) : ''}
      <h1 class="d-dish">${esc(r.dish)}</h1>
      <p class="d-title">${esc(r.title)}</p>
      <div class="byline">
        ${r.sample ? initialAv(kn, 40, hashStr(kn)) : avatar(r.owner, 40)}
        <div class="who"><b>${esc(kn)}</b><span>${sub}</span></div>
        ${r.owner && !mine ? `<button class="btn btn-sm${follows ? '' : ' btn-ink'}" data-act="follow" data-u="${esc(r.owner)}" aria-pressed="${!!follows}">${follows ? 'Following' : 'Follow'}</button>` : ''}
        ${mine ? `<button class="btn btn-sm" data-act="edit-recipe" data-id="${esc(id)}">${ic('edit', 15)} Edit</button>` : ''}
      </div>
    </div>
    <div class="d-stats">
      <div><span class="k">Time</span><span class="v">${r.mins} min</span></div>
      <div><span class="k">Level</span><span class="v">${esc(r.level)}</span></div>
      <div><span class="k">Diet</span><span class="v">${dietMark(r.diet)} ${DIETS[r.diet]}</span></div>
      <div><span class="k">Cost</span><span class="v">${r.cost ? `${inr(r.cost / r.serves)}<small>/serving</small>` : '–'}</span></div>
    </div>
    <div class="d-eng">
      <button class="pill${liked ? ' on' : ''}" data-act="like" data-id="${esc(id)}" aria-pressed="${liked}">${ic('heart', 17, liked)} ${fmtNum(r.st.likes)}<span class="sr"> likes</span></button>
      <button class="pill" data-act="to-comments">${ic('chat', 17)} ${r.st.comments}<span class="sr"> comments</span></button>
      <span class="pill pill-static">${ic('pot', 17)} ${fmtNum(r.st.made)} made it</span>
      ${r.st.rated ? `<span class="pill pill-static">${ic('star', 15, true)} ${r.st.stars.toFixed(1)} <small>(${fmtNum(r.st.rated)})</small></span>` : ''}
    </div>
    ${marketBox(r, mine)}
    <section class="d-sec" aria-label="Ingredients">
      <div class="sec-head"><h2 class="h2">Ingredients</h2>
        <div class="stepper" role="group" aria-label="Servings"><button data-act="serves" data-id="${esc(id)}" data-d="-1" aria-label="Fewer servings">${ic('minus', 16)}</button><span class="num">${serves} ${plural(serves, 'serving')}</span><button data-act="serves" data-id="${esc(id)}" data-d="1" aria-label="More servings">${ic('plus', 16)}</button></div>
      </div>
      <p class="hint">Tap what you already have.${f !== 1 ? ` Quantities scaled for ${serves}.` : ''}</p>
      <ul class="ing">${r.ing.map((x, i) => { const L = ingLine(x, f); const on = checked.includes(i); return `<li><button class="ing-row${on ? ' on' : ''}" data-act="check" data-id="${esc(id)}" data-i="${i}" aria-pressed="${on}"><span class="box">${on ? ic('check', 14) : ''}</span><span class="qty">${esc(L.qty)}</span><span class="nm">${esc(L.name)}</span></button></li>`; }).join('')}</ul>
      <div class="ing-foot"><span>${toBuy ? `${toBuy} ${plural(toBuy, 'thing')} to buy (basics not counted)` : 'You have everything you need'}</span>${toBuy ? `<button class="btn btn-sm" data-act="copy-list" data-id="${esc(id)}">${ic('copy', 15)} Copy shopping list</button>` : ''}</div>
    </section>
    <section class="d-sec" aria-label="Method">
      <div class="sec-head"><h2 class="h2">Method</h2><button class="btn btn-primary btn-sm" data-act="cook" data-id="${esc(id)}">${ic('play', 13, true)} Cook mode</button></div>
      <ol class="steps">${r.steps.map((s, i) => `<li><span class="n" aria-hidden="true">${i + 1}</span><p><span class="sr">Step ${i + 1}: </span>${withTimers(esc(s))}</p></li>`).join('')}</ol>
    </section>
    ${r.tip ? `<aside class="tip"><span class="tip-k">Tip from ${esc(kn)}</span>${esc(r.tip)}</aside>` : ''}
    ${mine ? '' : madeBox(r)}
    ${others.length ? `<section class="d-sec"><h2 class="h2">Other ways to make ${esc(r.dish)}</h2><ol class="ways">${others.map(wayRow).join('')}</ol></section>` : ''}
    <section class="d-sec" id="comments" aria-label="Comments">
      <h2 class="h2">Comments <span class="muted">${r.st.comments}</span></h2>
      <form class="cform" data-form="comment" data-id="${esc(id)}">
        <label class="sr" for="cm-${esc(id)}">Write a comment</label>
        <textarea id="cm-${esc(id)}" maxlength="500" rows="2" placeholder="Ask ${esc(kn)} a question or say how it went" data-bind="cdraft.${esc(id)}">${esc(S.cdraft[id] || '')}</textarea>
        <div class="row-between"><span class="hint">${mine ? '' : r.sample ? `+${PTS.commentOut} Tadka for your first comment` : `The cook gets +${PTS.commentIn} Tadka`}</span><button class="btn btn-primary btn-sm" type="submit">Post comment</button></div>
      </form>
      ${comments.length ? `<ul class="comments">${comments.map(c => commentItem(c, r)).join('')}</ul>` : '<p class="hint">No comments yet. Start the conversation.</p>'}
    </section>
    ${S.isOwner && r.owner && !mine ? `<div class="pad"><button class="link small danger" data-act="mod-recipe" data-u="${esc(r.owner)}" data-id="${esc(id)}">Remove this recipe from the hub (owner)</button></div>` : ''}
  </div></div>`;
}
function marketBox(r, mine) {
  if (!r.sell && !r.kit) return mine ? `<div class="market market-empty"><span><b>Sell this dish?</b> Add a price and people can send you orders.</span><button class="btn btn-sm" data-act="edit-recipe" data-id="${esc(r.id)}">Add a price</button></div>` : '';
  const area = r.sell && r.sell.area ? `${ic('pin', 13)}${esc(r.sell.area)}` : '';
  return `<div class="market">
    <div class="market-k">${ic('bag', 15)} Buy from ${esc(kitchenName(r))}</div>
    ${r.sell ? `<div class="offer"><div class="offer-main"><div class="offer-price">${inr(r.sell.price)} <small>/ ${esc(r.sell.per || 'plate')}</small></div><div class="offer-sub">${area}${r.sell.note ? `<span>${area ? '· ' : ''}${esc(r.sell.note)}</span>` : ''}</div></div>${mine ? '<span class="tag">Your listing</span>' : `<button class="btn btn-primary" data-act="order" data-id="${esc(r.id)}" data-kind="dish">Order</button>`}</div>` : ''}
    ${r.kit ? `<div class="offer"><div class="offer-main"><div class="offer-price">${inr(r.kit.price)} <small>ingredient kit</small></div><div class="offer-sub">${esc(r.kit.has)}</div></div>${mine ? '<span class="tag">Your listing</span>' : `<button class="btn" data-act="order" data-id="${esc(r.id)}" data-kind="kit">Get kit</button>`}</div>` : ''}
  </div>`;
}
function madeBox(r) {
  const my = myMadeOf(r.id);
  if (my) return `<div class="madeit"><h3>You made this</h3><p aria-label="${my.s} stars">${'★'.repeat(my.s)}${'☆'.repeat(5 - my.s)}${my.n ? ` · “${esc(my.n)}”` : ''}</p><button class="btn btn-sm" data-act="made" data-id="${esc(r.id)}">Change your rating</button></div>`;
  return `<div class="madeit"><h3>Maine banaya!</h3><p>Cooked this? Tell ${esc(kitchenName(r))} how it went. ${r.sample ? `You get +${PTS.madeOut} Tadka.` : `You get +${PTS.madeOut} Tadka and the cook gets +${PTS.madeIn}.`}</p><button class="btn btn-primary" data-act="made" data-id="${esc(r.id)}">${ic('pot', 18)} I made this</button></div>`;
}
function commentItem(c, r) {
  const own = c.u === S.me;
  return `<li class="cm">${avatar(c.u, 32)}<div><div class="cm-head"><b>${esc(displayName(c.u))}</b>${c.u === r.owner ? '<span class="tag">Cook</span>' : ''}<span>${ago(c.at)}</span></div><p>${esc(c.t)}</p>
    ${own ? `<button class="link small" data-act="cm-del" data-c="${esc(c.id)}">Delete</button>` : S.isOwner ? `<button class="link small danger" data-act="mod-cm" data-u="${esc(c.u)}" data-c="${esc(c.id)}">Remove</button>` : ''}</div></li>`;
}

function dishHint() {
  const k = dishKey(S.draft.dish);
  if (!k) return 'Use the name people search for. Pick from the list if the dish is already here.';
  const g = derive().groups.get(k);
  const n = g ? g.items.filter(r => r.id !== S.editing).length : 0;
  return n ? `${n} ${plural(n, 'way')} already. Yours is ranked next to ${n === 1 ? 'it' : 'them'} by likes, ratings and cooks.` : 'New dish on FoodHub. Yours starts as the best way.';
}
function photoField(dr) {
  const src = dr.photoPreview || photoSrc(dr.photo);
  const canPhoto = !!S.me && S.status === 'loading';
  const photoUi = canPhoto ? `<label class="photo-pick">${src ? `<img src="${esc(src)}" alt="Your dish">` : `<span>${ic('camera', 28)}Add a photo of your dish</span>`}<input id="f-photo" type="file" accept="image/jpeg,image/png,image/webp" data-photo="1" aria-label="Choose a photo"></label>
    ${src ? '<button type="button" class="link small" data-act="photo-rm">Remove photo</button>' : ''}` : '';
  const cur = dr.cover || {p: 0, t: 0};
  const preview = {id: 'draft', dish: dr.dish || 'Your dish', title: dr.title || 'Your version', kitchen: clean(dr.kitchen, 40) || (myMember().kitchen) || 'Your kitchen', sample: true, preview: true, cover: cur, ing: [], st: {likes: 0, made: 0, rated: 0}, mins: clampInt(dr.mins, 1, 1440, 30), level: dr.level, diet: dr.diet, sell: null};
  const labelUi = src ? '' : `<div class="cover-pick" inert>${card(preview)}</div>
    <div class="swatches" role="group" aria-label="Label colour">${PAL.map((p, i) => `<button type="button" class="swatch" style="--sw:${p.bg}" aria-pressed="${cur.p === i}" data-act="cover-p" data-v="${i}" aria-label="${p.name}"></button>`).join('')}</div>
    <div class="chips" role="group" aria-label="Label pattern">${PATS.map((t, i) => `<button type="button" class="chip chip-sm" aria-pressed="${cur.t === i}" data-act="cover-t" data-v="${i}">${PAT_NAMES[i]}</button>`).join('')}</div>`;
  return `<div class="field"><span>${canPhoto ? 'Photo' : 'Cover label'}</span>${photoUi}
    ${src ? '' : `<span class="hint">${canPhoto ? 'No photo? We print a label cover for you. Pick its colour:' : 'Your recipe gets a printed label cover. Pick its colour and pattern:'}</span>`}${labelUi}</div>`;
}
function vPost() {
  const dr = S.draft;
  const m = S.me ? S.members[S.me] : null;
  const blocked = !S.me || S.status !== 'loading';
  const dishes = [...derive().groups.values()].map(g => g.dish).sort();
  return `<section class="pad stack">
    <h1 class="h1">${S.editing ? 'Edit your recipe' : 'Share your recipe'}</h1>
    <p class="lead">${S.editing ? 'Changes show up for everyone right away.' : `Post your way of making a dish. Every like, comment and “I made this” earns you Tadka. Publishing earns +${PTS.post}.`}</p>
    ${blocked ? `<div class="note">${S.status !== 'loading' ? 'FoodHub isn’t connected yet, so posting is off.' : 'Sign in with Google to post your recipe. <button type="button" class="link" data-act="signin">Sign in</button>'}</div>` : ''}
    <form class="form" data-form="post" novalidate>
      ${m && m.kitchen ? `<p class="hint">Posting as <b>${esc(m.kitchen)}</b>${m.city ? ' · ' + esc(m.city) : ''}. <button type="button" class="link" data-act="profile-edit">Change</button></p>` : `
      <fieldset><legend>Your kitchen</legend>
        <label class="field"><span>Kitchen name *</span><input id="f-kitchen" type="text" maxlength="40" placeholder="e.g. Meera’s Rasoi" value="${esc(dr.kitchen)}" data-bind="draft.kitchen"></label>
        <label class="field"><span>City or area</span><input id="f-city" type="text" maxlength="40" placeholder="e.g. Andheri, Mumbai" value="${esc(dr.city)}" data-bind="draft.city"></label>
      </fieldset>`}
      ${photoField(dr)}
      <label class="field"><span>Dish name *</span><input id="f-dish" type="text" maxlength="60" list="dish-list" placeholder="e.g. Paneer Butter Masala" value="${esc(dr.dish)}" data-bind="draft.dish" data-live="dish-hint" autocomplete="off"></label>
      <datalist id="dish-list">${dishes.map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist>
      <p class="hint" id="dish-hint">${esc(dishHint())}</p>
      <label class="field"><span>Your version *</span><input id="f-title" type="text" maxlength="80" placeholder="What’s different about yours? e.g. Dhaba-style" value="${esc(dr.title)}" data-bind="draft.title"></label>
      <div class="grid2">
        <label class="field"><span>Category</span><select id="f-cat" data-bind="draft.cat">${CATS.map(c => `<option value="${esc(c)}"${c === dr.cat ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label class="field"><span>Level</span><select id="f-level" data-bind="draft.level">${LEVELS_COOK.map(c => `<option${c === dr.level ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
      </div>
      <div class="field"><span>Diet</span><div class="seg seg-wide" role="group" aria-label="Diet">${Object.entries(DIETS).map(([k, v]) => `<button type="button" aria-pressed="${dr.diet === k}" data-act="draft-diet" data-v="${k}">${dietMark(k)} ${v}</button>`).join('')}</div></div>
      <div class="grid3">
        <label class="field"><span>Time (min)</span><input id="f-mins" type="number" inputmode="numeric" min="1" max="1440" value="${esc(dr.mins)}" data-bind="draft.mins"></label>
        <label class="field"><span>Serves</span><input id="f-serves" type="number" inputmode="numeric" min="1" max="50" value="${esc(dr.serves)}" data-bind="draft.serves"></label>
        <label class="field"><span>Total cost ₹</span><input id="f-cost" type="number" inputmode="numeric" min="0" placeholder="e.g. 250" value="${esc(dr.cost)}" data-bind="draft.cost"></label>
      </div>
      <div class="field"><span>Ingredients *</span>
        <div class="ing-edit-head hint" aria-hidden="true"><span>Qty</span><span>Unit</span><span>Ingredient</span></div>
        ${dr.ing.map((x, i) => `<div class="ing-edit">
          <input id="f-iq-${i}" type="text" inputmode="decimal" placeholder="1" value="${esc(x.q)}" data-bind="draft.ing.${i}.q" aria-label="Quantity for ingredient ${i + 1}">
          <select id="f-iu-${i}" data-bind="draft.ing.${i}.u" aria-label="Unit for ingredient ${i + 1}">${UNITS.map(u => `<option value="${u}"${u === x.u ? ' selected' : ''}>${u || 'count'}</option>`).join('')}</select>
          <input id="f-in-${i}" type="text" maxlength="80" placeholder="${i === 0 ? 'e.g. paneer, cubed' : 'Ingredient'}" value="${esc(x.n)}" data-bind="draft.ing.${i}.n" aria-label="Ingredient ${i + 1}">
          <button type="button" class="icon-btn sm" data-act="ing-rm" data-i="${i}" aria-label="Remove ingredient ${i + 1}">${ic('close', 16)}</button>
        </div>`).join('')}
        <button type="button" class="btn btn-sm" data-act="ing-add">${ic('plus', 15)} Add ingredient</button>
      </div>
      <div class="field"><span>Method *</span>
        ${dr.steps.map((s, i) => `<div class="step-edit"><span class="n" aria-hidden="true">${i + 1}</span><textarea id="f-st-${i}" maxlength="600" rows="2" placeholder="${i === 0 ? 'e.g. Soak the cashews in hot water for 15 minutes.' : 'Next step'}" data-bind="draft.steps.${i}" aria-label="Step ${i + 1}">${esc(s)}</textarea><button type="button" class="icon-btn sm" data-act="step-rm" data-i="${i}" aria-label="Remove step ${i + 1}">${ic('close', 16)}</button></div>`).join('')}
        <button type="button" class="btn btn-sm" data-act="step-add">${ic('plus', 15)} Add step</button>
        <span class="hint">Write times like “10 minutes” and cooks get a tap-to-start timer.</span>
      </div>
      <label class="field"><span>Tip from your kitchen</span><textarea id="f-tip" maxlength="300" rows="2" placeholder="The one thing that makes yours better" data-bind="draft.tip">${esc(dr.tip)}</textarea></label>
      <label class="field"><span>Other names</span><input id="f-aka" type="text" maxlength="120" placeholder="Comma separated: paneer makhani, butter paneer" value="${esc(dr.aka)}" data-bind="draft.aka"></label>
      <fieldset><legend>Sell it (optional)</legend>
        <label class="toggle"><input type="checkbox" id="f-sell" data-check="draft.sellOn" ${dr.sellOn ? 'checked' : ''}> <span>Take orders for this dish</span></label>
        ${dr.sellOn ? `<div class="grid2">
          <label class="field"><span>Price ₹ *</span><input id="f-sp" type="number" inputmode="numeric" min="1" value="${esc(dr.sell.price)}" data-bind="draft.sell.price"></label>
          <label class="field"><span>Per</span><input id="f-sper" type="text" maxlength="40" placeholder="plate · serves 2" value="${esc(dr.sell.per)}" data-bind="draft.sell.per"></label></div>
          <label class="field"><span>Where you deliver</span><input id="f-sarea" type="text" maxlength="60" placeholder="e.g. Koramangala, Bengaluru" value="${esc(dr.sell.area)}" data-bind="draft.sell.area"></label>
          <label class="field"><span>Note for buyers</span><input id="f-snote" type="text" maxlength="80" placeholder="e.g. Order a day ahead" value="${esc(dr.sell.note)}" data-bind="draft.sell.note"></label>` : ''}
        <label class="toggle"><input type="checkbox" id="f-kit" data-check="draft.kitOn" ${dr.kitOn ? 'checked' : ''}> <span>Sell an ingredient kit</span></label>
        ${dr.kitOn ? `<div class="grid2"><label class="field"><span>Kit price ₹ *</span><input id="f-kp" type="number" inputmode="numeric" min="1" value="${esc(dr.kit.price)}" data-bind="draft.kit.price"></label>
          <label class="field"><span>What’s inside</span><input id="f-khas" type="text" maxlength="100" placeholder="e.g. Masala mix + cashews" value="${esc(dr.kit.has)}" data-bind="draft.kit.has"></label></div>` : ''}
        <p class="hint">Buyers send an order request. You confirm it in Me → Orders and collect payment yourself.</p>
      </fieldset>
      <div id="form-err" class="err" role="alert">${esc(S.formErr)}</div>
      <div class="form-actions">
        ${S.editing ? '<button type="button" class="btn" data-act="cancel-edit">Cancel</button>' : ''}
        <button class="btn btn-primary btn-block" type="submit"${blocked || S.busy ? ' disabled' : ''}>${S.busy ? 'Publishing…' : S.editing ? 'Save changes' : `Publish recipe · +${PTS.post} Tadka`}</button>
      </div>
    </form>
  </section>`;
}

function badgesFor(uid) {
  const d = derive();
  const mine = d.all.filter(r => r.owner === uid);
  const sum = f => mine.reduce((a, r) => a + f(r), 0);
  const likesIn = sum(r => r.st.L.filter(x => x.u !== uid).length);
  const madeIn = sum(r => r.st.M.filter(x => x.u !== uid).length);
  const m = S.members[uid] || sanMember({});
  const ordersIn = new Set(m.sales.map(s => s.o)).size;
  const madeOut = new Set(m.made.filter(x => { const r = d.byId.get(x.r); return r && r.owner !== uid; }).map(x => x.r)).size;
  const commented = new Set(m.comments.filter(c => { const r = d.byId.get(c.r); return r && r.owner !== uid; }).map(c => c.r)).size;
  return [
    {k: 'Pehla Post', d: 'Post your first recipe', have: mine.length, need: 1},
    {k: 'Dil Jeet Liya', d: '25 likes on your recipes', have: likesIn, need: 25},
    {k: 'Crowd Favourite', d: '100 likes on your recipes', have: likesIn, need: 100},
    {k: 'Ghar Ghar Mein', d: '5 people made your recipes', have: madeIn, need: 5},
    {k: 'Taste Tester', d: 'Cook 3 recipes by others', have: madeOut, need: 3},
    {k: 'Chatterbox', d: 'Comment on 5 recipes', have: commented, need: 5},
    {k: 'Dukaan Open', d: 'List a dish or kit for sale', have: mine.some(r => r.sell || r.kit) ? 1 : 0, need: 1},
    {k: 'Pehla Order', d: 'Accept your first order', have: ordersIn, need: 1},
    {k: 'Best Way', d: 'Rank #1 for a dish with 2+ ways', have: mine.some(r => r.rank === 1 && r.ways > 1) ? 1 : 0, need: 1}
  ];
}
function leaderboard() {
  const since = S.lbTab === 'week' ? now() - 7 * DAY : 0;
  const rows = [];
  const ids = new Set([...Object.keys(S.members), ...Object.keys(S.kitchens)]);
  if (S.me) ids.add(S.me);
  for (const uid of ids) {
    const p = pointsFor(uid, since);
    if (p.total > 0 || uid === S.me) rows.push({uid, pts: p.total, lv: levelOf(since ? pointsFor(uid).total : p.total).cur.n, city: (S.members[uid] || {}).city || ''});
  }
  if (!since && S.starters.length) {
    const ks = new Map();
    for (const s of S.starters) { const k = ks.get(s.kitchen) || {sample: s.kitchen, city: s.city, pts: 0}; k.pts += PTS.post + PTS.likeIn * s.base.likes + PTS.madeIn * s.base.made; ks.set(s.kitchen, k); }
    for (const k of ks.values()) rows.push({...k, lv: levelOf(k.pts).cur.n});
  }
  rows.sort((a, b) => b.pts - a.pts);
  rows.forEach((r, i) => r.rank = i + 1);
  let shown = rows.slice(0, 15);
  const meRow = rows.find(r => r.uid && r.uid === S.me);
  if (meRow && !shown.includes(meRow)) shown = [...shown, meRow];
  if (!shown.length || (since && !rows.some(r => r.pts > 0))) return emptyBox('No Tadka earned this week yet', 'Post a recipe or cook one to take the #1 spot.');
  return `<ol class="lb">${shown.map(r => {
    const name = r.sample ? r.sample : displayName(r.uid);
    return `<li class="${r.uid && r.uid === S.me ? 'me' : ''}"><span class="rk">${r.rank}</span>${r.sample ? initialAv(r.sample, 36, hashStr(r.sample)) : avatar(r.uid, 36)}
      <span class="nm"><b>${esc(name)}${r.uid === S.me ? ' (you)' : ''}</b><span>${esc(r.lv)}${r.city ? ' · ' + esc(r.city) : ''}${r.sample ? ' · Sample' : ''}</span></span>
      <span class="pts">${fmtNum(r.pts)}</span></li>`;
  }).join('')}</ol>`;
}
function vRewards() {
  if (S.status !== 'loading') return vNoData();
  const p = S.me ? pointsFor(S.me) : {total: 0, spent: 0, balance: 0};
  const lv = levelOf(p.total);
  const badges = S.me ? badgesFor(S.me) : [];
  return `<section class="pad stack">
    <div class="wallet">
      <div class="row-between"><span class="k">Your Tadka points</span><span class="lvl">${esc(lv.cur.n)}</span></div>
      <div class="wallet-num num">${fmtNum(p.balance)}<small>to spend</small></div>
      ${lv.next ? `<div class="bar" role="progressbar" aria-label="Progress to ${esc(lv.next.n)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${lv.pct}"><span style="width:${lv.pct}%"></span></div><div class="wallet-sub">${fmtNum(lv.next.min - p.total)} more to reach <b>${esc(lv.next.n)}</b></div>` : '<div class="wallet-sub">Top level reached. Legend!</div>'}
      <div class="wallet-cut" aria-hidden="true"></div>
      ${S.me ? `<div class="row-between wallet-foot"><span>Earned ${fmtNum(p.total)} · spent ${fmtNum(p.spent)}</span><button class="btn btn-primary btn-sm" data-act="boost-open">${ic('megaphone', 15)} Boost a recipe</button></div>`
        : `<div class="row-between wallet-foot"><span>Sign in to start earning</span><button class="btn btn-primary btn-sm" data-act="signin">Continue with Google</button></div>`}
    </div>
    <section class="stack" style="gap:8px" aria-label="Leaderboard">
      <div class="sec-title"><h2 class="h2">Leaderboard</h2><div class="seg" role="group" aria-label="Period">${[['week', 'This week'], ['all', 'All time']].map(([k, v]) => `<button aria-pressed="${S.lbTab === k}" data-act="lb-tab" data-v="${k}">${v}</button>`).join('')}</div></div>
      ${leaderboard()}
    </section>
    ${S.me ? `<section class="stack" style="gap:12px" aria-label="Badges"><h2 class="h2">Badges</h2><div class="badges">${badges.map(b => { const ok = b.have >= b.need; return `<div class="badge${ok ? '' : ' locked'}"><span class="stamp${b.k.split(' ').some(w => w.length >= 8) ? ' long' : ''}">${esc(b.k)}</span><span class="badge-d">${esc(b.d)}</span><span class="badge-p">${ok ? 'Earned' : `${Math.min(b.have, b.need)} / ${b.need}`}</span></div>`; }).join('')}</div></section>` : ''}
    <section aria-label="How to earn"><h2 class="h2" style="margin-bottom:6px">How to earn Tadka</h2><ul class="earn">${EARN.map(([l, v]) => `<li><span>${esc(l)}</span><b>+${v}</b></li>`).join('')}</ul></section>
    <aside class="note"><b>How the best way is picked.</b> Every way of making a dish gets a score: likes + 2 × comments + 5 × “I made this”, plus a bonus for ratings above 3★ once 3 people have rated it. Boosting costs ${BOOST.cost} Tadka for ${BOOST.hours} hours in “Promoted”. It never changes the ranking.</aside>
  </section>`;
}

function profileForm() {
  const pf = S.pf;
  return `<form class="form card-form" data-form="profile">
    <label class="field"><span>Kitchen name</span><input id="p-kitchen" type="text" maxlength="40" placeholder="e.g. Meera’s Rasoi" value="${esc(pf.kitchen)}" data-bind="pf.kitchen"></label>
    <label class="field"><span>City or area</span><input id="p-city" type="text" maxlength="40" placeholder="e.g. Andheri, Mumbai" value="${esc(pf.city)}" data-bind="pf.city"></label>
    <label class="field"><span>About your kitchen</span><textarea id="p-bio" maxlength="160" rows="2" placeholder="What you cook best, where you deliver" data-bind="pf.bio">${esc(pf.bio)}</textarea></label>
    <div class="form-actions"><button type="button" class="btn" data-act="profile-cancel">Cancel</button><button class="btn btn-primary btn-block" type="submit">Save</button></div>
  </form>`;
}
function incomingOrders() {
  return S.ordersIn.filter(o => o.seller === S.me && o.buyer !== S.me).sort((a, b) => b.at - a.at);
}
function orderCard(o, asSeller) {
  const r = derive().byId.get(o.r);
  const st = statusOf(o);
  const total = o.price ? inr(o.price * o.qty) : '';
  const who = asSeller ? `${avatar(o.buyer, 32)}<div class="who"><b>${esc(displayName(o.buyer))}</b><span>${ago(o.at)}</span></div>` : `${r ? cover(r, 'thumb') : ''}<div class="who"><b>${esc(r ? kitchenName(r) : 'Removed recipe')}</b><span>${ago(o.at)}</span></div>`;
  const btns = !asSeller ? '' : st === 'sent' ? `<button class="btn btn-sm btn-primary" data-act="ord-status" data-o="${esc(o.id)}" data-s="accepted">Accept</button><button class="btn btn-sm" data-act="ord-status" data-o="${esc(o.id)}" data-s="declined">Decline</button>`
    : st === 'accepted' ? `<button class="btn btn-sm btn-primary" data-act="ord-status" data-o="${esc(o.id)}" data-s="ready">Mark ready</button>`
    : st === 'ready' ? `<button class="btn btn-sm btn-primary" data-act="ord-status" data-o="${esc(o.id)}" data-s="done">Mark delivered</button>` : '';
  return `<div class="order"><div class="order-top">${who}<span class="status ${st}">${STATUS_LABEL[st]}</span></div>
    <div class="order-body">${o.qty} × ${esc((r && r.dish) || o.dish || 'item')}${o.kind === 'kit' ? ' ingredient kit' : ''}${total ? ' · <b>' + total + '</b>' : ''}${o.when ? ' · for ' + esc(o.when) : ''}${o.note ? `<br><q>${esc(o.note)}</q>` : ''}</div>
    ${btns ? `<div class="chips">${btns}</div>` : ''}</div>`;
}
function activity() {
  const d = derive(); const ev = [];
  for (const r of d.all) {
    if (r.owner !== S.me) continue;
    for (const l of r.st.L) if (l.u !== S.me) ev.push({u: l.u, at: l.at, t: 'liked', r, p: PTS.likeIn});
    for (const c of r.st.C) if (c.u !== S.me) ev.push({u: c.u, at: c.at, t: 'commented on', r, p: PTS.commentIn, x: c.t});
    for (const m of r.st.M) if (m.u !== S.me) ev.push({u: m.u, at: m.at, t: 'made', r, p: PTS.madeIn, x: '★'.repeat(m.s)});
  }
  const sold = new Set(myMember().sales.map(s => s.o));
  for (const o of incomingOrders()) ev.push({u: o.buyer, at: o.at, t: o.kind === 'kit' ? 'ordered a kit for' : 'ordered', r: d.byId.get(o.r) || {dish: o.dish}, p: sold.has(o.id) ? PTS.orderIn : 0});
  for (const f of (d.followers.get(S.me) || [])) ev.push({u: f.u, at: f.at, t: 'followed your kitchen', p: PTS.follower});
  ev.sort((a, b) => b.at - a.at);
  if (!ev.length) return emptyBox('No activity yet', 'When people like, comment on, cook or order your recipes, it shows up here with the Tadka you earned.');
  return `<div>${ev.slice(0, 40).map(e => `<div class="ev">${avatar(e.u, 32)}<div><b>${esc(displayName(e.u))}</b> ${e.t}${e.r ? ` <b>${esc(e.r.dish)}</b>` : ''}${e.x ? `<small>${esc(e.x.slice(0, 90))}</small>` : ''}<small>${ago(e.at)}</small></div><span class="plus-pts">${e.p ? '+' + e.p : ''}</span></div>`).join('')}</div>`;
}
function vMe() {
  if (S.status !== 'loading') return vNoData();
  if (!S.me) return S.authReady ? emptyBox('Set up your kitchen', 'Sign in with Google to post recipes, sell your food, follow cooks and earn Tadka points. Browsing and search work without signing in.', '<button class="btn btn-ink" data-act="signin">Continue with Google</button>') : `<div class="pad"><div class="skel" style="height:120px"></div></div>`;
  const d = derive();
  const m = myMember();
  const name = (S.meInfo && S.meInfo.name) || personName(S.me);
  const mine = d.all.filter(r => r.owner === S.me).sort((a, b) => b.at - a.at);
  const likesIn = mine.reduce((a, r) => a + r.st.L.filter(x => x.u !== S.me).length, 0);
  const madeIn = mine.reduce((a, r) => a + r.st.M.filter(x => x.u !== S.me).length, 0);
  const followers = (d.followers.get(S.me) || []).length;
  const inc = incomingOrders();
  const waiting = inc.filter(o => statusOf(o) === 'sent').length;
  let body = '';
  if (S.meTab === 'recipes') {
    body = mine.length ? `<ul class="list">${mine.map(r => `<li class="list-row"><div class="lr-hit" role="button" tabindex="0" data-act="open" data-id="${esc(r.id)}">${cover(r, 'thumb')}<div class="lr-main"><div class="lr-title">${esc(r.dish)}</div><div class="lr-sub">${esc(r.title)}</div><div class="lr-sub">${fmtNum(r.st.likes)} likes · ${fmtNum(r.st.made)} made · ${r.st.comments} comments${r.ways > 1 ? ` · #${r.rank} of ${r.ways}` : ''}${d.boosts.some(b => b.r === r.id) ? ' · <span class="tag tag-promo">Boosted</span>' : ''}</div></div></div>
      <div class="lr-actions"><button class="icon-btn sm" data-act="edit-recipe" data-id="${esc(r.id)}" aria-label="Edit ${esc(r.dish)}">${ic('edit', 16)}</button><button class="icon-btn sm" data-act="del-recipe" data-id="${esc(r.id)}" aria-label="Delete ${esc(r.dish)}">${ic('trash', 16)}</button></div></li>`).join('')}</ul>`
      : emptyBox('No recipes yet', `Share your first one and earn +${PTS.post} Tadka.`, `<button class="btn btn-primary" data-act="tab" data-tab="post">${ic('plus', 16)} Share a recipe</button>`);
  } else if (S.meTab === 'saved') {
    const rs = S.saves.map(id => d.byId.get(id)).filter(Boolean);
    body = rs.length ? `<div class="grid">${rs.map(r => card(r)).join('')}</div>` : emptyBox('Nothing saved yet', 'Tap the bookmark on any recipe to keep it here.');
  } else if (S.meTab === 'cooked') {
    const rs = [...m.made].sort((a, b) => b.at - a.at).map(x => ({x, r: d.byId.get(x.r)})).filter(o => o.r);
    body = rs.length ? `<ul class="list">${rs.map(({x, r}) => `<li class="list-row"><div class="lr-hit" role="button" tabindex="0" data-act="open" data-id="${esc(r.id)}">${cover(r, 'thumb')}<div class="lr-main"><div class="lr-title">${esc(r.dish)}</div><div class="lr-sub">${esc(r.title)} · ${esc(kitchenName(r))}</div><div class="lr-sub" aria-label="You rated it ${x.s} stars">${'★'.repeat(x.s)}${'☆'.repeat(5 - x.s)} · ${ago(x.at)}</div></div></div></li>`).join('')}</ul>`
      : emptyBox('You haven’t marked anything as cooked', 'Tap “I made this” on a recipe after you cook it. You earn Tadka and help others find the best way.');
  } else if (S.meTab === 'orders') {
    const myOrders = [...S.ordersOut, ...S.demoOrders].sort((a, b) => b.at - a.at);
    body = `<div class="stack" style="gap:14px">
      ${mine.some(r => r.sell || r.kit) || inc.length ? `<div class="stack" style="gap:10px"><h3 class="h2" style="font-size:19px">Orders for your kitchen</h3>${inc.length ? `<div class="orders">${inc.map(o => orderCard(o, true)).join('')}</div>` : '<p class="hint">No orders yet. Share your recipe link on WhatsApp to get the first one.</p>'}</div>` : ''}
      <div class="stack" style="gap:10px"><h3 class="h2" style="font-size:19px">Your orders</h3>${myOrders.length ? `<div class="orders">${myOrders.map(o => orderCard(o, false)).join('')}</div>` : '<p class="hint">Dishes and kits you order from cooks show up here.</p>'}</div>
    </div>`;
  } else body = activity();
  return `<section class="pad stack">
    <div class="profile">${avatar(S.me, 60)}
      <div class="profile-main"><h1 class="h1" style="font-size:27px">${esc(m.kitchen || name || 'Your kitchen')}</h1>
        <p class="hint">${[m.kitchen && name ? esc(name) : '', m.city ? esc(m.city) : '', esc(levelOf(pointsFor(S.me).total).cur.n)].filter(Boolean).join(' · ')}</p>
        ${m.bio ? `<p style="font-size:14.5px">${esc(m.bio)}</p>` : ''}</div>
    </div>
    <div class="row-between">
      <div class="seg" role="group" aria-label="I’m here to">${[['cook', 'I cook'], ['foodie', 'I’m a foodie']].map(([k, v]) => `<button aria-pressed="${m.role === k}" data-act="role" data-v="${k}" data-stay="1">${v}</button>`).join('')}</div>
      ${S.pf ? '' : `<button class="btn btn-sm" data-act="profile-edit">${ic('edit', 15)} Edit profile</button>`}
    </div>
    ${S.pf ? profileForm() : ''}
    <div class="stats4"><div><b>${mine.length}</b><span>Recipes</span></div><div><b>${fmtNum(likesIn)}</b><span>Likes</span></div><div><b>${fmtNum(madeIn)}</b><span>Cooked by others</span></div><div><b>${fmtNum(followers)}</b><span>Followers</span></div></div>
    <div class="chips scroll-x" role="group" aria-label="Show">${ME_TABS.map(([k, v]) => `<button class="chip" aria-pressed="${S.meTab === k}" data-act="me-tab" data-v="${k}">${v}${k === 'orders' && waiting ? ` <span class="dot">${waiting}</span>` : ''}</button>`).join('')}</div>
    <div>${body}</div>
    ${S.isOwner ? '<p class="note"><b>You’re a FoodHub admin.</b> You can remove any comment or recipe from its page. Sample recipes are switched on or off with showSamples in config.js.</p>' : ''}
    ${!ADMIN_UIDS.length ? `<fieldset><legend>Hub owner setup</legend>
      <p class="hint">To become the admin who can remove spam, copy your user ID into <b>adminUids</b> in config.js and into <b>isAdmin()</b> in firestore.rules, then redeploy and publish the rules. This box disappears once an admin is set.</p>
      <div class="uid-row"><code class="uid">${esc(S.me)}</code><button class="btn btn-sm" data-act="copy-uid">${ic('copy', 15)} Copy</button></div>
    </fieldset>` : ''}
    <div><button class="link small" data-act="signout">Sign out</button></div>
  </section>`;
}

/* ---------- modals ---------- */
function vModal() {
  const mo = S.modal; if (!mo) return '';
  const head = t => `<div class="row-between"><h2 class="h2" id="mt">${t}</h2><button class="icon-btn" data-act="modal-close" aria-label="Close">${ic('close')}</button></div>`;
  const wrap = inner => `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="mt">${inner}</div>`;
  const d = derive();
  if (mo.type === 'made') {
    const r = d.byId.get(mo.id); if (!r) return '';
    return wrap(`${head('Maine banaya!')}<p>How did your ${esc(r.dish)} turn out?</p>
      <div class="stars-in" role="radiogroup" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => `<button role="radio" aria-checked="${mo.s === n}" class="${mo.s >= n ? 'on' : ''}" data-act="made-star" data-v="${n}" aria-label="${n} ${plural(n, 'star')}">${ic('star', 24, mo.s >= n)}</button>`).join('')}</div>
      <label class="field"><span>What did you change? (optional)</span><textarea id="m-note" maxlength="200" rows="2" placeholder="e.g. Used less chilli, added kasuri methi" data-bind="modal.n">${esc(mo.n || '')}</textarea></label>
      <div class="err" role="alert">${esc(mo.err || '')}</div>
      <button class="btn btn-primary btn-block" data-act="made-save">${mo.edit ? 'Update rating' : `Save · +${PTS.madeOut} Tadka`}</button>`);
  }
  if (mo.type === 'order') {
    const r = d.byId.get(mo.id); if (!r) return '';
    const offer = mo.kind === 'kit' ? r.kit : r.sell; if (!offer) return '';
    return wrap(`${head(mo.kind === 'kit' ? 'Get the ingredient kit' : 'Order this dish')}
      <p><b>${esc(r.dish)}</b> · ${esc(r.title)}<br><span class="hint">from ${esc(kitchenName(r))}${r.sell && r.sell.area ? ' · ' + esc(r.sell.area) : ''}</span></p>
      ${mo.kind === 'kit' ? `<p class="hint">${esc(offer.has)}</p>` : ''}
      <div class="row-between"><span><b>${inr(offer.price)}</b> ${mo.kind === 'kit' ? 'per kit' : '/ ' + esc(offer.per || 'plate')}</span>
        <div class="stepper" role="group" aria-label="Quantity"><button data-act="ord-qty" data-d="-1" aria-label="One less">${ic('minus', 16)}</button><span class="num">${mo.qty}</span><button data-act="ord-qty" data-d="1" aria-label="One more">${ic('plus', 16)}</button></div></div>
      <label class="field"><span>When do you need it?</span><input id="m-when" type="text" maxlength="60" placeholder="e.g. Sunday lunch" value="${esc(mo.when || '')}" data-bind="modal.when"></label>
      <label class="field"><span>Delivery or pickup details${r.sample ? '' : ' *'}</span><textarea id="m-note" maxlength="300" rows="2" placeholder="Area, landmark, how the cook can reach you" data-bind="modal.note">${esc(mo.note || '')}</textarea></label>
      <p class="hint">${r.sample ? 'This is a sample kitchen, so the order is only a demo.' : 'There’s no online payment here: you pay the cook directly. Only you and the cook can see this order.'}</p>
      <div class="err" role="alert">${esc(mo.err || '')}</div>
      <button class="btn btn-primary btn-block" data-act="ord-send">Send order request · ${inr(offer.price * mo.qty)}</button>`);
  }
  if (mo.type === 'boost') {
    const p = pointsFor(S.me);
    const mine = d.all.filter(r => r.owner === S.me);
    const active = new Set(d.boosts.map(b => b.r));
    return wrap(`${head('Boost a recipe')}
      <p>Put one of your recipes in “Promoted” at the top of Home for ${BOOST.hours} hours. It costs ${BOOST.cost} Tadka and you have <b>${fmtNum(p.balance)}</b>.</p>
      ${mine.length ? `<div class="pick" role="radiogroup" aria-label="Recipe to boost">${mine.map(r => `<label class="pick-row"><input type="radio" name="boost" value="${esc(r.id)}" ${mo.id === r.id ? 'checked' : ''} ${active.has(r.id) ? 'disabled' : ''}><span>${esc(r.dish)} · ${esc(r.title)}${active.has(r.id) ? ' <span class="tag tag-promo">Boosted</span>' : ''}</span></label>`).join('')}</div>` : '<p class="hint">Post a recipe first, then boost it.</p>'}
      <div class="err" role="alert">${esc(mo.err || '')}</div>
      <button class="btn btn-primary btn-block" data-act="boost-go"${mine.length ? '' : ' disabled'}>Boost for ${BOOST.cost} Tadka</button>`);
  }
  if (mo.type === 'signin') return wrap(`${head('Join FoodHub')}
      <p>Sign in to like, comment, post your recipes, take orders and earn Tadka points.</p>
      <button class="btn btn-ink btn-block" data-act="signin">Continue with Google</button>
      <p class="hint">Your Google name and photo appear on your recipes and comments. Your email is never shown.</p>`);
  if (mo.type === 'confirm') return wrap(`${head(esc(mo.title))}<p>${esc(mo.body)}</p><div class="form-actions"><button class="btn" data-act="modal-close">Cancel</button><button class="btn btn-ink btn-block" data-act="confirm-yes">${esc(mo.yes)}</button></div>`);
  if (mo.type === 'copy') return wrap(`${head('Copy this')}<p class="hint">Copying isn’t allowed here. Select the text and copy it yourself.</p><textarea id="m-copy" rows="8" readonly>${esc(mo.text)}</textarea>`);
  return '';
}
function vCook() {
  const c = S.cook; if (!c) return '';
  const r = derive().byId.get(c.id); if (!r) return '';
  const i = Math.min(c.i, r.steps.length - 1), n = r.steps.length;
  const f = (S.serves[r.id] || r.serves) / r.serves;
  const ings = stepIngs(r, r.steps[i]);
  return `<div class="cook" role="dialog" aria-modal="true" aria-label="Cook mode">
    <div class="row-between"><span class="cook-k">Step ${i + 1} of ${n}</span><button class="icon-btn" data-act="cook-close" aria-label="Close cook mode">${ic('close')}</button></div>
    <div class="cook-dish">${esc(r.dish)}</div>
    <div class="cook-dots" aria-hidden="true">${r.steps.map((_, j) => `<span class="${j <= i ? 'on' : ''}"></span>`).join('')}</div>
    <p class="cook-step" aria-live="polite">${withTimers(esc(r.steps[i]))}</p>
    ${ings.length ? `<div class="cook-ings"><span class="cook-k">You’ll need</span>${ings.map(x => { const L = ingLine(x, f); return `<span class="cook-ing">${esc((L.qty ? L.qty + ' ' : '') + L.name)}</span>`; }).join('')}</div>` : ''}
    <div class="cook-nav"><button class="btn" data-act="cook-step" data-d="-1"${i === 0 ? ' disabled' : ''}>Back</button>${i < n - 1 ? '<button class="btn btn-primary" data-act="cook-step" data-d="1">Next step</button>' : `<button class="btn btn-primary" data-act="cook-done">${r.owner === S.me ? 'Done' : 'Done! Rate it'}</button>`}</div>
  </div>`;
}

/* ---------- render ---------- */
const VIEWS = {home: vHome, search: vSearch, post: vPost, rewards: vRewards, me: vMe};
let queued = false, last = {main: '', tab: '', sheet: '', modal: '', cook: '', banner: '', open: null};
function scheduleRender() { if (!queued) { queued = true; requestAnimationFrame(render); } }
function bump() { dataVersion++; scheduleRender(); }
function captureFocus() {
  const a = document.activeElement;
  if (!a || !a.id || a === document.body) return null;
  let s = null, e = null;
  try { s = a.selectionStart; e = a.selectionEnd; } catch (err) { /* not a text field */ }
  return {id: a.id, s, e};
}
function restoreFocus(k) {
  if (!k) return;
  const el = document.getElementById(k.id);
  if (!el || el === document.activeElement) return;
  el.focus({preventScroll: true});
  try { if (k.s != null && el.setSelectionRange) el.setSelectionRange(k.s, k.e); } catch (err) { /* ignore */ }
}
function swap(el, key, html) {
  if (last[key] === html) return false;
  el.innerHTML = html; last[key] = html; return true;
}
function render() {
  queued = false;
  const keep = captureFocus();
  // top bar
  const p = S.me && S.status === 'loading' ? pointsFor(S.me) : null;
  swap($('#top'), 'top', `<button class="brand" data-act="tab" data-tab="home" aria-label="FoodHub home">Food<span>Hub</span></button><span class="top-sp"></span>
    <button class="tadka-pill" data-act="tab" data-tab="rewards" aria-label="Tadka points: ${p ? p.balance : 0}">${ic('flame', 17, true)}<span class="num">${p ? fmtNum(p.balance) : '0'}</span></button>
    ${S.me ? `<button class="me-btn" data-act="tab" data-tab="me" aria-label="Your kitchen">${avatar(S.me, 32)}</button>`
      : S.status === 'loading' && S.authReady ? '<button class="btn btn-sm btn-ink" data-act="signin">Sign in</button>' : ''}`);
  let banner = '';
  if (S.dbErr) banner = S.dbErr;
  else if (S.slow) banner = 'Can’t reach FoodHub right now. What you see may be out of date.';
  swap($('#banner'), 'banner', banner ? `<div class="banner" role="status">${esc(banner)}</div>` : '');
  // main
  const main = $('#main');
  const sameTab = last.tab === S.tab;
  const scroll = main.scrollTop;
  swap(main, 'main', VIEWS[S.tab]());
  main.scrollTop = sameTab ? scroll : 0;
  last.tab = S.tab;
  swap($('#tabs'), 'tabs', TAB_DEF.map(([k, l, icon]) => k === 'post'
    ? `<button class="tab tab-post" data-act="tab" data-tab="post" aria-current="${S.tab === 'post' ? 'page' : 'false'}"><span class="plus">${ic('plus', 24)}</span>${l}</button>`
    : `<button class="tab" data-act="tab" data-tab="${k}" aria-current="${S.tab === k ? 'page' : 'false'}">${ic(icon, 22)}${l}</button>`).join(''));
  // recipe sheet
  const sheet = $('#sheet');
  if (S.open) {
    const body = $('#sheet-body');
    const sc = body && last.open === S.open ? body.scrollTop : 0;
    const fresh = last.open !== S.open;
    sheet.hidden = false;
    swap(sheet, 'sheet', vDetail(S.open));
    const nb = $('#sheet-body'); if (nb) nb.scrollTop = sc;
    if (fresh) { const b = sheet.querySelector('.sheet-bar .icon-btn'); if (b) b.focus({preventScroll: true}); }
    last.open = S.open;
  } else if (!sheet.hidden) { sheet.hidden = true; swap(sheet, 'sheet', ''); last.open = null; }
  // modal + cook
  const modal = $('#modal');
  const mh = vModal();
  modal.hidden = !mh;
  if (swap(modal, 'modal', mh) && mh && !modal.contains(document.activeElement)) { const b = modal.querySelector('.modal-card button, .modal-card textarea'); if (b && !keep) b.focus({preventScroll: true}); }
  const cook = $('#cook');
  const ch = vCook();
  cook.hidden = !ch;
  swap(cook, 'cook', ch);
  restoreFocus(keep);
}
function refreshLive(which) {
  const el = document.getElementById(which);
  if (!el) return;
  if (which === 'results') el.innerHTML = dishResults();
  if (which === 'dish-hint') el.textContent = dishHint();
  last.main = '';
}

/* ---------- writing (each person writes only their own documents) ---------- */
function canAct() {
  if (S.status !== 'loading' || !S.db) { toast('FoodHub isn’t connected yet.'); return false; }
  if (!S.me) { S.modal = {type: 'signin'}; scheduleRender(); return false; }
  if (!(S.def.members && S.def.kitchens)) { toast('Still loading. Try again in a moment.'); return false; }
  return true;
}
const writeMsg = e => {
  const c = e && e.code;
  return c === 'permission_denied' ? 'Not allowed. Sign in again, and check that the rules from firestore.rules are published.'
    : c === 'resource_exhausted' ? 'FoodHub hit today’s free database limit. Try again tomorrow.'
    : 'Couldn’t save that. Check your connection and try again.';
};
function payloadOf(coll) {
  return coll === 'members' ? {...S.members[S.me], v: 1} : {recipes: S.kitchens[S.me].recipes.map(storeRecipe)};
}
function saveMine(coll, fields) {
  const store = coll === 'members' ? S.members : S.kitchens;
  const cur = store[S.me] || (coll === 'members' ? sanMember({}) : {recipes: []});
  const merged = {...cur, ...fields};
  const local = coll === 'members' ? sanMember(merged) : sanKitchen({recipes: merged.recipes.map(r => r.ks ? storeRecipe(r) : r)});
  const size = JSON.stringify(coll === 'members' ? local : {recipes: local.recipes.map(storeRecipe)}).length;
  if (size > 240000) { toast(coll === 'kitchens' ? 'Your kitchen is full. Delete an old recipe to post more.' : 'Your activity history is full.'); return false; }
  store[S.me] = local;
  pending[coll]++;
  bump();
  Q[coll] = Q[coll].then(() => doWrite(coll, fields)).catch(err => writeFailed(coll, err)).finally(() => { pending[coll]--; });
  return true;
}
async function doWrite(coll, fields, retried) {
  const ref = S.db.collection(coll).doc(S.me);
  try {
    if (!exists[coll]) { const snap = await ref.get(); if (snap && snap.exists) exists[coll] = true; }
    if (exists[coll]) await ref.update(JSON.parse(JSON.stringify(fields)));
    else { await ref.set(JSON.parse(JSON.stringify({...payloadOf(coll), joined: now()}))); exists[coll] = true; }
  } catch (e) {
    if (!retried && e && e.code === 'unavailable') { await sleep(600 + Math.random() * 900); return doWrite(coll, fields, true); }
    throw e;
  }
}
function writeFailed(coll, err) {
  const code = err && err.code;
  const store = coll === 'members' ? S.members : S.kitchens;
  if (serverMine[coll]) store[S.me] = serverMine[coll]; else delete store[S.me];
  toast(writeMsg(err));
  bump();
}
function writeSaves(ids) {
  if (!S.db || !S.me) { toast('Sign in to save recipes.'); return; }
  const before = S.saves;
  S.saves = ids; pending.saves++; bump();
  Q.saves = Q.saves.then(() => S.db.doc('data/users/' + S.me + '/saves').set({ids, at: now()}))
    .catch(() => { S.saves = before; toast('Couldn’t save that recipe.'); bump(); })
    .finally(() => { pending.saves--; });
}
function uploadMsg(e) {
  const c = e && e.code;
  return c === 'too_large' ? 'That photo is too big. Try a smaller one.' : c === 'unsupported_type' ? 'Use a JPG, PNG or WebP photo.'
    : c === 'permission_denied' ? 'Photo upload was refused. Check that the rules from firestore.rules are published.'
    : 'Couldn’t upload the photo. Try again, or publish without it.';
}
/* Photos are shrunk to a small JPEG and kept in Firestore itself, so the free Spark plan is enough (no Cloud Storage bucket needed). */
async function compressImage(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch (e) { throw {code: 'unsupported_type'}; }
  for (const [max, q] of [[1080, 0.75], [900, 0.68], [720, 0.6], [560, 0.55]]) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise(res => c.toBlob(res, 'image/jpeg', q));
    if (b && b.size < 640000) return b;
  }
  throw {code: 'too_large'};
}
const DATA_IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const PHOTO = new Map();
function dataUrlToBlob(u) {
  const bin = atob(u.slice(u.indexOf(',') + 1));
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], {type: u.slice(5, u.indexOf(';'))});
}
const blobToDataUrl = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); });
function photoSrc(id) {
  id = validAsset(id);
  if (!id) return '';
  const v = PHOTO.get(id);
  if (typeof v === 'string' && v.startsWith('blob:')) return v;
  if (v === undefined && S.db) {
    PHOTO.set(id, 'loading');
    S.db.doc('photos/' + id).get().then(s => {
      const d = s.exists ? s.data() : null;
      if (d && typeof d.data === 'string' && DATA_IMG.test(d.data)) { PHOTO.set(id, URL.createObjectURL(dataUrlToBlob(d.data))); bump(); }
      else PHOTO.set(id, 'missing');
    }).catch(() => PHOTO.set(id, 'missing'));
  }
  return '';
}
async function uploadPhoto(blob) {
  const data = await blobToDataUrl(blob);
  if (!DATA_IMG.test(data) || data.length > 900000) throw {code: 'too_large'};
  const id = newId('p');
  await S.db.doc('photos/' + id).set({owner: S.me, data, at: now()});
  PHOTO.set(id, URL.createObjectURL(blob));
  return id;
}
function deletePhoto(id) { if (validAsset(id) && S.db) S.db.doc('photos/' + id).delete().catch(() => {}); }

/* ---------- navigation ---------- */
function go(tab) {
  if (!TABS.includes(tab)) return;
  S.tab = tab; S.open = null;
  if (location.hash !== '#' + tab) location.hash = tab; else scheduleRender();
  scheduleRender();
}
function openRecipe(id) { if (location.hash !== '#recipe-' + id) location.hash = 'recipe-' + id; S.open = id; scheduleRender(); }
function closeRecipe() { S.open = null; if (location.hash !== '#' + S.tab) location.hash = S.tab; scheduleRender(); }
function applyHash() {
  let h = '';
  try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { h = ''; }
  if (h.startsWith('recipe-') && RID.test(h.slice(7))) S.open = h.slice(7);
  else if (TABS.includes(h)) { S.tab = h; S.open = null; }
  else S.open = null;
  scheduleRender();
}
function askConfirm(title, body, yes, fn) { S.modal = {type: 'confirm', title, body, yes, fn}; scheduleRender(); }
let toastT = 0;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800);
}
function copyText(text, ok) {
  try {
    const p = navigator.clipboard && navigator.clipboard.writeText(text);
    if (!p) throw new Error('no clipboard');
    p.then(() => toast(ok), () => { S.modal = {type: 'copy', text}; scheduleRender(); });
  } catch (e) { S.modal = {type: 'copy', text}; scheduleRender(); }
}

/* ---------- timers + cook mode ---------- */
let timerInt = 0, audioCtx = null, wakeLock = null;
function tickTimer() {
  const box = $('#timer'), t = S.timer;
  if (!t) { box.hidden = true; clearInterval(timerInt); return; }
  const left = Math.max(0, Math.round((t.end - now()) / 1000));
  if (!left && !t.done) { t.done = true; beep(); }
  box.hidden = false;
  box.classList.toggle('done', t.done);
  box.querySelector('.t-left').textContent = t.done ? 'Time’s up!' : fmtClock(left);
  box.querySelector('.t-label').textContent = t.label;
  box.querySelector('button').textContent = t.done ? 'OK' : 'Stop';
}
function beep() {
  try {
    if (!audioCtx) return;
    [0, 0.35, 0.7].forEach(off => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      const st = audioCtx.currentTime + off;
      g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.3, st + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.25);
      o.start(st); o.stop(st + 0.3);
    });
  } catch (e) { /* audio blocked */ }
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* ignore */ }
}
async function setWake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}

/* ---------- actions ---------- */
const ACT = {
  'tab': el => { if (el.dataset.tab === 'post' && !S.editing && S.tab !== 'post') S.formErr = ''; go(el.dataset.tab); },
  'open': el => openRecipe(el.dataset.id),
  'close': () => closeRecipe(),
  'find': el => { S.mode = 'dish'; S.q = el.dataset.q || ''; S.heroQ = ''; S.compare = null; go('search'); },
  'feed-cat': el => { S.feedCat = el.dataset.v; scheduleRender(); },
  'feed-sort': el => { S.feedSort = el.dataset.v === 'new' ? 'new' : 'popular'; scheduleRender(); },
  'mode': el => { S.mode = el.dataset.v === 'ing' ? 'ing' : 'dish'; scheduleRender(); },
  'filter': el => { const k = el.dataset.v; S.filters[k] = !S.filters[k]; scheduleRender(); },
  'compare': el => { S.compare = S.compare === el.dataset.k ? null : el.dataset.k; scheduleRender(); },
  'have-add': el => { addHave(el.dataset.v); },
  'have-rm': el => { S.have.splice(+el.dataset.i, 1); scheduleRender(); },
  'have-clear': () => { S.have = []; scheduleRender(); },
  'post-dish': el => { S.editing = null; S.draft = newDraft(); S.draft.dish = el.dataset.q || ''; S.formErr = ''; go('post'); },
  'welcome-off': () => { S.welcomeOff = true; try { localStorage.setItem('fh-welcome-off', '1'); } catch (e) { /* ignore */ } scheduleRender(); },
  'role': el => {
    if (!canAct()) return;
    const v = el.dataset.v === 'cook' ? 'cook' : 'foodie';
    saveMine('members', {role: v});
    if (el.dataset.stay) return;
    if (v === 'cook') { S.pf = {kitchen: myMember().kitchen, city: myMember().city, bio: myMember().bio}; go('me'); toast('Name your kitchen to get started'); }
    else go('search');
  },
  'like': el => {
    const id = el.dataset.id; if (!canAct()) return;
    const likes = myMember().likes, has = likes.some(l => l.r === id);
    saveMine('members', {likes: has ? likes.filter(l => l.r !== id) : [...likes, {r: id, at: now()}]});
    const r = derive().byId.get(id);
    if (!has && r && r.owner && r.owner !== S.me) toast(`Liked. ${kitchenName(r)} earns +${PTS.likeIn} Tadka`);
  },
  'save': el => { const id = el.dataset.id; const has = S.saves.includes(id); writeSaves(has ? S.saves.filter(x => x !== id) : [...S.saves, id]); toast(has ? 'Removed from saved' : 'Saved. Find it in Me → Saved'); },
  'follow': el => {
    const u = el.dataset.u; if (!canAct() || u === S.me) return;
    const f = myMember().follows, has = f.some(x => x.u === u);
    saveMine('members', {follows: has ? f.filter(x => x.u !== u) : [...f, {u, at: now()}]});
    if (!has) toast(`Following ${displayName(u)}`);
  },
  'serves': el => { const r = derive().byId.get(el.dataset.id); if (!r) return; S.serves[r.id] = Math.min(50, Math.max(1, (S.serves[r.id] || r.serves) + +el.dataset.d)); scheduleRender(); },
  'check': el => { const id = el.dataset.id, i = +el.dataset.i; const c = S.checked[id] || []; S.checked[id] = c.includes(i) ? c.filter(x => x !== i) : [...c, i]; scheduleRender(); },
  'copy-list': el => {
    const r = derive().byId.get(el.dataset.id); if (!r) return;
    const sv = S.serves[r.id] || r.serves, f = sv / r.serves, c = S.checked[r.id] || [];
    const lines = r.ing.filter((x, i) => !c.includes(i) && !x.staple).map(x => { const L = ingLine(x, f); return '- ' + (L.qty ? L.qty + ' ' : '') + L.name; });
    copyText(`Shopping list: ${r.dish} (${sv} ${plural(sv, 'serving')})\n${lines.join('\n')}`, 'Shopping list copied');
  },
  'to-comments': () => { const el = $('#comments'); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); },
  'cook': el => { S.cook = {id: el.dataset.id, i: 0}; setWake(true); scheduleRender(); },
  'cook-step': el => { if (!S.cook) return; const r = derive().byId.get(S.cook.id); if (!r) return; S.cook.i = Math.min(r.steps.length - 1, Math.max(0, S.cook.i + +el.dataset.d)); scheduleRender(); },
  'cook-close': () => { S.cook = null; setWake(false); scheduleRender(); },
  'cook-done': () => { const id = S.cook && S.cook.id; S.cook = null; setWake(false); const r = derive().byId.get(id); if (r && r.owner !== S.me) openMade(id); scheduleRender(); },
  'timer': el => {
    const secs = parseInt(el.dataset.s, 10); if (!secs) return;
    try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.resume) audioCtx.resume(); } catch (e) { audioCtx = null; }
    S.timer = {end: now() + secs * 1000, label: el.dataset.l || '', done: false};
    clearInterval(timerInt); timerInt = setInterval(tickTimer, 1000); tickTimer();
  },
  'timer-stop': () => { S.timer = null; tickTimer(); },
  'made': el => openMade(el.dataset.id),
  'made-star': el => { if (S.modal) { S.modal.s = +el.dataset.v; S.modal.err = ''; scheduleRender(); } },
  'made-save': () => {
    const mo = S.modal; if (!mo || !canAct()) return;
    if (!(mo.s >= 1)) { mo.err = 'Tap a star rating first.'; scheduleRender(); return; }
    const r = derive().byId.get(mo.id); if (!r) return;
    const prev = myMadeOf(mo.id);
    const made = myMember().made.filter(x => x.r !== mo.id);
    made.push({r: mo.id, s: mo.s, n: clean(mo.n, 200), at: prev ? prev.at : now()});
    if (saveMine('members', {made})) {
      S.modal = null;
      toast(prev ? 'Rating updated' : r.owner === S.me ? 'Saved' : r.sample ? `Shabaash! +${PTS.madeOut} Tadka` : `Shabaash! +${PTS.madeOut} Tadka for you, +${PTS.madeIn} for ${kitchenName(r)}`);
      scheduleRender();
    }
  },
  'order': el => { if (!canAct()) return; S.modal = {type: 'order', id: el.dataset.id, kind: el.dataset.kind === 'kit' ? 'kit' : 'dish', qty: 1, when: '', note: ''}; scheduleRender(); },
  'ord-qty': el => { if (S.modal) { S.modal.qty = Math.min(50, Math.max(1, S.modal.qty + +el.dataset.d)); scheduleRender(); } },
  'ord-send': () => {
    const mo = S.modal; if (!mo || !canAct()) return;
    const r = derive().byId.get(mo.id); if (!r) return;
    const offer = mo.kind === 'kit' ? r.kit : r.sell; if (!offer) return;
    const base = {r: r.id, dish: r.dish, title: r.title, kind: mo.kind, qty: mo.qty, price: offer.price, when: clean(mo.when, 60), note: String(mo.note || '').trim().slice(0, 300), at: now(), status: 'sent', statusAt: now()};
    if (r.sample) {
      S.demoOrders.push({...base, id: newId('o'), buyer: S.me, seller: '', demo: true});
      S.modal = null; toast('Demo order saved. See it in Me → Orders.'); scheduleRender(); return;
    }
    if (r.owner === S.me) { mo.err = 'This is your own dish.'; scheduleRender(); return; }
    if (!base.note) { mo.err = 'Add delivery or pickup details so the cook can reach you.'; scheduleRender(); return; }
    const id = newId('o');
    S.modal = null; scheduleRender();
    S.db.doc('orders/' + id).set({...base, buyer: S.me, seller: r.owner})
      .then(() => toast(`Order request sent to ${kitchenName(r)}. They’ll confirm it here.`), e => toast(writeMsg(e)));
  },
  'ord-status': el => {
    const s = el.dataset.s, id = el.dataset.o;
    if (!canAct() || !STATUSES.includes(s)) return;
    const o = S.ordersIn.find(x => x.id === id); if (!o) return;
    const before = o.status;
    o.status = s; bump();
    S.db.doc('orders/' + id).update({status: s, statusAt: now()})
      .then(() => toast(s === 'declined' ? 'Order declined' : s === 'accepted' ? `Order accepted · +${PTS.orderIn} Tadka` : 'Order updated'), e => { o.status = before; bump(); toast(writeMsg(e)); });
    if (s === 'accepted' && !myMember().sales.some(x => x.o === id)) saveMine('members', {sales: [...myMember().sales, {o: id, at: now()}]});
  },
  'signin': () => signIn(),
  'signout': () => askConfirm('Sign out of FoodHub?', 'You can still browse and search. Sign in again any time.', 'Sign out', signOutNow),
  'copy-uid': () => { if (S.me) copyText(S.me, 'User ID copied'); },
  'reload': () => location.reload(),
  'boost-open': () => { if (!canAct()) return; S.modal = {type: 'boost', id: null}; scheduleRender(); },
  'boost-go': () => {
    const mo = S.modal; if (!mo || !canAct()) return;
    if (!mo.id) { mo.err = 'Pick a recipe to boost.'; scheduleRender(); return; }
    const bal = pointsFor(S.me).balance;
    if (bal < BOOST.cost) { mo.err = `You need ${BOOST.cost - bal} more Tadka. Post or cook recipes to earn it.`; scheduleRender(); return; }
    if (saveMine('members', {boosts: [...myMember().boosts, {r: mo.id, at: now(), until: now() + BOOST.hours * 3600000}]})) { S.modal = null; toast('Boosted for 24 hours. It’s under “Promoted” on Home.'); scheduleRender(); }
  },
  'modal-close': () => { S.modal = null; scheduleRender(); },
  'confirm-yes': () => { const fn = S.modal && S.modal.fn; S.modal = null; scheduleRender(); if (fn) fn(); },
  'cm-del': el => {
    if (!canAct()) return;
    askConfirm('Delete your comment?', 'It disappears for everyone.', 'Delete', () => saveMine('members', {comments: myMember().comments.filter(c => c.id !== el.dataset.c)}));
  },
  'mod-cm': el => {
    const uid = el.dataset.u, cid = el.dataset.c;
    askConfirm('Remove this comment?', 'It disappears for everyone. Only the hub owner can do this.', 'Remove', async () => {
      const m = S.members[uid]; if (!m || !S.db) return;
      try { await S.db.collection('members').doc(uid).update({comments: m.comments.filter(c => c.id !== cid)}); toast('Comment removed'); } catch (e) { toast('Couldn’t remove it.'); }
    });
  },
  'mod-recipe': el => {
    const uid = el.dataset.u, id = el.dataset.id;
    askConfirm('Remove this recipe?', 'It disappears from the hub for everyone. Only the hub owner can do this.', 'Remove', async () => {
      const k = S.kitchens[uid]; if (!k || !S.db) return;
      try { await S.db.collection('kitchens').doc(uid).update({recipes: k.recipes.filter(r => r.id !== id).map(storeRecipe)}); closeRecipe(); toast('Recipe removed'); } catch (e) { toast('Couldn’t remove it.'); }
    });
  },
  'profile-edit': () => { const m = myMember(); S.pf = {kitchen: m.kitchen, city: m.city, bio: m.bio}; if (S.tab !== 'me') go('me'); else scheduleRender(); },
  'profile-cancel': () => { S.pf = null; scheduleRender(); },
  'me-tab': el => { S.meTab = el.dataset.v; scheduleRender(); },
  'lb-tab': el => { S.lbTab = el.dataset.v === 'all' ? 'all' : 'week'; scheduleRender(); },
  'edit-recipe': el => {
    const r = myKitchen().recipes.find(x => x.id === el.dataset.id); if (!r) return;
    S.draft = {...newDraft(), dish: r.dish, title: r.title, cat: r.cat, level: r.level, diet: r.diet, mins: String(r.mins), serves: String(r.serves), cost: r.cost ? String(r.cost) : '',
      ing: r.ing.map(i => ({q: i.q == null ? '' : String(i.q), u: i.u, n: i.n})), steps: [...r.steps], tip: r.tip, aka: r.aka.join(', '),
      sellOn: !!r.sell, sell: r.sell ? {price: String(r.sell.price), per: r.sell.per, area: r.sell.area, note: r.sell.note} : {price: '', per: 'plate', area: '', note: ''},
      kitOn: !!r.kit, kit: r.kit ? {price: String(r.kit.price), has: r.kit.has} : {price: '', has: ''}, photo: r.photo, cover: r.cover || coverIdx(r)};
    S.editing = r.id; S.formErr = ''; go('post');
  },
  'cancel-edit': () => { S.editing = null; S.draft = newDraft(); S.formErr = ''; scheduleRender(); },
  'del-recipe': el => {
    if (!canAct()) return;
    const id = el.dataset.id;
    askConfirm('Delete this recipe?', 'Its likes, comments and ratings stop showing. This can’t be undone.', 'Delete', () => {
      const r = myKitchen().recipes.find(x => x.id === id);
      if (saveMine('kitchens', {recipes: myKitchen().recipes.filter(x => x.id !== id).map(storeRecipe)})) {
        if (r && r.photo) deletePhoto(r.photo);
        if (S.open === id) closeRecipe();
        toast('Recipe deleted');
      }
    });
  },
  'ing-add': () => { if (S.draft.ing.length < 40) S.draft.ing.push({q: '', u: '', n: ''}); scheduleRender(); },
  'ing-rm': el => { S.draft.ing.splice(+el.dataset.i, 1); if (!S.draft.ing.length) S.draft.ing.push({q: '', u: '', n: ''}); scheduleRender(); },
  'step-add': () => { if (S.draft.steps.length < 25) S.draft.steps.push(''); scheduleRender(); },
  'step-rm': el => { S.draft.steps.splice(+el.dataset.i, 1); if (!S.draft.steps.length) S.draft.steps.push(''); scheduleRender(); },
  'draft-diet': el => { S.draft.diet = DIETS[el.dataset.v] ? el.dataset.v : 'veg'; scheduleRender(); },
  'cover-p': el => { S.draft.cover = {...(S.draft.cover || {t: 0}), p: +el.dataset.v}; scheduleRender(); },
  'cover-t': el => { S.draft.cover = {...(S.draft.cover || {p: 0}), t: +el.dataset.v}; scheduleRender(); },
  'photo-rm': () => { if (S.draft.photoPreview) URL.revokeObjectURL(S.draft.photoPreview); S.draft.photoBlob = null; S.draft.photoPreview = ''; S.draft.photo = null; scheduleRender(); }
};
function coverIdx(r) { const c = coverOf(r); return {p: PAL.indexOf(c.p), t: PATS.indexOf(c.t)}; }
function openMade(id) {
  if (!canAct()) return;
  const prev = myMadeOf(id);
  S.modal = {type: 'made', id, s: prev ? prev.s : 0, n: prev ? prev.n : '', edit: !!prev};
  scheduleRender();
}
function addHave(v) {
  const parts = String(v || '').split(',').map(s => clean(s, 30).toLowerCase()).filter(Boolean);
  for (const p of parts) if (!S.have.some(h => normIng(h) === normIng(p)) && S.have.length < 20) S.have.push(p);
  scheduleRender();
}
const FORMS = {
  hero: () => { S.q = S.heroQ; S.mode = 'dish'; S.compare = null; go('search'); },
  search: () => { const el = $('#q'); if (el) el.blur(); },
  have: () => { addHave(S.haveIn); S.haveIn = ''; scheduleRender(); },
  comment: form => {
    const id = form.dataset.id; if (!canAct()) return;
    const t = String(S.cdraft[id] || '').trim().slice(0, 500);
    if (!t) { toast('Write something first.'); return; }
    const r = derive().byId.get(id); if (!r) return;
    const first = !myMember().comments.some(c => c.r === id);
    if (saveMine('members', {comments: [...myMember().comments, {id: newId('c'), r: id, t, at: now()}]})) {
      S.cdraft[id] = '';
      toast(first && r.owner !== S.me ? `Comment posted · +${PTS.commentOut} Tadka` : 'Comment posted');
    }
  },
  profile: () => {
    if (!canAct()) return;
    const pf = S.pf || {};
    if (saveMine('members', {kitchen: clean(pf.kitchen, 40), city: clean(pf.city, 40), bio: clean(pf.bio, 160)})) { S.pf = null; toast('Profile saved'); scheduleRender(); }
  },
  post: () => submitPost()
};
async function submitPost() {
  if (S.busy || !canAct()) return;
  const dr = S.draft;
  const fail = msg => { S.formErr = msg; S.busy = false; scheduleRender(); requestAnimationFrame(() => { const el = $('#form-err'); if (el) el.scrollIntoView({block: 'center', behavior: 'smooth'}); }); };
  const m = myMember();
  if (!m.kitchen && !clean(dr.kitchen, 40)) return fail('Give your kitchen a name. It shows on your recipes.');
  const title = clean(dr.title, 80);
  let dish = clean(dr.dish, 60);
  if (!dish) return fail('Add the dish name.');
  const known = derive().groups.get(dishKey(dish));
  if (known) dish = known.dish;
  else if (dish === dish.toLowerCase()) dish = dish.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  if (!title) return fail('Add what makes your version different, like “Dhaba-style”.');
  const ing = dr.ing.map(x => ({q: parseQty(x.q), u: UNITS.includes(x.u) ? x.u : '', n: clean(x.n, 80)})).filter(x => x.n);
  if (ing.length < 2) return fail('Add at least 2 ingredients.');
  const steps = dr.steps.map(s => clean(s, 600)).filter(Boolean);
  if (!steps.length) return fail('Add at least one step to the method.');
  let sell = null, kit = null;
  if (dr.sellOn) { const p = clampInt(dr.sell.price, 0, 100000, 0); if (!p) return fail('Add a price for the dish, or turn off “Take orders”.'); sell = {price: p, per: clean(dr.sell.per, 40) || 'plate', area: clean(dr.sell.area, 60), note: clean(dr.sell.note, 80)}; }
  if (dr.kitOn) { const p = clampInt(dr.kit.price, 0, 100000, 0); if (!p) return fail('Add a price for the kit, or turn it off.'); kit = {price: p, has: clean(dr.kit.has, 100) || 'Ingredient kit'}; }
  S.formErr = ''; S.busy = true; scheduleRender();
  let photo = validAsset(dr.photo);
  if (dr.photoBlob) {
    try { photo = validAsset(await uploadPhoto(dr.photoBlob)); }
    catch (e) { return fail(uploadMsg(e)); }
  }
  const id = S.editing || newId('r');
  const old = myKitchen().recipes.find(r => r.id === id);
  const rec = {id, dish, title, cat: CATS.includes(dr.cat) ? dr.cat : 'Main course', diet: DIETS[dr.diet] ? dr.diet : 'veg', level: LEVELS_COOK.includes(dr.level) ? dr.level : 'Easy',
    mins: clampInt(dr.mins, 1, 1440, 30), serves: clampInt(dr.serves, 1, 50, 2), cost: clampInt(dr.cost, 0, 100000, 0),
    aka: String(dr.aka || '').split(',').map(s => clean(s, 30)).filter(Boolean).slice(0, 6), ing: ing.slice(0, 40), steps: steps.slice(0, 25), tip: clean(dr.tip, 300),
    photo: photo || null, cover: {p: clampInt(dr.cover && dr.cover.p, 0, PAL.length - 1, 0), t: clampInt(dr.cover && dr.cover.t, 0, PATS.length - 1, 0)}, sell, kit, at: old ? old.at : now()};
  if (old) rec.edited = now();
  if (!m.kitchen) saveMine('members', {kitchen: clean(dr.kitchen, 40), city: clean(dr.city, 40), role: m.role || 'cook'});
  const ok = saveMine('kitchens', {recipes: [...myKitchen().recipes.filter(r => r.id !== id).map(storeRecipe), rec]});
  S.busy = false;
  if (!ok) { scheduleRender(); return; }
  if (old && old.photo && old.photo !== rec.photo) deletePhoto(old.photo);
  if (dr.photoPreview) URL.revokeObjectURL(dr.photoPreview);
  const wasEdit = !!S.editing;
  S.editing = null; S.draft = newDraft(); S.formErr = '';
  toast(wasEdit ? 'Recipe updated' : `Published! +${PTS.post} Tadka`);
  S.tab = 'home';
  openRecipe(id);
}

/* ---------- events ---------- */
function setPath(o, path, v) {
  const ks = path.split('.');
  let cur = o;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i];
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    cur = cur[k];
  }
  const lk = ks[ks.length - 1];
  if (lk === '__proto__' || lk === 'constructor' || lk === 'prototype') return;
  cur[lk] = v;
}
function bindEvents() {
  document.addEventListener('click', e => {
    if (e.target.id === 'modal') { S.modal = null; scheduleRender(); return; }
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (S.modal) { S.modal = null; scheduleRender(); }
      else if (S.cook) ACT['cook-close']();
      else if (S.open) closeRecipe();
      return;
    }
    if (S.cook && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { ACT['cook-step']({dataset: {d: e.key === 'ArrowRight' ? '1' : '-1'}}); return; }
    const el = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && el.getAttribute && el.getAttribute('role') === 'button' && el.dataset.act && el.tagName !== 'BUTTON') { e.preventDefault(); el.click(); }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset && el.dataset.bind) {
      setPath(S, el.dataset.bind, el.value);
      last.main = '';
      if (el.dataset.live) refreshLive(el.dataset.live);
    }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.check) { setPath(S, el.dataset.check, el.checked); scheduleRender(); return; }
    if (el.dataset.photo) { handlePhoto(el); return; }
    if (el.name === 'boost' && S.modal) { S.modal.id = el.value; S.modal.err = ''; scheduleRender(); return; }
    if (el.tagName === 'SELECT' && el.dataset.bind) { setPath(S, el.dataset.bind, el.value); last.main = ''; }
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = FORMS[e.target.dataset.form];
    if (f) f(e.target);
  });
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.dataset.fb) { const c = t.closest('.cover'); if (c) c.classList.remove('photo'); t.remove(); }
    if (t && t.tagName === 'IMG' && t.dataset.av != null) {
      BAD_AV.add(t.getAttribute('src'));
      const uid = t.dataset.av, size = t.width || 32;
      t.insertAdjacentHTML('afterend', initialAv(displayName(uid), size, hashStr(uid || '')));
      t.remove();
    }
  }, true);
  window.addEventListener('hashchange', applyHash);
}
async function handlePhoto(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast('Choose a JPG, PNG or WebP photo.'); return; }
  try {
    const blob = await compressImage(file);
    if (S.draft.photoPreview) URL.revokeObjectURL(S.draft.photoPreview);
    S.draft.photoBlob = blob; S.draft.photoPreview = URL.createObjectURL(blob);
    scheduleRender();
  } catch (e) { toast(uploadMsg(e)); }
}

/* ---------- Firebase: Google sign-in + Firestore ---------- */
let FB = null;
const unsubs = {saves: null, ordIn: null, ordOut: null};
function mapErr(e) {
  const c = (e && e.code) || '';
  const code = c === 'permission-denied' || c === 'unauthenticated' ? 'permission_denied'
    : c === 'resource-exhausted' ? 'resource_exhausted'
    : c === 'invalid-argument' ? 'invalid_argument'
    : c === 'not-found' || c === 'failed-precondition' ? 'not_found' : 'unavailable';
  return {code, message: (e && e.message) || ''};
}
/* A small wrapper so the rest of the app talks to Firestore through get / set / update / delete / onSnapshot. */
function makeDb(F, fs) {
  const wrapDoc = s => ({id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata});
  const fail = e => { throw mapErr(e); };
  const ref = path => ({
    id: path.split('/').pop(), path,
    get: () => F.getDoc(F.doc(fs, path)).then(wrapDoc, fail),
    set: data => F.setDoc(F.doc(fs, path), data).catch(fail),
    update: data => F.updateDoc(F.doc(fs, path), data).catch(fail),
    delete: () => F.deleteDoc(F.doc(fs, path)).catch(fail),
    onSnapshot: (next, err) => F.onSnapshot(F.doc(fs, path), s => next(wrapDoc(s)), e => { if (err) err(mapErr(e)); })
  });
  const coll = (path, cons) => ({
    path,
    doc: id => ref(path + '/' + id),
    where: (field, op, value) => coll(path, [...cons, F.where(field, op, value)]),
    onSnapshot: (next, err) => F.onSnapshot(cons.length ? F.query(F.collection(fs, path), ...cons) : F.collection(fs, path),
      qs => next({docs: qs.docs.map(wrapDoc), size: qs.size, empty: qs.empty, metadata: qs.metadata}), e => { if (err) err(mapErr(e)); })
  });
  return {doc: ref, collection: path => coll(path, [])};
}
async function loadFirebase() {
  const base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
  const [appM, A, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = appM.initializeApp(CFG.firebase);
  const auth = A.getAuth(app);
  const fs = F.getFirestore(app);
  return {A, auth, db: makeDb(F, fs)};
}
function authMsg(e) {
  const c = (e && e.code) || '';
  return c === 'auth/unauthorized-domain' ? `Google sign-in isn’t allowed on ${location.hostname} yet. Add it in Firebase → Authentication → Settings → Authorized domains.`
    : c === 'auth/operation-not-allowed' ? 'Google sign-in is switched off. Turn it on in Firebase → Authentication → Sign-in method.'
    : c === 'auth/network-request-failed' ? 'No internet connection. Try again.'
    : c === 'auth/too-many-requests' ? 'Too many tries. Wait a minute and try again.'
    : `Google sign-in didn’t work${c ? ' (' + c + ')' : ''}. Try again.`;
}
async function signIn() {
  if (!FB) { toast('FoodHub isn’t connected yet.'); return; }
  const provider = new FB.A.GoogleAuthProvider();
  provider.setCustomParameters({prompt: 'select_account'});
  try {
    await FB.A.signInWithPopup(FB.auth, provider);
  } catch (e) {
    const c = (e && e.code) || '';
    if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') {
      try { await FB.A.signInWithRedirect(FB.auth, provider); } catch (e2) { toast(authMsg(e2)); }
    } else if (c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request') toast(authMsg(e));
  }
}
async function signOutNow() {
  if (!FB) return;
  try { await FB.A.signOut(FB.auth); toast('Signed out'); } catch (e) { toast('Couldn’t sign out. Try again.'); }
}
function subscribeMine() {
  for (const k of Object.keys(unsubs)) { if (unsubs[k]) { try { unsubs[k](); } catch (e) { /* already closed */ } unsubs[k] = null; } }
  S.saves = []; S.ordersIn = []; S.ordersOut = []; S.demoOrders = [];
  if (!S.me || !S.db) return;
  const uid = S.me;
  unsubs.saves = S.db.doc('data/users/' + uid + '/saves').onSnapshot(d => {
    if (!pending.saves) S.saves = d.exists ? arr((d.data() || {}).ids).filter(x => typeof x === 'string' && RID.test(x)) : [];
    bump();
  }, () => {});
  unsubs.ordIn = S.db.collection('orders').where('seller', '==', uid).onSnapshot(qs => {
    S.ordersIn = qs.docs.map(d => sanOrder(d.id, d.data())).filter(Boolean); bump();
  }, () => {});
  unsubs.ordOut = S.db.collection('orders').where('buyer', '==', uid).onSnapshot(qs => {
    S.ordersOut = qs.docs.map(d => sanOrder(d.id, d.data())).filter(Boolean); bump();
  }, () => {});
}
function onAuth(u) {
  const uid = u ? u.uid : null;
  const changed = uid !== S.me;
  S.me = uid;
  S.meInfo = u ? {name: u.displayName || '', photo: u.photoURL || ''} : null;
  S.isOwner = !!uid && ADMIN_UIDS.includes(uid);
  S.readOnly = !uid;
  S.authReady = true;
  if (changed) {
    exists.members = !!(uid && S.members[uid]); exists.kitchens = !!(uid && S.kitchens[uid]);
    serverMine.members = (uid && S.members[uid]) || null; serverMine.kitchens = (uid && S.kitchens[uid]) || null;
    S.profileSynced = false; S.pf = null;
    subscribeMine();
  }
  if (uid && S.modal && S.modal.type === 'signin') { S.modal = null; toast(`Welcome${S.meInfo.name ? ', ' + S.meInfo.name.split(' ')[0] : ''}!`); }
  syncProfile();
  bump();
}
/* Keep the public name and photo on the member's profile in step with their Google account. */
function syncProfile() {
  if (!S.me || S.profileSynced || !(S.def.members && S.def.kitchens)) return;
  S.profileSynced = true;
  const m = S.members[S.me];
  const name = clean(S.meInfo && S.meInfo.name, 60), photo = safePhotoUrl(S.meInfo && S.meInfo.photo);
  if (!m || m.name !== name || m.photo !== photo) saveMine('members', {name, photo});
}
function markLoaded(k, snap) {
  S.loaded[k] = true;
  if (!snap || !snap.metadata || !snap.metadata.fromCache) S.def[k] = true;
  if (S.def.members && S.def.kitchens) { S.slow = false; clearTimeout(S.slowTimer); syncProfile(); }
}
function subscribe() {
  const db = S.db;
  S.slowTimer = setTimeout(() => { if (!(S.def.members && S.def.kitchens)) { S.slow = true; scheduleRender(); } }, 10000);
  const onErr = k => e => {
    S.loaded[k] = true;
    clearTimeout(S.slowTimer);
    S.dbErr = e && e.code === 'permission_denied' ? 'The database refused access. Publish the rules from firestore.rules in Firebase → Firestore → Rules.'
      : e && e.code === 'not_found' ? 'Firestore isn’t set up yet. Create it in the Firebase console → Firestore Database.'
      : 'Can’t reach the FoodHub database right now. Check your connection.';
    bump();
  };
  db.collection('members').onSnapshot(snap => {
    const next = {};
    for (const d of snap.docs) if (d.exists) next[d.id] = sanMember(d.data());
    if (S.me) {
      if (next[S.me]) exists.members = true;
      serverMine.members = next[S.me] || null;
      if (pending.members > 0 && S.members[S.me]) next[S.me] = S.members[S.me];
    }
    S.members = next; S.dbErr = ''; markLoaded('members', snap); bump();
  }, onErr('members'));
  db.collection('kitchens').onSnapshot(snap => {
    const next = {};
    for (const d of snap.docs) if (d.exists) next[d.id] = sanKitchen(d.data());
    if (S.me) {
      if (next[S.me]) exists.kitchens = true;
      serverMine.kitchens = next[S.me] || null;
      if (pending.kitchens > 0 && S.kitchens[S.me]) next[S.me] = S.kitchens[S.me];
    }
    S.kitchens = next; S.dbErr = ''; markLoaded('kitchens', snap); bump();
  }, onErr('kitchens'));
}
async function connect() {
  try {
    if (SHOW_SAMPLES) {
      const res = await fetch('seed.json', { cache: 'no-cache' });
      S.starters = res.ok ? arr(await res.json()).map(x => sanRecipe(x, true)).filter(Boolean) : [];
    } else S.starters = [];
  } catch (e) { S.starters = []; }
  S.loaded.starter = S.def.starter = true;
  if (!configured()) { S.status = 'setup'; bump(); return; }
  try { FB = await loadFirebase(); }
  catch (e) {
    S.status = 'none';
    S.loadErr = e && /api-key/.test(e.code || '') ? 'The Firebase apiKey in config.js isn’t valid. Copy the web app config again from Firebase → Project settings.'
      : 'Couldn’t load Firebase. Check your internet connection, or allow this site in your ad blocker.';
    bump(); return;
  }
  S.db = FB.db;
  S.status = 'loading';
  subscribe();
  FB.A.onAuthStateChanged(FB.auth, onAuth);
  FB.A.getRedirectResult(FB.auth).catch(e => { if (e && e.code) toast(authMsg(e)); });
  bump();
}

/* ---------- boot ---------- */
function start() {
  bindEvents();
  applyHash();
  render();
  connect();
  setInterval(() => { if (!document.hidden) bump(); }, 60000);
}
start();
})();
