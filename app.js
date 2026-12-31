/* Douglas Training – v1. Vanilla JS, all data in localStorage. */
(() => {
'use strict';
const EX = window.EX;
const TZ = 'Africa/Johannesburg';

// ---------- logging specs: [type, sets, short name for coach text] ----------
// types: wr = kg + reps, r = reps, s = seconds, ws = kg + seconds, int = rounds + level, min = minutes, done = checkbox
const SPEC = {
  'Incline dumbbell press': ['wr', 4, 'Incline DB press'], // retired; kept so saved logs still format
  'Single-arm incline dumbbell press': ['wr', 4, 'Single-arm incline DB press'],
  'Chest-supported row': ['wr', 4, 'Chest-supported row'],
  'Flat barbell bench press': ['wr', 3, 'Bench press'],
  'Low-to-high cable fly': ['wr', 3, 'Low-to-high fly'], // retired; kept so saved logs still format
  'Flat or high-to-low cable fly': ['wr', 3, 'Cable fly'],
  'KB halos': ['wr', 3, 'KB halos'],
  'KB pullovers': ['wr', 3, 'KB pullovers'],
  'KB single-arm floor press': ['wr', 3, 'KB floor press'],
  'Dead bug': ['r', 3, 'Dead bug'],
  'Prone Y-T-W raises (light plates)': ['wr', 2, 'Y-T-W'], // retired name; logs still format
  'Prone Y-T-W raises (bodyweight)': ['r', 2, 'Y-T-W'],
  'Prone cobra hold': ['s', 3, 'Cobra hold'], // retired
  'Lat pulldown or assisted pull-up': ['wr', 4, 'Lat pulldown'],
  'Strict pull-up': ['wr', 4, 'Strict pull-up'],
  'Seated dumbbell shoulder press': ['wr', 3, 'Seated DB shoulder press'],
  'Single-arm kettlebell row': ['wr', 3, 'KB single-arm row'],
  'Suitcase hold': ['ws', 3, 'Suitcase hold'], // retired; static hold, kept so old logs format
  'Suitcase or farmer carry': ['ws', 3, 'Suitcase carry'],
  'Overhead KB hold': ['ws', 3, 'Overhead KB hold'], // retired
  'Straight-arm cable pulldown': ['wr', 3, 'Straight-arm pulldown'],
  'Cable external rotation': ['wr', 3, 'Cable ext rotation'],
  'Face pull': ['wr', 3, 'Face pull'],
  'KB side bends': ['ws', 3, 'KB side bends'],
  'Hollow hold': ['s', 3, 'Hollow hold'],
  'Single-arm plank': ['s', 3, 'Single-arm plank'],
  'Superman hold': ['s', 3, 'Superman hold'], // retired
  'Inverted-row isometric holds': ['s', 3, 'Inverted-row hold'],
  'Paused flat dumbbell press': ['wr', 4, 'Paused DB press'],
  'Archer push-ups': ['r', 3, 'Archer push-ups'],
  'Pike push-ups': ['r', 3, 'Pike push-ups'],
  'Light chest-supported dumbbell row': ['wr', 3, 'Chest-supported DB row'],
  'Band pull-aparts': ['r', 3, 'Band pull-aparts'],
  'Seated cable row': ['wr', 3, 'Seated cable row'],
  'KB lateral-to-front raise': ['wr', 3, 'KB lateral-front raise'],
  'Goblet curl to pullover': ['wr', 3, 'Goblet curl to pullover'],
  'Rope triceps pushdown': ['wr', 3, 'Rope pushdown'],
  'Bird dog': ['r', 3, 'Bird dog'],
  'Light glute bridge': ['wr', 3, 'Glute bridge'],
  'Arm-bike paddle intervals': ['int', 1, 'Paddle intervals'], // retired; kept so saved logs still format
  'Seated battle ropes': ['s', 4, 'Battle ropes'],
  'SkiErg intervals': ['int', 1, 'SkiErg'],
  'Straight-arm cable pulldown (paddle stroke)': ['wr', 3, 'Paddle pulldown'],
  'Dead hang': ['s', 3, 'Dead hang'],
  'Yoga session': ['min', 1, 'Yoga'],
  'Stick or broom mobility opener': ['done', 1, 'Stick opener'],
  'Travel circuit (how this session works)': ['done', 1, 'Travel circuit'],
  'Grounded rotation (seated, tall-kneeling or quadruped)': ['r', 3, 'Grounded rotation'],
  'KB floor press or push-ups': ['wr', 3, 'KB floor press'],
  'Light goblet squat or reverse lunge': ['wr', 3, 'Goblet squat'],
  'Band dislocates (shoulder pass-throughs)': ['done', 1, 'Band dislocates'], // retired
  '90/90 hip switches': ['done', 1, '90/90 switches'], // retired
};
// Renames that should still find the previous log. Different exercises stay unaliased.
const ALIAS = {
  'Prone Y-T-W raises (bodyweight)': ['Prone Y-T-W raises (light plates)'],
  'Suitcase or farmer carry': ['Suitcase hold'],
};
const specOf = (ex) => SPEC[ex.name] || ['done', 1, ex.name];
const sessionWarmup = (def) => (def.gym ? (def.warmup || EX.warmup) : []);

const YOGA = {
  name: 'Yoga session',
  dose: '30–45 min: gentle hatha, yin or a mobility flow',
  cues: ['Focus on spine, hips and shoulder openers', 'Good picks: cat-cow, thread the needle, downward dog, supported twists',
    'Your saved s.z.movement and stretch.strengthen routines fit well here'],
  mistake: 'Deep knee bends: hero pose, full kneeling and pigeon on the injured side.',
  knee: 'Skip any pose that loads or twists the sore knee until the physio clears it.',
  links: [],
};

const SESSIONS = {
  A: { label: 'DAY A', title: 'Day A · Chest and posture', short: 'Day A', gym: true, warmup: EX.warmupA, items: EX.dayA },
  B: { label: 'DAY B', title: 'Day B · Back, shoulders and core', short: 'Day B', gym: true, items: EX.dayB },
  C: { label: 'DAY C', title: 'Day C · Chest, arms and push-ups', short: 'Day C', gym: true, items: EX.dayC },
  T: { label: 'TRAVEL KB', title: 'Travel KB · 30 min', short: 'Travel KB', gym: false, kneeBanner: true, items: EX.travelKB },
  P: { label: 'PADDLE + MOBILITY', title: 'Paddle conditioning + mobility', short: 'Paddle', gym: false, items: [...EX.intervals, ...EX.mobility] },
  M: { label: 'MOBILITY / YOGA', title: 'Mobility & yoga (or rest)', short: 'Mobility/yoga', gym: false, items: [...EX.mobility, YOGA] },
};
// Targets live on the exercise object from the session that owns it, so Day A and
// Travel can share a name and still have different numbers.
const targetMap = new WeakMap();
(function bindTargets() {
  const groups = [
    ['dayA', EX.dayA], ['dayB', EX.dayB], ['dayC', EX.dayC],
    ['intervals', EX.intervals], ['mobility', EX.mobility], ['travelKB', EX.travelKB],
    ['yoga', [YOGA]],
  ];
  const all = window.TARGETS || {};
  for (const [key, list] of groups) {
    const group = all[key] || {};
    for (const ex of list) if (group[ex.name]) targetMap.set(ex, group[ex.name]);
  }
})();
const targetOf = (ex) => targetMap.get(ex) || null;
const WEEK = [ // Mon..Sun
  ['Mon', 'A'], ['Tue', 'P'], ['Wed', 'B'], ['Thu', 'P'], ['Fri', 'C'], ['Sat', 'M'], ['Sun', 'M'],
];

// ---------- dates in Africa/Johannesburg ----------
const todayISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const todayDow = () => new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(new Date());
const prettyDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-ZA', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
const todayKey = () => (WEEK.find((w) => w[0] === todayDow()) || WEEK[0])[1];
function mondayISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  const dow = dt.getUTCDay();
  dt.setUTCDate(dt.getUTCDate() + (dow === 0 ? -6 : 1 - dow));
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return dt.getUTCFullYear() + '-' + mm + '-' + dd;
}
function shortDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const month = new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-ZA', { timeZone: 'UTC', month: 'short' });
  return d + ' ' + month.replace('.', '') + ' ' + y;
}
function targetRev() {
  const meta = window.TARGET_META || {};
  return (meta.weekOf || '') + '|' + (meta.updated || '');
}
function targetWeekState() {
  const meta = window.TARGET_META || {};
  if (!meta.weekOf) return null;
  const stale = meta.weekOf < mondayISO(todayISO());
  const week = shortDay(meta.weekOf);
  const written = meta.updated ? shortDay(meta.updated) : '';
  const text = stale
    ? 'Targets still show the week of ' + week + (written ? ', last written ' + written : '') + '.'
    : 'Targets for the week of ' + week + '.';
  return { stale, text };
}
function targetWeekBanner() {
  const state = targetWeekState();
  if (!state) return '';
  return `<div class="targetweek${state.stale ? ' stale' : ''}" id="target-week">${esc(state.text)}</div>`;
}

// ---------- storage ----------
const K_SESS = 'dt.sessions.v1';
const load = () => { try { return JSON.parse(localStorage.getItem(K_SESS)) || []; } catch { return []; } };
const store = (arr) => localStorage.setItem(K_SESS, JSON.stringify(arr));
const draftKey = (key) => 'dt.draft.' + key;
const loadDraft = (key) => { try { return JSON.parse(localStorage.getItem(draftKey(key))); } catch { return null; } };
const saveDraft = (key, d) => localStorage.setItem(draftKey(key), JSON.stringify(d));
const clearDraft = (key) => localStorage.removeItem(draftKey(key));
const sorted = () => load().sort((a, b) => (b.date + b.savedAt).localeCompare(a.date + a.savedAt));

function loggedEntry(entries, exName) {
  if (!entries) return null;
  if (entries[exName] && hasData(entries[exName])) return entries[exName];
  for (const alt of (ALIAS[exName] || [])) {
    if (entries[alt] && hasData(entries[alt])) return entries[alt];
  }
  return null;
}
function lastEntry(exName, beforeDate) {
  const names = [exName, ...(ALIAS[exName] || [])];
  for (const s of sorted()) {
    if (beforeDate && s.date >= beforeDate) continue;
    for (const name of names) {
      const e = s.entries && s.entries[name];
      if (e && hasData(e)) return { date: s.date, entry: e, name };
    }
  }
  return null;
}
const filled = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const hasData = (e) => e.done || (e.sets || []).some((st) => filled(st.r));

// ---------- helpers ----------
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const fmtNum = (n) => (Math.round(n * 100) / 100).toString();
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200); }

