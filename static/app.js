{
'use strict';
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TODAY = () => iso(new Date());
const addMonths = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(y, m - 1 + n, 1); const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(d, last)); return iso(t); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const days = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = (s) => { if (!s) return '—'; const [y, m, d] = s.split('-'); return +d + ' ' + MON[+m - 1] + ' ' + y; };
const fdShort = (s) => { const [, m, d] = s.split('-'); return +d + ' ' + MON[+m - 1]; };
const ym = (s) => s.slice(0, 7);
const ymLabel = (k) => MON[+k.slice(5, 7) - 1] + ' ' + k.slice(2, 4);
const neg = (n) => (Math.round(n) ? '−' + nf(n) : '0');
const nf = (n) => Math.round(n).toLocaleString('en-US');
const cur = () => (S && S.settings.currency) || 'UGX';
const money = (n) => cur() + ' ' + nf(n);
const short = (n) => { const a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : nf(a)); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0);
const phoneDigits = (p) => { let d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('0')) d = (S.settings.cc || '256') + d.slice(1); else if (d.length <= 9) d = (S.settings.cc || '256') + d; return d; };
const waLink = (phone, text) => 'https://wa.me/' + phoneDigits(phone) + '?text=' + encodeURIComponent(text);
const ICON = {
  dash: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z', till: 'M4 7h16v13H4zM8 7V4h8v3M8 12h3M8 16h3M14 12h2M14 16h2', exp: 'M12 3v18M17 7.5C17 5.6 14.8 4.5 12 4.5S7 5.6 7 7.5s2 2.8 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3',
  ten: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8', credit: 'M2 6h20v12H2zM2 10h20M6 15h4', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  wa: 'M3 21l1.6-4.7A8.5 8.5 0 1 1 7.8 19.6zM8.5 9.5c.5 2.5 3 5 5.5 5.5l1.2-1.4 2 .9-.5 1.9c-4 .3-9.5-5-9-9l1.8-.5 1 2z', bank: 'M3 21h18M4 10h16M5 10v8M9.5 10v8M14.5 10v8M19 10v8M12 3l9 5H3z', blk: 'M3 21V8l6-4 6 4v13M15 21V11h6v10M7 10h4M7 14h4M7 18h4', fb: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5',
  imp: 'M12 3v12M7 10l5 5 5-5M4 20h16', set: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1',
  cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 9v.01M18 15v.01', momo: 'M7 2h10v20H7zM11 18h2', home: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6', qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM17 14h4M14 18v3',
  rcpt: 'M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM9 7h6M9 11h6M9 15h4', drop: 'M12 2.7l5.7 5.7a8 8 0 1 1-11.3 0z', bolt: 'M13 2L3 14h9l-1 8 10-12h-9z', shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10', broom: 'M14 4l6 6M4 20l7-7M9 11l4 4-5 5H4v-4z', wrench: 'M14.7 6.3a4 4 0 0 0 5 5L14 17l-3-3 5.7-5.7zM11 14l-7 7', trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15', users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0M12 20h.01', paint: 'M4 4h14v6H4zM18 7h2v6h-8v3M11 16h2v6h-2z', tax: 'M9 14l6-6M9.5 8.5h.01M14.5 13.5h.01M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2z', dots: 'M5 12h.01M12 12h.01M19 12h.01',
  menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6L6 18', back: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', plus: 'M12 5v14M5 12h14', dl: 'M12 3v12M7 10l5 5 5-5M4 20h16', up: 'M12 21V9M7 14l5-5 5 5M4 4h16', star: 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2', check: 'M20 6L9 17l-5-5', alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0',
};
const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24"><path d="${ICON[n] || ICON.dots}"/></svg>`;
const CATS = [
  { k: 'Water', ic: 'drop', c: '#0ea5e9' }, { k: 'Electricity', ic: 'bolt', c: '#eab308' }, { k: 'Security', ic: 'shield', c: '#0f766e' }, { k: 'Cleaning', ic: 'broom', c: '#16a34a' },
  { k: 'Repairs & maintenance', ic: 'wrench', c: '#f2701d' }, { k: 'Garbage collection', ic: 'trash', c: '#78716c' }, { k: 'Salaries & wages', ic: 'users', c: '#7c3aed' }, { k: 'Internet & DSTV', ic: 'wifi', c: '#2563eb' },
  { k: 'Painting & renovation', ic: 'paint', c: '#db2777' }, { k: 'Rates & taxes', ic: 'tax', c: '#dc2626' }, { k: 'Retainer refund', ic: 'back', c: '#64748b' }, { k: 'Other', ic: 'dots', c: '#475569' },
];
const catOf = (k) => CATS.find((c) => c.k === k) || CATS[CATS.length - 1];
const METH = { cash: { n: 'Cash', ic: 'cash', acc: 'cash' }, momo: { n: 'Mobile money', ic: 'momo', acc: 'momo' }, bank: { n: 'Bank', ic: 'bank', acc: 'bank' }, pos: { n: 'POS / card', ic: 'credit', acc: 'bank' } };
const CAN_PRINT = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
const ACC = { cash: 'Cash at hand', momo: 'Mobile money', bank: 'Cash at bank' };
const BNAME = { A: 'Block A', B: 'Block B', S: 'Shared (both blocks)' };
const PHOTOS = window.LACADE_PHOTOS;