const UNIT = { r: 'reps', s: 's', ws: 's', int: 'rounds', min: 'min' };
// compact text for one entry, e.g. "22.5kg 10/9/8/8" or "20kg×10, 22.5kg×8"
function entryText(ex, e) {
  const [type] = specOf(ex);
  if (type === 'done') return e.done ? '✓' : '';
  const sets = (e.sets || []).filter((s) => filled(s.r));
  if (!sets.length) return '';
  const rs = sets.map((s) => s.r);
  if (type === 'r') return rs.join('/');
  if (type === 's') return rs.map((r) => r + 's').join(' / ');
  if (type === 'min') return rs[0] + ' min';
  if (type === 'int') return `${rs[0]} rounds` + (filled(sets[0].w) ? ` @ level ${sets[0].w}` : '');
  const ws = sets.map((s) => (filled(s.w) ? fmtNum(num(s.w) ?? 0) : ''));
  const suffix = type === 'ws' ? 's' : '';
  const sep = type === 'ws' ? ' / ' : '/';
  if (ws.every((w) => w === ws[0])) return (ws[0] ? ws[0] + 'kg ' : '') + rs.map((r) => r + suffix).join(sep);
  return sets.map((s, i) => (ws[i] ? ws[i] + 'kg×' : '') + s.r + suffix).join(', ');
}
function sessionText(s) {
  const def = SESSIONS[s.key];
  const lines = [`${def.label} – ${s.date}`, `Knee: ${s.knee || '?'}`];
  const wuList = sessionWarmup(def);
  if (def.gym) { const wu = wuList.filter((ex) => s.entries[ex.name]?.done).length; lines.push(`Warm-up: ${wu}/${wuList.length}`); }
  const listed = new Set();
  for (const ex of def.items) {
    listed.add(ex.name);
    const e = s.entries[ex.name]; if (!e) continue;
    const t = entryText(ex, e); if (t) lines.push(`${specOf(ex)[2]}: ${t}`);
  }
  // Exercises removed from the programme (old incline press, arm-bike, low-to-high fly) still print.
  const warmupNames = new Set(wuList.map((ex) => ex.name));
  for (const name of Object.keys(s.entries || {})) {
    if (listed.has(name) || warmupNames.has(name)) continue;
    const t = entryText({ name }, s.entries[name]); if (t) lines.push(`${specOf({ name })[2]}: ${t}`);
  }
  if (filled(s.notes)) lines.push(`Notes: ${s.notes.trim()}`);
  return lines.join('\n');
}

// ---------- share / copy ----------
async function shareText(text) {
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text); toast('Copied – paste it to your coach'); return; } catch {}
  showTextModal(text);
}
function showTextModal(text) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card"><h3>Copy this to your coach</h3><textarea readonly>${esc(text)}</textarea><button class="btn primary">Done</button></div>`;
  document.body.appendChild(m); const ta = $('textarea', m); ta.style.minHeight = '220px'; ta.focus(); ta.select();
  $('button', m).onclick = () => m.remove();
}

// ---------- rest timer ----------
const timer = { end: 0, h: 0 };
function beep() {
  try { const C = window.AudioContext || window.webkitAudioContext; const ctx = timer.ctx || (timer.ctx = new C());
    [0, 0.35, 0.7].forEach((t) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.25); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3); });
  } catch {}
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function tick() {
  const el = $('#timer'), d = $('#tdisplay');
  const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
  d.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (left <= 0) { clearInterval(timer.h); el.classList.remove('running'); el.classList.add('finished'); d.textContent = 'Go!'; beep();
    setTimeout(() => el.classList.remove('finished'), 4000); }
}
function startRest(sec) {
  clearInterval(timer.h); const el = $('#timer'); el.classList.remove('finished'); el.classList.add('running');
  // unlock audio on iOS with a user gesture
  try { const C = window.AudioContext || window.webkitAudioContext; if (!timer.ctx) timer.ctx = new C(); timer.ctx.resume(); } catch {}
  timer.end = Date.now() + sec * 1000; tick(); timer.h = setInterval(tick, 250);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rest]'); if (b) startRest(+b.dataset.rest);
  if (e.target.closest('#tstop')) { clearInterval(timer.h); $('#timer').classList.remove('running', 'finished'); $('#tdisplay').textContent = '--'; }
});

// ---------- session screen ----------
let cur = null; // { key, date, knee, notes, entries }
let prefillMask = null; // which inputs on a fresh session are suggestions; never stored
let setSnap = {}; // last committed hit / PB state per set, so a celebration fires once
let liftPick = '';
let liftFocus = -1;

function blankSets(n) { const sets = []; for (let i = 0; i < n; i++) sets.push({ w: '', r: '' }); return sets; }

// Dose text → sets and the work number (reps, seconds, rounds or minutes).
// A range uses the low end. Text after "·" is a build-to note, not today's target.
function doseMain(dose) { return String(dose || '').split('·')[0]; }
function parseWork(dose, type) {
  const text = doseMain(dose);
  if (type === 'int') {
    const rounds = text.match(/(\d+)\s*rounds?/i);
    const level = text.match(/(?:damper|level)\s*(\d+(?:[.,]\d+)?)/i);
    if (!rounds && !level) return null;
    return { sets: 1, setsHigh: null, work: rounds ? rounds[1] : '', level: level ? level[1].replace(',', '.') : '' };
  }
  if (type === 'min') {
    const m = text.match(/(\d+)(?:\s*[–\-]\s*\d+)?\s*min/i);
    return m ? { sets: 1, setsHigh: null, work: m[1], level: '' } : null;
  }
  const sm = text.match(/(\d+)(?:\s*[–\-]\s*(\d+))?\s*(?:×|x|rounds?\b)/i);
  const sets = sm ? +sm[1] : null;
  const setsHigh = sm && sm[2] ? +sm[2] : null;
  let work = '';
  if (type === 's' || type === 'ws') {
    const workPart = text.split(/\brest\b|\byou've\b/i)[0];
    const sec = workPart.match(/(\d+)(?:\s*[–\-]\s*\d+)?\s*s\b/i);
    if (sec) work = sec[1];
  } else {
    const afterX = text.match(/×\s*(\d+)/);
    const afterColon = text.match(/:\s*(\d+)/);
    if (afterX) work = afterX[1];
    else if (afterColon) work = afterColon[1];
  }
  if (!work && sets == null) return null;
  return { sets, setsHigh, work, level: '' };
}
// "@ 22 kg" is an explicit target. "@ 10–12 kg" is a range, so it does not override a previous log.
function kgInDose(dose, singleOnly) {
  const m = String(dose || '').match(/@\s*(\d+(?:[.,]\d+)?)(\s*[–\-]\s*\d+(?:[.,]\d+)?)?\s*kg/i);
  if (!m) return '';
  if (singleOnly && m[2]) return '';
  return m[1].replace(',', '.');
}
function logCount(ex) {
  const [type, specN] = specOf(ex);
  if (type === 'done' || type === 'int' || type === 'min') return specN;
  const t = targetOf(ex);
  if (t && t.sets != null) return t.setsHigh ? Math.max(specN, t.sets, t.setsHigh) : t.sets;
  const parsed = parseWork(ex.dose, type);
  if (!parsed || parsed.sets == null) return specN;
  if (parsed.setsHigh) return Math.max(specN, parsed.setsHigh);
  return parsed.sets;
}
function targetParsed(t) {
  const work = t.reps ?? t.seconds ?? t.rounds ?? t.minutes;
  return { sets: t.sets, setsHigh: t.setsHigh || null, work: work == null ? '' : String(work), level: '' };
}
function explicitTargetWeight(t) {
  if (!t || t.weight == null || t.weightHigh != null) return '';
  return String(t.weight);
}
const EACH_WORD = { side: 'per side', arm: 'per arm', way: 'each way' };
function rangeText(low, high) { return high != null && high !== low ? low + '–' + high : String(low); }
function formatTarget(t) {
  if (t.minutes != null) return 'Target: ' + rangeText(t.minutes, t.minutesHigh) + ' min';
  if (t.rounds != null) return 'Target: ' + rangeText(t.rounds, t.roundsHigh) + ' rounds';
  const sets = t.setsHigh ? t.sets + '–' + t.setsHigh : String(t.sets);
  let work = '', unit = '';
  if (t.seconds != null) { work = rangeText(t.seconds, t.secondsHigh); unit = 's'; }
  else if (t.reps != null) work = rangeText(t.reps, t.repsHigh);
  const each = EACH_WORD[t.each] ? ' ' + EACH_WORD[t.each] : '';
  const load = t.weight == null ? '' : (t.weightHigh != null ? t.weight + '–' + t.weightHigh : String(t.weight)) + ' kg · ';
  return 'Target: ' + load + sets + '×' + work + unit + each;
}
function targetLabel(ex) {
  const t = targetOf(ex);
  return t ? formatTarget(t) : 'Target: ' + ex.dose;
}
function trackable(t) {
  return !!(t && (t.reps != null || t.seconds != null || t.rounds != null || t.minutes != null));
}
// A single-arm or alternating log of at least twice the per-side target is the
// total for both arms (or both ways). Compare half of it with the per-side target.
function comparableWork(logged, goal, each) {
  if (each && goal > 0 && logged + 1e-9 >= goal * 2) return logged / 2;
  return logged;
}
function judgeSet(set, t) {
  if (!trackable(t) || !set || !filled(set.r)) return null;
  const goal = t.reps ?? t.seconds ?? t.rounds ?? t.minutes;
  const goalHigh = t.repsHigh ?? t.secondsHigh ?? t.roundsHigh ?? t.minutesHigh;
  const logged = num(set.r);
  if (goal == null || logged == null) return null;
  const compared = comparableWork(logged, goal, t.each);
  if (compared + 1e-6 < goal) return 'miss';
  let beat = compared > (goalHigh != null ? goalHigh : goal) + 1e-6;
  if (t.weight != null) {
    if (!filled(set.w)) return 'miss';
    const w = num(set.w);
    if (w == null || w + 1e-6 < t.weight) return 'miss';
    const top = t.weightHigh != null ? t.weightHigh : t.weight;
    if (w > top + 1e-6) beat = true;
  }
  return beat ? 'beat' : 'hit';
}
function overallMark(sets, t) {
  if (!trackable(t)) return null;
  const need = t.sets || (sets || []).length;
  const kinds = [];
  for (let i = 0; i < need; i++) {
    const kind = judgeSet((sets || [])[i], t);
    if (kind !== 'hit' && kind !== 'beat') return null;
    kinds.push(kind);
  }
  for (let i = need; i < (sets || []).length; i++) {
    if (!filled(sets[i] && sets[i].r)) continue;
    const kind = judgeSet(sets[i], t);
    if (kind !== 'hit' && kind !== 'beat') return null;
    kinds.push(kind);
  }
  if (!kinds.length) return null;
  return kinds.every((k) => k === 'beat') ? 'beat' : 'hit';
}
const MARK_GLYPH = { hit: '✓', beat: '↑', miss: '–' };
const MARK_LABEL = { hit: 'Hit target', beat: 'Beat target', miss: 'Short of target' };
function markSpan(kind) {
  if (!kind) return '<span class="mark"></span>';
  return `<span class="mark ${kind}" aria-label="${MARK_LABEL[kind]}">${MARK_GLYPH[kind]}</span>`;
}
function applyParsed(sets, mask, parsed, n, weight) {
  if (!parsed || !parsed.work) return false;
  const count = parsed.sets == null ? n : Math.min(n, parsed.sets);
  for (let i = 0; i < count; i++) {
    if (weight) { sets[i].w = weight; mask[i].w = true; }
    sets[i].r = String(parsed.work);
    mask[i].r = true;
  }
  if (parsed.level) { sets[0].w = parsed.level; mask[0].w = true; }
  return true;
}
// (a) explicit programme target, else (b) last logged sets, else (c) the dose.
function suggestionFor(ex, date) {
  const [type] = specOf(ex);
  const n = logCount(ex);
  const sets = blankSets(n);
  const mask = sets.map(() => ({ w: false, r: false }));
  if (type === 'done') return { sets: null, mask: null };
  const programmed = targetOf(ex);
  const parsed = programmed ? targetParsed(programmed) : parseWork(ex.dose, type);
  const explicit = programmed ? explicitTargetWeight(programmed) : ((type === 'wr' || type === 'ws') ? kgInDose(ex.dose, true) : '');
  if (explicit && applyParsed(sets, mask, parsed, n, explicit)) return { sets, mask };
  const last = lastEntry(ex.name, date);
  const lastSets = last && last.entry.sets ? last.entry.sets.filter((s) => filled(s.r)) : [];
  if (lastSets.length) {
    const weighted = type === 'wr' || type === 'ws' || type === 'int';
    for (let i = 0; i < n; i++) {
      const src = lastSets[i];
      if (src) {
        if (weighted && filled(src.w)) { sets[i].w = String(src.w); mask[i].w = true; }
        sets[i].r = String(src.r);
        mask[i].r = true;
      } else if (weighted) {
        const prev = lastSets[lastSets.length - 1];
        if (prev && filled(prev.w)) { sets[i].w = String(prev.w); mask[i].w = true; }
      }
    }
    return { sets, mask };
  }
  const doseW = programmed
    ? (programmed.weight != null && (type === 'wr' || type === 'ws') ? String(programmed.weight) : '')
    : ((type === 'wr' || type === 'ws') ? kgInDose(ex.dose, false) : '');
  applyParsed(sets, mask, parsed, n, doseW);
  return { sets, mask };
}

// Old drafts and saved sessions predate new exercises. Fill any missing rows so the card can render.
function ensureEntries(draft, key) {
  const def = SESSIONS[key];
  draft.entries = draft.entries || {};
  const all = sessionWarmup(def).concat(def.items);
  for (const ex of all) {
    const [type] = specOf(ex);
    const n = logCount(ex);
    const e = draft.entries[ex.name];
    if (!e) { draft.entries[ex.name] = type === 'done' ? { done: false } : { sets: blankSets(n) }; continue; }
    if (type === 'done') { if (e.done === undefined) e.done = false; continue; }
    if (!Array.isArray(e.sets)) e.sets = [];
    while (e.sets.length < n) e.sets.push({ w: '', r: '' });
  }
  return draft;
}
// A same-day draft keeps its suggested boxes. When targets.js changes, refill
// only the boxes still marked as suggestions. Typed numbers stay.
function refreshSuggested(draft, date) {
  if (!draft._prefill) { draft._targetRev = targetRev(); return; }
  const def = SESSIONS[draft.key];
  const all = sessionWarmup(def).concat(def.items);
  for (const ex of all) {
    const [type] = specOf(ex);
    if (type === 'done') continue;
    const entry = draft.entries[ex.name];
    if (!entry || !Array.isArray(entry.sets)) continue;
    const oldMask = draft._prefill[ex.name] || [];
    const sug = suggestionFor(ex, date);
    if (!sug.sets) continue;
    while (entry.sets.length < sug.sets.length) entry.sets.push({ w: '', r: '' });
    sug.sets.forEach((next, i) => {
      const row = entry.sets[i];
      const old = oldMask[i];
      const sm = (sug.mask && sug.mask[i]) || { w: false, r: false };
      const suggestW = old ? !!old.w : !filled(row.w);
      const suggestR = old ? !!old.r : !filled(row.r);
      if (suggestW) row.w = sm.w ? next.w : '';
      if (suggestR) row.r = sm.r ? next.r : '';
    });
    draft._prefill[ex.name] = entry.sets.map((_, i) => {
      const old = oldMask[i];
      const sm = (sug.mask && sug.mask[i]) || { w: false, r: false };
      if (!old) return { w: !!sm.w, r: !!sm.r };
      return { w: old.w ? !!sm.w : false, r: old.r ? !!sm.r : false };
    });
  }
  draft._targetRev = targetRev();
}
function newDraft(key) {
  prefillMask = null;
  const date = todayISO();
  const d = loadDraft(key);
  if (d && d._day === date) {
    const draft = ensureEntries(d, key);
    if (draft._targetRev !== targetRev()) {
      refreshSuggested(draft, date);
      saveDraft(key, draft);
    }
    if (draft._prefill) prefillMask = draft._prefill;
    return draft;
  }
  const saved = load().find((x) => x.key === key && x.date === date);
  if (saved) { const c = JSON.parse(JSON.stringify(saved)); c._day = date; delete c._prefill; delete c._targetRev; return ensureEntries(c, key); } // re-open today's saved session for edits
  const entries = {};
  const mask = {};
  const def = SESSIONS[key];
  const all = sessionWarmup(def).concat(def.items);
  for (const ex of all) {
    const [type] = specOf(ex);
    if (type === 'done') { entries[ex.name] = { done: false }; continue; }
    const sug = suggestionFor(ex, date);
    entries[ex.name] = { sets: sug.sets };
    mask[ex.name] = sug.mask;
  }
  prefillMask = mask;
  return { key, date, _day: date, knee: '', notes: '', entries, _prefill: mask, _targetRev: targetRev() };
}

// ---------- voice logging ----------
// Web Speech API where the browser allows it. iOS home-screen (standalone) often
// blocks it; the same parser runs on typed text, including iOS keyboard dictation.
const speechCtor = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
const standaloneApp = window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
const VOICE_HINT = { wr: '30 kg 8 8 7', ws: '24 kg 35 32 30', s: '45 seconds', r: '10 10 8', int: '4 rounds damper 5', min: '35 minutes' };
const WORD_NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const TENS_WORDS = new Set(['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']);
let recCtrl = null;

function voiceTokens(raw) {
  let s = String(raw || '').toLowerCase().replace(/½/g, ' and a half').replace(/¼/g, ' and a quarter');
  s = s.replace(/(\d),(\d)/g, '$1.$2');
  s = s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(one|two|three|four|five|six|seven|eight|nine)\b/g, '$1 $2');
  s = s.replace(/\b(each|per)\s+(side|arm|hand)\b/g, ' ').replace(/\bboth\s+sides\b/g, ' ').replace(/\ba\s+side\b/g, ' ');
  s = s.replace(/\bkilograms?\b/g, ' kg ').replace(/\bkilos?\b/g, ' kg ');
  s = s.replace(/\bseconds?\b/g, ' sec ').replace(/\bsecs?\b/g, ' sec ');
  s = s.replace(/\bminutes?\b/g, ' min ').replace(/\bmins?\b/g, ' min ');
  s = s.replace(/\brepetitions?\b/g, ' rep ').replace(/\breps?\b/g, ' rep ');
  s = s.replace(/\brounds?\b/g, ' round ').replace(/\b(damper|level|lvl)\b/g, ' lvl ');
  s = s.replace(/\b(point|dot)\b/g, ' point ');
  s = s.replace(/(\d+(?:\.\d+)?)(kg|sec|min|rep|round|lvl)(?=\d|\s|$)/g, '$1 $2 ');
  s = s.replace(/[^a-z0-9.\s]/g, ' ').replace(/\s+/g, ' ').trim();
  return s ? s.split(' ') : [];
}
function readFraction(tok, i) {
  if (tok[i] !== 'and') return null;
  let j = i + 1;
  if (tok[j] === 'a' || tok[j] === 'an' || tok[j] === 'one') j++;
  if (tok[j] === 'half') return { add: 0.5, next: j + 1 };
  if (tok[j] === 'quarter') return { add: 0.25, next: j + 1 };
  return null;
}
function readNumber(tok, i) {
  const t = tok[i];
  if (t === 'half') return { n: 0.5, next: i + 1 };
  if ((t === 'a' || t === 'an') && tok[i + 1] === 'half') return { n: 0.5, next: i + 2 };
  if ((t === 'a' || t === 'an') && tok[i + 1] === 'quarter') return { n: 0.25, next: i + 2 };
  let n = null, next = i + 1;
  if (/^\d+(?:\.\d+)?$/.test(t)) n = parseFloat(t);
  else if (WORD_NUM[t] !== undefined) {
    n = WORD_NUM[t];
    if (TENS_WORDS.has(t) && WORD_NUM[tok[next]] !== undefined && WORD_NUM[tok[next]] < 10) { n += WORD_NUM[tok[next]]; next++; }
  } else return null;
  if (tok[next] === 'point') {
    const f = tok[next + 1];
    if (/^\d+$/.test(f || '')) { n = parseFloat(String(n) + '.' + f); next += 2; }
    else if (WORD_NUM[f] !== undefined && WORD_NUM[f] < 10) { n += WORD_NUM[f] / 10; next += 2; }
  }
  const frac = readFraction(tok, next);
  if (frac) { n += frac.add; next = frac.next; }
  return { n, next };
}
function voiceItems(text) {
  const tok = voiceTokens(text);
  const skip = new Set(['and', 'for', 'of', 'the', 'at', 'with', 'on', 'by', 'times', 'time', 'set', 'sets', 'hold', 'holds', 'about', 'around', 'roughly', 'just', 'x', 'to']);
  const units = new Set(['kg', 'sec', 'min', 'rep', 'round', 'lvl']);
  const out = [];
  for (let i = 0; i < tok.length;) {
    const got = readNumber(tok, i);
    if (got) {
      i = got.next;
      let unit = null;
      if (units.has(tok[i])) { unit = tok[i]; i++; }
      out.push({ n: got.n, unit });
      continue;
    }
    i++;
    if (skip.has(tok[i - 1]) || units.has(tok[i - 1])) continue;
  }
  return out;
}
function inferWeight(all, nSets, type) {
  if (!all.length) return null;
  // Seconds sit in the same range as a kettlebell, so a timed hold needs "kg" or one extra number.
  if (type === 'ws') {
    if (all.length === nSets + 1 || (!Number.isInteger(all[0].n) && all.length > 1)) return { weights: [all[0]], works: all.slice(1) };
    return null;
  }
  const workish = (it) => Number.isInteger(it.n) && it.n <= 30;
  const heavy = (it) => !Number.isInteger(it.n) || it.n >= 15;
  if (all.length >= 4 && all.length % 2 === 0 && all.length / 2 <= nSets) {
    const weights = [], works = [];
    let ok = true;
    for (let i = 0; i < all.length; i += 2) {
      if (!workish(all[i + 1]) || !heavy(all[i])) { ok = false; break; }
      weights.push(all[i]); works.push(all[i + 1]);
    }
    if (ok) return { weights, works };
  }
  if (all.length === nSets + 1) return { weights: [all[0]], works: all.slice(1) };
  if (all.length > 1 && all.length <= nSets) {
    const rest = all.slice(1), first = all[0];
    if (rest.every(workish) && heavy(first) && first.n > Math.max(...rest.map((it) => it.n))) return { weights: [first], works: rest };
  }
  return null;
}
function voiceSummary(type, sets) {
  const fake = sets.map((s) => ({ w: s.w ?? '', r: s.r ?? '' }));
  const withR = fake.filter((s) => filled(s.r));
  if (!withR.length) {
    const w = fake.find((s) => filled(s.w));
    return w ? (type === 'int' ? 'level ' + w.w : w.w + ' kg') + ' — say the reps or time too' : '';
  }
  if (type === 'r') return withR.map((s) => s.r).join('/');
  if (type === 's') return withR.map((s) => s.r + 's').join(' / ');
  if (type === 'min') return withR[0].r + ' min';
  if (type === 'int') return withR[0].r + ' rounds' + (filled(withR[0].w) ? ' @ level ' + withR[0].w : '');
  const suffix = type === 'ws' ? 's' : '';
  const sep = type === 'ws' ? ' / ' : '/';
  const ws = withR.map((s) => (filled(s.w) ? s.w : ''));
  if (ws.every((w) => w === ws[0])) return (ws[0] ? ws[0] + 'kg ' : '') + withR.map((s) => s.r + suffix).join(sep);
  return withR.map((s, i) => (ws[i] ? ws[i] + 'kg×' : '') + s.r + suffix).join(', ');
}
function parseVoice(text, type, nSets) {
  const items = voiceItems(text);
  if (!items.length) return { ok: false, error: 'No numbers in that. Try “' + (VOICE_HINT[type] || '30 kg 8 8 7') + '”.' };
  const fmt = (n) => fmtNum(n);
  let sets = [];
  if (type === 's' || type === 'r' || type === 'min') {
    const works = items.filter((it) => it.unit !== 'kg' && it.unit !== 'lvl');
    (works.length ? works : items).slice(0, nSets).forEach((it) => sets.push({ r: fmt(it.n) }));
  } else if (type === 'int') {
    const lvl = items.find((it) => it.unit === 'lvl');
    let rounds = items.find((it) => it.unit === 'round') || items.find((it) => it.unit !== 'lvl' && it.unit !== 'kg');
    if (!rounds) rounds = items[0];
    if (!lvl && items.length >= 2) {
      const other = items.find((it) => it !== rounds && it.unit !== 'round');
      sets = [{ r: fmt(rounds.n), w: other ? fmt(other.n) : '' }];
    } else sets = [{ r: fmt(rounds.n), w: lvl ? fmt(lvl.n) : '' }];
  } else {
    let weights = items.filter((it) => it.unit === 'kg');
    let works = items.filter((it) => it.unit !== 'kg' && it.unit !== 'lvl');
    if (!weights.length) {
      const inferred = inferWeight(items.filter((it) => it.unit !== 'lvl'), nSets, type);
      if (inferred) { weights = inferred.weights; works = inferred.works; }
    }
    if (weights.length > 1 && weights.length === works.length) {
      for (let i = 0; i < works.length && i < nSets; i++) sets.push({ w: fmt(weights[i].n), r: fmt(works[i].n) });
    } else if (weights.length && works.length) {
      const w = fmt(weights[0].n);
      works.slice(0, nSets).forEach((it) => sets.push({ w, r: fmt(it.n) }));
    } else if (weights.length) {
      sets.push({ w: fmt(weights[0].n), r: '' });
    } else {
      works.slice(0, nSets).forEach((it) => sets.push({ r: fmt(it.n) }));
    }
  }
  if (!sets.length) return { ok: false, error: 'No numbers in that. Try “' + (VOICE_HINT[type] || '30 kg 8 8 7') + '”.' };
  const summary = voiceSummary(type, sets);
  if (!summary) return { ok: false, error: 'Could not read that. Try “' + (VOICE_HINT[type] || '30 kg 8 8 7') + '”.' };
  return { ok: true, sets, summary };
}
function voiceFailMessage(reason) {
  const typed = ' Type it in the box — the iOS keyboard has its own mic.';
  if (reason === 'unavailable' || reason === 'service-not-allowed') {
    return (standaloneApp ? 'This home-screen app can’t use the mic directly.' : 'Voice recognition isn’t available in this browser.') + typed;
  }
  if (reason === 'not-allowed' || reason === 'audio-capture') return 'Microphone permission was blocked.' + typed;
  if (reason === 'network') return 'Speech recognition needs a connection.' + typed;
  if (reason === 'no-speech') return 'Didn’t hear anything. Try again, or type it.';
  return 'Voice didn’t start.' + typed;
}
function stopRec() {
  const rec = recCtrl; recCtrl = null;
  if (rec) { try { rec.onend = null; rec.onerror = null; rec.onresult = null; rec.stop(); } catch {} }
  document.querySelectorAll('.micbtn.on').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); b.textContent = '🎤'; });
}
function openVoiceBox(box, message) {
  box.hidden = false;
  const msg = $('.voice-msg', box);
  msg.hidden = !message;
  msg.textContent = message || '';
  const ta = $('[data-voice-text]', box);
  if (!message) ta.placeholder = ta.dataset.hint || '';
  refreshVoicePreview(box);
  return ta;
}
function refreshVoicePreview(box) {
  const ta = $('[data-voice-text]', box);
  const out = $('.voice-parsed', box);
  const apply = $('[data-voice-apply]', box);
  if (box.dataset.voiceKind === 'notes') {
    const text = ta.value.trim();
    const merged = [cur && cur.notes, text].filter((s) => filled(s)).join('\n');
    out.classList.toggle('bad', !text);
    out.textContent = text ? 'Notes will read: ' + merged : 'Say or type a note first.';
    apply.disabled = !text;
    return;
  }
  const parsed = parseVoice(ta.value, box.dataset.voiceType, +box.dataset.voiceSets || 1);
  out.classList.toggle('bad', !parsed.ok);
  out.textContent = parsed.ok ? 'Will log: ' + parsed.summary : parsed.error;
  apply.disabled = !parsed.ok;
  box._parsed = parsed;
}
function applyVoice(box) {
  if (box.dataset.voiceKind === 'notes') {
    const text = $('[data-voice-text]', box).value.trim();
    if (!text || !cur) return;
    cur.notes = [cur.notes, text].filter((s) => filled(s)).join('\n');
    const notes = $('#snotes'); if (notes) notes.value = cur.notes;
    saveDraft(cur.key, cur);
    box.hidden = true;
    toast('Note added');
    return;
  }
  const parsed = box._parsed;
  if (!parsed || !parsed.ok || !cur) return;
  const card = box.closest('[data-ex]');
  const en = cur.entries[card.dataset.ex];
  if (!en || !en.sets) return;
    parsed.sets.forEach((s, i) => {
    if (!en.sets[i]) return;
    if (filled(s.w)) en.sets[i].w = s.w;
    if (filled(s.r)) en.sets[i].r = s.r;
  });
  if (parsed.sets.some((s) => filled(s.r))) {
    for (let i = parsed.sets.length; i < en.sets.length; i++) en.sets[i].r = '';
  }
  const vMask = cur._prefill && cur._prefill[card.dataset.ex];
  en.sets.forEach((s, i) => {
    const wIn = card.querySelector(`input[data-set="${i}"][data-k="w"]`);
    const rIn = card.querySelector(`input[data-set="${i}"][data-k="r"]`);
    if (wIn) { wIn.value = s.w; wIn.classList.remove('prefill'); }
    if (rIn) { rIn.value = s.r; rIn.classList.remove('prefill'); }
    if (vMask && vMask[i]) { vMask[i].w = false; vMask[i].r = false; }
  });
  paintCard(card);
  saveDraft(cur.key, cur);
  box.hidden = true;
  const indexes = parsed.sets.map((_, i) => i).filter((i) => cur.entries[card.dataset.ex].sets[i]);
  if (!celebrateIndexes(card.dataset.ex, indexes)) toast('Logged — check the sets');
}
function listenInto(box, button) {
  stopRec();
  document.querySelectorAll('.voicebox').forEach((b) => { if (b !== box) b.hidden = true; });
  const SpeechRec = speechCtor();
  if (!SpeechRec) { openVoiceBox(box, voiceFailMessage('unavailable')).focus(); return; }
  let heard = false, failed = false;
  let rec;
  try { rec = new SpeechRec(); } catch { openVoiceBox(box, voiceFailMessage('unavailable')).focus(); return; }
  recCtrl = rec;
  rec.lang = 'en-ZA';
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  button.classList.add('on');
  button.setAttribute('aria-pressed', 'true');
  button.textContent = '●';
  const ta = openVoiceBox(box, '');
  rec.onresult = (e) => {
    let text = '';
    for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
    heard = true;
    ta.value = text.trim();
    refreshVoicePreview(box);
  };
  rec.onerror = (e) => {
    const code = (e && e.error) || 'error';
    if (code === 'aborted') return;
    failed = true;
    stopRec();
    openVoiceBox(box, voiceFailMessage(code)).focus();
  };
  rec.onend = () => {
    if (recCtrl === rec) recCtrl = null;
    button.classList.remove('on');
    button.setAttribute('aria-pressed', 'false');
    button.textContent = '🎤';
    if (!failed && !heard && !ta.value.trim()) openVoiceBox(box, voiceFailMessage('no-speech'));
  };
  try { rec.start(); } catch { stopRec(); openVoiceBox(box, voiceFailMessage('unavailable')).focus(); }
}