/* ================= state & storage ================= */
let S = null, ME = null, DB = null, DOCS = {}, synced = false;
const GROUPS = { core: ['v', 'settings', 'users', 'houses', 'tenants', 'opening', 'seq'], pay: ['payments'], exp: ['expenses', 'transfers'], misc: ['feedback', 'notes', 'reminders', 'meta'] };
const LS = 'lacade-apt-v1';
const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
const loadLocal = () => { try { const j = localStorage.getItem(LS); return j ? JSON.parse(j) : null; } catch (e) { return null; } };
const writing = {}, pending = {};
async function writeGroup(g) {
  if (!DB) return;
  if (writing[g]) { pending[g] = true; return; }
  writing[g] = true;
  const body = {}; GROUPS[g].forEach((k) => (body[k] = S[k]));
  try { await DOCS[g].set({ json: JSON.stringify(body), at: Date.now() }); setSync(true); }
  catch (e) { setSync(false, e && e.code === 'quota_exceeded' ? 'Storage full' : 'Not saved online'); if (e && e.code === 'invalid_argument') toast('This account can only view: changes stay on this device.'); }
  writing[g] = false;
  if (pending[g]) { pending[g] = false; writeGroup(g); }
}
/* ---- office server (server.py): shared by directors and the company over WiFi or the internet ---- */
let MODE = 'local', TOKEN = null, REV = 0, INFO = null, PARTIAL = false, REPLACE = false, srvReplace = false, srvBusy = false, srvT = null; const srvQ = new Set();
const pick = (g) => GROUPS[g].reduce((o, k) => ((o[k] = S[k]), o), {});
async function api(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, TOKEN ? { 'X-Token': TOKEN } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error(j.error || 'The office computer did not answer.'); e.status = r.status; throw e; }
  return j;
}
function softRerender() { if (!ME || $('#modal') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) renderNavCounts(); else rerender(); }
function applyGroups(groups, quiet) { let ch = false; for (const g in groups) { if (srvQ.has(g)) continue; if (groups[g] !== JSON.stringify(pick(g))) { Object.assign(S, JSON.parse(groups[g])); ch = true; } } if (ch && !quiet) softRerender(); }
async function flushSrv() {
  if (srvBusy) { clearTimeout(srvT); srvT = setTimeout(flushSrv, 300); return; }
  if (!srvQ.size) return;
  srvBusy = true; const gs = [...srvQ]; srvQ.clear(); const rep = srvReplace; srvReplace = false; const body = { groups: {}, replace: rep };
  gs.forEach((g) => (body.groups[g] = JSON.stringify(pick(g))));
  try { const r = await api('/api/state', body); REV = Math.max(REV, r.rev); srvBusy = false; applyGroups(r.groups); setSync(true); }
  catch (e) { srvBusy = false; gs.forEach((g) => srvQ.add(g)); if (rep) srvReplace = true; setSync(false, e.status === 401 ? 'Logged out: log in again to save' : 'Not saved yet: is the office computer on?'); if (e.status !== 401) srvT = setTimeout(flushSrv, 8000); }
}
async function loadAll() { const r = await api('/api/state?since=0'); const base = blankState(); for (const g in r.groups) Object.assign(base, JSON.parse(r.groups[g])); S = base; REV = r.rev; PARTIAL = false; }
function partialState() { const b = blankState(); Object.assign(b.settings, INFO.settings || {}); b.users = INFO.users || b.users; b.houses = INFO.houses || b.houses; b.meta = { demo: INFO.demo }; return b; }
async function bootServer() {
  try { TOKEN = sessionStorage.getItem('lacade-token'); } catch (e) {}
  if (INFO.empty) { if (INFO.demo) { S = demoState(); REPLACE = true; save(); return rerender(); } return showStart(); }
  if (TOKEN) { try { await loadAll(); try { const id = sessionStorage.getItem('lacade-me'); ME = S.users.find((u) => u.id === id) || null; } catch (e) {} if (ME) dailyCheck(); setSync(true); return rerender(); } catch (e) { TOKEN = null; } }
  S = partialState(); PARTIAL = true; rerender();
}
setInterval(async () => {
  if (MODE !== 'server' || !TOKEN || PARTIAL || srvBusy || srvQ.size) return;
  try { const r = await api('/api/state?since=' + REV); REV = Math.max(REV, r.rev); applyGroups(r.groups); setSync(true); }
  catch (e) { setSync(false, e.status === 401 ? 'Logged out: log in again' : 'Office computer not reachable'); }
}, 15000);
function save(...groups) {
  if (PARTIAL || !S) return;
  const gs = groups.length ? groups : Object.keys(GROUPS);
  if (MODE === 'server') { gs.forEach((g) => srvQ.add(g)); if (REPLACE) { srvReplace = true; REPLACE = false; } clearTimeout(srvT); srvT = setTimeout(flushSrv, 250); }
  else { REPLACE = false; saveLocal(); gs.forEach(writeGroup); }
  renderNavCounts();
}
function setSync(ok, txt) { const el = $('#sync'); synced = ok; if (!el) return; el.className = 'sync' + (ok ? '' : ' off'); el.textContent = txt || (ok ? (MODE === 'server' ? 'Saved · shared with directors and the company' : 'Saved online · shared with directors') : 'Saved on this device only'); }
async function connectDB() {
  let db = null;
  for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise((r) => setTimeout(r, 100));
  try { db = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { setSync(false); return; }
  DB = db; Object.keys(GROUPS).forEach((g) => (DOCS[g] = db.doc('lacade/' + g)));
  const got = {}; let first = true;
  const timer = setTimeout(() => setSync(false, 'Online store not reachable yet'), 10000);
  Object.keys(GROUPS).forEach((g) => DOCS[g].onSnapshot((snap) => {
    got[g] = snap;
    if (Object.keys(got).length < 4) return;
    clearTimeout(timer);
    if (first) {
      first = false;
      if (!got.core.exists) { // empty online store: push what we have (local or nothing)
        if (S) save(); else showStart();
        setSync(true); return;
      }
    }
    if (snap.metadata && snap.metadata.hasPendingWrites) return;
    if (!snap.exists) return;
    try { const j = snap.data().json; const mine = S ? JSON.stringify(GROUPS[g].reduce((o, k) => ((o[k] = S[k]), o), {})) : ''; if (j === mine) { setSync(true); return; }
      const fresh = !S; S = Object.assign(S || {}, JSON.parse(j)); saveLocal(); setSync(true);
      if (fresh || !ME || !$('#modal') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) rerender(); else renderNavCounts(); } catch (e) {}
  }, () => setSync(false)));
}

/* ================= demo data ================= */
function blankState() {
  const houses = [];
  ['A', 'B'].forEach((b) => { for (let i = 1; i <= 5; i++) houses.push({ id: b + i, block: b, type: b === 'A' ? (i === 5 ? '3 bedroom penthouse' : '2 bedroom') : '1 bedroom', rent: b === 'A' ? (i === 5 ? 1000000 : 800000) : 650000 }); });
  return {
    v: 1,
    settings: { name: 'Lacade Apartments', tag: 'Apartment Management System', company: 'Prime Estates Management Ltd', currency: 'UGX', cc: '256', office: '0700100200', directors: [{ name: 'Director Robert', wa: '0772100301' }, { name: 'Director Aisha', wa: '0772100302' }], retMonths: 1, remindBefore: 3, repeatEvery: 7, fee: 10, expAlert: 500000, bankAlert: 1500000, posPaper: 80, autoPrint: false, receiptNote: 'Thank you for your payment.' },
    users: [{ id: 'u1', name: 'Director Robert', role: 'director', pin: '1111' }, { id: 'u2', name: 'Director Aisha', role: 'director', pin: '2222' }, { id: 'u3', name: 'Prime Estates (company)', role: 'manager', pin: '3333' }],
    houses, tenants: [], opening: { cash: 0, momo: 0, bank: 0 }, seq: { rcpt: 1000 },
    payments: [], expenses: [], transfers: [], feedback: [], notes: [], reminders: {}, meta: {},
  };
}
function demoState() {
  const D = blankState(), T = TODAY();
  const ppl = [
    ['A1', 'Grace Namutebi', '0772410001', addDays(T, -26), 2, 0], ['A2', 'Daniel Okello', '0752410002', addMonths(addDays(T, -21), -8), 8, 300000],
    ['A3', 'Sarah Achieng', '0782410003', addMonths(addDays(T, 0), -15), 13, 0], ['A4', 'Brian Mugisha', '0702410004', addMonths(addDays(T, 3), -11), 11, 0],
    ['A5', 'Prossy Nakato', '0772410005', addMonths(addDays(T, 14), -12), 15, 0], ['B1', 'Joseph Kato', '0752410006', addMonths(addDays(T, 19), -10), 10, 0],
    ['B2', 'Esther Atim', '0782410007', addMonths(T, -6), 6, 0], ['B3', 'Moses Ssali', '0702410008', addMonths(addDays(T, -3), -7), 7, 0],
    ['B4', 'Ruth Akello', '0772410009', addMonths(addDays(T, 14), -4), 4, 200000],
  ];
  const meth = ['momo', 'cash', 'bank', 'momo', 'cash'], by = ['u3', 'u3', 'u1', 'u3', 'u2'];
  let rn = 0;
  const pays = [];
  ppl.forEach(([h, name, ph, moveIn, months, extra], i) => {
    const hs = D.houses.find((x) => x.id === h); const t = { id: 't' + (i + 1), house: h, name, phone: ph, moveIn, rent: hs.rent, retainer: hs.rent * D.settings.retMonths, status: 'active', idNo: '', note: '' };
    D.tenants.push(t);
    // first visit: retainer + first chunk of rent (1-3 months)
    const firstM = Math.min(months, i === 0 ? 2 : i % 3 === 0 ? 3 : 1);
    pays.push({ tenant: t.id, house: h, date: moveIn, amount: t.retainer + firstM * t.rent, method: meth[i % 5], by: by[i % 5] });
    let k = firstM;
    while (k < months) {
      const due = addMonths(moveIn, k); const late = (i * 7 + k * 3) % 6; const n = (i + k) % 4 === 0 && months - k >= 2 ? 2 : 1;
      const dt = addDays(due, late); if (dt > T) break;
      pays.push({ tenant: t.id, house: h, date: dt, amount: n * t.rent, method: meth[(i + k) % 5], by: by[(i + k) % 5] }); k += n;
    }
    if (extra) pays.push({ tenant: t.id, house: h, date: addDays(T, -19 + i), amount: extra, method: 'momo', by: 'u1', note: 'Part payment' });
  });
  pays.sort((a, b) => a.date.localeCompare(b.date)).forEach((p) => { rn++; D.payments.push(Object.assign({ id: uid() + rn, no: 1000 + rn, ref: p.method === 'cash' ? '' : (p.method === 'momo' ? 'MP' : 'DS') + (48211 + rn * 37), note: p.note || '', ts: Date.now() }, p)); });
  D.seq.rcpt = 1000 + rn;
  // expenses: last 7 months
  const ex = [];
  for (let m = 6; m >= 0; m--) {
    const base = addMonths(T.slice(0, 8) + '01', -m); const d = (n) => addDays(base, n);
    ex.push(['A', 'Water', 'NWSC water bill Block A', 160000 + m * 5000, d(4), 'cash'], ['B', 'Water', 'NWSC water bill Block B', 130000 + m * 4000, d(4), 'cash'], ['A', 'Electricity', 'Umeme common areas Block A', 210000, d(6), 'momo'], ['B', 'Electricity', 'Umeme common areas Block B', 175000, d(6), 'momo'],
      ['S', 'Security', 'Guards (2) monthly', 600000, d(0), 'bank'], ['S', 'Cleaning', 'Compound cleaning', 250000, d(1), 'cash'], ['S', 'Garbage collection', 'KCCA garbage pickup', 60000, d(9), 'cash']);
  }
  ex.push(['A', 'Repairs & maintenance', 'Plumbing repair A3 kitchen', 350000, addDays(T, -110), 'cash'], ['B', 'Painting & renovation', 'Repaint B2 before new tenant', 900000, addMonths(T, -6), 'bank'], ['A', 'Repairs & maintenance', 'Gate motor repair', 420000, addDays(T, -18), 'cash'], ['B', 'Repairs & maintenance', 'B5 door locks and taps', 280000, addDays(T, -9), 'cash'], ['S', 'Rates & taxes', 'Property rates (half year)', 1200000, addDays(T, -60), 'bank'], ['S', 'Internet & DSTV', 'Common Wi-Fi', 150000, addDays(T, -12), 'momo']);
  ex.filter((e) => e[4] <= T).forEach(([b, c, desc, a, dt, f], i) => D.expenses.push({ id: uid() + i, date: dt, block: b, cat: c, desc, amount: a, from: f, ref: '', by: i % 3 ? 'u3' : 'u1', ts: Date.now() }));
  D.opening = { cash: 300000, momo: 0, bank: 2000000 };
  // month end: bank most of the cash and mobile money, then pay the owners from the bank
  const balAt = (acc, upto) => { let b = D.opening[acc]; D.payments.forEach((p) => { if (p.date <= upto && METH[p.method].acc === acc) b += p.amount; }); D.expenses.forEach((e) => { if (e.date <= upto && e.from === acc) b -= e.amount; }); D.transfers.forEach((x) => { if (x.date <= upto) { if (x.from === acc) b -= x.amount; if (x.to === acc) b += x.amount; } }); return b; };
  const r4 = (v) => Math.floor(v / 10000) * 10000;
  for (let m = 13; m >= 1; m--) {
    const dt = addDays(addMonths(T.slice(0, 8) + '01', -m + 1), -2); if (dt < D.payments[0].date) continue;
    const c = r4(balAt('cash', dt) * 0.85), mm = r4(balAt('momo', dt) * 0.9);
    if (c > 0) D.transfers.push({ id: uid() + 'c' + m, date: dt, from: 'cash', to: 'bank', amount: c, slip: 'SLP' + (7700 + m), by: 'u3' });
    if (mm > 0) D.transfers.push({ id: uid() + 'm' + m, date: dt, from: 'momo', to: 'bank', amount: mm, slip: 'MM' + (5500 + m), by: 'u3' });
    const o = r4((balAt('bank', dt) - 2500000) * 0.8);
    if (o > 0) D.transfers.push({ id: uid() + 'o' + m, date: addDays(dt, 1), from: 'bank', to: 'owners', amount: o, slip: 'Owners payout ' + ymLabel(ym(dt)), by: 'u1' });
  }
  D.feedback = [
    { id: 'f1', date: addDays(T, -2), house: 'A3', name: 'Sarah Achieng', type: 'Complaint', rating: 2, scores: { water: 1, security: 4, clean: 3, repairs: 2 }, msg: 'Water pressure in the evening is very low on the upper floor.', status: 'new', via: 'QR code' },
    { id: 'f2', date: addDays(T, -6), house: 'B2', name: 'Esther Atim', type: 'Praise', rating: 5, scores: { water: 5, security: 5, clean: 4, repairs: 5 }, msg: 'The new night guard is excellent. Thank you.', status: 'resolved', via: 'WhatsApp' },
    { id: 'f3', date: addDays(T, -9), house: 'A1', name: 'Grace Namutebi', type: 'Suggestion', rating: 4, scores: { water: 4, security: 4, clean: 5, repairs: 4 }, msg: 'Please add lights in the parking area.', status: 'progress', via: 'App form' },
    { id: 'f4', date: addDays(T, -1), house: 'B4', name: 'Ruth Akello', type: 'Repair request', rating: 3, scores: { water: 4, security: 4, clean: 2, repairs: 3 }, msg: 'Bathroom tap is leaking.', status: 'new', via: 'QR code' },
    { id: 'f5', date: addDays(T, -15), house: 'A4', name: 'Brian Mugisha', type: 'Praise', rating: 5, scores: { water: 4, security: 5, clean: 5, repairs: 4 }, msg: 'Quick fix of the gate. Good service.', status: 'resolved', via: 'WhatsApp' },
  ];
  D.notes = [
    { id: 'n1', ts: Date.now() - 36e5, kind: 'fb', text: 'New complaint from A3 (Sarah Achieng): water pressure.', read: false },
    { id: 'n2', ts: Date.now() - 72e5, kind: 'fb', text: 'Repair request from B4 (Ruth Akello): bathroom tap.', read: false },
    { id: 'n3', ts: Date.now() - 864e5, kind: 'pay', text: 'Prime Estates (company) received UGX 300,000 part payment from A2.', read: true },
  ];
  D.meta = { demo: true };
  return D;
}

/* ================= engine ================= */
const tenantsActive = () => S.tenants.filter((t) => t.status === 'active');
const houseTenant = (h) => S.tenants.find((t) => t.house === h && t.status === 'active');
const tenantById = (id) => S.tenants.find((t) => t.id === id);
const userName = (id) => (S.users.find((u) => u.id === id) || { name: id || '—' }).name;
const blockOf = (h) => (S.houses.find((x) => x.id === h) || {}).block || h.charAt(0);
/* allocate payments: retainer first (first visit), then rent */
function alloc(t) {
  const ps = S.payments.filter((p) => p.tenant === t.id && !p.void).sort((a, b) => (a.date + a.no).localeCompare(b.date + b.no));
  let ret = 0; const parts = {};
  ps.forEach((p) => { const r = Math.max(0, Math.min(p.amount, t.retainer - ret)); ret += r; parts[p.id] = { ret: r, rent: p.amount - r }; });
  const total = sum(ps, (p) => p.amount);
  return { ps, total, retHeld: ret, retOut: t.retainer - ret, rentPaid: total - ret, parts };
}
function periods(t, asOf) {
  const end = t.status === 'left' && t.moveOut && t.moveOut < asOf ? t.moveOut : asOf; let n = 0;
  while (addMonths(t.moveIn, n) <= end && n < 600) n++;
  return n;
}
function acct(t, asOf = TODAY()) {
  const a = alloc(t); const n = periods(t, asOf); const charged = n * t.rent; const bal = charged - a.rentPaid;
  const full = Math.floor(a.rentPaid / t.rent); const partial = a.rentPaid - full * t.rent;
  const paidUntil = addMonths(t.moveIn, full); const owed = Math.max(0, bal) + a.retOut; const credit = Math.max(0, -bal);
  const dd = days(asOf, paidUntil); // days until due (negative = overdue)
  let st = 'good', lbl = 'Paid up';
  if (t.status !== 'active') { st = 'vac'; lbl = 'Moved out'; }
  else if (owed > 0 && dd <= 0) { st = partial > 0 ? 'part' : 'bad'; lbl = dd === 0 ? 'Due today' : 'Overdue ' + -dd + ' day' + (dd === -1 ? '' : 's'); if (partial > 0) lbl += ' · part paid'; }
  else if (dd <= S.settings.remindBefore) { st = 'warn'; lbl = dd === 0 ? 'Due today' : 'Due in ' + dd + ' day' + (dd === 1 ? '' : 's'); }
  else if (credit > 0) lbl = 'Paid ahead';
  if (st === 'bad' && dd === 0) st = 'warn';
  return Object.assign(a, { t, n, charged, bal, owed, credit, paidUntil, partial, dd, st, lbl, nextAmt: t.rent - partial });
}
function houseInfo(h) { const t = houseTenant(h.id); return t ? acct(t) : null; }
function accBal(acc) {
  let b = +S.opening[acc] || 0;
  S.payments.forEach((p) => { if (!p.void && METH[p.method].acc === acc) b += p.amount; });
  S.expenses.forEach((e) => { if (!e.void && e.from === acc) b -= e.amount; });
  S.transfers.forEach((x) => { if (x.void) return; if (x.from === acc) b -= x.amount; if (x.to === acc) b += x.amount; });
  return b;
}
function payParts() { const m = {}; S.tenants.forEach((t) => Object.assign(m, alloc(t).parts)); return m; }
function monthSeries(n = 7) {
  const parts = payParts(); const T = TODAY(); const keys = []; for (let i = n - 1; i >= 0; i--) keys.push(ym(addMonths(T.slice(0, 8) + '01', -i)));
  return keys.map((k) => {
    const ps = S.payments.filter((p) => !p.void && ym(p.date) === k); const es = S.expenses.filter((e) => !e.void && ym(e.date) === k);
    return { k, rent: sum(ps, (p) => (parts[p.id] || { rent: p.amount }).rent), ret: sum(ps, (p) => (parts[p.id] || { ret: 0 }).ret), exp: sum(es, (e) => e.amount), A: sum(es.filter((e) => e.block === 'A'), (e) => e.amount) + sum(es.filter((e) => e.block === 'S'), (e) => e.amount) / 2, B: sum(es.filter((e) => e.block === 'B'), (e) => e.amount) + sum(es.filter((e) => e.block === 'S'), (e) => e.amount) / 2 };
  });
}
function blockBook(b, from, to) {
  const parts = payParts(); const inR = (d) => (!from || d >= from) && (!to || d <= to); const nb = S.houses.filter((h) => h.block === b).length, nall = S.houses.length;
  const ps = S.payments.filter((p) => !p.void && blockOf(p.house) === b && inR(p.date));
  const rent = sum(ps, (p) => (parts[p.id] || { rent: p.amount }).rent), ret = sum(ps, (p) => (parts[p.id] || { ret: 0 }).ret);
  const direct = S.expenses.filter((e) => !e.void && e.block === b && inR(e.date)); const shared = S.expenses.filter((e) => !e.void && e.block === 'S' && inR(e.date));
  const exp = sum(direct, (e) => e.amount) + sum(shared, (e) => e.amount) * nb / nall; const fee = rent * (+S.settings.fee || 0) / 100;
  const byCat = {}; direct.forEach((e) => (byCat[e.cat] = (byCat[e.cat] || 0) + e.amount)); shared.forEach((e) => (byCat[e.cat] = (byCat[e.cat] || 0) + e.amount * nb / nall));
  const ts = S.tenants.filter((t) => t.status === 'active' && blockOf(t.house) === b).map((t) => acct(t));
  return { rent, ret, exp, fee, net: rent - exp - fee, byCat, owed: sum(ts, (a) => a.owed), occ: ts.length, units: nb, retHeld: sum(ts, (a) => a.retHeld), direct, shared, nb, nall };
}
function queue() {
  const T = TODAY(), every = +S.settings.repeatEvery || 7, q = [];
  tenantsActive().forEach((t) => {
    const a = acct(t); const r = S.reminders[t.id] || {}; let kind = null;
    if (a.owed > 0 && a.dd < 0) kind = 'over'; else if (a.dd === 0 && a.owed + a.nextAmt > 0) kind = 'today'; else if (a.dd > 0 && a.dd <= S.settings.remindBefore) kind = 'soon';
    if (!kind) return;
    const sentToday = r.last === T; const due = !r.last || sentToday || days(r.last, T) >= (kind === 'over' ? every : 99) || r.lastKind !== kind;
    if (due) q.push({ t, a, kind, sent: sentToday });
  });
  const ord = { over: 0, today: 1, soon: 2 };
  return q.sort((x, y) => ord[x.kind] - ord[y.kind] || x.a.dd - y.a.dd);
}
function remindText(a, kind) {
  const t = a.t, s = S.settings; const first = t.name.split(' ')[0];
  let body;
  if (kind === 'over') body = `your rent for *House ${t.house}* was due on *${fd(a.paidUntil)}* and is now *${-a.dd} day${a.dd === -1 ? '' : 's'} overdue*.\n\nAmount outstanding: *${money(a.owed)}*${a.partial ? `\n(We have received part payment of ${money(a.partial)} for this month — thank you.)` : ''}\n\nPart payments are welcome. Please pay today or reply with the date you will pay.`;
  else if (kind === 'today') body = `this is a reminder that your rent for *House ${t.house}* is *due today, ${fd(a.paidUntil)}*.\n\nAmount: *${money(Math.max(a.owed, a.nextAmt))}*`;
  else body = `a friendly reminder that your rent for *House ${t.house}* is due on *${fd(a.paidUntil)}* (in ${a.dd} day${a.dd === 1 ? '' : 's'}).\n\nAmount: *${money(a.nextAmt)}*`;
  return `Hello ${first},\n\n${body}\n\nPay by mobile money, bank or cash at the office and you will receive an e-receipt on WhatsApp.\n\n— ${s.company} for *${s.name}*\nOffice: ${s.office}`;
}
function notify(text, kind = 'info') { S.notes.unshift({ id: uid(), ts: Date.now(), kind, text, read: false, by: ME ? ME.id : '' }); S.notes = S.notes.slice(0, 120); }
function dailyCheck() {
  const T = TODAY(); if (S.meta.daily === T) return;
  const q = queue(); S.meta.daily = T;
  if (q.length) notify(`Today's rent reminders: ${q.filter((x) => x.kind === 'over').length} overdue, ${q.filter((x) => x.kind === 'today').length} due today, ${q.filter((x) => x.kind === 'soon').length} due soon. Open Reminders to send them on WhatsApp.`, 'rem');
  save('misc');
}

/* ================= router & shell ================= */
const ROUTES = [
  { h: 'dashboard', n: 'Dashboard', ic: 'dash', f: vDash }, { h: 'rent-till', n: 'Rent till', ic: 'till', f: vRentTill }, { h: 'expense-till', n: 'Expense till', ic: 'exp', f: vExpTill },
  { h: 'tenants', n: 'Houses & tenants', ic: 'ten', f: vTenants }, { h: 'credit', n: 'Credit & arrears', ic: 'credit', f: vCredit, cnt: () => tenantsActive().filter((t) => acct(t).owed > 0 && acct(t).dd <= 0).length },
  { h: 'reminders', n: 'WhatsApp reminders', ic: 'wa', f: vRem, cnt: () => queue().filter((x) => !x.sent).length }, { h: 'cash', n: 'Cash & bank', ic: 'bank', f: vCash }, { h: 'blocks', n: 'Block books', ic: 'blk', f: vBlocks },
  { h: 'feedback', n: 'Feedback & complaints', ic: 'fb', f: vFeedback, cnt: () => S.feedback.filter((f) => f.status === 'new').length }, { h: 'import', n: 'Import & export', ic: 'imp', f: vImport }, { h: 'setup', n: 'Setup', ic: 'set', f: vSetup, dir: true },
];
let lastRoute = null, route = 'dashboard', tillSel = null, expSel = { cat: 'Water', block: 'A', from: 'cash' }, tillAmt = '', tillMeth = 'cash';
function go(h) { if (location.hash !== '#' + h) location.hash = h; else rerender(); }
function current() { const h = (location.hash || '').slice(1); return ROUTES.find((r) => r.h === h) ? h : h === 'feedback-form' ? h : 'dashboard'; }
function rerender() {
  if (!S) return;
  if (current() === 'feedback-form') { renderPublicForm(); return; }
  if (!ME) { renderLogin(); return; }
  if (!$('#shell')) renderShell();
  route = current(); const r = ROUTES.find((x) => x.h === route);
  if (r.dir && ME.role !== 'director') { go('dashboard'); return; }
  $$('.nav a,.bnav a').forEach((a) => a.classList.toggle('on', a.dataset.h === route));
  $('#ptitle').textContent = r.n; $('#side').classList.remove('open');
  const sy = window.scrollY, same = lastRoute === route; lastRoute = route; $('#page').innerHTML = r.f(); bindPage(); window.scrollTo(0, same ? sy : 0);
  renderNavCounts(); drawCharts();
}
function renderNavCounts() {
  if (!$('#nav') || !S) return;
  ROUTES.forEach((r) => { const el = $(`.nav a[data-h="${r.h}"] .cnt`); if (!el || !r.cnt) return; const n = r.cnt(); el.textContent = n; el.hidden = !n; });
  const un = S.notes.filter((n) => !n.read).length; $('#bellN').textContent = un; $('#bellN').hidden = !un;
}
function logo(sz = 44) {
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#0f766e"/><circle cx="32" cy="32" r="27" fill="none" stroke="#84cc16" stroke-width="2.5"/><path d="M14 46V27l11-7 11 7v19z" fill="#84cc16"/><path d="M34 46V22l8-5 8 5v24z" fill="#f2701d"/><path d="M19 31h4M19 37h4M27 31h4M27 37h4M39 26h3M45 26h3M39 32h3M45 32h3M39 38h3M45 38h3" stroke="#062b2e" stroke-width="2.4"/><path d="M10 47h44" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`;
}
function renderShell() {
  const nav = ROUTES.filter((r) => !r.dir || ME.role === 'director');
  document.body.innerHTML = `<div class="shell" id="shell">
  <aside class="side" id="side"><div class="brand">${logo()}<div><b>${esc(S.settings.name)}</b><small>${esc(S.settings.tag)}</small></div></div>
  <nav class="nav" id="nav"><div class="sec">Daily work</div>${nav.slice(0, 3).map(navA).join('')}<div class="sec">Tenants & money</div>${nav.slice(3, 8).map(navA).join('')}<div class="sec">Service & data</div>${nav.slice(8).map(navA).join('')}</nav>
  <div class="sfoot"><div style="font-weight:700">${esc(ME.name)}</div><div style="color:#9fd8cf;margin-bottom:6px">${ME.role === 'director' ? 'Director (owner)' : 'Management company'}</div><button id="logout">Switch user</button></div></aside>
  <div class="main"><header class="bar"><button class="bell menu" id="menuBtn" aria-label="Menu">${ic('menu')}</button><h2 id="ptitle"></h2><span class="sp"></span><span class="sync off" id="sync">Saved on this device only</span>
  <button class="btn sm p" data-go="rent-till">${ic('plus')}Rent</button><button class="bell" id="bellBtn" aria-label="Notifications">${ic('bell')}<i id="bellN" hidden>0</i></button></header>
  <main class="page" id="page"></main></div></div>
  <nav class="bnav">${['dashboard', 'rent-till', 'expense-till', 'reminders', 'credit'].map((h) => { const r = ROUTES.find((x) => x.h === h); return `<a href="#${h}" data-h="${h}">${ic(r.ic)}${r.n.split(' ')[0]}</a>`; }).join('')}</nav>`;
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  $('#logout').onclick = () => { ME = null; try { sessionStorage.removeItem('lacade-me'); sessionStorage.removeItem('lacade-token'); } catch (e) {} if (MODE === 'server') { api('/api/logout', {}).catch(() => {}); TOKEN = null; } renderLogin(); };
  $('#bellBtn').onclick = showNotes;
  setSync(synced);
}
const navA = (r) => `<a href="#${r.h}" data-h="${r.h}">${ic(r.ic)}<span>${r.n}</span>${r.cnt ? '<span class="cnt" hidden></span>' : ''}</a>`;

/* ================= login & start ================= */
function bgRot(sel) { const els = $$(sel); let i = 0; if (els.length < 2) return; clearInterval(window._rot); window._rot = setInterval(() => { els[i].classList.remove('on'); i = (i + 1) % els.length; els[i].classList.add('on'); }, 6000); }
function renderLogin() {
  let sel = S.users[0].id;
  document.body.innerHTML = `<section class="login"><div class="lart">${PHOTOS.map((p, i) => `<div class="ph${i ? '' : ' on'}" style="background-image:url(${p})"></div>`).join('')}
  <div class="in">${logo(72)}<h1 style="margin-top:14px;color:#fff">${esc(S.settings.name)}</h1><p>Rent, tenants, expenses and cash for Block A and Block B, with WhatsApp receipts and reminders.</p></div></div>
  <div class="lside"><form class="lcard" id="lf"><h2>Who is working?</h2><p class="mut" style="margin:6px 0 0">Directors and ${esc(S.settings.company)} can both record rent and expenses.</p>
  <div class="ucards">${S.users.map((u, i) => `<button type="button" class="ucard${i ? '' : ' on'}" data-u="${esc(u.id)}"><span class="av" style="background:${u.role === 'director' ? 'var(--teal)' : 'var(--org)'}">${esc(u.name.replace(/^Director /, '').charAt(0))}</span><span><b>${esc(u.name)}</b><br><span class="mut" style="font-size:13px">${u.role === 'director' ? 'Director (owner)' : 'Management company'}</span></span></button>`).join('')}</div>
  <label class="lbl" for="pin">PIN</label><input id="pin" class="pin" inputmode="numeric" maxlength="6" autocomplete="off" required><p class="err" id="lerr"></p>
  <button class="btn p w" type="submit">Open the system</button>
  ${S.meta.demo ? `<p class="hint"><b>Demo PINs</b> · Director Robert 1111 · Director Aisha 2222 · Prime Estates (company) 3333. Change them in Setup.</p>` : ''}
  <p class="hint">Tenants: <a href="#feedback-form">open the feedback form</a></p></form></div></section>`;
  bgRot('.lart .ph');
  $$('.ucard').forEach((b) => (b.onclick = () => { sel = b.dataset.u; $$('.ucard').forEach((x) => x.classList.toggle('on', x === b)); $('#pin').focus(); }));
  $('#lf').onsubmit = async (e) => { e.preventDefault();
    if (MODE === 'server') { const pin = $('#pin').value; $('#lerr').textContent = '';
      try { for (let i = 0; i < 60 && (srvBusy || srvQ.size); i++) { if (!srvBusy) await flushSrv(); else await new Promise((res) => setTimeout(res, 100)); } const r = await api('/api/login', { user: sel, pin }); TOKEN = r.token; await loadAll(); ME = S.users.find((x) => x.id === sel); try { sessionStorage.setItem('lacade-token', TOKEN); sessionStorage.setItem('lacade-me', sel); } catch (er) {} $('body').innerHTML = ''; setSync(true); dailyCheck(); rerender(); }
      catch (er) { $('#lerr').textContent = er.message; } return; }
    const u = S.users.find((x) => x.id === sel); if (!u || $('#pin').value !== String(u.pin)) { $('#lerr').textContent = 'Wrong PIN. Try again.'; return; } ME = u; try { sessionStorage.setItem('lacade-me', u.id); } catch (er) {} $('body').innerHTML = ''; dailyCheck(); rerender(); };
}
function showStart() {
  document.body.innerHTML = `<section class="login"><div class="lart">${PHOTOS.map((p, i) => `<div class="ph${i ? '' : ' on'}" style="background-image:url(${p})"></div>`).join('')}<div class="in">${logo(72)}<h1 style="margin-top:14px;color:#fff">Lacade Apartments</h1><p>Set up your apartment management system.</p></div></div>
  <div class="lside"><div class="lcard"><h2>How do you want to start?</h2><p class="mut">You can reset at any time from Setup.</p>
  <button class="btn p w" id="sDemo" style="margin:14px 0 10px">Start with demo data</button><button class="btn w" id="sEmpty">Start empty (Blocks A and B, 5 houses each)</button></div></div></section>`;
  bgRot('.lart .ph');
  $('#sDemo').onclick = () => { S = demoState(); REPLACE = true; save(); renderLogin(); };
  $('#sEmpty').onclick = () => { S = blankState(); REPLACE = true; save(); renderLogin(); };
}

/* ================= illustration: the estate ================= */
const STC = { good: '#22c55e', warn: '#f5b301', bad: '#ef4444', part: '#fb923c', vac: '#94a3b8' };
function streetSVG() {
  const unit = (h, x, y, w, hh, col) => { const a = houseInfo(h); const st = a ? a.st : 'vac'; const c = STC[st];
    return `<g class="u" data-h="${h.id}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="4" fill="${col}"/><rect x="${x + 6}" y="${y + 8}" width="${w - 12}" height="${hh * .42}" rx="3" fill="${c}"/><rect x="${x + 6}" y="${y + 8}" width="${(w - 12) / 2 - 2}" height="${hh * .42}" rx="3" fill="#fff" opacity=".18"/><rect x="${x + w / 2 - 7}" y="${y + hh - 24}" width="14" height="24" rx="2" fill="#062b2e" opacity=".55"/><text x="${x + w / 2}" y="${y + hh * .5 + 14}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${h.id}</text><title>${h.id}: ${a ? esc(a.t.name) + ' — ' + a.lbl : 'Vacant'}</title></g>`; };
  const block = (b, x0, col, roof) => { const hs = S.houses.filter((h) => h.block === b); const w = 50, g = 6; let s = `<rect x="${x0 - 8}" y="70" width="${hs.length * (w + g) + 10}" height="22" rx="4" fill="${roof}"/><rect x="${x0 - 4}" y="92" width="${hs.length * (w + g) + 2}" height="118" fill="#e8eef0" opacity=".14"/>`;
    hs.forEach((h, i) => (s += unit(h, x0 + i * (w + g), 98 + (i % 2) * 8, w, 104 - (i % 2) * 8, col)));
    return s + `<text x="${x0 + (hs.length * (w + g)) / 2 - 4}" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${BNAME[b]}</text>`; };
  const tree = (x, s = 1) => `<g transform="translate(${x} 206) scale(${s})"><rect x="-2" y="-18" width="4" height="18" fill="#5b3a1e"/><circle cy="-30" r="15" fill="#65a30d"/><circle cx="-7" cy="-25" r="10" fill="#84cc16"/></g>`;
  return `<svg viewBox="0 0 640 240" width="100%" role="img" aria-label="Block A and Block B, each house coloured by its rent status" style="display:block;max-height:300px">
  <rect x="0" y="210" width="640" height="30" fill="#0b3b3c"/><rect x="0" y="210" width="640" height="4" fill="#84cc16"/>
  ${block('A', 20, '#0f9d8f', '#0b6d63')}${block('B', 342, '#f2701d', '#b4500f')}${tree(310)}${tree(330, .8)}${tree(628, .9)}${tree(8, .7)}</svg>`;
}

/* ================= views ================= */
function kpi(cls, k, v, s, icn) { return `<div class="kpi ${cls}">${ic(icn, 'bgi')}<div class="k">${k}</div><div class="v num">${v}</div><div class="s">${s}</div></div>`; }
function vDash() {
  const T = TODAY(), M = ym(T), act = tenantsActive().map((t) => acct(t)); const ser = monthSeries(); const cm = ser[ser.length - 1], pm = ser[ser.length - 2];
  const exp = sum(act, (a) => a.t.rent); const F30 = addDays(T, -29); const parts = payParts();
  const p30 = S.payments.filter((p) => !p.void && p.date >= F30), e30 = S.expenses.filter((e) => !e.void && e.date >= F30), p60 = S.payments.filter((p) => !p.void && p.date >= addDays(T, -59) && p.date < F30);
  const rent30 = sum(p30, (p) => (parts[p.id] || { rent: p.amount }).rent), rentP = sum(p60, (p) => (parts[p.id] || { rent: p.amount }).rent), exp30 = sum(e30, (e) => e.amount);
  const half = (b) => sum(e30.filter((e) => e.block === b), (e) => e.amount) + sum(e30.filter((e) => e.block === 'S'), (e) => e.amount) / 2; const owed = sum(act, (a) => a.owed); const paidUp = act.filter((a) => a.owed === 0).length; const occ = act.length, units = S.houses.length;
  const cash = accBal('cash'), momo = accBal('momo'), bank = accBal('bank'); const q = queue(); const qn = q.filter((x) => !x.sent).length;
  const credits = sum(act, (a) => a.credit), retHeld = sum(act, (a) => a.retHeld);
  const chg = (a, b) => (b ? (a >= b ? '▲ ' : '▼ ') + Math.abs(Math.round((a - b) / b * 100)) + '% vs the 30 days before' : '');
  const bA = blockBook('A', F30, T), bB = blockBook('B', F30, T);
  const fbN = S.feedback.filter((f) => f.status === 'new').length; const sat = S.feedback.length ? sum(S.feedback, (f) => f.rating) / S.feedback.length : 0;
  const top = act.filter((a) => a.owed > 0).sort((x, y) => y.owed - x.owed);
  const recent = [...S.payments.filter((p) => !p.void).map((p) => ({ d: p.date, ts: p.no, t: 'pay', p })), ...S.expenses.filter((e) => !e.void).map((e) => ({ d: e.date, ts: 0, t: 'exp', e }))].sort((a, b) => (b.d + pad(b.ts)).localeCompare(a.d + pad(a.ts))).slice(0, 7);
  return `<section class="hero"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div>
  <div class="txt"><span class="chip" style="background:rgba(132,204,22,.2);color:#d9f99d;align-self:flex-start">${fd(T)} · ${occ} of ${units} houses let</span>
  <h1 style="color:#fff">${owed ? `${money(owed)} is owed by ${act.filter((a) => a.owed > 0).length} tenant${act.filter((a) => a.owed > 0).length === 1 ? '' : 's'}` : 'Every tenant is paid up'}</h1>
  <p>${paidUp} of ${occ} tenants are paid up. ${qn ? `<b style="color:#fde68a">${qn} WhatsApp reminder${qn === 1 ? ' is' : 's are'} ready to send today.</b>` : 'No reminders needed today.'}</p>
  <div class="big num">${money(cash + momo + bank)}</div><p style="margin-top:-4px">available cash · at hand ${short(cash)} · mobile money ${short(momo)} · bank ${short(bank)}</p>
  <div class="row" style="margin-top:6px"><button class="btn l" data-go="rent-till">${ic('till')}Receive rent</button><button class="btn wa" data-go="reminders">${ic('wa')}Send reminders${qn ? ' (' + qn + ')' : ''}</button></div></div>
  <div class="street">${streetSVG()}<div class="legend"><span><i style="background:${STC.good}"></i>Paid up</span><span><i style="background:${STC.warn}"></i>Due soon / today</span><span><i style="background:${STC.part}"></i>Part paid, owing</span><span><i style="background:${STC.bad}"></i>Overdue</span><span><i style="background:${STC.vac}"></i>Vacant</span><span style="opacity:.8">Tap a house for its account</span></div></div></section>
  <div class="kpis">
  ${kpi('k1', 'Rent collected · last 30 days', money(rent30), chg(rent30, rentP) || 'rent only, retainers excluded', 'cash')}
  ${kpi('k2', 'Arrears owed', money(owed), `${top.length} tenant${top.length === 1 ? '' : 's'} · ${act.filter((a) => a.st === 'part').length} part-paid`, 'alert')}
  ${kpi('k3', 'Cash at hand', money(cash), 'with the office, not yet banked', 'cash')}
  ${kpi('k4', 'Cash at bank', money(bank), `+ mobile money ${money(momo)}`, 'bank')}
  ${kpi('k6', 'Expenses · last 30 days', money(exp30), `Block A ${short(half('A'))} · Block B ${short(half('B'))} (shared split)`, 'exp')}
  ${kpi('k7', 'Monthly rent roll', money(exp), `occupancy ${Math.round(occ / units * 100)}% · ${units - occ} vacant`, 'home')}
  ${kpi('k8', 'Retainers held', money(retHeld), `tenants paid ahead ${money(credits)}`, 'shield')}
  ${kpi('k5', 'Tenant satisfaction', sat ? sat.toFixed(1) + ' / 5' : '—', `${fbN} new complaint${fbN === 1 ? '' : 's'} to work on`, 'star')}</div>
  <div class="grid">
  <div class="card s8"><div class="hd"><h3>Rent in vs expenses out, by month</h3><span class="sp"></span><span class="legend" style="color:var(--mut)"><span><i style="background:var(--teal)"></i>Rent</span><span><i style="background:var(--lime)"></i>Retainers</span><span><i style="background:var(--org)"></i>Expenses</span><span><i style="background:var(--blue);height:3px"></i>Net</span></span></div><div class="fig" id="chMonths"></div></div>
  <div class="card s4"><div class="hd"><h3>Who owes, by how late</h3></div>${ageBars(act)}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">
  <h3 style="margin-bottom:8px">Rent paid in the last 30 days by</h3>${methBars()}</div>
  <div class="card s6"><div class="hd"><h3>Block A vs Block B · last 30 days</h3><span class="sp"></span><a class="btn sm" href="#blocks">Block books</a></div>${blockCompare(bA, bB)}</div>
  <div class="card s6"><div class="hd"><h3>Where the money went · last 6 months</h3></div><div class="fig" id="chDonut" style="min-height:220px"></div><div id="dLeg" class="legend" style="color:var(--ink2);margin-top:12px;font-size:12.5px"></div></div>
  <div class="card s6"><div class="hd"><h3>Biggest arrears</h3><span class="sp"></span><a class="btn sm" href="#credit">Credit & arrears</a></div>${top.length ? `<div class="list">${top.slice(0, 5).map((a) => `<div class="it"><span class="dot st-${a.st}">${esc(a.t.house)}</span><div style="flex:1"><b>${esc(a.t.name)}</b><div class="mut" style="font-size:13px">${a.lbl}</div></div><b class="num">${money(a.owed)}</b><a class="btn sm wa" href="${esc(waLink(a.t.phone, remindText(a, a.dd < 0 ? 'over' : 'today')))}" target="_blank" rel="noopener" data-rem="${a.t.id}">${ic('wa')}</a></div>`).join('')}</div>` : '<div class="empty">Nobody owes rent.</div>'}</div>
  <div class="card s6"><div class="hd"><h3>Latest entries</h3></div><div class="list">${recent.map((r) => r.t === 'pay' ? `<div class="it"><span class="dot" style="background:var(--teal)">${ic('rcpt')}</span><div style="flex:1"><b>${esc((tenantById(r.p.tenant) || {}).name || '')} · ${esc(r.p.house)}</b><div class="mut" style="font-size:13px">Receipt ${r.p.no} · ${fd(r.p.date)} · ${esc(METH[r.p.method].n)} · by ${esc(userName(r.p.by))}</div></div><b class="num" style="color:var(--good)">+${short(r.p.amount)}</b></div>` : `<div class="it"><span class="dot" style="background:${catOf(r.e.cat).c}">${ic(catOf(r.e.cat).ic)}</span><div style="flex:1"><b>${esc(r.e.desc || r.e.cat)}</b><div class="mut" style="font-size:13px">${BNAME[r.e.block]} · ${fd(r.e.date)} · by ${esc(userName(r.e.by))}</div></div><b class="num" style="color:var(--bad)">−${short(r.e.amount)}</b></div>`).join('')}</div></div>
  <div class="card s12"><div class="hd"><h3>The estate</h3><span class="mut">Your photos · add more in a later version</span></div><div class="photos">${PHOTOS.map((p) => `<div style="background-image:url(${p})"></div>`).join('')}</div></div></div>`;
}
function ageBars(act) {
  const B = [['Due today / soon', (a) => a.dd >= 0 && a.owed > 0, 'var(--warn)'], ['1–30 days', (a) => a.dd < 0 && a.dd >= -30, 'var(--part)'], ['31–60 days', (a) => a.dd < -30 && a.dd >= -60, 'var(--bad)'], ['Over 60 days', (a) => a.dd < -60, '#7f1d1d']];
  const vals = B.map((b) => sum(act.filter((a) => a.owed > 0 && b[1](a)), (a) => a.owed)); const mx = Math.max(1, ...vals);
  return B.map((b, i) => `<div class="hbar"><span>${b[0]}</span><span class="tr"><b style="width:${vals[i] / mx * 100}%;background:${b[2]}"></b></span><b class="num">${short(vals[i])}</b></div>`).join('');
}
function methBars() {
  const F = addDays(TODAY(), -29); const ps = S.payments.filter((p) => !p.void && p.date >= F); const t = sum(ps, (p) => p.amount) || 1;
  return Object.keys(METH).map((m) => { const v = sum(ps.filter((p) => p.method === m), (p) => p.amount); return `<div class="hbar"><span>${METH[m].n}</span><span class="tr"><b style="width:${v / t * 100}%;background:var(--${m})"></b></span><b class="num">${short(v)}</b></div>`; }).join('');
}
function blockCompare(a, b) {
  const rows = [['Rent collected', 'rent'], ['Expenses (incl. shared half)', 'exp'], ['Management fee ' + S.settings.fee + '%', 'fee'], ['Net to owners', 'net'], ['Arrears owed', 'owed']];
  const mx = Math.max(1, ...rows.map((r) => Math.max(Math.abs(a[r[1]]), Math.abs(b[r[1]]))));
  return `<div class="row" style="gap:18px;margin-bottom:6px"><span class="chip" style="background:var(--A);color:#fff">Block A · ${a.occ}/${a.units} let</span><span class="chip" style="background:var(--B);color:#fff">Block B · ${b.occ}/${b.units} let</span></div>` +
    rows.map((r) => `<div style="margin:10px 0 4px;font-size:13px;font-weight:600">${r[0]}</div><div class="hbar" style="margin:3px 0;grid-template-columns:22px minmax(0,1fr) auto"><b style="color:var(--A)">A</b><span class="tr"><b style="width:${Math.abs(a[r[1]]) / mx * 100}%;background:var(--A)"></b></span><b class="num">${short(a[r[1]])}</b></div><div class="hbar" style="margin:3px 0;grid-template-columns:22px minmax(0,1fr) auto"><b style="color:var(--B)">B</b><span class="tr"><b style="width:${Math.abs(b[r[1]]) / mx * 100}%;background:var(--B)"></b></span><b class="num">${short(b[r[1]])}</b></div>`).join('');
}

/* ---- rent till ---- */
function vRentTill() {
  const sel = tillSel && houseTenant(tillSel) ? acct(houseTenant(tillSel)) : null;
  const blk = (b) => `<div class="blk"><h3><span class="chip" style="background:var(--${b});color:#fff">${BNAME[b]}</span></h3><div class="houses">${S.houses.filter((h) => h.block === b).map((h) => { const a = houseInfo(h);
    return `<button class="house st-${a ? a.st : 'vac'}${tillSel === h.id ? ' on' : ''}" data-house="${h.id}">${ic('home', 'roof')}<b>${h.id}</b><span class="nm">${a ? esc(a.t.name) : 'Vacant'}</span><span class="nm" style="opacity:.85;font-weight:500">${a ? esc(a.lbl) : esc(h.type)}</span><span class="am num">${a ? (a.owed ? 'Owes ' + short(a.owed) : a.credit ? 'Ahead ' + short(a.credit) : 'Paid') : short(h.rent) + '/mo'}</span></button>`; }).join('')}</div></div>`;
  const amt = +tillAmt || 0;
  let preview = '';
  if (sel && amt > 0) {
    const t = sel.t; const r = Math.min(amt, sel.retOut); const rent = amt - r; const paid = sel.rentPaid + rent; const full = Math.floor(paid / t.rent); const until = addMonths(t.moveIn, full); const part = paid - full * t.rent; const bal = sel.charged - paid;
    preview = `<div class="split">${r ? `<div class="tinfo" style="background:rgba(132,204,22,.15);margin-bottom:8px"><b>First visit:</b> ${money(r)} is kept as the retainer (${S.settings.retMonths} month${S.settings.retMonths > 1 ? 's' : ''}' rent). The rest, ${money(rent)}, pays rent${rent ? ' for ' + (rent / t.rent).toFixed(rent % t.rent ? 1 : 0) + ' month' + (rent === t.rent ? '' : 's') : ''}.</div>` : ''}
    <div class="ln" style="display:flex;justify-content:space-between"><span>Rent will be paid until</span><b>${fd(until)}</b></div>${part ? `<div style="display:flex;justify-content:space-between"><span>Part paid toward next month</span><b class="num">${money(part)}</b></div>` : ''}
    <div style="display:flex;justify-content:space-between"><span>${bal > 0 ? 'Still owing after this' : bal < 0 ? 'Credit (paid ahead)' : 'Balance'}</span><b class="num" style="color:${bal > 0 ? 'var(--bad)' : 'var(--good)'}">${bal ? money(Math.abs(bal)) : 'Nil'}</b></div>${until > TODAY() ? `<div class="mut" style="font-size:12.5px;margin-top:4px">WhatsApp reminder goes out ${S.settings.remindBefore} days before ${fd(until)}.</div>` : ''}</div>`;
  }
  const qa = sel ? [...new Set([sel.owed, sel.nextAmt, sel.t.rent, sel.t.rent * 2, sel.t.rent * 3].filter((x) => x > 0))].slice(0, 5) : [];
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Rent till</h1><p>Tap a house, type what the tenant paid (full or part), pick cash, mobile money, bank or POS / card, save. The e-receipt goes on WhatsApp${CAN_PRINT ? ' and prints on the POS printer' : ''}.</p><div class="row" style="margin-top:12px"><button class="btn sm l" id="dayRep">${ic('rcpt')}Today's till report</button><button class="btn sm" id="phoneBtn" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)">${ic('momo')}Use on a phone</button></div></div>
  <div class="till"><div>${blk('A')}${blk('B')}<p class="mut" style="font-size:13px">Colours: green paid up · yellow due soon · orange part paid · red overdue · grey vacant. A vacant house: add a tenant in Houses &amp; tenants.</p></div>
  <div class="pad">${sel ? `<div class="row" style="justify-content:space-between"><div><h2>${esc(sel.t.house)} · ${esc(sel.t.name)}</h2><span class="chip c-${sel.st === 'vac' ? 'vac' : sel.st}">${esc(sel.lbl)}</span></div><button class="btn sm" data-stmt="${sel.t.id}">Statement</button></div>
  <div class="tinfo" style="margin-top:10px"><div class="ln"><span>Monthly rent</span><b class="num">${money(sel.t.rent)}</b></div><div class="ln"><span>Paid until</span><b>${fd(sel.paidUntil)}</b></div>${sel.retOut ? `<div class="ln"><span>Retainer still to pay</span><b class="num" style="color:var(--bad)">${money(sel.retOut)}</b></div>` : `<div class="ln"><span>Retainer held</span><b class="num">${money(sel.retHeld)}</b></div>`}<div class="ln"><span>${sel.owed ? 'Owes now' : 'Credit'}</span><b class="num" style="color:${sel.owed ? 'var(--bad)' : 'var(--good)'}">${money(sel.owed || sel.credit)}</b></div></div>` : `<h2>Choose a house</h2><p class="mut">Tap a house on the left to start.</p>`}
  <div class="amt" id="amt">${amt ? nf(amt) : '0'}</div>
  ${qa.length ? `<div class="quick">${qa.map((v) => `<button data-q="${v}">${short(v)}</button>`).join('')}</div>` : ''}
  <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '000', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
  <div class="meth m4">${Object.keys(METH).map((m) => `<button data-m="${m}" class="${tillMeth === m ? 'on' : ''}">${ic(METH[m].ic)}${METH[m].n}</button>`).join('')}</div>
  <div class="g2"><div class="fld"><label class="lbl" for="tDate">Date paid</label><input type="date" id="tDate" value="${TODAY()}"></div><div class="fld"><label class="lbl" for="tRef">${tillMeth === 'cash' ? 'Note (optional)' : tillMeth === 'momo' ? 'Mobile money transaction ID' : tillMeth === 'pos' ? 'POS approval code / slip no.' : 'Bank slip / reference'}</label><input id="tRef" autocomplete="off"></div></div>
  ${preview}<button class="btn p w" id="tSave" ${sel && amt > 0 ? '' : 'disabled style="opacity:.5"'}>${ic('rcpt')}Save and make e-receipt</button></div></div>`;
}
function savePayment() {
  const t = houseTenant(tillSel); const amt = +tillAmt; if (!t || !(amt > 0)) return;
  const date = $('#tDate').value || TODAY(); const ref = $('#tRef').value.trim();
  if (ref && S.payments.some((p) => !p.void && p.ref && p.ref === ref && p.method === tillMeth)) { toast('That reference is already recorded. Check before saving twice.'); return; }
  S.seq.rcpt++; const p = { id: uid(), no: S.seq.rcpt, tenant: t.id, house: t.house, date, amount: amt, method: tillMeth, ref: tillMeth === 'cash' ? '' : ref, note: tillMeth === 'cash' ? ref : '', by: ME.id, ts: Date.now() };
  S.payments.push(p);
  const a = acct(t); notify(`${ME.name} received ${money(amt)} from ${t.house} (${t.name}) by ${METH[tillMeth].n}. ${a.owed ? 'Still owes ' + money(a.owed) + '.' : 'Paid until ' + fd(a.paidUntil) + '.'}`, 'pay');
  if (S.reminders[t.id]) delete S.reminders[t.id];
  save('core', 'pay', 'misc'); tillAmt = ''; rerender(); showReceipt(p.id); if (S.settings.autoPrint && CAN_PRINT) posPrint(receiptPos(p.id));
}

/* ---- receipts ---- */
function receiptData(pid) {
  const p = S.payments.find((x) => x.id === pid); const t = tenantById(p.tenant); const all = acct(t); const part = all.parts[p.id] || { ret: 0, rent: p.amount };
  // state right after this payment
  const before = S.payments.filter((x) => x.tenant === t.id && !x.void && (x.date + x.no) <= (p.date + p.no));
  const paidRent = sum(before, (x) => (all.parts[x.id] || { rent: x.amount }).rent); const full = Math.floor(paidRent / t.rent); const until = addMonths(t.moveIn, full);
  const bal = periods(t, p.date) * t.rent - paidRent; const retOut = t.retainer - sum(before, (x) => (all.parts[x.id] || { ret: 0 }).ret);
  return { p, t, part, until, bal, retOut, partial: paidRent - full * t.rent };
}
function receiptText(pid) {
  const r = receiptData(pid), s = S.settings;
  return `*${s.name.toUpperCase()}*\n_E-receipt No. ${r.p.no}_\n\nDate: ${fd(r.p.date)}\nTenant: ${r.t.name}\nHouse: ${r.t.house} (${BNAME[blockOf(r.t.house)]})\n\n*Amount paid: ${money(r.p.amount)}*\nPaid by: ${METH[r.p.method].n}${r.p.ref ? ' · ref ' + r.p.ref : ''}\n${r.part.ret ? `• Retainer (held, refundable): ${money(r.part.ret)}\n` : ''}• Rent: ${money(r.part.rent)}\n\nRent paid until: *${fd(r.until)}*\n${r.bal > 0 ? `Balance owing: *${money(r.bal + Math.max(0, r.retOut))}*` : r.bal < 0 ? `Credit (paid ahead): ${money(-r.bal)}` : 'Balance: Nil'}${r.retOut > 0 ? `\nRetainer still to pay: ${money(r.retOut)}` : ''}\n\nReceived by: ${userName(r.p.by)}\n${s.receiptNote}\nFeedback or complaints: reply here any time.\n— ${s.company}`;
}
function receiptSVG(pid) {
  const r = receiptData(pid), s = S.settings; const W = 720; let y = 0; const L = [];
  const line = (k, v, o = {}) => { L.push(`<text x="48" y="${y}" font-size="${o.fs || 22}" fill="#566d72">${esc(k)}</text><text x="${W - 48}" y="${y}" text-anchor="end" font-size="${o.fs || 22}" font-weight="${o.b ? 800 : 600}" fill="${o.c || '#0b1d22'}">${esc(v)}</text>`); y += o.gap || 40; };
  y = 300; line('Date', fd(r.p.date)); line('Tenant', r.t.name); line('House', r.t.house + ' · ' + BNAME[blockOf(r.t.house)]); line('Paid by', METH[r.p.method].n + (r.p.ref ? ' · ' + r.p.ref : ''));
  y += 10; L.push(`<line x1="48" x2="${W - 48}" y1="${y - 30}" y2="${y - 30}" stroke="#dbe5e3" stroke-width="2"/>`);
  if (r.part.ret) line('Retainer (held, refundable)', money(r.part.ret)); line('Rent', money(r.part.rent));
  y += 6; L.push(`<rect x="36" y="${y - 34}" width="${W - 72}" height="62" rx="14" fill="#0f766e"/><text x="56" y="${y + 6}" font-size="24" fill="#d9f99d" font-weight="700">Amount paid</text><text x="${W - 56}" y="${y + 8}" text-anchor="end" font-size="32" fill="#fff" font-weight="800">${esc(money(r.p.amount))}</text>`); y += 70;
  line('Rent paid until', fd(r.until), { b: true });
  line(r.bal > 0 ? 'Balance owing' : r.bal < 0 ? 'Credit (paid ahead)' : 'Balance', r.bal ? money(Math.abs(r.bal) + (r.bal > 0 ? Math.max(0, r.retOut) : 0)) : 'Nil', { b: true, c: r.bal > 0 ? '#dc2626' : '#16a34a' });
  if (r.retOut > 0) line('Retainer still to pay', money(r.retOut), { c: '#dc2626' });
  line('Received by', userName(r.p.by));
  const H = y + 120;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Poppins, Arial, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>
  <rect width="${W}" height="210" fill="#062b2e"/><rect y="204" width="${W}" height="8" fill="#84cc16"/><rect x="${W - 190}" y="204" width="190" height="8" fill="#f2701d"/>
  <g transform="translate(48 44) scale(1.6)">${logo(64).replace(/<svg[^>]*>|<\/svg>/g, '')}</g><text x="170" y="96" font-size="36" font-weight="800" fill="#fff">${esc(s.name)}</text><text x="170" y="130" font-size="19" fill="#9fd8cf">${esc(s.company)} · ${esc(s.office)}</text>
  <text x="48" y="178" font-size="20" fill="#bef264" font-weight="700">E-RECEIPT No. ${r.p.no}</text><text x="${W - 48}" y="178" text-anchor="end" font-size="18" fill="#cdeee7">${r.part.ret ? 'First visit · retainer kept' : r.bal > 0 ? 'Part payment' : 'Rent payment'}</text>
  ${L.join('')}<text x="${W / 2}" y="${H - 64}" text-anchor="middle" font-size="19" fill="#0f766e" font-weight="700">${esc(s.receiptNote)}</text><text x="${W / 2}" y="${H - 34}" text-anchor="middle" font-size="15" fill="#7b8f93">Feedback or complaints: WhatsApp ${esc(s.office)}</text></svg>`;
}
function svgToPng(svg) {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width * 1.5; c.height = img.height * 1.5; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.drawImage(img, 0, 0); c.toBlob((b) => (b ? res(b) : rej()), 'image/png'); }; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
}
async function download(filename, blob) {
  try { const d = window.claude && window.claude.use ? await window.claude.use('downloads') : null; if (d) { await d.save({ filename, data: blob }); toast('Saved ' + filename); return; } } catch (e) { if (e && e.code) { toast('Download was not saved.'); return; } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); toast('Downloading ' + filename); } catch (e) { toast('Downloads are not available here.'); }
}
function showReceipt(pid) {
  const r = receiptData(pid); const svg = receiptSVG(pid); const txt = receiptText(pid);
  modal(`<div class="hd"><h2>E-receipt ${r.p.no}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="rcpt"><img alt="Receipt ${r.p.no}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}"></div>
  <div class="row" style="margin-top:14px"><a class="btn wa" href="${esc(waLink(r.t.phone, txt))}" target="_blank" rel="noopener">${ic('wa')}Send to ${esc(r.t.name.split(' ')[0])} on WhatsApp</a>${CAN_PRINT ? `<button class="btn o" id="rPrint">${ic('rcpt')}Print on POS printer</button>` : ''}<button class="btn" id="rDl">${ic('dl')}Download picture</button></div>
  <p class="mut" style="font-size:13px;margin-bottom:0">WhatsApp opens with the receipt written out for ${esc(phoneDigits(r.t.phone))}. To send the picture as well, download it and attach it in the same chat.${CAN_PRINT ? ' Print on POS printer prints a slip for the tenant.' : ' To print, open the downloaded picture and print it.'}</p>
  <details style="margin-top:10px"><summary>See the WhatsApp message</summary><div class="wapre" style="margin-top:8px">${esc(txt)}</div></details>
  ${ME.role === 'director' ? `<div class="row" style="margin-top:12px"><button class="btn sm d" id="rVoid">Cancel this receipt</button></div>` : ''}`, 'wide');
  const pr = $('#rPrint'); if (pr) pr.onclick = () => posPrint(receiptPos(pid));
  $('#rDl').onclick = async () => { try { download(`receipt-${r.p.no}-${r.t.house}.png`, await svgToPng(svg)); } catch (e) { toast('Could not make the picture in this browser.'); } };
  const v = $('#rVoid'); if (v) v.onclick = () => ask(`Cancel receipt ${r.p.no} (${money(r.p.amount)})? It stays in the history marked cancelled.`, 'Cancel receipt', () => { r.p.void = true; r.p.voidBy = ME.id; notify(`${ME.name} cancelled receipt ${r.p.no} (${money(r.p.amount)}, ${r.t.house}).`, 'warn'); save('pay', 'misc'); closeModal(); rerender(); });
}

/* ---- POS printer (58 or 80 mm thermal), till report, phones ---- */
function posPrint(html) {
  const w = +S.settings.posPaper === 58 ? 58 : 80; const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt</title><style>@page{size:${w}mm auto;margin:2mm}*{box-sizing:border-box}body{font:${w === 58 ? 11 : 12.5}px/1.35 'Courier New',Courier,monospace;width:${w - 4}mm;margin:0;color:#000}.c{text-align:center}.b{font-weight:700}.big{font-size:1.45em;font-weight:700}.ln{display:flex;justify-content:space-between;gap:6px}.ln span:last-child{text-align:right;white-space:nowrap}hr{border:0;border-top:1px dashed #000;margin:5px 0}svg{width:${w === 58 ? 26 : 32}mm;height:auto}</style></head><body>${html}</body></html>`); d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Printing is not available in this browser.'); } setTimeout(() => f.remove(), 60000); }, 350);
}
const pl = (k, v, b) => `<div class="ln${b ? ' b' : ''}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;
function receiptPos(pid) {
  const r = receiptData(pid), s = S.settings;
  return `<div class="c b big">${esc(s.name)}</div><div class="c">${esc(s.company)}</div><div class="c">Tel/WhatsApp ${esc(s.office)}</div><hr><div class="c b">E-RECEIPT No. ${r.p.no}</div><div class="c">${fd(r.p.date)} ${new Date(r.p.ts || Date.now()).toTimeString().slice(0, 5)}</div><hr>
  ${pl('Tenant', r.t.name)}${pl('House', r.t.house + ' · ' + BNAME[blockOf(r.t.house)])}${pl('Paid by', METH[r.p.method].n)}${r.p.ref ? pl('Ref', r.p.ref) : ''}<hr>
  ${r.part.ret ? pl('Retainer (held)', nf(r.part.ret)) : ''}${pl('Rent', nf(r.part.rent))}<hr><div class="ln big"><span>PAID</span><span>${esc(cur())} ${nf(r.p.amount)}</span></div><hr>
  ${pl('Rent paid until', fd(r.until), 1)}${pl(r.bal > 0 ? 'Balance owing' : r.bal < 0 ? 'Credit (ahead)' : 'Balance', r.bal ? nf(Math.abs(r.bal) + (r.bal > 0 ? Math.max(0, r.retOut) : 0)) : 'Nil', 1)}${r.retOut > 0 ? pl('Retainer to pay', nf(r.retOut)) : ''}${pl('Served by', userName(r.p.by))}<hr>
  <div class="c">${esc(s.receiptNote)}</div>${window.LCQR ? `<div class="c" style="margin-top:4px">${window.LCQR.svg(waLink(s.office, s.name + ' feedback, House ' + r.t.house + ': '), 120).replace(/#0b1f4b/g, '#000')}</div><div class="c">Scan for feedback or complaints</div>` : ''}<div class="c" style="margin-top:6px">*** Thank you ***</div>`;
}
function dayReport(date) {
  date = date || TODAY(); const ps = S.payments.filter((p) => !p.void && p.date === date), es = S.expenses.filter((e) => !e.void && e.date === date), bk = S.transfers.filter((x) => !x.void && x.date === date && x.to === 'bank');
  const byM = Object.keys(METH).map((m) => [METH[m].n, sum(ps.filter((p) => p.method === m), (p) => p.amount)]); const users = [...new Set(ps.map((p) => p.by))];
  const cashIn = sum(ps.filter((p) => p.method === 'cash'), (p) => p.amount), cashOut = sum(es.filter((e) => e.from === 'cash'), (e) => e.amount), banked = sum(bk.filter((x) => x.from === 'cash'), (x) => x.amount);
  const tot = sum(ps, (p) => p.amount);
  const txt = `*${S.settings.name}* · Till report ${fd(date)}\n\n*Rent received: ${money(tot)}* (${ps.length} receipt${ps.length === 1 ? '' : 's'})\n` + byM.filter((x) => x[1]).map((x) => `• ${x[0]}: ${money(x[1])}`).join('\n') + `\n\nExpenses paid: ${money(sum(es, (e) => e.amount))}\nCash in ${money(cashIn)} − cash expenses ${money(cashOut)} − banked ${money(banked)} = *${money(cashIn - cashOut - banked)}*\nCash at hand now: ${money(accBal('cash'))}\n\n` + ps.map((p) => `${p.no} ${p.house} ${METH[p.method].n} ${nf(p.amount)} (${userName(p.by)})`).join('\n');
  const pos = `<div class="c b big">${esc(S.settings.name)}</div><div class="c b">TILL REPORT</div><div class="c">${fd(date)} · printed ${new Date().toTimeString().slice(0, 5)}</div><hr>${ps.map((p) => pl(p.no + ' ' + p.house + ' ' + METH[p.method].n.split(' ')[0], nf(p.amount))).join('') || '<div class="c">No rent received</div>'}<hr>${byM.map((x) => pl(x[0], nf(x[1]))).join('')}<div class="ln big"><span>TOTAL</span><span>${nf(tot)}</span></div><hr>${es.map((e) => pl(e.cat.slice(0, 18) + ' ' + (e.block === 'S' ? 'Sh' : e.block), '-' + nf(e.amount))).join('')}${pl('Expenses', '-' + nf(sum(es, (e) => e.amount)), 1)}<hr>${pl('Cash in', nf(cashIn))}${pl('Cash expenses', '-' + nf(cashOut))}${pl('Banked', '-' + nf(banked))}${pl('Cash to hand over', nf(cashIn - cashOut - banked), 1)}${pl('Cash at hand now', nf(accBal('cash')))}<hr>${users.map((u) => pl(userName(u), nf(sum(ps.filter((p) => p.by === u), (p) => p.amount)))).join('')}<div class="c" style="margin-top:8px">Signature ..................</div>`;
  modal(`<div class="hd"><h2>Till report</h2><span class="sp"></span><input type="date" id="drDate" value="${date}" style="width:auto"><button class="x" data-close>${ic('x')}</button></div>
  <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 12px">${kpi('k1', 'Rent received', money(tot), ps.length + ' receipts', 'cash')}${kpi('k2', 'Expenses paid', money(sum(es, (e) => e.amount)), es.length + ' entries', 'exp')}${kpi('k3', 'Cash to hand over', money(cashIn - cashOut - banked), 'cash in − cash expenses − banked', 'check')}</div>
  ${byM.map((x) => `<div class="hbar"><span>${x[0]}</span><span class="tr"><b style="width:${tot ? x[1] / tot * 100 : 0}%;background:var(--${Object.keys(METH).find((m) => METH[m].n === x[0])})"></b></span><b class="num">${short(x[1])}</b></div>`).join('')}
  <div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>Receipt</th><th>House</th><th>Paid by</th><th>By</th><th class="r">Amount</th></tr></thead><tbody>${ps.map((p) => `<tr><td>${p.no}</td><td>${esc(p.house)}</td><td>${METH[p.method].n}</td><td>${esc(userName(p.by))}</td><td class="r num">${nf(p.amount)}</td></tr>`).join('') || '<tr><td colspan="5" class="mut">No rent received on this day.</td></tr>'}</tbody></table></div>
  <div class="row" style="margin-top:14px">${CAN_PRINT ? `<button class="btn o" id="drPrint">${ic('rcpt')}Print on POS printer</button>` : ''}${S.settings.directors.map((d) => `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(d.wa, txt))}">${ic('wa')}${esc(d.name)}</a>`).join('')}</div>`, 'wide');
  $('#drDate').onchange = (e) => dayReport(e.target.value); const b = $('#drPrint'); if (b) b.onclick = () => posPrint(pos);
}
function phoneSetup() {
  const urls = MODE === 'server' ? [...new Set([location.origin + '/'].concat(INFO.lan || []))].filter((u) => !/localhost|127\.0\.0\.1/.test(u) || (INFO.lan || []).length === 0) : [];
  modal(`<div class="hd"><h2>Use the till on a phone</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  ${urls.length ? `<p>Scan with the phone camera (the phone must be on the office WiFi${/pythonanywhere|https:/.test(location.origin) ? ', or anywhere with internet' : ''}):</p><div class="row" style="justify-content:center;gap:18px">${urls.map((u) => `<div style="text-align:center"><div class="qr">${window.LCQR.svg(u + '#rent-till', 190)}</div><div class="num" style="font-size:13px;font-weight:600;margin-top:6px">${esc(u)}</div></div>`).join('')}</div>`
    : `<p>Open this same page on the phone: from the Share menu copy the link and open it in the Claude app or the phone's browser, and log in with your PIN. In the office version (the Windows install or PythonAnywhere) this window shows a QR code to scan.</p>`}
  <ol style="font-size:14.5px;padding-left:20px"><li>Log in with your name and PIN.</li><li>Browser menu (⋮ or Share) → <b>Add to Home screen</b>. The Lacade icon opens straight into the till, full screen.</li><li>Bottom bar: Rent, Expense, Reminders, Credit. The big keypad and Save button stay in reach of your thumb.</li>
  <li><b>POS printer</b>: a Bluetooth or USB thermal printer (58 or 80 mm, set in Setup). On Android install a print service such as RawBT or the printer maker's app, then "Print on POS printer" sends the receipt to it.</li><li><b>POS / card</b> payments: take the card on your POS machine as usual, then choose POS / card in the till and type the approval code from the POS slip.</li></ol>`, 'wide');
}

/* ---- expense till ---- */
function vExpTill() {
  const T = TODAY(); const amt = +tillAmt || 0; const M = ym(T);
  const recent = S.expenses.filter((e) => !e.void).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts).slice(0, 8);
  const tot = (b) => sum(S.expenses.filter((e) => !e.void && e.block === b && ym(e.date) === M), (e) => e.amount);
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[2]})"></div><h1 style="color:#fff">Expense till</h1><p>Each block keeps its own books. Pick the block (or Shared, split between both), the kind of expense, the amount and where the money came from.</p></div>
  <div class="till"><div><div class="card" style="margin-bottom:16px"><label class="lbl">Which block pays?</label><div class="seg">${['A', 'B', 'S'].map((b) => `<button data-b="${b}" class="${expSel.block === b ? 'on' : ''}">${BNAME[b]}</button>`).join('')}</div>
  <div class="row" style="margin-top:10px;font-size:13px"><span class="chip" style="background:var(--A);color:#fff">A this month ${short(tot('A'))}</span><span class="chip" style="background:var(--B);color:#fff">B this month ${short(tot('B'))}</span><span class="chip" style="background:var(--S);color:#fff">Shared ${short(tot('S'))}</span></div></div>
  <div class="cats">${CATS.map((c) => `<button class="cat${expSel.cat === c.k ? ' on' : ''}" data-cat="${esc(c.k)}" style="background:${c.c}">${ic(c.ic)}${esc(c.k)}</button>`).join('')}</div>
  <div class="card" style="margin-top:16px"><div class="hd"><h3>Latest expenses</h3></div><div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Block</th><th>Expense</th><th>From</th><th class="r">Amount</th><th></th></tr></thead><tbody>${recent.map((e) => `<tr><td>${fdShort(e.date)}</td><td><span class="chip" style="background:var(--${e.block});color:#fff">${e.block === 'S' ? 'Shared' : e.block}</span></td><td>${esc(e.cat)}<div class="mut" style="font-size:12.5px">${esc(e.desc)}</div></td><td>${ACC[e.from]}</td><td class="r num">${nf(e.amount)}</td><td>${ME.role === 'director' ? `<button class="btn sm d" data-voidexp="${e.id}">Cancel</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div></div>
  <div class="pad"><h2>${esc(expSel.cat)}</h2><span class="chip" style="background:var(--${expSel.block});color:#fff;margin-top:6px">${BNAME[expSel.block]}</span>
  <div class="amt" id="amt">${amt ? nf(amt) : '0'}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '000', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
  <label class="lbl" style="margin-top:12px">Paid from</label><div class="meth">${Object.keys(ACC).map((m) => `<button data-from="${m}" data-m="${m}" class="${expSel.from === m ? 'on' : ''}">${ic(METH[m].ic)}${m === 'cash' ? 'Cash at hand' : m === 'momo' ? 'Mobile money' : 'Bank'}<span class="num" style="font-weight:500;font-size:11.5px">${short(accBal(m))}</span></button>`).join('')}</div>
  <div class="fld"><label class="lbl" for="eDesc">What was it for?</label><input id="eDesc" placeholder="e.g. Plumber fixed A3 kitchen sink"></div>
  <div class="g2"><div class="fld"><label class="lbl" for="eDate">Date</label><input type="date" id="eDate" value="${T}"></div><div class="fld"><label class="lbl" for="eRef">Receipt / invoice no.</label><input id="eRef"></div></div>
  ${amt > accBal(expSel.from) ? `<p class="err">That is more than the ${ACC[expSel.from].toLowerCase()} balance (${money(accBal(expSel.from))}).</p>` : ''}
  <button class="btn o w" id="eSave" ${amt > 0 ? '' : 'disabled style="opacity:.5"'}>${ic('check')}Save expense</button></div></div>`;
}
function saveExpense() {
  const amt = +tillAmt; if (!(amt > 0)) return;
  const e = { id: uid(), date: $('#eDate').value || TODAY(), block: expSel.block, cat: expSel.cat, desc: $('#eDesc').value.trim(), amount: amt, from: expSel.from, ref: $('#eRef').value.trim(), by: ME.id, ts: Date.now() };
  S.expenses.push(e); if (amt >= +S.settings.expAlert || ME.role !== 'director') notify(`${ME.name} recorded an expense: ${e.cat}${e.desc ? ' (' + e.desc + ')' : ''}, ${money(amt)} for ${BNAME[e.block]}, paid from ${ACC[e.from].toLowerCase()}.`, 'exp');
  save('exp', 'misc'); tillAmt = ''; toast('Expense saved: ' + money(amt)); rerender();
}

/* ---- tenants ---- */
function vTenants() {
  return `<div class="row" style="margin-bottom:14px"><h1 style="flex:1">Houses &amp; tenants</h1><button class="btn wa" id="bulkBtn">${ic('wa')}Notice to all tenants</button></div>
  ${['A', 'B'].map((b) => `<div class="card" style="margin-bottom:16px"><div class="hd"><h2><span class="chip" style="background:var(--${b});color:#fff;font-size:14px">${BNAME[b]}</span></h2></div><div class="scroll"><table class="stack"><thead><tr><th>House</th><th>Tenant</th><th>Moved in</th><th class="r">Rent</th><th class="r">Retainer held</th><th>Paid until</th><th class="r">Owes / credit</th><th>Status</th><th></th></tr></thead><tbody>
  ${S.houses.filter((h) => h.block === b).map((h) => { const a = houseInfo(h); return a ? `<tr><td><b>${h.id}</b><div class="mut" style="font-size:12px">${esc(h.type)}</div></td><td><b>${esc(a.t.name)}</b><div class="mut" style="font-size:12.5px">${esc(a.t.phone)}</div></td><td>${fd(a.t.moveIn)}</td><td class="r num">${nf(a.t.rent)}</td><td class="r num">${nf(a.retHeld)}${a.retOut ? `<div style="color:var(--bad);font-size:12px">${nf(a.retOut)} to pay</div>` : ''}</td><td>${fd(a.paidUntil)}</td><td class="r num" style="color:${a.owed ? 'var(--bad)' : 'var(--good)'};font-weight:700">${a.owed ? nf(a.owed) : a.credit ? '+' + nf(a.credit) : '0'}</td><td><span class="chip c-${a.st}">${esc(a.lbl)}</span></td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-stmt="${a.t.id}">Statement</button><button class="btn sm" data-edit="${a.t.id}">Edit</button><button class="btn sm" data-out="${a.t.id}">Move out</button></div></td></tr>`
    : `<tr><td><b>${h.id}</b><div class="mut" style="font-size:12px">${esc(h.type)}</div></td><td colspan="6" class="mut">Vacant · ${money(h.rent)} a month</td><td><span class="chip c-vac">Vacant</span></td><td><button class="btn sm p" data-new="${h.id}">${ic('plus')}New tenant</button></td></tr>`; }).join('')}</tbody></table></div></div>`).join('')}
  <div class="card"><div class="hd"><h3>Past tenants</h3></div>${S.tenants.filter((t) => t.status === 'left').length ? `<div class="scroll"><table class="stack"><thead><tr><th>House</th><th>Tenant</th><th>Stayed</th><th>Retainer</th><th></th></tr></thead><tbody>${S.tenants.filter((t) => t.status === 'left').map((t) => `<tr><td>${esc(t.house)}</td><td>${esc(t.name)}</td><td>${fd(t.moveIn)} – ${fd(t.moveOut)}</td><td>${esc(t.outNote || '')}</td><td><button class="btn sm" data-stmt="${t.id}">Statement</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No past tenants yet.</div>'}</div>`;
}
function tenantForm(t, houseId) {
  const isNew = !t; const h = S.houses.find((x) => x.id === (t ? t.house : houseId));
  modal(`<div class="hd"><h2>${isNew ? 'New tenant for ' + h.id : 'Edit ' + esc(t.name)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <form id="tf"><div class="fld"><label class="lbl" for="fn">Full name</label><input id="fn" required value="${esc(t ? t.name : '')}"></div>
  <div class="g2"><div class="fld"><label class="lbl" for="fp">WhatsApp number</label><input id="fp" inputmode="tel" required value="${esc(t ? t.phone : '')}" placeholder="0772 123456"></div><div class="fld"><label class="lbl" for="fid">National ID (optional)</label><input id="fid" value="${esc(t ? t.idNo : '')}"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="fr">Monthly rent (${cur()})</label><input id="fr" inputmode="numeric" required value="${t ? t.rent : h.rent}"></div><div class="fld"><label class="lbl" for="fm">Move-in date</label><input id="fm" type="date" required value="${t ? t.moveIn : TODAY()}"></div></div>
  <div class="fld"><label class="lbl" for="fret">Retainer (kept from the first payment)</label><input id="fret" inputmode="numeric" value="${t ? t.retainer : h.rent * S.settings.retMonths}"><p class="mut" style="font-size:12.5px;margin:6px 0 0">Example: rent 100,000 and the tenant pays 300,000 on the first visit → 100,000 is kept as the retainer, 200,000 pays 2 months. The reminder goes out ${S.settings.remindBefore} days before those 2 months end.</p></div>
  <div class="fld"><label class="lbl" for="fnote">Notes</label><input id="fnote" value="${esc(t ? t.note : '')}"></div>
  <div class="row"><button class="btn p" type="submit">${isNew ? 'Add tenant' : 'Save changes'}</button>${isNew ? '<span class="mut" style="font-size:13px">Then take the first payment in the Rent till.</span>' : ''}</div></form>`);
  $('#tf').onsubmit = (e) => { e.preventDefault(); const v = { name: $('#fn').value.trim(), phone: $('#fp').value.trim(), idNo: $('#fid').value.trim(), rent: +$('#fr').value.replace(/\D/g, ''), moveIn: $('#fm').value, retainer: +$('#fret').value.replace(/\D/g, '') || 0, note: $('#fnote').value.trim() };
    if (!v.name || !v.rent || !v.moveIn) return;
    if (isNew) { const nt = Object.assign({ id: uid(), house: h.id, status: 'active' }, v); S.tenants.push(nt); notify(`${ME.name} added a new tenant: ${v.name} in ${h.id}.`, 'ten'); tillSel = h.id; save('core', 'misc'); closeModal(); go('rent-till'); }
    else { Object.assign(t, v); save('core'); closeModal(); rerender(); } };
}
function moveOut(t) {
  const a = acct(t); const refund = a.retHeld - a.owed;
  modal(`<div class="hd"><h2>Move out ${esc(t.name)} (${esc(t.house)})</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="tinfo"><div class="ln"><span>Retainer held</span><b class="num">${money(a.retHeld)}</b></div><div class="ln"><span>Rent owed</span><b class="num">${money(a.owed)}</b></div><div class="ln"><span>${refund >= 0 ? 'Refund to tenant' : 'Tenant still owes'}</span><b class="num">${money(Math.abs(refund))}</b></div></div>
  <div class="g2" style="margin-top:12px"><div class="fld"><label class="lbl" for="mo">Move-out date</label><input type="date" id="mo" value="${TODAY()}"></div><div class="fld"><label class="lbl" for="mded">Deductions for damage (${cur()})</label><input id="mded" inputmode="numeric" value="0"></div></div>
  <div class="fld"><label class="lbl" for="mfrom">Pay the refund from</label><select id="mfrom">${Object.keys(ACC).map((k) => `<option value="${k}">${ACC[k]}</option>`).join('')}</select></div>
  <button class="btn o" id="moGo">Confirm move out</button>`);
  $('#moGo').onclick = () => { const ded = +$('#mded').value.replace(/\D/g, '') || 0; const r = Math.max(0, refund - ded); t.status = 'left'; t.moveOut = $('#mo').value; t.outNote = `Retainer ${nf(a.retHeld)}, refunded ${nf(r)}${ded ? ', deducted ' + nf(ded) : ''}`;
    if (r > 0) S.expenses.push({ id: uid(), date: t.moveOut, block: blockOf(t.house), cat: 'Retainer refund', desc: 'Retainer refund ' + t.name + ' (' + t.house + ')', amount: r, from: $('#mfrom').value, ref: '', by: ME.id, ts: Date.now() });
    notify(`${ME.name} moved out ${t.name} from ${t.house}. ${t.outNote}.`, 'ten'); save('core', 'exp', 'misc'); closeModal(); rerender(); };
}
function statement(t) {
  const a = acct(t); const ev = [];
  for (let i = 0; i < a.n; i++) ev.push({ d: addMonths(t.moveIn, i), k: 'Rent for ' + fdShort(addMonths(t.moveIn, i)) + ' – ' + fdShort(addDays(addMonths(t.moveIn, i + 1), -1)), dr: t.rent, cr: 0 });
  a.ps.forEach((p) => { const pr = a.parts[p.id]; if (pr.ret) ev.push({ d: p.date, k: 'Retainer kept from receipt ' + p.no, dr: 0, cr: 0, ret: pr.ret }); ev.push({ d: p.date, k: 'Payment, receipt ' + p.no + ' (' + METH[p.method].n + ')', dr: 0, cr: pr.rent, pid: p.id }); });
  ev.sort((x, y) => x.d.localeCompare(y.d) || (x.dr ? -1 : 1)); let run = 0;
  const rows = ev.map((e) => { run += e.dr - e.cr; return `<tr><td>${fd(e.d)}</td><td>${esc(e.k)}${e.ret ? ` <span class="chip c-teal">${nf(e.ret)} held</span>` : ''}</td><td class="r num">${e.dr ? nf(e.dr) : ''}</td><td class="r num">${e.cr ? nf(e.cr) : ''}</td><td class="r num" style="font-weight:700;color:${run > 0 ? 'var(--bad)' : 'var(--good)'}">${nf(run)}</td><td>${e.pid ? `<button class="btn sm" data-rcpt="${e.pid}">Receipt</button>` : ''}</td></tr>`; }).join('');
  const txt = `*${S.settings.name}* · Statement\n${t.name} · House ${t.house}\n\nMonths charged: ${a.n} × ${money(t.rent)} = ${money(a.charged)}\nRent paid: ${money(a.rentPaid)}\nRetainer held: ${money(a.retHeld)}${a.retOut ? ' (still to pay ' + money(a.retOut) + ')' : ''}\nPaid until: *${fd(a.paidUntil)}*\n${a.owed ? '*Amount owing: ' + money(a.owed) + '*' : a.credit ? 'Credit (paid ahead): ' + money(a.credit) : 'Balance: Nil'}\n\n— ${S.settings.company}`;
  modal(`<div class="hd"><div><h2>${esc(t.name)} · ${esc(t.house)}</h2><span class="chip c-${a.st}">${esc(a.lbl)}</span></div><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 14px">${kpi('k1', 'Paid until', fd(a.paidUntil), a.partial ? 'plus ' + money(a.partial) + ' part' : '', 'clock')}${kpi(a.owed ? 'k5' : 'k3', a.owed ? 'Owes' : 'Credit', money(a.owed || a.credit), a.n + ' months charged', 'credit')}${kpi('k8', 'Retainer held', money(a.retHeld), a.retOut ? money(a.retOut) + ' still to pay' : 'refundable at move-out', 'shield')}</div>
  <div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Item</th><th class="r">Charged</th><th class="r">Paid</th><th class="r">Balance</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="row" style="margin-top:14px"><a class="btn wa" href="${esc(waLink(t.phone, txt))}" target="_blank" rel="noopener">${ic('wa')}Send statement on WhatsApp</a>${t.status === 'active' ? `<button class="btn p" data-pay="${t.house}">${ic('till')}Receive payment</button><button class="btn" data-promise="${t.id}">Promise to pay</button>` : ''}</div>`, 'wide');
}

/* ---- credit & arrears ---- */
function vCredit() {
  const act = tenantsActive().map((t) => acct(t)); const owe = act.filter((a) => a.owed > 0).sort((x, y) => x.dd - y.dd); const ahead = act.filter((a) => a.credit > 0 && !a.owed).sort((x, y) => y.credit - x.credit);
  const tot = sum(owe, (a) => a.owed); const partial = owe.filter((a) => a.partial > 0); const retOut = sum(act, (a) => a.retOut); const brk = act.filter((a) => a.t.promise && a.t.promise.date < TODAY() && a.owed > 0);
  return `<h1 style="margin-bottom:14px">Credit &amp; arrears</h1><div class="kpis">${kpi('k5', 'Total arrears', money(tot), owe.length + ' tenants owe', 'alert')}${kpi('k2', 'Part-paid this month', partial.length + ' tenant' + (partial.length === 1 ? '' : 's'), money(sum(partial, (a) => a.partial)) + ' received toward next month', 'credit')}${kpi('k3', 'Paid ahead (credit)', money(sum(ahead, (a) => a.credit)), ahead.length + ' tenants', 'check')}${kpi('k6', 'Promises broken', String(brk.length), retOut ? 'retainers unpaid ' + money(retOut) : 'all retainers paid', 'clock')}</div>
  <div class="grid"><div class="card s8"><div class="hd"><h3>Tenants who owe</h3><span class="sp"></span><a class="btn sm wa" href="#reminders">${ic('wa')}Reminder queue</a></div>${owe.length ? `<div class="scroll"><table class="stack"><thead><tr><th>House</th><th>Tenant</th><th>Due since</th><th class="r">Part paid</th><th class="r">Owes</th><th>Promise</th><th></th></tr></thead><tbody>${owe.map((a) => `<tr><td><span class="chip st-${a.st}" style="color:#fff">${esc(a.t.house)}</span></td><td><b>${esc(a.t.name)}</b><div class="mut" style="font-size:12.5px">${esc(a.lbl)}</div></td><td>${fd(a.paidUntil)}</td><td class="r num">${a.partial ? nf(a.partial) : '—'}</td><td class="r num" style="font-weight:800;color:var(--bad)">${nf(a.owed)}</td><td>${a.t.promise ? `<span class="chip ${a.t.promise.date < TODAY() ? 'c-bad' : 'c-teal'}">${fdShort(a.t.promise.date)} · ${short(a.t.promise.amount)}</span>` : '<span class="mut">—</span>'}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(a.t.phone, remindText(a, a.dd < 0 ? 'over' : 'today')))}" data-rem="${a.t.id}">${ic('wa')}</a><button class="btn sm p" data-pay="${a.t.house}">Pay</button><button class="btn sm" data-promise="${a.t.id}">Promise</button><button class="btn sm" data-stmt="${a.t.id}">Statement</button></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nobody owes rent. Well done.</div>'}</div>
  <div class="card s4"><div class="hd"><h3>Ageing</h3></div>${ageBars(act)}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><h3 style="margin-bottom:8px">Paid ahead</h3>${ahead.length ? ahead.map((a) => `<div class="hbar"><span>${esc(a.t.house)} ${esc(a.t.name.split(' ')[0])}</span><span class="tr"><b style="width:${Math.min(100, a.credit / a.t.rent / 4 * 100)}%;background:var(--good)"></b></span><b class="num">${short(a.credit)}</b></div>`).join('') : '<p class="mut">Nobody is paid ahead.</p>'}
  <p class="mut" style="font-size:13px">How it works: every month from the move-in date adds one month's rent. Payments clear the retainer first (first visit), then rent. Any amount is accepted, so part payments simply lower what is owed.</p></div></div>`;
}
function promiseForm(t) {
  const a = acct(t);
  modal(`<div class="hd"><h2>Promise to pay · ${esc(t.house)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><p>${esc(t.name)} owes <b>${money(a.owed)}</b>.</p>
  <div class="g2"><div class="fld"><label class="lbl" for="pdt">Will pay on</label><input type="date" id="pdt" value="${t.promise ? t.promise.date : addDays(TODAY(), 7)}"></div><div class="fld"><label class="lbl" for="pam">Amount</label><input id="pam" inputmode="numeric" value="${t.promise ? t.promise.amount : a.owed}"></div></div>
  <div class="fld"><label class="lbl" for="pnt">Note</label><input id="pnt" value="${esc(t.promise ? t.promise.note : '')}" placeholder="e.g. Salary comes on the 5th"></div><div class="row"><button class="btn p" id="pSave">Save promise</button>${t.promise ? '<button class="btn d" id="pDel">Clear promise</button>' : ''}</div>`);
  $('#pSave').onclick = () => { t.promise = { date: $('#pdt').value, amount: +$('#pam').value.replace(/\D/g, '') || a.owed, note: $('#pnt').value.trim(), by: ME.id }; notify(`${t.house} (${t.name}) promised to pay ${money(t.promise.amount)} on ${fd(t.promise.date)}.`, 'pay'); save('core', 'misc'); closeModal(); rerender(); };
  const d = $('#pDel'); if (d) d.onclick = () => { delete t.promise; save('core'); closeModal(); rerender(); };
}

/* ---- reminders ---- */
function vRem() {
  const q = queue(); const lab = { over: ['Overdue', 'c-bad'], today: ['Due today', 'c-warn'], soon: ['Due soon', 'c-teal'] }; const s = S.settings;
  const dirTxt = `*${s.name}* · Rent summary ${fd(TODAY())}\n\n` + (q.length ? q.map((x) => `• ${x.t.house} ${x.t.name}: ${lab[x.kind][0].toLowerCase()} (${fd(x.a.paidUntil)})${x.a.owed ? ', owes ' + money(x.a.owed) : ''}`).join('\n') : 'Nobody is due or overdue today.') + `\n\nTotal arrears: ${money(sum(tenantsActive().map((t) => acct(t)), (a) => a.owed))}\nCash at hand ${money(accBal('cash'))} · Bank ${money(accBal('bank'))}`;
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div><h1 style="color:#fff">WhatsApp reminders</h1><p>The list builds itself every day from each tenant's paid-until date: ${s.remindBefore} days before, on the day, and every ${s.repeatEvery} days while overdue. Tap Send: WhatsApp opens with the message ready.</p></div>
  <div class="grid"><div class="card s8"><div class="hd"><h3>Today's queue · ${q.filter((x) => !x.sent).length} to send</h3><span class="sp"></span>${q.filter((x) => !x.sent).length ? `<button class="btn wa" id="sendAll">${ic('wa')}Send all, one by one</button>` : ''}</div>
  ${q.length ? `<div class="list">${q.map((x) => `<div class="it"><span class="dot st-${x.a.st}">${esc(x.t.house)}</span><div style="flex:1"><b>${esc(x.t.name)}</b> <span class="chip ${lab[x.kind][1]}">${lab[x.kind][0]}</span><div class="mut" style="font-size:13px">Due ${fd(x.a.paidUntil)} · ${x.a.owed ? 'owes ' + money(x.a.owed) : 'next ' + money(x.a.nextAmt)}${S.reminders[x.t.id] ? ' · last reminded ' + fd(S.reminders[x.t.id].last) + ' (' + S.reminders[x.t.id].count + '×)' : ''}</div></div>${x.sent ? `<span class="chip c-good">${ic('check')}Sent today</span>` : `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(x.t.phone, remindText(x.a, x.kind)))}" data-rem="${x.t.id}" data-kind="${x.kind}">${ic('wa')}Send</a>`}<button class="btn sm" data-preview="${x.t.id}" data-kind="${x.kind}">See message</button></div>`).join('')}</div>` : '<div class="empty">No reminders are due today. The next ones appear automatically.</div>'}</div>
  <div class="card s4"><div class="hd"><h3>Tell the directors</h3></div><p class="mut" style="font-size:13.5px;margin-top:0">A daily summary of who is due and who owes, for each director.</p>${s.directors.map((d) => `<a class="btn wa w" style="margin-bottom:8px" target="_blank" rel="noopener" href="${esc(waLink(d.wa, dirTxt))}">${ic('wa')}${esc(d.name)}</a>`).join('')}<details><summary>See the summary</summary><div class="wapre" style="margin-top:8px">${esc(dirTxt)}</div></details>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3>Fully automatic sending</h3><p class="mut" style="font-size:13.5px">This page prepares every message and opens WhatsApp for one tap. Sending with no tap at all needs a WhatsApp Business API account (Meta) and a small server that runs each morning; the messages and schedule here are ready for that step.</p></div></div>`;
}
function markReminded(id, kind) { const r = S.reminders[id] || { count: 0 }; r.last = TODAY(); r.lastKind = kind || r.lastKind; r.count = (r.count || 0) + 1; r.by = ME.id; S.reminders[id] = r; save('misc'); setTimeout(rerender, 400); }
function sendAll() {
  const q = queue().filter((x) => !x.sent); let i = 0;
  const step = () => { if (i >= q.length) { closeModal(); toast('All reminders sent.'); rerender(); return; } const x = q[i];
    modal(`<div class="hd"><h2>Reminder ${i + 1} of ${q.length}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><p><b>${esc(x.t.house)} · ${esc(x.t.name)}</b> · ${esc(phoneDigits(x.t.phone))}</p><div class="wapre">${esc(remindText(x.a, x.kind))}</div>
    <div class="row" style="margin-top:14px"><a class="btn wa" id="saNext" target="_blank" rel="noopener" href="${esc(waLink(x.t.phone, remindText(x.a, x.kind)))}">${ic('wa')}Send and go to next</a><button class="btn" id="saSkip">Skip</button></div>`);
    $('#saNext').onclick = () => { const r = S.reminders[x.t.id] || { count: 0 }; r.last = TODAY(); r.lastKind = x.kind; r.count++; r.by = ME.id; S.reminders[x.t.id] = r; save('misc'); i++; setTimeout(step, 300); };
    $('#saSkip').onclick = () => { i++; step(); }; };
  step();
}
function bulkNotice() {
  const act = tenantsActive();
  modal(`<div class="hd"><h2>Notice to all tenants</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="fld"><label class="lbl" for="bm">Message</label><textarea id="bm" rows="5">Dear tenant, water will be off on Saturday from 9am to 1pm for tank cleaning. Sorry for the inconvenience. — ${esc(S.settings.company)}</textarea></div>
  <div class="fld"><label class="lbl" for="bw">Send to</label><select id="bw"><option value="all">All ${act.length} tenants</option><option value="A">Block A</option><option value="B">Block B</option><option value="owe">Only tenants who owe</option></select></div><div id="blist" class="list"></div>`);
  const draw = () => { const w = $('#bw').value; const m = $('#bm').value; const ls = act.filter((t) => w === 'all' || (w === 'owe' ? acct(t).owed > 0 : blockOf(t.house) === w));
    $('#blist').innerHTML = ls.map((t) => `<div class="it"><b style="flex:1">${esc(t.house)} · ${esc(t.name)}</b><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(t.phone, m))}">${ic('wa')}Send</a></div>`).join(''); };
  $('#bw').onchange = draw; $('#bm').oninput = draw; draw();
}

/* ---- cash & bank ---- */
function vCash() {
  const c = accBal('cash'), m = accBal('momo'), b = accBal('bank'); const T = TODAY(); const M = ym(T);
  const mv = []; S.payments.filter((p) => !p.void).forEach((p) => mv.push({ d: p.date, k: 'Rent ' + p.house + ' · receipt ' + p.no, acc: METH[p.method].acc, v: p.amount }));
  S.expenses.filter((e) => !e.void).forEach((e) => mv.push({ d: e.date, k: e.cat + ' · ' + BNAME[e.block] + (e.desc ? ' · ' + e.desc : ''), acc: e.from, v: -e.amount }));
  S.transfers.filter((x) => !x.void).forEach((x) => { if (x.to === 'owners') { mv.push({ d: x.date, k: 'Paid out to the owners' + (x.slip ? ' · ' + x.slip : ''), acc: x.from, v: -x.amount }); return; } mv.push({ d: x.date, k: 'Banked ' + (x.slip ? '· slip ' + x.slip : ''), acc: x.from, v: -x.amount }); mv.push({ d: x.date, k: 'Deposit from ' + ACC[x.from].toLowerCase() + (x.slip ? ' · slip ' + x.slip : ''), acc: x.to, v: x.amount }); });
  mv.sort((a, b2) => b2.d.localeCompare(a.d));
  const mIn = sum(S.payments.filter((p) => !p.void && ym(p.date) === M), (p) => p.amount), mOut = sum(S.expenses.filter((e) => !e.void && ym(e.date) === M), (e) => e.amount), mBank = sum(S.transfers.filter((x) => !x.void && x.to === 'bank' && ym(x.date) === M), (x) => x.amount), mOwn = sum(S.transfers.filter((x) => !x.void && x.to === 'owners' && x.date > addDays(T, -365)), (x) => x.amount);
  return `<h1 style="margin-bottom:14px">Cash at hand, mobile money and bank</h1>
  <div class="kpis">${kpi('k3', 'Cash at hand', money(c), c >= S.settings.bankAlert ? 'Time to bank: over ' + short(S.settings.bankAlert) : 'with the office', 'cash')}${kpi('k7', 'Mobile money', money(m), 'on the business line', 'momo')}${kpi('k4', 'Cash at bank', money(b), 'after deposits and bank spending', 'bank')}${kpi('k1', 'Available cash', money(c + m + b), 'at hand + mobile money + bank', 'check')}</div>
  <div class="grid"><div class="card s5"><div class="hd"><h3>Bank money (move to bank)</h3></div>
  <div class="g2"><div class="fld"><label class="lbl" for="bf">From</label><select id="bf"><option value="cash">Cash at hand (${short(c)})</option><option value="momo">Mobile money (${short(m)})</option></select></div><div class="fld"><label class="lbl" for="ba">Amount</label><input id="ba" inputmode="numeric" placeholder="0"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="bs">Deposit slip no.</label><input id="bs"></div><div class="fld"><label class="lbl" for="bd">Date</label><input type="date" id="bd" value="${T}"></div></div><button class="btn p w" id="bGo">${ic('bank')}Record banking</button>
  ${ME.role === 'director' ? `<hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:10px">Pay out to the owners (from the bank)</h3><div class="g2"><div class="fld"><label class="lbl" for="oa">Amount</label><input id="oa" inputmode="numeric" placeholder="0"></div><div class="fld"><label class="lbl" for="on">Note</label><input id="on" placeholder="e.g. November payout"></div></div><button class="btn w" id="oGo">Record payout</button><p class="mut" style="font-size:12.5px">Paid to owners in the last 12 months: ${money(mOwn)}</p>` : ''}
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:10px">This month's flow</h3>
  ${[['Money in (rent and retainers)', mIn, 'var(--good)'], ['Expenses paid', mOut, 'var(--org)'], ['Moved to the bank', mBank, 'var(--blue)']].map((r) => `<div class="hbar"><span>${r[0]}</span><span class="tr"><b style="width:${r[1] / Math.max(1, mIn, mOut, mBank) * 100}%;background:${r[2]}"></b></span><b class="num">${short(r[1])}</b></div>`).join('')}
  ${ME.role === 'director' ? `<details style="margin-top:14px"><summary>Starting balances</summary><div class="g2" style="margin-top:10px">${Object.keys(ACC).map((k) => `<div class="fld"><label class="lbl" for="op${k}">${ACC[k]}</label><input id="op${k}" inputmode="numeric" value="${S.opening[k]}"></div>`).join('')}</div><button class="btn sm" id="opSave">Save starting balances</button></details>` : ''}</div>
  <div class="card s7"><div class="hd"><h3>Money movements</h3><span class="sp"></span><div class="tabs" style="margin:0" id="accTabs">${['all', 'cash', 'momo', 'bank'].map((k, i) => `<button data-acc="${k}" class="${i ? '' : 'on'}">${k === 'all' ? 'All' : ACC[k]}</button>`).join('')}</div></div>
  <div class="scroll" style="max-height:560px;overflow-y:auto"><table class="stack"><thead><tr><th>Date</th><th>What</th><th>Account</th><th class="r">Amount</th></tr></thead><tbody id="mvb">${mv.slice(0, 300).map((x) => `<tr data-a="${x.acc}"><td>${fdShort(x.d)}</td><td>${esc(x.k)}</td><td>${ACC[x.acc]}</td><td class="r num" style="font-weight:700;color:${x.v > 0 ? 'var(--good)' : 'var(--bad)'}">${x.v > 0 ? '+' : '−'}${nf(Math.abs(x.v))}</td></tr>`).join('')}</tbody></table></div></div></div>`;
}

/* ---- block books ---- */
let bookMonth = null;
function vBlocks() {
  const T = TODAY(); const months = monthSeries(12).map((x) => x.k).reverse(); bookMonth = bookMonth || (+T.slice(8) <= 10 ? months[1] : months[0]);
  const from = bookMonth === 'all' ? null : bookMonth + '-01', to = bookMonth === 'all' ? null : addDays(addMonths(bookMonth + '-01', 1), -1);
  const card = (b) => { const k = blockBook(b, from, to); const cats = Object.entries(k.byCat).sort((x, y) => y[1] - x[1]); const mx = Math.max(1, ...cats.map((c) => c[1]));
    const txt = `*${S.settings.name}* · ${BNAME[b]} owner statement\n${bookMonth === 'all' ? 'All time' : ymLabel(bookMonth)}\n\nRent collected: ${money(k.rent)}\nExpenses (incl. half of shared): ${money(k.exp)}\nManagement fee ${S.settings.fee}%: ${money(k.fee)}\n*Net to owners: ${money(k.net)}*\n\nRetainers held: ${money(k.retHeld)}\nArrears now: ${money(k.owed)}\nOccupancy: ${k.occ}/${k.units}\n— ${S.settings.company}`;
    return `<div class="card s6" style="border-top:6px solid var(--${b})"><div class="hd"><h2 style="color:var(--${b})">${BNAME[b]}</h2><span class="chip c-teal">${k.occ}/${k.units} let</span><span class="sp"></span>${S.settings.directors.map((d) => `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(d.wa, txt))}">${ic('wa')}${esc(d.name.replace('Director ', ''))}</a>`).join('')}</div>
    <table><tbody><tr><td>Rent collected</td><td class="r num" style="color:var(--good);font-weight:700">${nf(k.rent)}</td></tr><tr><td>Expenses for this block</td><td class="r num">${neg(sum(k.direct, (e) => e.amount))}</td></tr><tr><td>Share of shared expenses (${k.nb}/${k.nall})</td><td class="r num">${neg(sum(k.shared, (e) => e.amount) * k.nb / k.nall)}</td></tr><tr><td>Management fee ${S.settings.fee}% (${esc(S.settings.company)})</td><td class="r num">${neg(k.fee)}</td></tr>
    <tr><td><b>Net to owners</b></td><td class="r num" style="font-size:20px;font-weight:800;color:${k.net >= 0 ? 'var(--teal)' : 'var(--bad)'}">${money(k.net)}</td></tr><tr><td class="mut">Retainers received (held, not income)</td><td class="r num mut">${nf(k.ret)}</td></tr><tr><td class="mut">Arrears owed now</td><td class="r num mut">${nf(k.owed)}</td></tr></tbody></table>
    <h3 style="margin:16px 0 6px">Expenses by kind</h3>${cats.length ? cats.map(([c, v]) => `<div class="hbar"><span>${esc(c)}</span><span class="tr"><b style="width:${v / mx * 100}%;background:${catOf(c).c}"></b></span><b class="num">${short(v)}</b></div>`).join('') : '<p class="mut">No expenses in this period.</p>'}</div>`; };
  return `<div class="row" style="margin-bottom:14px"><h1 style="flex:1">Block books</h1><label class="lbl" for="bm" style="margin:0">Period</label><select id="bmSel" style="width:auto">${months.map((k) => `<option value="${k}" ${k === bookMonth ? 'selected' : ''}>${ymLabel(k)}</option>`).join('')}<option value="all" ${bookMonth === 'all' ? 'selected' : ''}>All time</option></select></div>
  <p class="mut" style="margin-top:-6px">Each block keeps its own books: its rent, its own expenses, and half of the shared ones (security, cleaning, rates). The management company's fee is ${S.settings.fee}% of rent collected.</p>
  <div class="grid">${card('A')}${card('B')}<div class="card s12"><div class="hd"><h3>Expenses per block, by month</h3><span class="sp"></span><span class="legend" style="color:var(--mut)"><span><i style="background:var(--A)"></i>Block A</span><span><i style="background:var(--B)"></i>Block B</span></span></div><div class="fig" id="chBlocks" style="min-height:240px"></div></div></div>`;
}

/* ---- feedback ---- */
const QS = [['water', 'Water and electricity'], ['security', 'Security'], ['clean', 'Cleanliness'], ['repairs', 'Repairs and response']];
function fbWaText(house) { return `${S.settings.name.toUpperCase()} FEEDBACK\nHouse: ${house || ''}\nName: \nType (Complaint / Repair / Suggestion / Praise): \nOverall rating 1-5: \nWater & electricity 1-5: \nSecurity 1-5: \nCleanliness 1-5: \nRepairs & response 1-5: \nMessage: `; }
function vFeedback() {
  const F = S.feedback.slice().sort((a, b) => b.date.localeCompare(a.date)); const avg = (k) => { const v = F.filter((f) => f.scores && f.scores[k]); return v.length ? sum(v, (f) => f.scores[k]) / v.length : 0; };
  const overall = F.length ? sum(F, (f) => f.rating) / F.length : 0; const stc = { new: ['New', 'c-bad'], progress: ['Being worked on', 'c-warn'], resolved: ['Resolved', 'c-good'] };
  const qrW = window.LCQR ? window.LCQR.svg(waLink(S.settings.office, fbWaText('')), 200) : '';
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[2]})"></div><h1 style="color:#fff">Feedback &amp; complaints</h1><p>Tenants scan the QR code on their door or notice board. WhatsApp opens with short questions to fill in, and it comes straight to the office. Log it here and the directors are notified.</p></div>
  <div class="kpis">${kpi('k5', 'New, not yet worked on', String(F.filter((f) => f.status === 'new').length), 'directors are notified', 'alert')}${kpi('k7', 'Overall satisfaction', overall ? overall.toFixed(1) + ' / 5' : '—', F.length + ' responses', 'star')}${kpi('k2', 'Being worked on', String(F.filter((f) => f.status === 'progress').length), 'repairs and follow-ups', 'wrench')}${kpi('k3', 'Resolved', String(F.filter((f) => f.status === 'resolved').length), 'closed with the tenant', 'check')}</div>
  <div class="grid"><div class="card s8"><div class="hd"><h3>All feedback</h3><span class="sp"></span><button class="btn sm p" id="fbAdd">${ic('plus')}Log feedback</button></div>${F.length ? `<div class="list">${F.map((f) => `<div class="it" style="align-items:flex-start"><span class="dot" style="background:${f.type === 'Praise' ? 'var(--good)' : f.type === 'Suggestion' ? 'var(--blue)' : f.type === 'Repair request' ? 'var(--org)' : 'var(--bad)'}">${esc(f.house || '?')}</span><div style="flex:1"><b>${esc(f.type)}</b> · ${'★'.repeat(f.rating || 0)}<span class="mut">${'★'.repeat(5 - (f.rating || 0))}</span> <span class="chip ${stc[f.status][1]}">${stc[f.status][0]}</span><div>${esc(f.msg)}</div><div class="mut" style="font-size:12.5px">${esc(f.name || 'Anonymous')} · ${fd(f.date)} · via ${esc(f.via || 'app')}${f.reply ? ' · reply: ' + esc(f.reply) : ''}</div></div><div class="row" style="gap:6px;flex-direction:column;align-items:stretch">${f.status !== 'resolved' ? `<button class="btn sm" data-fbst="${f.id}" data-to="${f.status === 'new' ? 'progress' : 'resolved'}">${f.status === 'new' ? 'Start work' : 'Mark resolved'}</button>` : ''}${houseTenant(f.house) ? `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(houseTenant(f.house).phone, `Hello ${(f.name || '').split(' ')[0]}, thank you for your ${f.type.toLowerCase()}: "${f.msg}". ` + (f.status === 'resolved' ? 'This has now been resolved.' : 'We are working on it and will update you.') + ' — ' + S.settings.company))}">${ic('wa')}Reply</a>` : ''}</div></div>`).join('')}</div>` : '<div class="empty">No feedback yet.</div>'}</div>
  <div class="card s4"><div class="hd"><h3>Tenant QR code</h3></div><div style="text-align:center"><div class="qr">${qrW}</div><p class="mut" style="font-size:13px">Scan → WhatsApp to the office (${esc(S.settings.office)}) with the feedback questions ready to fill.</p>${MODE === 'server' && window.LCQR ? `<div class="qr" style="margin-top:8px">${window.LCQR.svg(location.origin + '/#feedback-form', 160)}</div><p class="mut" style="font-size:13px">Or scan for the feedback form on this system (${esc(location.host)}).</p>` : ''}<div class="row" style="justify-content:center"><button class="btn sm" id="qrDl">${ic('dl')}Download door stickers</button><a class="btn sm" href="#feedback-form">${ic('fb')}In-app form</a></div></div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:8px">Scores by service</h3>${QS.map(([k, n]) => { const v = avg(k); return `<div class="hbar"><span>${n}</span><span class="tr"><b style="width:${v / 5 * 100}%;background:${v >= 4 ? 'var(--good)' : v >= 3 ? 'var(--warn)' : 'var(--bad)'}"></b></span><b class="num">${v ? v.toFixed(1) : '—'}</b></div>`; }).join('')}</div></div>`;
}
function fbForm(pub) {
  return `<form id="fbf"><div class="g2"><div class="fld"><label class="lbl" for="fbh">Your house</label><select id="fbh">${S.houses.map((h) => `<option>${h.id}</option>`).join('')}</select></div><div class="fld"><label class="lbl" for="fbn">Your name (optional)</label><input id="fbn"></div></div>
  <div class="fld"><label class="lbl">What is this about?</label><div class="seg" id="fbt">${['Complaint', 'Repair request', 'Suggestion', 'Praise'].map((t, i) => `<button type="button" data-t="${t}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div></div>
  <div class="fld"><label class="lbl">Overall, how happy are you with ${esc(S.settings.name)}?</label><div class="stars" data-q="rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${n}">★</button>`).join('')}</div></div>
  ${QS.map(([k, n]) => `<div class="fld"><label class="lbl">${n}</label><div class="stars" data-q="${k}">${[1, 2, 3, 4, 5].map((v) => `<button type="button" data-v="${v}">★</button>`).join('')}</div></div>`).join('')}
  <div class="fld"><label class="lbl" for="fbm">Tell us more</label><textarea id="fbm" rows="4" required></textarea></div>${pub ? '' : `<div class="fld"><label class="lbl" for="fbv">Received via</label><select id="fbv"><option>WhatsApp</option><option>QR code</option><option>Phone call</option><option>In person</option></select></div>`}
  <button class="btn p w" type="submit">${pub ? 'Send to the office' : 'Save and notify directors'}</button></form>`;
}
function bindFb(pub, done) {
  const val = { rating: 0 }; let type = 'Complaint';
  $$('#fbt button').forEach((b) => (b.onclick = () => { type = b.dataset.t; $$('#fbt button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $$('.stars').forEach((g) => $$('button', g).forEach((b) => (b.onclick = () => { val[g.dataset.q] = +b.dataset.v; $$('button', g).forEach((x) => x.classList.toggle('on', +x.dataset.v <= +b.dataset.v)); })));
  $('#fbf').onsubmit = (e) => { e.preventDefault(); const f = { id: uid(), date: TODAY(), house: $('#fbh').value, name: $('#fbn').value.trim(), type, rating: val.rating || 3, scores: { water: val.water || 0, security: val.security || 0, clean: val.clean || 0, repairs: val.repairs || 0 }, msg: $('#fbm').value.trim(), status: type === 'Praise' ? 'resolved' : 'new', via: pub ? 'App form' : $('#fbv').value };
    if (MODE === 'server' && pub) { api('/api/feedback', f).then(() => done(f)).catch((er) => toast(er.message)); return; }
    S.feedback.push(f); notify(`New ${f.type.toLowerCase()} from ${f.house}${f.name ? ' (' + f.name + ')' : ''}: ${f.msg}`, 'fb'); save('misc'); done(f); };
}
function renderPublicForm() {
  document.body.innerHTML = `<div style="min-height:100vh;background:var(--bg)"><div class="tbanner" style="border-radius:0;margin:0;padding:28px max(5vw,16px)"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div><div class="row">${logo(56)}<div><h1 style="color:#fff">${esc(S.settings.name)}</h1><p>Feedback, complaints and repair requests</p></div></div></div>
  <div style="max-width:640px;margin:0 auto;padding:22px 16px 60px"><div class="card" id="pubBox">${fbForm(true)}</div><p class="mut" style="font-size:13px;text-align:center">Prefer WhatsApp? <a href="${esc(waLink(S.settings.office, fbWaText('')))}" target="_blank" rel="noopener">Message the office</a> (${esc(S.settings.office)}). ${ME ? '<a href="#dashboard">Back to the system</a>' : '<a href="#dashboard">Staff log in</a>'}</p></div></div>`;
  bindFb(true, (f) => { $('#pubBox').innerHTML = `<div class="empty"><h2 style="color:var(--teal)">Thank you${f.name ? ', ' + esc(f.name.split(' ')[0]) : ''}!</h2><p>Your ${esc(f.type.toLowerCase())} has been sent to the directors and the management office.</p></div>`; });
}
async function qrSheet() {
  const W = 1240, H = 1754, cw = W / 2, ch = H / 5; let g = '';
  S.houses.forEach((h, i) => { const x = (i % 2) * cw, y = Math.floor(i / 2) * ch; const q = window.LCQR.svg(waLink(S.settings.office, fbWaText(h.id)), 260).replace('<svg ', `<svg x="${x + 40}" y="${y + 50}" `);
    g += `<rect x="${x + 16}" y="${y + 16}" width="${cw - 32}" height="${ch - 32}" rx="24" fill="#fff" stroke="#0f766e" stroke-width="4"/><rect x="${x + 16}" y="${y + 16}" width="${cw - 32}" height="22" rx="11" fill="${h.block === 'A' ? '#0f9d8f' : '#f2701d'}"/>${q}<text x="${x + 330}" y="${y + 120}" font-size="64" font-weight="800" fill="#062b2e">${h.id}</text><text x="${x + 330}" y="${y + 170}" font-size="26" font-weight="700" fill="#0f766e">Scan to give feedback</text><text x="${x + 330}" y="${y + 208}" font-size="21" fill="#566d72">Complaints · repairs · ideas</text><text x="${x + 330}" y="${y + 242}" font-size="21" fill="#566d72">WhatsApp ${esc(S.settings.office)}</text><text x="${x + 330}" y="${y + 290}" font-size="22" font-weight="800" fill="#84cc16">${esc(S.settings.name)}</text>`; });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial, sans-serif"><rect width="${W}" height="${H}" fill="#eef3f2"/>${g}</svg>`;
  try { download('lacade-feedback-qr-stickers.png', await svgToPng(svg)); } catch (e) { toast('Could not make the picture in this browser.'); }
}

/* ---- import & export ---- */
const SHEETS = {
  Tenants: ['House', 'Tenant name', 'WhatsApp number', 'Monthly rent', 'Move-in date', 'Retainer', 'National ID', 'Notes'],
  Payments: ['Date', 'House', 'Amount', 'Method (Cash / Mobile money / Bank / POS)', 'Reference', 'Note'],
  Expenses: ['Date', 'Block (A / B / Shared)', 'Category', 'Description', 'Amount', 'Paid from (Cash at hand / Mobile money / Bank)', 'Receipt no.'],
  Banking: ['Date', 'From (Cash at hand / Mobile money)', 'Amount', 'Deposit slip'],
};
function vImport() {
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Import &amp; export</h1><p>Download the Excel template, fill in tenants, payments, expenses and banking, then import it. The dashboard updates straight away.</p></div>
  <div class="grid"><div class="card s6"><div class="hd"><h3>1 · Download the template</h3></div><p class="mut">Sheets: Start here, Tenants, Payments, Expenses, Banking. Dates like 05/11/2026 or 5 Nov 2026 both work.</p><div class="row"><button class="btn p" id="xEmpty">${ic('dl')}Empty template</button><button class="btn" id="xFull">${ic('dl')}Template with everything in the system</button></div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:8px">What each sheet does</h3><ul class="mut" style="margin:0;padding-left:18px;font-size:14px"><li><b>Tenants</b>: one row per occupied house. A new name on a house moves the old tenant out.</li><li><b>Payments</b>: any amount, full or part. The first payment keeps the retainer automatically.</li><li><b>Expenses</b>: Block A, Block B or Shared.</li><li><b>Banking</b>: money moved from cash or mobile money to the bank.</li></ul></div>
  <div class="card s6"><div class="hd"><h3>2 · Import the filled template</h3></div><label class="drop" for="xFile" style="display:block;cursor:pointer">${ic('up')}<br><b>Choose the Excel file (.xlsx)</b><br><span class="mut">Nothing is saved until you check the preview</span></label><input type="file" id="xFile" accept=".xlsx" hidden><div id="xPrev" style="margin-top:14px"></div></div></div>`;
}
async function makeTemplate(full) {
  const H = (cols) => ({ cells: cols.map((c) => ({ v: c, s: 1 })), ht: 32 });
  const dcell = (d) => ({ v: window.LCX.serial(d), s: 2 }), mcell = (v) => ({ v, s: 4 });
  const ten = [H(SHEETS.Tenants)], pay = [H(SHEETS.Payments)], exp = [H(SHEETS.Expenses)], bk = [H(SHEETS.Banking)];
  if (full) {
    tenantsActive().forEach((t) => ten.push([t.house, t.name, t.phone, mcell(t.rent), dcell(t.moveIn), mcell(t.retainer), t.idNo || '', t.note || '']));
    S.payments.filter((p) => !p.void).forEach((p) => pay.push([dcell(p.date), p.house, mcell(p.amount), METH[p.method].n, p.ref || ('R' + p.no), p.note || '']));
    S.expenses.filter((e) => !e.void).forEach((e) => exp.push([dcell(e.date), e.block === 'S' ? 'Shared' : e.block, e.cat, e.desc, mcell(e.amount), ACC[e.from].replace('Cash at bank', 'Bank'), e.ref || '']));
    S.transfers.filter((x) => !x.void).forEach((x) => bk.push([dcell(x.date), ACC[x.from], mcell(x.amount), x.slip]));
  } else { ten.push(['B5', 'Example: Jane Doe', '0772000000', mcell(650000), dcell(TODAY()), mcell(650000), '', 'Delete this example row']); pay.push([dcell(TODAY()), 'B5', mcell(1950000), 'Mobile money', 'MP000000', 'Example: first visit 650,000 retainer + 2 months. Delete this row']); }
  const start = [[{ v: S.settings.name + ' · import template', s: 6 }], [], [{ v: 'How to use', s: 7 }], [{ v: '1. Fill the Tenants, Payments, Expenses and Banking sheets. Keep the first row (the headings) as it is.', s: 8 }], [{ v: '2. Houses are A1–A5 and B1–B5. Blocks are A, B or Shared. Amounts are numbers only.', s: 8 }], [{ v: '3. Payments with the same date, house, amount and reference as one already in the system are skipped, so importing twice is safe.', s: 8 }], [{ v: '4. In the system: Import & export → choose this file → check the preview → Import.', s: 8 }], [], [{ v: 'Categories: ' + CATS.map((c) => c.k).join(', '), s: 16 }]];
  const sheets = [{ name: 'Start here', widths: [120], rows: start, tab: 'FF84CC16' }, { name: 'Tenants', widths: [9, 26, 18, 14, 14, 14, 16, 30], rows: ten, freeze: 1, tab: 'FF0F766E', validations: [{ col: 0, from: 2, to: 200, list: '"' + S.houses.map((h) => h.id).join(',') + '"' }] },
    { name: 'Payments', widths: [14, 9, 14, 22, 18, 30], rows: pay, freeze: 1, tab: 'FF16A34A', validations: [{ col: 1, from: 2, to: 2000, list: '"' + S.houses.map((h) => h.id).join(',') + '"' }, { col: 3, from: 2, to: 2000, list: '"Cash,Mobile money,Bank,POS / card"' }] },
    { name: 'Expenses', widths: [14, 14, 22, 34, 14, 26, 14], rows: exp, freeze: 1, tab: 'FFF2701D', validations: [{ col: 1, from: 2, to: 2000, list: '"A,B,Shared"' }, { col: 5, from: 2, to: 2000, list: '"Cash at hand,Mobile money,Bank"' }] },
    { name: 'Banking', widths: [14, 24, 14, 16], rows: bk, freeze: 1, tab: 'FF2563EB', validations: [{ col: 1, from: 2, to: 500, list: '"Cash at hand,Mobile money"' }] }];
  download(full ? 'lacade-data-' + TODAY() + '.xlsx' : 'lacade-import-template.xlsx', await window.LCX.write(sheets));
}
function pDate(v) {
  if (v == null || v === '') return null; if (typeof v === 'number') { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  const s = String(v).trim(); let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/); if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + pad(m[2]) + '-' + pad(m[1]); }
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/); if (m) { const i = MON.findIndex((x) => x.toLowerCase() === m[2].toLowerCase()); if (i >= 0) return m[3] + '-' + pad(i + 1) + '-' + pad(m[1]); }
  return null;
}
const pNum = (v) => (typeof v === 'number' ? v : +String(v || '').replace(/[^\d.]/g, '') || 0);
const pMeth = (v) => { const s = String(v || '').toLowerCase(); return /\bpos\b|card|visa|master/.test(s) ? 'pos' : s.includes('mob') || s.includes('momo') || s.includes('mtn') || s.includes('airtel') ? 'momo' : s.includes('bank') ? 'bank' : 'cash'; };
let PLAN = null;
async function readImport(file) {
  const box = $('#xPrev'); box.innerHTML = '<p class="mut">Reading…</p>';
  let wb; try { wb = await window.LCX.read(await file.arrayBuffer()); } catch (e) { box.innerHTML = `<p class="err">${esc(e.message || 'Could not read the file.')}</p>`; return; }
  const sh = (n) => (wb.find((s) => s.name.trim().toLowerCase() === n.toLowerCase()) || { rows: [] }).rows.slice(1).filter((r) => r && r.some((c) => c !== '' && c != null));
  const P = { ten: [], pay: [], exp: [], bk: [], prob: [], skip: 0 }; const hid = S.houses.map((h) => h.id);
  sh('Tenants').forEach((r, i) => { const h = String(r[0] || '').trim().toUpperCase(); if (!hid.includes(h)) return P.prob.push(`Tenants row ${i + 2}: house "${r[0]}" is not A1–A5 or B1–B5`); const d = pDate(r[4]); if (!r[1] || !d) return P.prob.push(`Tenants row ${i + 2}: needs a name and a move-in date`); if (/^example/i.test(String(r[1]))) return; P.ten.push({ house: h, name: String(r[1]).trim(), phone: String(r[2] || '').trim(), rent: pNum(r[3]) || S.houses.find((x) => x.id === h).rent, moveIn: d, retainer: r[5] === '' || r[5] == null ? pNum(r[3]) * S.settings.retMonths : pNum(r[5]), idNo: String(r[6] || ''), note: String(r[7] || '') }); });
  sh('Payments').forEach((r, i) => { const d = pDate(r[0]), h = String(r[1] || '').trim().toUpperCase(), a = pNum(r[2]); if (!d || !hid.includes(h) || !(a > 0)) return P.prob.push(`Payments row ${i + 2}: needs a date, a house and an amount`); if (/^example/i.test(String(r[5] || ''))) return; if (!houseTenant(h) && !P.ten.some((t) => t.house === h)) return P.prob.push(`Payments row ${i + 2}: nobody lives in ${h} yet. Add the tenant on the Tenants sheet first`); const ref = String(r[4] || '').trim(); if (S.payments.some((p) => !p.void && p.date === d && p.house === h && p.amount === a && (p.ref || 'R' + p.no) === ref)) { P.skip++; return; } P.pay.push({ date: d, house: h, amount: a, method: pMeth(r[3]), ref: /^R\d+$/.test(ref) ? '' : ref, note: String(r[5] || '') }); });
  sh('Expenses').forEach((r, i) => { const d = pDate(r[0]), a = pNum(r[4]); let b = String(r[1] || '').trim().toUpperCase(); b = b.startsWith('S') ? 'S' : b.replace('BLOCK ', ''); if (!d || !['A', 'B', 'S'].includes(b) || !(a > 0)) return P.prob.push(`Expenses row ${i + 2}: needs a date, block A/B/Shared and an amount`); const cat = CATS.find((c) => c.k.toLowerCase() === String(r[2] || '').trim().toLowerCase()) || catOf('Other'); if (S.expenses.some((e) => !e.void && e.date === d && e.amount === a && e.block === b && e.desc === String(r[3] || ''))) { P.skip++; return; } P.exp.push({ date: d, block: b, cat: cat.k, desc: String(r[3] || ''), amount: a, from: pMeth(r[5]), ref: String(r[6] || '') }); });
  sh('Banking').forEach((r, i) => { const d = pDate(r[0]), a = pNum(r[2]); if (!d || !(a > 0)) return P.prob.push(`Banking row ${i + 2}: needs a date and an amount`); if (S.transfers.some((x) => !x.void && x.date === d && x.amount === a && x.slip === String(r[3] || ''))) { P.skip++; return; } P.bk.push({ date: d, from: pMeth(r[1]) === 'momo' ? 'momo' : 'cash', amount: a, slip: String(r[3] || '') }); });
  const tenNew = P.ten.filter((t) => { const c = houseTenant(t.house); return !c || c.name.toLowerCase() !== t.name.toLowerCase(); }).length;
  PLAN = P;
  box.innerHTML = `<div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr));margin:0 0 12px">${kpi('k1', 'Tenants', String(P.ten.length), tenNew + ' new, ' + (P.ten.length - tenNew) + ' updated', 'ten')}${kpi('k3', 'Payments', String(P.pay.length), money(sum(P.pay, (p) => p.amount)), 'cash')}${kpi('k2', 'Expenses', String(P.exp.length), money(sum(P.exp, (e) => e.amount)), 'exp')}${kpi('k4', 'Banking', String(P.bk.length), P.skip + ' rows already in the system (skipped)', 'bank')}</div>
  ${P.prob.length ? `<details open><summary style="color:var(--bad)">${P.prob.length} row${P.prob.length === 1 ? '' : 's'} need fixing (they will be left out)</summary><ul style="font-size:13px">${P.prob.slice(0, 40).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></details>` : ''}
  <button class="btn p w" id="xGo" ${P.ten.length + P.pay.length + P.exp.length + P.bk.length ? '' : 'disabled style="opacity:.5"'}>${ic('check')}Import now</button>`;
  $('#xGo').onclick = applyImport;
}
function applyImport() {
  const P = PLAN; if (!P) return;
  P.ten.forEach((v) => { const c = houseTenant(v.house); if (c && c.name.toLowerCase() === v.name.toLowerCase()) Object.assign(c, v); else { if (c) { c.status = 'left'; c.moveOut = addDays(v.moveIn, -1); c.outNote = 'Replaced by import'; } S.tenants.push(Object.assign({ id: uid(), status: 'active' }, v)); } });
  P.pay.sort((a, b) => a.date.localeCompare(b.date)).forEach((v) => { const t = S.tenants.filter((x) => x.house === v.house && x.moveIn <= v.date).sort((a, b) => b.moveIn.localeCompare(a.moveIn))[0] || houseTenant(v.house); if (!t) return; S.seq.rcpt++; S.payments.push(Object.assign({ id: uid(), no: S.seq.rcpt, tenant: t.id, by: ME.id, ts: Date.now() }, v)); });
  P.exp.forEach((v) => S.expenses.push(Object.assign({ id: uid(), by: ME.id, ts: Date.now() }, v)));
  P.bk.forEach((v) => S.transfers.push(Object.assign({ id: uid(), to: 'bank', by: ME.id }, v)));
  notify(`${ME.name} imported from Excel: ${P.ten.length} tenants, ${P.pay.length} payments, ${P.exp.length} expenses, ${P.bk.length} bankings.`, 'imp');
  S.meta.demo = S.meta.demo && !P.ten.length; PLAN = null; save(); toast('Imported. The dashboard is updated.'); go('dashboard');
}

/* ---- setup ---- */
function vSetup() {
  const s = S.settings; const f = (id, l, v, t = 'text') => `<div class="fld"><label class="lbl" for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v)}"></div>`;
  return `<h1 style="margin-bottom:14px">Setup</h1><div class="grid"><div class="card s6"><div class="hd"><h3>Business</h3></div>${f('sName', 'Apartment name', s.name)}${f('sComp', 'Management company', s.company)}<div class="g2">${f('sCur', 'Currency', s.currency)}${f('sCc', 'Country code for WhatsApp', s.cc)}</div>${f('sOff', 'Office WhatsApp (receives feedback)', s.office)}${f('sNote', 'Line at the bottom of receipts', s.receiptNote)}</div>
  <div class="card s6"><div class="hd"><h3>Rent rules</h3></div><div class="g2">${f('sRet', 'Retainer = months of rent', s.retMonths, 'number')}${f('sFee', 'Management fee %', s.fee, 'number')}${f('sBefore', 'Remind days before due', s.remindBefore, 'number')}${f('sEvery', 'Repeat overdue reminder every (days)', s.repeatEvery, 'number')}${f('sExp', 'Tell directors about expenses from', s.expAlert, 'number')}${f('sBank', 'Banking reminder when cash at hand is over', s.bankAlert, 'number')}</div></div>
  <div class="card s6"><div class="hd"><h3>Phones &amp; POS printer</h3><span class="sp"></span><button class="btn sm" id="phoneBtn2">${ic('qr')}Phone QR code</button></div>
  <div class="fld"><label class="lbl" for="sPaper">POS receipt printer paper</label><select id="sPaper"><option value="80" ${+s.posPaper !== 58 ? 'selected' : ''}>80 mm (wide)</option><option value="58" ${+s.posPaper === 58 ? 'selected' : ''}>58 mm (small Bluetooth printers)</option></select></div>
  <label class="row" style="gap:10px;font-weight:600"><input type="checkbox" id="sAuto" style="width:22px;min-height:22px" ${s.autoPrint ? 'checked' : ''}>Print the receipt by itself after every rent payment</label>
  <p class="mut" style="font-size:13px">Payments: cash, mobile money, bank and POS / card (card money goes to the bank balance).${CAN_PRINT ? '' : ' Printing works in the office version (Windows install or PythonAnywhere); here, download the receipt picture.'}</p></div>
  <div class="card s6"><div class="hd"><h3>Directors (get WhatsApp summaries)</h3></div>${s.directors.map((d, i) => `<div class="g2">${f('dn' + i, 'Name', d.name)}${f('dw' + i, 'WhatsApp', d.wa)}</div>`).join('')}</div>
  <div class="card s6"><div class="hd"><h3>Users and PINs</h3></div>${S.users.map((u, i) => `<div class="g2">${f('un' + i, (u.role === 'director' ? 'Director' : 'Company') + ' name', u.name)}${f('up' + i, 'PIN', u.pin)}</div>`).join('')}</div>
  <div class="card s12"><div class="hd"><h3>Houses and rent</h3></div><div class="scroll"><table><thead><tr><th>House</th><th>Type</th><th class="r">Rent for new tenants</th></tr></thead><tbody>${S.houses.map((h, i) => `<tr><td><b>${h.id}</b></td><td><input id="ht${i}" value="${esc(h.type)}"></td><td><input id="hr${i}" inputmode="numeric" value="${h.rent}" style="text-align:right"></td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:14px"><button class="btn p" id="setSave">${ic('check')}Save setup</button><span class="sp" style="flex:1"></span><button class="btn" id="setDemo">Reload demo data</button><button class="btn d" id="setEmpty">Start empty (delete everything)</button></div></div></div>`;
}
function saveSetup() {
  const s = S.settings, v = (id) => $('#' + id).value.trim();
  Object.assign(s, { name: v('sName'), company: v('sComp'), currency: v('sCur') || 'UGX', cc: v('sCc').replace(/\D/g, '') || '256', office: v('sOff'), receiptNote: v('sNote'), posPaper: +$('#sPaper').value, autoPrint: $('#sAuto').checked, retMonths: Math.max(0, +v('sRet')), fee: +v('sFee') || 0, remindBefore: Math.max(0, +v('sBefore')), repeatEvery: Math.max(1, +v('sEvery')), expAlert: +v('sExp') || 0, bankAlert: +v('sBank') || 0 });
  s.directors.forEach((d, i) => { d.name = v('dn' + i); d.wa = v('dw' + i); }); S.users.forEach((u, i) => { u.name = v('un' + i) || u.name; u.pin = v('up' + i) || u.pin; });
  S.houses.forEach((h, i) => { h.type = v('ht' + i); h.rent = +v('hr' + i).replace(/\D/g, '') || h.rent; });
  save(); toast('Setup saved.'); $('#shell').remove(); rerender();
}

/* ================= charts ================= */
const ROS = [];
function fig(id, draw) { const el = $('#' + id); if (!el) return; const ro = new ResizeObserver(() => draw(el)); ro.observe(el); ROS.push(ro); }
function drawCharts() {
  ROS.splice(0).forEach((r) => r.disconnect());
  fig('chMonths', (el) => { const d = monthSeries(); const W = el.clientWidth, H = el.clientHeight, pl = 46, pb = 28, pt = 12; const mx = Math.max(1, ...d.map((x) => Math.max(x.rent + x.ret, x.exp))) * 1.1; const n = d.length, gw = (W - pl - 8) / n, bw = Math.min(28, gw / 3.2); const y = (v) => pt + (H - pt - pb) * (1 - v / mx);
    let s = ''; for (let i = 0; i <= 4; i++) { const v = mx / 4 * i; s += `<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".1"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${short(v)}</text>`; }
    let line = ''; d.forEach((x, i) => { const cx = pl + gw * i + gw / 2; s += `<rect x="${cx - bw - 2}" y="${y(x.rent)}" width="${bw}" height="${H - pb - y(x.rent)}" rx="5" fill="#0f766e"><title>${ymLabel(x.k)} rent ${money(x.rent)}</title></rect><rect x="${cx - bw - 2}" y="${y(x.rent + x.ret)}" width="${bw}" height="${y(x.rent) - y(x.rent + x.ret)}" rx="4" fill="#84cc16"><title>Retainers ${money(x.ret)}</title></rect><rect x="${cx + 2}" y="${y(x.exp)}" width="${bw}" height="${H - pb - y(x.exp)}" rx="5" fill="#f2701d"><title>Expenses ${money(x.exp)}</title></rect><text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">${W < 520 ? MON[+x.k.slice(5) - 1].charAt(0) : ymLabel(x.k)}</text>`; line += (i ? 'L' : 'M') + cx + ' ' + y(Math.max(0, x.rent - x.exp)); });
    s += `<path d="${line}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linejoin="round"/>` + d.map((x, i) => `<circle cx="${pl + gw * i + gw / 2}" cy="${y(Math.max(0, x.rent - x.exp))}" r="4" fill="#2563eb"/>`).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly rent and expenses">${s}</svg>`; });
  fig('chDonut', (el) => { const from = addMonths(TODAY(), -6); const by = {}; S.expenses.filter((e) => !e.void && e.date > from).forEach((e) => (by[e.cat] = (by[e.cat] || 0) + e.amount)); const ent = Object.entries(by).sort((a, b) => b[1] - a[1]); const tot = sum(ent, (e) => e[1]) || 1;
    const W = el.clientWidth, H = el.clientHeight; const R = Math.min(H / 2 - 6, W / 2 - 10), cx = W / 2, cy = H / 2; let a0 = -Math.PI / 2, s = '';
    const lg = $('#dLeg'); if (lg) lg.innerHTML = ent.map(([k, v]) => `<span><i style="background:${catOf(k).c}"></i>${esc(k)} <b>${Math.round(v / tot * 100)}%</b></span>`).join('');
    ent.forEach(([k, v]) => { const a1 = a0 + v / tot * Math.PI * 2; const big = a1 - a0 > Math.PI ? 1 : 0; const p = (a, r) => (cx + r * Math.cos(a)) + ' ' + (cy + r * Math.sin(a)); s += `<path d="M${p(a0, R)}A${R} ${R} 0 ${big} 1 ${p(a1 - .004, R)}L${p(a1 - .004, R * .6)}A${R * .6} ${R * .6} 0 ${big} 0 ${p(a0, R * .6)}z" fill="${catOf(k).c}"><title>${esc(k)} ${money(v)}</title></path>`; a0 = a1; });
    s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="18" font-weight="800" fill="currentColor">${short(tot)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".65">6 months</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Expenses by kind">${s}</svg>`; });
  fig('chBlocks', (el) => { const d = monthSeries(7); const W = el.clientWidth, H = el.clientHeight, pl = 46, pb = 28, pt = 10; const mx = Math.max(1, ...d.map((x) => Math.max(x.A, x.B))) * 1.1; const gw = (W - pl) / d.length, bw = Math.min(26, gw / 3); const y = (v) => pt + (H - pt - pb) * (1 - v / mx); let s = '';
    for (let i = 0; i <= 4; i++) s += `<line x1="${pl}" x2="${W}" y1="${y(mx / 4 * i)}" y2="${y(mx / 4 * i)}" stroke="currentColor" opacity=".1"/><text x="${pl - 6}" y="${y(mx / 4 * i) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${short(mx / 4 * i)}</text>`;
    d.forEach((x, i) => { const cx = pl + gw * i + gw / 2; s += `<rect x="${cx - bw - 2}" y="${y(x.A)}" width="${bw}" height="${H - pb - y(x.A)}" rx="5" fill="#0f9d8f"><title>Block A ${money(x.A)}</title></rect><rect x="${cx + 2}" y="${y(x.B)}" width="${bw}" height="${H - pb - y(x.B)}" rx="5" fill="#f2701d"><title>Block B ${money(x.B)}</title></rect><text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">${W < 520 ? MON[+x.k.slice(5) - 1].charAt(0) : ymLabel(x.k)}</text>`; });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Expenses per block by month">${s}</svg>`; });
}

/* ================= modal, toast, notes ================= */
function modal(html, cls = '') { closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal'; m.innerHTML = `<div class="mbox ${cls}" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); }); bindCommon(m); const f = m.querySelector('input,button.btn'); if (f) f.focus(); }
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function ask(q, yes, fn) { modal(`<h2 style="margin-bottom:10px">Are you sure?</h2><p>${esc(q)}</p><div class="row"><button class="btn d" id="askY">${esc(yes)}</button><button class="btn" data-close>Keep it</button></div>`); $('#askY').onclick = fn; }
let tt; function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => (el.hidden = true), 3200); }
function showNotes() {
  const N = S.notes; const k = { fb: ['fb', 'var(--pink)'], pay: ['cash', 'var(--teal)'], exp: ['exp', 'var(--org)'], rem: ['wa', '#25d366'], warn: ['alert', 'var(--bad)'], ten: ['ten', 'var(--violet)'], imp: ['imp', 'var(--blue)'], info: ['bell', 'var(--mut)'] };
  modal(`<div class="hd"><h2>Notifications</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>${N.length ? N.slice(0, 60).map((n) => `<div class="notif${n.read ? '' : ' new'}"><span class="dot" style="background:${(k[n.kind] || k.info)[1]};width:34px;height:34px">${ic((k[n.kind] || k.info)[0])}</span><div style="flex:1">${esc(n.text)}<div class="mut" style="font-size:12px;font-weight:400">${new Date(n.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div></div>`).join('') : '<div class="empty">Nothing new.</div>'}`);
  if (ME.role === 'director' && N.some((n) => !n.read)) { N.forEach((n) => (n.read = true)); save('misc'); }
}

/* ================= binding ================= */
function bindCommon(root) {
  $$('[data-stmt]', root).forEach((b) => (b.onclick = () => statement(tenantById(b.dataset.stmt))));
  $$('[data-rcpt]', root).forEach((b) => (b.onclick = () => showReceipt(b.dataset.rcpt)));
  $$('[data-pay]', root).forEach((b) => (b.onclick = () => { tillSel = b.dataset.pay; tillAmt = ''; closeModal(); go('rent-till'); }));
  $$('[data-promise]', root).forEach((b) => (b.onclick = () => promiseForm(tenantById(b.dataset.promise))));
  $$('[data-rem]', root).forEach((b) => b.addEventListener('click', () => markReminded(b.dataset.rem, b.dataset.kind || (acct(tenantById(b.dataset.rem)).dd < 0 ? 'over' : 'today'))));
}
function keypad() {
  $$('[data-k]').forEach((b) => (b.onclick = () => { const k = b.dataset.k; if (k === '⌫') tillAmt = tillAmt.slice(0, -1); else if ((tillAmt + k).length <= 11) tillAmt = (tillAmt + k).replace(/^0+/, ''); rerender(); }));
  $$('[data-q]').forEach((b) => (b.onclick = () => { tillAmt = b.dataset.q; rerender(); }));
}
function bindPage() {
  const P = $('#page'); bindCommon(P);
  $$('.u', P).forEach((g) => g.addEventListener('click', () => { const t = houseTenant(g.dataset.h); if (t) statement(t); else { tillSel = null; tenantForm(null, g.dataset.h); } }));
  if (route === 'rent-till') {
    $$('[data-house]').forEach((b) => (b.onclick = () => { const h = b.dataset.house; if (!houseTenant(h)) { tenantForm(null, h); return; } if (tillSel !== h) tillAmt = ''; tillSel = h; rerender(); if (innerWidth < 1100) $('.pad').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    keypad(); $$('[data-m]').forEach((b) => (b.onclick = () => { tillMeth = b.dataset.m; rerender(); })); const s = $('#tSave'); if (s) s.onclick = savePayment;
    $('#dayRep').onclick = () => dayReport(); $('#phoneBtn').onclick = phoneSetup;
  }
  if (route === 'expense-till') {
    keypad(); $$('[data-b]').forEach((b) => (b.onclick = () => { expSel.block = b.dataset.b; rerender(); })); $$('[data-cat]').forEach((b) => (b.onclick = () => { expSel.cat = b.dataset.cat; rerender(); if (innerWidth < 1100) $('.pad').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    $$('[data-from]').forEach((b) => (b.onclick = () => { expSel.from = b.dataset.from; rerender(); })); const s = $('#eSave'); if (s) s.onclick = saveExpense;
    $$('[data-voidexp]').forEach((b) => (b.onclick = () => { const e = S.expenses.find((x) => x.id === b.dataset.voidexp); ask(`Cancel the expense "${e.cat} ${money(e.amount)}"?`, 'Cancel expense', () => { e.void = true; notify(`${ME.name} cancelled an expense: ${e.cat} ${money(e.amount)}.`, 'warn'); save('exp', 'misc'); closeModal(); rerender(); }); }));
  }
  if (route === 'tenants') {
    $$('[data-edit]').forEach((b) => (b.onclick = () => tenantForm(tenantById(b.dataset.edit)))); $$('[data-new]').forEach((b) => (b.onclick = () => tenantForm(null, b.dataset.new)));
    $$('[data-out]').forEach((b) => (b.onclick = () => moveOut(tenantById(b.dataset.out)))); $('#bulkBtn').onclick = bulkNotice;
  }
  if (route === 'reminders') { const b = $('#sendAll'); if (b) b.onclick = sendAll; $$('[data-preview]').forEach((x) => (x.onclick = () => { const a = acct(tenantById(x.dataset.preview)); modal(`<div class="hd"><h2>${esc(a.t.house)} · ${esc(a.t.name)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><div class="wapre">${esc(remindText(a, x.dataset.kind))}</div><div class="row" style="margin-top:12px"><a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(a.t.phone, remindText(a, x.dataset.kind)))}" data-rem="${a.t.id}" data-kind="${x.dataset.kind}">${ic('wa')}Send</a></div>`); })); }
  if (route === 'cash') {
    $('#bGo').onclick = () => { const a = +$('#ba').value.replace(/\D/g, ''), fr = $('#bf').value; if (!(a > 0)) return toast('Type the amount banked.'); if (a > accBal(fr)) return toast('That is more than the ' + ACC[fr].toLowerCase() + '.'); S.transfers.push({ id: uid(), date: $('#bd').value || TODAY(), from: fr, to: 'bank', amount: a, slip: $('#bs').value.trim(), by: ME.id }); notify(`${ME.name} banked ${money(a)} from ${ACC[fr].toLowerCase()}${$('#bs').value ? ' (slip ' + $('#bs').value.trim() + ')' : ''}.`, 'pay'); save('exp', 'misc'); toast('Banking recorded.'); rerender(); };
    const og = $('#oGo'); if (og) og.onclick = () => { const a = +$('#oa').value.replace(/\D/g, ''); if (!(a > 0)) return toast('Type the amount.'); if (a > accBal('bank')) return toast('That is more than the cash at bank.'); S.transfers.push({ id: uid(), date: TODAY(), from: 'bank', to: 'owners', amount: a, slip: $('#on').value.trim() || 'Owners payout', by: ME.id }); notify(`${ME.name} paid out ${money(a)} to the owners from the bank.`, 'pay'); save('exp', 'misc'); toast('Payout recorded.'); rerender(); };
    $$('#accTabs button').forEach((b) => (b.onclick = () => { $$('#accTabs button').forEach((x) => x.classList.toggle('on', x === b)); $$('#mvb tr').forEach((r) => (r.hidden = b.dataset.acc !== 'all' && r.dataset.a !== b.dataset.acc)); }));
    const o = $('#opSave'); if (o) o.onclick = () => { Object.keys(ACC).forEach((k) => (S.opening[k] = +$('#op' + k).value.replace(/[^\d]/g, '') || 0)); save('core'); toast('Starting balances saved.'); rerender(); };
  }
  if (route === 'blocks') $('#bmSel').onchange = (e) => { bookMonth = e.target.value; rerender(); };
  if (route === 'feedback') { $('#fbAdd').onclick = () => { modal(`<div class="hd"><h2>Log feedback</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>${fbForm(false)}`); bindFb(false, () => { closeModal(); toast('Saved. Directors notified.'); rerender(); }); };
    $$('[data-fbst]').forEach((b) => (b.onclick = () => { const f = S.feedback.find((x) => x.id === b.dataset.fbst); f.status = b.dataset.to; f.by = ME.id; notify(`${ME.name} marked the ${f.type.toLowerCase()} from ${f.house} as ${f.status === 'resolved' ? 'resolved' : 'being worked on'}.`, 'fb'); save('misc'); rerender(); }));
    $('#qrDl').onclick = qrSheet; }
  if (route === 'import') { $('#xEmpty').onclick = () => makeTemplate(false); $('#xFull').onclick = () => makeTemplate(true); $('#xFile').onchange = (e) => e.target.files[0] && readImport(e.target.files[0]); }
  if (route === 'setup') { $('#setSave').onclick = saveSetup; $('#phoneBtn2').onclick = phoneSetup; $('#setDemo').onclick = () => ask('Replace everything with the demo data?', 'Reload demo', () => { S = demoState(); REPLACE = true; save(); closeModal(); ME = S.users[0]; $('#shell').remove(); go('dashboard'); });
    $('#setEmpty').onclick = () => ask('Delete all tenants, payments, expenses and feedback and start empty? Settings and PINs go back to the defaults.', 'Delete everything', () => { S = blankState(); REPLACE = true; save(); closeModal(); ME = null; renderLogin(); }); }
}

/* ================= start ================= */
window.addEventListener('hashchange', () => { if (S) rerender(); });
document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
(async () => {
if (/^https?:$/.test(location.protocol)) { try { const r = await fetch('/api/info', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.app === 'lacade') { INFO = j; MODE = 'server'; } } } catch (e) {} }
if (MODE === 'server') return bootServer();
S = loadLocal();
if (S) { try { const id = sessionStorage.getItem('lacade-me'); ME = S.users.find((u) => u.id === id) || null; } catch (e) {} if (ME) dailyCheck(); rerender(); }
else document.body.innerHTML = `<div style="min-height:100vh;display:grid;place-items:center;color:var(--mut)"><div style="text-align:center">${logo(72)}<p>Opening Lacade Apartments…</p></div></div>`;
connectDB().then(() => { if (!S && !DB) showStart(); });
})();
}