function field(type, i, which, val, ph, suggested) {
  const unit = which === 'w' ? (type === 'int' ? 'lvl' : 'kg') : (UNIT[type] || 'reps');
  const mode = which === 'w' ? 'decimal' : 'numeric';
  const cls = suggested && filled(val) ? ' class="prefill"' : '';
  return `<label class="field"><input${cls} inputmode="${mode}" data-set="${i}" data-k="${which}" value="${esc(val)}" placeholder="${esc(ph || '')}" aria-label="${unit} set ${i + 1}"><span>${unit}</span></label>`;
}

function exCard(ex, opts = {}) {
  const [type] = specOf(ex);
  const e = cur.entries[ex.name] || {};
  const last = type !== 'done' ? lastEntry(ex.name, cur.date) : null;
  const lastTxt = last ? entryText({ name: last.name || ex.name }, last.entry) : '';
  const lastSets = last ? (last.entry.sets || []).filter((s) => filled(s.r)) : [];
  const mask = (prefillMask && prefillMask[ex.name]) || [];
  const programmed = targetOf(ex);
  const tracked = trackable(programmed);
  const overall = tracked ? overallMark(e.sets, programmed) : null;
  const badge = overall === 'beat' ? '<span class="badge target beat">Above target</span>' : overall === 'hit' ? '<span class="badge target hit">On target</span>' : '';
  const pbStatus = entryPbStatus(ex.name);
  const pbBadge = pbStatus === 'new' ? '<span class="badge pb">New PB!</span>' : pbStatus === 'pb' ? '<span class="badge pb">PB</span>' : '';
  let body = '';
  if (type === 'done') {
    body = `<label class="check"><input type="checkbox" data-done ${e.done ? 'checked' : ''}> Done</label>`;
  } else {
    const rows = (e.sets || []).map((s, i) => {
      const ph = lastSets[i] ? lastSets[i].r : '';
      const mw = mask[i] && mask[i].w;
      const mr = mask[i] && mask[i].r;
      const mark = tracked ? markSpan(judgeSet(s, programmed)) : '';
      const rowCls = 'setrow' + (type === 'wr' || type === 'ws' || type === 'int' ? '' : ' one') + (tracked ? ' tracked' : '');
      if (type === 'wr' || type === 'ws' || type === 'int') {
        const rw = type === 'int' ? field(type, i, 'r', s.r, ph, mr) + field(type, i, 'w', s.w, '', mw) : field(type, i, 'w', s.w, '', mw) + field(type, i, 'r', s.r, ph, mr);
        return `<div class="${rowCls}" data-setrow="${i}"><div class="setno">${type === 'int' ? '' : i + 1}</div>${rw}${mark}</div>`;
      }
      return `<div class="${rowCls}" data-setrow="${i}"><div class="setno">${type === 'min' ? '' : i + 1}</div>${field(type, i, 'r', s.r, ph, mr)}${mark}</div>`;
    }).join('');
    body = `<div class="sets">${rows}</div>`;
  }
  const voice = type === 'done' ? '' : `<div class="voicebox" hidden data-voice-kind="sets" data-voice-type="${esc(type)}" data-voice-sets="${(e.sets || []).length}">
      <p class="voice-msg" hidden></p>
      <textarea data-voice-text data-hint="${esc(VOICE_HINT[type] || '')}" placeholder="${esc(VOICE_HINT[type] || '')}" aria-label="Say or type ${esc(ex.name)}"></textarea>
      <div class="voice-parsed" aria-live="polite"></div>
      <div class="row2"><button type="button" class="btn primary" data-voice-apply disabled>Use this</button><button type="button" class="btn ghost" data-voice-cancel>Cancel</button></div></div>`;
  const mic = type === 'done' ? '' : `<button type="button" class="micbtn" data-mic aria-pressed="false" aria-label="Log ${esc(ex.name)} by voice">🎤</button>`;
  const links = ex.links.map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener">▶ ${esc(l.title)}<small>${esc(l.site)}</small></a>`).join('');
  return `<div class="card ex ${type === 'done' && e.done ? 'done' : ''}" data-ex="${esc(ex.name)}">
    <div class="exhead"><div><h3>${esc(ex.name)}${badge}${pbBadge}</h3><div class="dose">${esc(ex.dose)}</div>
      <div class="targetline">${esc(targetLabel(ex))}</div>
      ${lastTxt ? `<div class="last">Last time: ${esc(lastTxt)} <span class="muted">(${esc(last.date)})</span></div>` : (type !== 'done' && !opts.noLast ? '<div class="last">Last time: –</div>' : '')}</div>
      <div class="exbtns">${mic}<button type="button" class="howbtn" data-how aria-expanded="false">How to ▾</button></div></div>
    ${body}
    ${voice}
    <div class="how"><ul>${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      ${ex.knee ? `<div class="knee">🦵 <b>Knee:</b> ${esc(ex.knee)}</div>` : ''}
      <div class="avoid">✕ <b>Avoid:</b> ${esc(ex.mistake)}</div>
      ${links ? `<div class="links">${links}</div>` : ''}</div></div>`;
}

function renderSession(key) {
  const def = SESSIONS[key];
  cur = newDraft(key);
  const tk = todayKey(), dow = todayDow();
  const weekHit = WEEK.find((w) => w[1] === key);
  const selDay = key === tk ? dow : (weekHit ? weekHit[0] : '');
  const week = WEEK.map(([d, k]) => `<a href="#/s/${k}" class="${d === dow ? 'today' : ''} ${d === selDay ? 'sel' : ''}"><b>${d}</b>${k === 'M' ? 'Mob' : SESSIONS[k].short}</a>`).join('');
  const pick = Object.entries(SESSIONS).map(([k, s]) => `<a href="#/s/${k}" class="${k === key ? 'sel' : ''}">${esc(s.short)}${k === tk ? ' • today' : ''}</a>`).join('');
  $('#title').textContent = key === tk ? 'Today' : 'Session';
  $('#subtitle').textContent = prettyDate(todayISO());
  $('#app').innerHTML = `
    <div class="week">${week}</div>
    ${targetWeekBanner()}
    <div class="pickers">${pick}</div>
    ${def.gym || def.kneeBanner ? `<div class="banner"><b>Knee:</b> physio review pending. Light, controlled squats and reverse lunges only. No swings, cleans, jumping, pivoting or heavy/deep leg work.</div>` : ''}
    ${prefillMask ? '<p class="prefill-note">Sets are prefilled from the programme target, or your last session. Edit any that differed — they are saved as shown. Dashed boxes are still suggestions.</p>' : ''}
    <div class="sesshead"><h2>${esc(def.title)}</h2><input type="date" class="datein" id="sdate" value="${esc(cur.date)}" aria-label="Session date"></div>
    ${def.gym ? `<details class="card group" ${hasAnyWarmup() ? '' : 'open'}><summary>🔥 Warm-up · about 10 min</summary>${sessionWarmup(def).map((ex) => exCard(ex)).join('')}</details>` : ''}
    ${key === 'P' ? '<h2>Paddle conditioning</h2><div class="card muted small">Pick one, or rotate through them. No arm bike, and no rower until the physio clears the right knee.</div>' + EX.intervals.map((ex) => exCard(ex)).join('') + '<h2>Mobility routine · ~10 min</h2>' + EX.mobility.map((ex) => exCard(ex)).join('')
      : key === 'M' ? '<div class="card muted small">Weekend: do the mobility routine and/or a yoga session, or take a full rest day.</div><h2>Mobility routine · ~10 min</h2>' + EX.mobility.map((ex) => exCard(ex)).join('') + '<h2>Yoga</h2>' + exCard(YOGA)
      : def.items.map((ex) => exCard(ex)).join('')}
    <div class="card"><h3>Knee today</h3>
      <div class="seg"><button data-knee="ok" class="${cur.knee === 'ok' ? 'on' : ''}">👍 OK</button><button data-knee="sore" class="${cur.knee === 'sore' ? 'on' : ''}">⚠ Sore</button></div>
      <div class="noteshead"><h3>Notes</h3><button type="button" class="micbtn" data-mic-notes aria-pressed="false" aria-label="Dictate notes">🎤</button></div>
      <textarea id="snotes" placeholder="How did it feel? Anything to flag?">${esc(cur.notes)}</textarea>
      <div class="voicebox" hidden data-voice-kind="notes" id="notes-voice">
        <p class="voice-msg" hidden></p>
        <textarea data-voice-text placeholder="How the session felt" aria-label="Say or type a note"></textarea>
        <div class="voice-parsed" aria-live="polite"></div>
        <div class="row2"><button type="button" class="btn primary" data-voice-apply disabled>Use this</button><button type="button" class="btn ghost" data-voice-cancel>Cancel</button></div>
      </div></div>
    <button class="btn primary" id="save">Save session</button>
    <button class="btn ghost" id="send">Send to coach</button>
    <p class="muted small" style="text-align:center">Inputs auto-save as a draft on this phone until you press Save.</p>`;
  snapshotSets();
  function hasAnyWarmup() { return sessionWarmup(def).some((ex) => cur.entries[ex.name]?.done); }
}

function onSessionInput(e) {
  if (!cur) return;
  const t = e.target;
  if (t.matches && t.matches('[data-voice-text]')) { const box = t.closest('.voicebox'); if (box) refreshVoicePreview(box); return; }
  if (t.id === 'snotes') cur.notes = t.value;
  else if (t.id === 'sdate') cur.date = t.value || todayISO();
  else {
    const card = t.closest('[data-ex]'); if (!card) return;
    const en = cur.entries[card.dataset.ex];
    if (t.hasAttribute('data-done')) { en.done = t.checked; card.classList.toggle('done', t.checked); }
    else if (t.dataset.set !== undefined) {
      const i = +t.dataset.set, k = t.dataset.k;
      en.sets[i][k] = t.value.trim();
      t.classList.remove('prefill');
      const row = cur._prefill && cur._prefill[card.dataset.ex] && cur._prefill[card.dataset.ex][i];
      if (row) row[k] = false;
      paintCard(card);
      if (e.type === 'change') celebrateIndexes(card.dataset.ex, [i]);
    }
  }
  saveDraft(cur.key, cur);
}
function exerciseOnCard(card) {
  if (!cur) return null;
  const def = SESSIONS[cur.key];
  return sessionWarmup(def).concat(def.items).find((ex) => ex.name === card.dataset.ex) || null;
}
function paintCard(card) {
  const ex = exerciseOnCard(card);
  if (!ex) return;
  const t = targetOf(ex);
  const sets = (cur.entries[ex.name] && cur.entries[ex.name].sets) || [];
  if (!trackable(t)) { paintPbBadge(card, ex); return; }
  card.querySelectorAll('[data-setrow]').forEach((row) => {
    const kind = judgeSet(sets[+row.dataset.setrow], t);
    const m = row.querySelector('.mark');
    if (!m) return;
    m.className = 'mark' + (kind ? ' ' + kind : '');
    m.textContent = kind ? MARK_GLYPH[kind] : '';
    if (kind) m.setAttribute('aria-label', MARK_LABEL[kind]); else m.removeAttribute('aria-label');
  });
  const overall = overallMark(sets, t);
  const h3 = card.querySelector('h3');
  let badge = h3.querySelector('.badge.target');
  if (!badge && overall) {
    badge = document.createElement('span');
    badge.className = 'badge target';
    const pb = h3.querySelector('.badge.pb');
    if (pb) h3.insertBefore(badge, pb); else h3.appendChild(badge);
  }
  if (badge) {
    badge.className = 'badge target' + (overall ? ' ' + overall : '');
    badge.textContent = overall === 'beat' ? 'Above target' : overall === 'hit' ? 'On target' : '';
    badge.hidden = !overall;
  }
  paintPbBadge(card, ex);
}

function saveSession() {
  const s = JSON.parse(JSON.stringify(cur));
  delete s._day;
  delete s._prefill;
  delete s._targetRev;
  const any = Object.values(s.entries).some(hasData);
  if (!any && !filled(s.notes)) { toast('Log at least one set first'); return null; }
  const all = load();
  const i = all.findIndex((x) => x.key === s.key && x.date === s.date);
  s.id = i >= 0 ? all[i].id : `${s.key}-${s.date}-${Date.now().toString(36)}`;
  s.savedAt = new Date().toISOString();
  if (i >= 0) all[i] = s; else all.push(s);
  store(all); clearDraft(s.key);
  toast(i >= 0 ? 'Session updated ✓' : 'Session saved ✓');
  return s;
}

// ---------- personal bests ----------
// A set is a PB when it is heavier than anything logged before for that exercise,
// or more reps (or seconds) at the same weight. Bodyweight work, including strict
// pull-ups, is a PB when the reps go up. Doubled totals on single-arm and
// alternating moves are halved before the comparison, same rule as the hit markers.
const FEATURED_LIFTS = [
  'Flat barbell bench press',
  'Single-arm incline dumbbell press',
  'Chest-supported row',
  'Lat pulldown or assisted pull-up',
  'Single-arm kettlebell row',
  'Paused flat dumbbell press',
  'Seated cable row',
  'Strict pull-up',
];
function canonicalExName(name) {
  for (const [neu, alts] of Object.entries(ALIAS)) if (alts.includes(name)) return neu;
  return name;
}
function metricOf(name) {
  if (name === 'Strict pull-up') return 'work'; // bodyweight: chart and compare reps
  const [type] = specOf({ name });
  if (type === 'wr' || type === 'ws') return 'weight';
  if (type === 'r' || type === 's' || type === 'min' || type === 'int') return 'work';
  return null;
}
function targetForLogged(exName, sessionKey) {
  const all = window.TARGETS || {};
  const map = { A: ['dayA'], B: ['dayB'], C: ['dayC'], T: ['travelKB'], P: ['intervals', 'mobility'], M: ['mobility'] };
  const groups = map[sessionKey] || Object.keys(all);
  for (const g of groups) if (all[g] && all[g][exName]) return all[g][exName];
  for (const g of Object.keys(all)) if (all[g] && all[g][exName]) return all[g][exName];
  return null;
}
function normalizeWork(exName, sessionKey, raw) {
  const n = num(raw);
  if (n == null) return null;
  const t = targetForLogged(exName, sessionKey);
  const goal = t && (t.reps ?? t.seconds ?? t.rounds ?? t.minutes);
  if (t && t.each && goal > 0) return comparableWork(n, goal, t.each);
  return n;
}
function beatsRecord(candidate, record, metric) {
  if (!candidate) return false;
  if (!record) return true;
  if (metric === 'weight') {
    const cw = candidate.weight || 0, rw = record.weight || 0;
    if (cw > rw + 1e-6) return true;
    if (Math.abs(cw - rw) <= 1e-6 && candidate.work > record.work + 1e-6) return true;
    return false;
  }
  return candidate.work > record.work + 1e-6;
}
function tiesRecord(candidate, record, metric) {
  if (!candidate || !record) return false;
  if (metric === 'weight') {
    return Math.abs((candidate.weight || 0) - (record.weight || 0)) <= 1e-6 && Math.abs(candidate.work - record.work) <= 1e-6;
  }
  return Math.abs(candidate.work - record.work) <= 1e-6;
}
function setAsTop(exName, sessionKey, set, metric) {
  if (!set || !filled(set.r)) return null;
  const work = normalizeWork(exName, sessionKey, set.r);
  if (work == null) return null;
  const w = filled(set.w) ? num(set.w) : null;
  if (metric === 'weight' && !(w > 0)) return null;
  return { weight: w, work, rawW: set.w, rawR: set.r };
}
function topSet(exName, sessionKey, entry, metric) {
  let best = null;
  for (const set of (entry && entry.sets) || []) {
    const top = setAsTop(exName, sessionKey, set, metric);
    if (top && beatsRecord(top, best, metric)) best = top;
  }
  return best;
}
function sessionRows(sessions) {
  const rows = (sessions || load()).slice();
  rows.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.savedAt || '').localeCompare(String(b.savedAt || '')));
  return rows;
}
function historyBest(exName, exclude, metric, sessions) {
  let best = null;
  for (const s of sessionRows(sessions)) {
    if (!s || !s.entries) continue;
    if (exclude && s.key === exclude.key && s.date === exclude.date) continue;
    const e = loggedEntry(s.entries, exName);
    if (!e) continue;
    const top = topSet(exName, s.key, e, metric);
    if (top && beatsRecord(top, best, metric)) best = top;
  }
  return best;
}
function liftSeries(exName, metric, sessions) {
  const points = [];
  let record = null;
  for (const s of sessionRows(sessions)) {
    if (!s || !s.entries || !metric) continue;
    const e = loggedEntry(s.entries, exName);
    if (!e) continue;
    const top = topSet(exName, s.key, e, metric);
    if (!top) continue;
    const y = metric === 'weight' ? top.weight : top.work;
    if (y == null || !isFinite(y)) continue;
    const opening = !record;
    const pb = beatsRecord(top, record, metric);
    if (pb) record = top;
    points.push({ date: s.date, y, top, pb, opening, id: s.id, key: s.key });
  }
  return points;
}
function setCommitted(exName, set, i) {
  if (!set || !filled(set.r)) return false;
  const row = prefillMask && prefillMask[exName] && prefillMask[exName][i];
  if (!row) return true;
  const weightSuggested = filled(set.w) && !!row.w;
  if (row.r && (!filled(set.w) || weightSuggested)) return false;
  return true;
}
function entryPbStatus(exName) {
  if (!cur || !cur.entries || !cur.entries[exName]) return null;
  const metric = metricOf(exName);
  if (!metric) return null;
  const hist = historyBest(exName, { key: cur.key, date: cur.date }, metric);
  let status = null;
  (cur.entries[exName].sets || []).forEach((set, i) => {
    if (!setCommitted(exName, set, i)) return;
    const top = setAsTop(exName, cur.key, set, metric);
    if (!top) return;
    if (beatsRecord(top, hist, metric)) status = 'new';
    else if (status !== 'new' && tiesRecord(top, hist, metric)) status = 'pb';
  });
  return status;
}
function paintPbBadge(card, ex) {
  const h3 = card.querySelector('h3');
  if (!h3) return;
  const status = entryPbStatus(ex.name);
  const text = status === 'new' ? 'New PB!' : status === 'pb' ? 'PB' : '';
  let badge = h3.querySelector('.badge.pb');
  if (!text) { if (badge) badge.remove(); return; }
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'badge pb';
    h3.appendChild(badge);
  }
  if (badge.textContent !== text) badge.textContent = text;
}
function setStatus(exName, set, i) {
  const committed = setCommitted(exName, set, i);
  if (!committed || !cur) return { kind: null, pb: false, committed: false };
  const ex = exerciseByName(exName);
  const t = ex && targetOf(ex);
  const kind = t ? judgeSet(set, t) : null;
  const metric = metricOf(exName);
  const top = metric ? setAsTop(exName, cur.key, set, metric) : null;
  const hist = metric ? historyBest(exName, { key: cur.key, date: cur.date }, metric) : null;
  return { kind, pb: !!(top && beatsRecord(top, hist, metric)), committed: true };
}
function exerciseByName(name) {
  if (!cur) return null;
  const def = SESSIONS[cur.key];
  return sessionWarmup(def).concat(def.items).find((ex) => ex.name === name) || null;
}
function snapshotSets() {
  setSnap = {};
  if (!cur) return;
  for (const [name, en] of Object.entries(cur.entries || {})) {
    (en.sets || []).forEach((set, i) => { setSnap[name + '\n' + i] = setStatus(name, set, i); });
  }
}
function formatWork(exName, sessionKey, raw, type) {
  const n = num(raw);
  const norm = normalizeWork(exName, sessionKey, raw);
  const halved = n != null && norm != null && n - norm > 1e-6;
  const base = n == null ? String(raw ?? '') : fmtNum(n);
  if (type === 'min') return base + ' min';
  if (type === 's' || type === 'ws') return halved ? base + ' (' + fmtNum(norm) + 's each)' : base + 's';
  if (type === 'int') return base + ' rounds';
  return halved ? base + ' (' + fmtNum(norm) + ' each)' : base;
}
function formatTop(exName, sessionKey, top, metric) {
  if (!top) return '';
  const [type] = specOf({ name: exName });
  const work = formatWork(exName, sessionKey, top.rawR, type);
  if (metric === 'weight') return fmtNum(top.weight) + ' kg × ' + work;
  if (type === 's' || type === 'ws' || type === 'min' || type === 'int') return work;
  return work + ' reps';
}
function celebrateIndexes(exName, indexes) {
  if (!cur || !cur.entries[exName]) return false;
  let best = null, pbText = '';
  indexes.forEach((i) => {
    const set = cur.entries[exName].sets[i];
    if (!set) return;
    const key = exName + '\n' + i;
    const prev = setSnap[key] || { kind: null, pb: false };
    const next = setStatus(exName, set, i);
    setSnap[key] = next;
    if (!next.committed) return;
    if (next.pb && !prev.pb) { best = 'pb'; pbText = formatTop(exName, cur.key, setAsTop(exName, cur.key, set, metricOf(exName)), metricOf(exName)); }
    else if (best !== 'pb' && next.kind === 'beat' && prev.kind !== 'beat') best = 'beat';
    else if (!best && next.kind === 'hit' && prev.kind !== 'hit' && prev.kind !== 'beat') best = 'hit';
  });
  if (best === 'pb') { confetti(); toast('New PB! ' + (specOf({ name: exName })[2]) + ' ' + pbText); return true; }
  if (best === 'beat') { confetti(); toast('Above target'); return true; }
  if (best === 'hit') { toast('On target'); return true; }
  return false;
}
function confetti() {
  const root = $('#confetti');
  if (!root) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.replaceChildren();
  const colors = ['#2dd4bf', '#34d399', '#f59e0b', '#fbbf24', '#f87171', '#e8eef4'];
  for (let i = 0; i < 42; i++) {
    const el = document.createElement('i');
    el.style.left = (4 + Math.random() * 92) + 'vw';
    el.style.top = (2 + Math.random() * 32) + 'vh';
    el.style.background = colors[i % colors.length];
    el.style.animationDelay = (Math.random() * 0.08) + 's';
    el.style.setProperty('--dx', ((Math.random() - 0.5) * 90) + 'px');
    el.style.width = (7 + Math.random() * 7) + 'px';
    el.style.height = (9 + Math.random() * 8) + 'px';
    el.style.borderRadius = Math.random() > 0.5 ? '2px' : '50%';
    root.appendChild(el);
  }
  clearTimeout(confetti.h);
  confetti.h = setTimeout(() => { root.replaceChildren(); }, 2200);
}

// ---------- progress ----------
// Rule streak: calendar days since the last time two days in a row had no session.
// A single miss does not reset it. Today with nothing saved is not a miss yet.
const WEEK_PLAN = [
  { dow: 'Mon', key: 'A', label: 'Day A' },
  { dow: 'Tue', key: 'P', label: 'Paddle' },
  { dow: 'Wed', key: 'B', label: 'Day B' },
  { dow: 'Thu', key: 'P', label: 'Paddle' },
  { dow: 'Fri', key: 'C', label: 'Day C' },
  { dow: 'Sat', key: null, label: 'Rest' },
  { dow: 'Sun', key: 'M', label: 'Mob' },
];
function addDaysISO(iso, n) {
  const [y, m, d] = String(iso).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
}
function diffDays(a, b) {
  const pa = String(a).split('-').map(Number), pb = String(b).split('-').map(Number);
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
}
function dowMonIndex(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}
function shortDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-ZA', { timeZone: 'UTC', day: 'numeric', month: 'short' });
}
function trainedDates(sessions, today) {
  const set = new Set();
  for (const s of sessions || []) if (s && s.date && (!today || s.date <= today)) set.add(s.date);
  return set;
}
function longestRun(trained, today) {
  const dates = [...trained].filter((d) => d <= today).sort();
  if (!dates.length) return 0;
  let best = 0, run = 0, guard = 0;
  for (let d = dates[0]; d <= today && guard < 8000; d = addDaysISO(d, 1), guard++) {
    if (trained.has(d)) { run += 1; if (run > best) best = run; }
    else run = 0;
  }
  return best;
}
function ruleStreak(sessions, today) {
  const trained = trainedDates(sessions, today);
  const dates = [...trained].sort();
  const bestRun = longestRun(trained, today);
  if (!dates.length) return { days: 0, bestRun: 0, atRisk: false, broken: false, empty: true };
  const first = dates[0];
  const yesterday = addDaysISO(today, -1);
  let lastBreakEnd = null, prevMiss = false, guard = 0;
  for (let d = first; d <= yesterday && guard < 8000; d = addDaysISO(d, 1), guard++) {
    const miss = !trained.has(d);
    if (miss && prevMiss) lastBreakEnd = d;
    prevMiss = miss;
  }
  const loggedToday = trained.has(today);
  let days = diffDays(first, today) + 1;
  let broken = false;
  if (lastBreakEnd) {
    const start = addDaysISO(lastBreakEnd, 1);
    if (start > today || (start === today && !loggedToday)) { days = 0; broken = true; }
    else days = diffDays(start, today) + 1;
  }
  const yesterdayMiss = yesterday >= first && !trained.has(yesterday);
  const atRisk = !loggedToday && yesterdayMiss && !broken && days > 0;
  return { days, bestRun, atRisk, broken, empty: false };
}
function weekTracker(sessions, today) {
  const mon = addDaysISO(today, -dowMonIndex(today));
  const byDate = new Map();
  for (const s of sessions || []) {
    if (!s || !s.date) continue;
    if (!byDate.has(s.date)) byDate.set(s.date, []);
    byDate.get(s.date).push(s);
  }
  let done = 0;
  const planned = WEEK_PLAN.filter((p) => p.key).length;
  const days = WEEK_PLAN.map((p, i) => {
    const date = addDaysISO(mon, i);
    const list = byDate.get(date) || [];
    const trained = list.length > 0;
    const plannedDone = !!(p.key && list.some((s) => s.key === p.key));
    if (plannedDone) done += 1;
    return { ...p, date, trained, plannedDone, future: date > today, isToday: date === today };
  });
  return { days, done, planned };
}
function chartLifts(sessions) {
  const found = new Set(FEATURED_LIFTS);
  for (const s of sessions || load()) {
    for (const name of Object.keys((s && s.entries) || {})) {
      const canon = canonicalExName(name);
      if (metricOf(canon) !== 'weight') continue;
      const entry = s.entries[name];
      if ((entry.sets || []).some((st) => filled(st.r) && filled(st.w) && num(st.w) > 0)) found.add(canon);
    }
  }
  const extras = [...found].filter((n) => !FEATURED_LIFTS.includes(n));
  extras.sort((a, b) => specOf({ name: a })[2].localeCompare(specOf({ name: b })[2]));
  return FEATURED_LIFTS.concat(extras);
}
function trackedNames(sessions) {
  const names = new Set(FEATURED_LIFTS);
  for (const s of sessions || load()) {
    for (const name of Object.keys((s && s.entries) || {})) {
      const canon = canonicalExName(name);
      if (metricOf(canon)) names.add(canon);
    }
  }
  return [...names];
}
function recentPbs(sessions, limit) {
  const events = [];
  let ord = 0;
  for (const name of trackedNames(sessions)) {
    const metric = metricOf(name);
    for (const p of liftSeries(name, metric, sessions)) {
      if (!p.pb) continue;
      events.push({ name, date: p.date, top: p.top, metric, key: p.key, opening: p.opening, ord: ord++ });
    }
  }
  events.sort((a, b) => b.date.localeCompare(a.date) || b.ord - a.ord);
  return events.slice(0, limit || 8);
}
function chartSvg(points, focus, unit) {
  const W = 360, H = 208, L = 48, R = 14, T = 16, B = 28;
  const iw = W - L - R, ih = H - T - B;
  const ys = points.map((p) => p.y);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
  else { const pad = (hi - lo) * 0.22; lo -= pad; hi += pad; }
  const xOf = (i) => points.length === 1 ? L + iw / 2 : L + (iw * i) / (points.length - 1);
  const yOf = (v) => T + ih * (1 - (v - lo) / (hi - lo));
  const xy = points.map((p, i) => [xOf(i), yOf(p.y)]);
  const line = points.length > 1 ? `<path d="${xy.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : '';
  const dataLo = Math.min(...ys), dataHi = Math.max(...ys);
  const ticks = dataHi - dataLo > 1e-6 ? [dataLo, dataHi] : [dataLo];
  const grid = ticks.map((v) => {
    const y = yOf(v);
    return `<line x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`
      + `<text x="${L - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${esc(fmtNum(Math.round(v * 100) / 100))}</text>`;
  }).join('');
  const marks = points.length === 1 ? [0] : [0, points.length - 1];
  if (points.length >= 5) marks.splice(1, 0, Math.floor((points.length - 1) / 2));
  const xlab = marks.map((i) => {
    const anchor = points.length === 1 ? 'middle' : i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle';
    return `<text x="${xy[i][0].toFixed(1)}" y="${H - 6}" text-anchor="${anchor}">${esc(shortDate(points[i].date))}</text>`;
  }).join('');
  const dots = points.map((p, i) => {
    const [x, y] = xy[i];
    const label = shortDate(p.date) + ', ' + fmtNum(p.y) + ' ' + unit + (p.pb ? ', personal best' : '');
    return `<g data-pt="${i}" class="${p.pb ? 'pb' : ''} ${i === focus ? 'sel' : ''}" tabindex="0" role="button" aria-label="${esc(label)}">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="transparent"/>
      <circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === focus ? 6 : 4.5}" fill="${p.pb ? 'var(--warn)' : 'var(--accent)'}" ${i === focus ? 'stroke="var(--text)" stroke-width="2"' : ''}/>
      ${p.pb ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="none" stroke="var(--warn)" stroke-width="2"/>` : ''}
    </g>`;
  }).join('');
  return `<svg class="lift-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Top set over time, ${esc(unit)}. Personal bests are ringed.">${grid}${line}${dots}${xlab}</svg>`;
}
function chosenLift(lifts, sessions) {
  if (!liftPick) { try { liftPick = localStorage.getItem('dt.lift') || ''; } catch {} }
  if (!lifts.includes(liftPick)) liftPick = lifts.find((n) => liftSeries(n, metricOf(n), sessions).length) || lifts[0] || '';
  return liftPick;
}
function renderProgress() {
  $('#title').textContent = 'Progress';
  $('#subtitle').textContent = prettyDate(todayISO());
  const today = todayISO();
  const sessions = load();
  const streak = ruleStreak(sessions, today);
  const week = weekTracker(sessions, today);
  const lifts = chartLifts(sessions);
  const pick = chosenLift(lifts, sessions);
  const metric = pick ? metricOf(pick) : null;
  const series = pick ? liftSeries(pick, metric, sessions) : [];
  if (liftFocus < 0 || liftFocus >= series.length) liftFocus = series.length - 1;
  const focus = series[liftFocus] || null;
  const bestPoint = series.reduce((b, p) => (p.pb ? p : b), null);
  const unit = metric === 'weight' ? 'kg' : 'reps';
  const options = lifts.map((n) => {
    const label = specOf({ name: n })[2] + (n === 'Strict pull-up' ? ' · reps' : '');
    return `<option value="${esc(n)}"${n === pick ? ' selected' : ''}>${esc(label)}</option>`;
  }).join('');
  const days = week.days.map((d) => {
    let mark = 'later', glyph = '';
    if (d.trained) { mark = 'on'; glyph = '✓'; }
    else if (d.isToday) mark = 'due';
    else if (!d.key) mark = 'rest';
    else if (!d.future) { mark = 'miss'; glyph = '–'; }
    const al = d.dow + (d.trained ? ', trained' : d.isToday ? ', not logged yet' : d.key && !d.future ? ', not trained' : '');
    return `<div class="wday${d.isToday ? ' today' : ''}"><span class="wdow">${d.dow}</span><span class="wmark ${mark}" role="img" aria-label="${esc(al)}">${glyph}</span><span class="wlab">${esc(d.label)}</span></div>`;
  }).join('');
  let sub = 'Log a session and the streak starts.';
  if (!streak.empty && streak.broken) sub = 'Missed two days in a row. Log a session today to start again.';
  else if (!streak.empty) sub = 'Since the last two missed days in a row.';
  const risk = streak.atRisk ? '<span class="pill risk">At risk</span>' : '';
  const riskNote = streak.atRisk ? '<div class="banner">At risk. Yesterday was a miss and nothing is logged today.</div>' : '';
  const focusVal = focus ? (metric === 'weight' ? fmtNum(focus.y) + ' kg' : fmtNum(focus.y) + ' reps') : '';
  const focusMeta = focus ? `${esc(prettyDate(focus.date))} · ${esc(formatTop(pick, focus.key, focus.top, metric))}${focus.pb ? ' · PB' : ''}` : '';
  const bestMeta = bestPoint ? `Best ${esc(formatTop(pick, bestPoint.key, bestPoint.top, metric))} · ${esc(shortDate(bestPoint.date))}` : '';
  const chart = series.length ? `${chartSvg(series, liftFocus, unit)}
      <div class="legend small muted"><span><i class="swatch"></i>Top set</span><span><i class="swatch pb"></i>Personal best</span></div>` : '<p class="muted">No sets logged for this lift yet.</p>';
  const pbs = recentPbs(sessions, 8);
  const pbList = pbs.length ? `<ul class="pblist" id="pb-list">${pbs.map((e) => `<li><div><b>${esc(specOf({ name: e.name })[2])}</b><div class="muted small">${esc(prettyDate(e.date))}</div></div><div class="pbval">${esc(formatTop(e.name, e.key, e.top, e.metric))}</div></li>`).join('')}</ul>` : '<p class="muted">When a set beats a previous best, it shows up here.</p>';
  $('#app').innerHTML = `
    ${targetWeekBanner()}
    <section class="card streak${streak.atRisk ? ' atrisk' : ''}">
      <h2>Rule streak ${risk}</h2>
      <p class="streak-num" id="streak-days">${streak.days}<span>${streak.days === 1 ? 'day' : 'days'}</span></p>
      <p class="streak-sub">${esc(sub)}</p>
      <p class="best-run" id="best-run">Best run <b>${streak.bestRun}</b> ${streak.bestRun === 1 ? 'day' : 'days'} trained in a row</p>
      ${riskNote}
    </section>
    <div class="sectionhead"><h2>This week</h2></div>
    <div class="wtrack" id="week-track">${days}</div>
    <p class="sesscount" id="week-count"><b>${week.done} of ${week.planned}</b> sessions</p>
    <p class="muted small weeknote">Mon Day A, Tue paddle, Wed Day B, Thu paddle, Fri Day C, Sun mobility. A tick is any session logged that day. Saturday is rest.</p>
    <h2>Lifts</h2>
    <label class="liftlabel" for="lift">Top set over time</label>
    <select class="liftpick" id="lift">${options}</select>
    <div class="card liftcard">
      ${focus ? `<div class="lift-val" id="lift-val">${esc(focusVal)}</div><div class="small muted" id="lift-meta">${focusMeta}</div><div class="small muted">${bestMeta}</div>` : ''}
      ${chart}
    </div>
    <h2>Recent PBs</h2>
    <div class="card">${pbList}</div>`;
}

// ---------- history ----------
function metricFor(ex, e) {
  const [type] = specOf(ex);
  const sets = (e.sets || []).filter((s) => filled(s.r));
  if (!sets.length) return null;
  if (type === 'wr' || type === 'ws') {
    const ws = sets.map((s) => num(s.w)).filter((v) => v !== null && v > 0);
    if (ws.length) return { v: Math.max(...ws), u: 'kg' };
  }
  const rs = sets.map((s) => num(s.r)).filter((v) => v !== null);
  if (!rs.length) return null;
  return { v: Math.max(...rs), u: { s: 's', ws: 's', int: 'rounds', min: 'min' }[type] || 'reps' };
}
function spark(points) {
  const W = 150, H = 44, P = 5;
  const vs = points.map((p) => p.v), min = Math.min(...vs), max = Math.max(...vs), span = max - min || 1;
  const xy = points.map((p, i) => [P + (points.length === 1 ? (W - 2 * P) / 2 : (i * (W - 2 * P)) / (points.length - 1)), H - P - ((p.v - min) / span) * (H - 2 * P) * (max === min ? 0 : 1) - (max === min ? (H - 2 * P) / 2 : 0)]);
  const d = xy.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="trend"><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${xy.map((q) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.5" fill="var(--accent)"/>`).join('')}</svg>`;
}
function renderHistory() {
  $('#title').textContent = 'History'; $('#subtitle').textContent = '';
  const ss = sorted();
  if (!ss.length) { $('#app').innerHTML = '<div class="card muted">No sessions saved yet. Log a session on the Train tab and press Save.</div>'; return; }
  const list = ss.map((s) => `<details class="card hist" data-id="${esc(s.id)}"><summary><div><b>${esc(prettyDate(s.date))}</b><br><span class="muted small">${esc(SESSIONS[s.key].title)}</span></div>
      <span class="pill ${s.knee === 'sore' ? 'sore' : s.knee === 'ok' ? 'ok' : ''}">Knee: ${esc(s.knee || '?')}</span></summary>
      <pre>${esc(sessionText(s))}</pre>
      <div class="row2"><button class="btn ghost" data-share="${esc(s.id)}">Send to coach</button><button class="btn danger" data-del="${esc(s.id)}">Delete</button></div></details>`).join('');
  // progress per exercise, oldest → newest
  const asc = [...ss].reverse();
  const retired = [
    { name: 'Incline dumbbell press' }, { name: 'Low-to-high cable fly' }, { name: 'Arm-bike paddle intervals' },
    { name: 'Prone cobra hold' }, { name: 'Superman hold' }, { name: 'Overhead KB hold' },
  ];
  const seen = new Set();
  const exs = [EX.dayA, EX.dayB, EX.dayC, EX.travelKB, EX.intervals, [EX.mobility.find((e) => e.name === 'Dead hang')], [YOGA], retired].flat().filter((ex) => {
    if (!ex || seen.has(ex.name)) return false;
    seen.add(ex.name);
    return true;
  });
  const charts = exs.map((ex) => {
    const pts = asc.map((s) => {
      const e = loggedEntry(s.entries, ex.name);
      return e && metricFor(ex, e) ? { d: s.date, ...metricFor(ex, e) } : null;
    }).filter(Boolean);
    if (!pts.length) return '';
    const best = Math.max(...pts.map((p) => p.v)), lastP = pts[pts.length - 1];
    const label = (specOf(ex)[0] === 'wr' || specOf(ex)[0] === 'ws') && lastP.u === 'kg' ? 'Top weight' : 'Best set';
    return `<div class="card chart"><div><h3>${esc(specOf(ex)[2])}</h3><div class="small muted">${label}: <span class="val">${fmtNum(lastP.v)} ${lastP.u}</span> · best ${fmtNum(best)} ${lastP.u}<br>${pts.length} session${pts.length > 1 ? 's' : ''} · since ${esc(pts[0].d)}</div></div>${spark(pts)}</div>`;
  }).join('');
  $('#app').innerHTML = `<h2>Trends</h2>${charts || '<div class="card muted">Charts appear once you log sets.</div>'}<h2>Sessions</h2>${list}`;
}

// ---------- backup ----------
function renderData() {
  $('#title').textContent = 'Backup'; $('#subtitle').textContent = '';
  const n = load().length;
  $('#app').innerHTML = `<div class="card"><h3>Your data</h3><p class="muted">${n} saved session${n === 1 ? '' : 's'}, stored only on this phone (in this browser). Export a backup now and then, especially before clearing Safari data or switching phones.</p>
    <button class="btn primary" id="export">Export JSON backup</button>
    <label class="btn ghost" style="display:flex;align-items:center;justify-content:center">Import JSON backup<input type="file" id="import" accept="application/json,.json" hidden></label>
    <p class="muted small">Import merges with what's already here (same session and date is replaced by the backup copy).</p></div>
    <div class="card small muted">Douglas Training v1 · works offline once loaded. Add to Home Screen: Safari → Share → Add to Home Screen.</div>`;
}
async function exportData() {
  const payload = { app: 'douglas-training', version: 1, exportedAt: new Date().toISOString(), sessions: load() };
  const text = JSON.stringify(payload, null, 2);
  const name = `training-backup-${todayISO()}.json`;
  try {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('Backup downloaded');
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result); const inc = Array.isArray(data) ? data : data.sessions;
      if (!Array.isArray(inc)) throw new Error('bad');
      const all = load(); let added = 0;
      for (const s of inc) {
        if (!s || !SESSIONS[s.key] || !s.date || !s.entries) continue;
        const i = all.findIndex((x) => x.id === s.id || (x.key === s.key && x.date === s.date));
        if (i >= 0) all[i] = s; else all.push(s); added++;
      }
      store(all); toast(`Imported ${added} session${added === 1 ? '' : 's'}`); renderData();
    } catch { toast('That file is not a valid backup'); }
  };
  r.readAsText(file);
}

// ---------- events ----------
document.addEventListener('input', onSessionInput);
document.addEventListener('change', (e) => {
  if (e.target.id === 'import' && e.target.files[0]) { importData(e.target.files[0]); return; }
  if (e.target.id === 'lift') {
    liftPick = e.target.value;
    liftFocus = -1;
    try { localStorage.setItem('dt.lift', liftPick); } catch {}
    renderProgress();
    return;
  }
  onSessionInput(e);
});
document.addEventListener('click', (e) => {
  const pt = e.target.closest && e.target.closest('[data-pt]');
  if (pt) {
    liftFocus = +pt.dataset.pt;
    const y = window.scrollY;
    renderProgress();
    window.scrollTo(0, y);
    return;
  }
  const mic = e.target.closest('[data-mic]');
  if (mic && cur) { const box = mic.closest('[data-ex]') && mic.closest('[data-ex]').querySelector('.voicebox'); if (box) listenInto(box, mic); return; }
  const micN = e.target.closest('[data-mic-notes]');
  if (micN && cur) { const box = $('#notes-voice'); if (box) listenInto(box, micN); return; }
  const apply = e.target.closest('[data-voice-apply]');
  if (apply && !apply.disabled) { applyVoice(apply.closest('.voicebox')); return; }
  const cancel = e.target.closest('[data-voice-cancel]');
  if (cancel) { stopRec(); const box = cancel.closest('.voicebox'); if (box) box.hidden = true; return; }
  const how = e.target.closest('[data-how]');
  if (how) { const c = how.closest('.card'); const open = c.classList.toggle('open'); how.setAttribute('aria-expanded', open); how.textContent = open ? 'Hide ▴' : 'How to ▾'; return; }
  const k = e.target.closest('[data-knee]');
  if (k && cur) { cur.knee = k.dataset.knee; document.querySelectorAll('[data-knee]').forEach((b) => b.classList.toggle('on', b === k)); saveDraft(cur.key, cur); return; }
  if (e.target.id === 'save') { const s = saveSession(); if (s) renderSession(s.key); return; }
  if (e.target.id === 'send') { const s = saveSession(); if (s) { renderSession(s.key); shareText(sessionText(s)); } return; }
  const sh = e.target.closest('[data-share]');
  if (sh) { const s = load().find((x) => x.id === sh.dataset.share); if (s) shareText(sessionText(s)); return; }
  const del = e.target.closest('[data-del]');
  if (del && confirm('Delete this session?')) { store(load().filter((x) => x.id !== del.dataset.del)); renderHistory(); toast('Deleted'); return; }
  if (e.target.id === 'export') exportData();
  if (e.target.id === 'updatenow') location.reload();
});

function route() {
  stopRec();
  const h = location.hash || '#/today';
  let nav = 'today';
  window.scrollTo(0, 0);
  if (h.startsWith('#/s/') && SESSIONS[h.slice(4)]) renderSession(h.slice(4));
  else if (h === '#/progress') { cur = null; nav = 'progress'; renderProgress(); }
  else if (h === '#/history') { cur = null; nav = 'history'; renderHistory(); }
  else if (h === '#/data') { cur = null; nav = 'data'; renderData(); }
  else renderSession(todayKey());
  document.body.classList.toggle('nosess', nav !== 'today');
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === nav));
}
window.addEventListener('hashchange', route);
route();

function watchUpdates() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; }
    const bar = $('#updatebar');
    if (bar) bar.hidden = false;
  });
  const register = (opts) => navigator.serviceWorker.register('sw.js', opts);
  register({ updateViaCache: 'none' }).catch(() => register()).then((reg) => {
    if (!reg || !reg.update) return;
    const poke = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') poke(); });
    poke();
  }).catch(() => {});
}
watchUpdates();
window.__dt = { sessionText, load, store, parseVoice, parseWork, suggestionFor, logCount, kgInDose, formatTarget, judgeSet, overallMark, targetOf, comparableWork, ruleStreak, weekTracker, liftSeries, beatsRecord, normalizeWork, topSet, metricOf, recentPbs, addDaysISO, chartLifts, targetWeekState, targetRev, mondayISO, refreshSuggested }; // for testing
})();
