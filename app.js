{
// ================= profile =================
// No personal data ships in this code. Scores arrive once, on the phone, from a private setup code
// (see SETUP.md). They live only in this device's storage and in his own backups.
const P = {
  name: '',
  testDate: '2027-03-06', regDeadline: '2027-02-19', lateDeadline: '2027-02-23',
  baseline: { date: '', total: 0, rw: 0, math: 0 }, psat: null, goal: 1500, story: '',
  domains: [],
  fullTests: ['2026-12-26', '2027-01-09', '2027-01-23', '2027-02-06', '2027-02-20'],
  links: {
    bluebook: 'https://bluebook.collegeboard.org/',
    qbank: 'https://satsuite.collegeboard.org/practice/student-question-bank',
    dates: 'https://satsuite.collegeboard.org/sat/dates-deadlines'
  }
};
// skill -> [app domain, College Board section, College Board domain, College Board skill filter, time area]
const SK = {
  'Boundaries': ['Grammar', 'Reading and Writing', 'Standard English Conventions', 'Boundaries', 'g'],
  'Form and structure': ['Grammar', 'Reading and Writing', 'Standard English Conventions', 'Form, Structure, and Sense', 'g'],
  'Pronouns and possessives': ['Grammar', 'Reading and Writing', 'Standard English Conventions', 'Form, Structure, and Sense', 'g'],
  'Modifiers': ['Grammar', 'Reading and Writing', 'Standard English Conventions', 'Form, Structure, and Sense', 'g'],
  'Words in context': ['Craft and Structure', 'Reading and Writing', 'Craft and Structure', 'Words in Context', 'c'],
  'Text structure and purpose': ['Craft and Structure', 'Reading and Writing', 'Craft and Structure', 'Text Structure and Purpose', 'c'],
  'Cross text': ['Craft and Structure', 'Reading and Writing', 'Craft and Structure', 'Cross-Text Connections', 'c'],
  'Central ideas and details': ['Information and Ideas', 'Reading and Writing', 'Information and Ideas', 'Central Ideas and Details', 'c'],
  'Command of evidence': ['Information and Ideas', 'Reading and Writing', 'Information and Ideas', 'Command of Evidence', 'c'],
  'Inferences': ['Information and Ideas', 'Reading and Writing', 'Information and Ideas', 'Inferences', 'c'],
  'Transitions': ['Expression of Ideas', 'Reading and Writing', 'Expression of Ideas', 'Transitions', 'c'],
  'Rhetorical synthesis (notes)': ['Expression of Ideas', 'Reading and Writing', 'Expression of Ideas', 'Rhetorical Synthesis', 'c'],
  'Algebra': ['Math', 'Math', 'Algebra', 'all Algebra skills', 'm'],
  'Advanced math': ['Math', 'Math', 'Advanced Math', 'all Advanced Math skills', 'm'],
  'Problem solving and data': ['Math', 'Math', 'Problem-Solving and Data Analysis', 'all skills in that domain', 'm'],
  'Geometry and trig': ['Math', 'Math', 'Geometry and Trigonometry', 'all skills in that domain', 'm']
};
const SKILLS = Object.keys(SK);
const GRAMMAR = SKILLS.filter(s => SK[s][0] === 'Grammar');
const READING = ['Words in context', 'Text structure and purpose', 'Cross text', 'Transitions', 'Rhetorical synthesis (notes)'];
const INFO = SKILLS.filter(s => SK[s][0] === 'Information and Ideas');
const MATHS = SKILLS.filter(s => SK[s][0] === 'Math');
// starting mastery guess from the score report, worth 4 answers, until his own answers replace it
const PRIOR = { 'Grammar': .6, 'Craft and Structure': .62, 'Information and Ideas': .8, 'Expression of Ideas': .78, 'Math': .8 };
const REASONS = ['Careless', 'Trap answer', 'Didn\u2019t know rule', 'Ran out of time'];
const PACE = { rw: 71, math: 95 }; // seconds per question on the real test: 32 min / 27, 35 min / 22
const SR = [1, 3, 7, 14, 30];
const AREA = { g: 'Grammar', c: 'Reading skills', m: 'Math', x: 'Timed sections', o: 'Review and log' };
const WEEK_BASE = { g: 85, c: 75, m: 70, x: 45 }; // minutes, 275 a week before any shift
const DAY_TARGET = [10, 35, 35, 35, 35, 35, 90]; // Sun..Sat, active minutes
const LV = ['', 'Easy', 'Medium', 'Hard'];

// ================= dates =================
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const nice = s => { const d = parse(s); return DAY[d.getDay()].slice(0, 3) + ' ' + MON[d.getMonth()] + ' ' + d.getDate(); };
const weekStart = s => { const d = parse(s), k = (d.getDay() + 6) % 7; return addDays(s, -k); }; // Monday
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => Math.floor(s / 60) + ':' + pad(Math.max(0, Math.floor(s % 60)));
const hm = s => { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + pad(m % 60); };
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

// ================= state (saved on this device) =================
const KEY = 'sean-sat-v1';
const fresh = () => ({ v: 1, items: {}, attempts: [], misses: [], tests: [], minis: [], official: [], packs: [], time: {}, day: null, seenRules: {}, lesson: null, coach: null, session: null, mini: null, away: null, streak: { last: '', count: 0 } });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { S = fresh(); }
if (S.profile) Object.assign(P, S.profile);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let BANK = [], BY = {};
function loadBank() {
  BANK = (window.BANK || []).concat(S.packs || []);
  BY = Object.fromEntries(BANK.map(q => [q.id, q]));
}
loadBank();
const areaOf = q => q.sec === 'math' ? 'm' : (SK[q.skill] ? SK[q.skill][4] : 'c');

// ================= real study time =================
// Counts a second only when the app is on screen, he is on a study screen, and he touched or typed recently.
let lastAct = Date.now(), live = false, sinceSave = 0;
['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
function curArea() {
  if (route === 'drill' && S.session && !S.session.done) { const q = BY[S.session.queue[S.session.idx]]; return q ? areaOf(q) : null; }
  if (route === 'mini' && S.mini && !S.mini.done) return 'x';
  if (route === 'results') return 'x';
  if (route === 'learn' && S.lesson && SK[S.lesson.skill]) return SK[S.lesson.skill][4];
  if (route === 'log') return 'o';
  return null;
}
function addTime(area, secs, date) {
  const d = date || today(); const t = S.time[d] || (S.time[d] = {});
  t[area] = (t[area] || 0) + secs;
}
const dayTotal = d => { const t = S.time[d] || {}; return Object.entries(t).filter(([k]) => k !== 't').reduce((s, [, v]) => s + v, 0); };
setInterval(() => {
  const area = curArea();
  const idleLimit = route === 'mini' ? 180000 : 90000;
  const on = !!area && !document.hidden && Date.now() - lastAct < idleLimit;
  if (on) {
    addTime(area, 1);
    if (S.session && route === 'drill') { const b = blockById(S.session.blockId); if (b) b.secs = (b.secs || 0) + 1; }
    if (S.mini && route === 'mini') { const b = blockById(S.mini.blockId); if (b) b.secs = (b.secs || 0) + 1; }
    if (S.lesson && route === 'learn') { const b = blockById(S.lesson.blockId); if (b) b.secs = (b.secs || 0) + 1; }
    if (++sinceSave >= 5) { save(); sinceSave = 0; }
  }
  live = on; paintClock();
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.away) render(); else save(); });
function tgtTxt(m, t) { return t ? m + ' of ' + t + ' min' : m + ' min'; }
function paintClock() {
  const el = document.getElementById('live'); if (!el) return;
  const tgt = S.day && S.day.date === today() ? S.day.target : DAY_TARGET[new Date().getDay()];
  el.innerHTML = '<span class="dot2' + (live ? ' on' : '') + '"></span>' + mmss(dayTotal(today())) + ' today' + (live ? '' : ' \u00b7 paused');
  const bar = document.getElementById('todaybar'); if (bar) bar.style.width = Math.min(100, pct(dayTotal(today()) / 60, tgt)) + '%';
  const tx = document.getElementById('todaytx'); if (tx) tx.textContent = tgtTxt(Math.floor(dayTotal(today()) / 60), tgt);
}
const clockPill = () => '<span id="live" class="pill"></span>';

// ================= mastery and adaptivity =================
function mastery(skill) {
  const dom = SK[skill][0], prior = PRIOR[dom] != null ? PRIOR[dom] : .8, W = 4, from = addDays(today(), -21);
  const att = S.attempts.filter(a => BY[a.id] && BY[a.id].skill === skill).slice(-20);
  let score = att.reduce((s, a) => s + (a.ok ? (a.slow ? .6 : 1) : 0), 0), n = att.length;
  const off = S.official.filter(o => o.skill === skill && o.at >= from);
  off.forEach(o => { score += o.right; n += o.n; });
  const lm = S.misses.filter(m => m.skill === skill && (m.source === 'Full practice test' || m.source === 'Question Bank') && m.at >= from).length;
  n += 2 * lm; // a miss on the real thing counts double
  const m = (prior * W + score) / (W + n);
  return { m, n: att.length + off.reduce((s, o) => s + o.n, 0), lm, right: att.filter(a => a.ok).length, seen: att.length };
}
const levelFor = m => m < .6 ? 1 : m < .85 ? 2 : 3;
const coachLive = () => S.coach && daysBetween(S.coach.at, today()) <= 8 ? S.coach : null;
function weakest(list, k) {
  const c = coachLive(), bias = s => c && c.focus.includes(s) ? .08 : 0; // his Claude's weekly focus gets a nudge, his data still decides
  return list.map(s => ({ s, ...mastery(s) })).sort((a, b) => (a.m - bias(a.s)) - (b.m - bias(b.s)) || a.n - b.n || list.indexOf(a.s) - list.indexOf(b.s)).slice(0, k || 1);
}
function pick(filter, n, skip, lv) {
  const pool = BANK.filter(q => filter(q) && !skip.has(q.id));
  const key = q => ((S.items[q.id] && S.items[q.id].seen) ? 10 : 0) + (lv ? Math.abs((q.lv || 2) - lv) * 3 : 0) + Math.random() * 2;
  return pool.map(q => [key(q), q.id]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}
function record(id, ok, ms, mode) {
  const q = BY[id]; if (!q) return;
  const it = S.items[id] || (S.items[id] = { box: -1, due: today(), seen: 0, right: 0 });
  const slow = ok && ms / 1000 > PACE[q.sec] * 1.5;
  it.seen++; if (ok) it.right++;
  if (!ok) { it.box = 0; it.due = addDays(today(), 1); }
  else if (slow) { it.due = addDays(today(), 1); }
  else { it.box = Math.min(it.box + 1, SR.length - 1); it.due = addDays(today(), SR[it.box]); }
  S.attempts.push({ id, ok, ms: Math.round(ms), at: today(), mode, slow });
  bumpStreak();
}
function bumpStreak() {
  const t = today(); if (S.streak.last === t) return;
  S.streak.count = S.streak.last === addDays(t, -1) ? S.streak.count + 1 : 1; S.streak.last = t;
}
const dueIds = () => Object.entries(S.items).filter(([id, it]) => BY[id] && it.box >= 0 && it.due <= today()).sort((a, b) => a[1].due < b[1].due ? -1 : 1).map(([id]) => id);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// weekly targets shift 15 minutes toward the weaker side once a side is solid
function weekTargets() {
  const ck = coachLive(); if (ck && ck.minutes) return Object.assign({}, ck.minutes);
  const t = Object.assign({}, WEEK_BASE);
  const avg = list => list.reduce((s, k) => s + mastery(k).m, 0) / list.length;
  const g = avg(GRAMMAR), c = avg(READING), m = avg(MATHS);
  const ranked = [['g', g], ['c', c], ['m', m]].sort((a, b) => a[1] - b[1]);
  ranked.forEach(([k, v]) => { if (v >= .85 && k !== ranked[0][0]) { t[k] -= 15; t[ranked[0][0]] += 15; } });
  return t;
}

// ================= the daily agenda =================
function whyFor(skill, groupLabel) {
  const ms = mastery(skill);
  if (ms.seen >= 3 || ms.lm) return skill + ': ' + Math.round(ms.m * 100) + '% mastery from your last ' + ms.n + ' answers' + (ms.lm ? ', plus ' + ms.lm + ' miss' + (ms.lm > 1 ? 'es' : '') + ' from real tests, counted double' : '') + '. Lowest of your ' + groupLabel + ' skills right now, so it leads. ' + LV[levelFor(ms.m)] + ' level.';
  if (skill === 'Boundaries') return 'Grammar was ' + band('Grammar') + ' on ' + BD() + ', and boundaries is the most tested grammar skill. So it goes first.';
  if (SK[skill][0] === 'Grammar') return 'Grammar was ' + band('Grammar') + ' on ' + BD() + '. ' + skill + ' has no data from you yet, so today checks where it stands.';
  if (SK[skill][0] === 'Craft and Structure') return 'Craft and Structure was ' + band('Craft and Structure') + ' on ' + BD() + '. ' + skill + ' has no data from you yet, so today measures it.';
  return skill + ' has no data from you yet. Today gives the app a first read.';
}
function planDay(d) {
  const dow = parse(d).getDay(), testIdx = P.fullTests.indexOf(d);
  const B = []; let id = 0;
  const add = o => B.push(Object.assign({ id: 'b' + (id++), done: false, secs: 0 }, o));
  const due = dueIds().length;
  const gA = weakest(GRAMMAR)[0].s, rB = weakest(READING)[0].s, mC = weakest(MATHS)[0].s;
  const review = cap => due && add({ kind: 'review', title: 'Warm up: your misses', sub: Math.min(due, cap) + ' due', n: Math.min(due, cap), mins: Math.max(3, Math.round(Math.min(due, cap) * 1.2)), why: 'Old misses come back after 1, 3, 7 and 14 days. Spacing had the biggest effect of any method in the research (d = 0.85).' });
  const learnG = () => learnBlock(gA, add), learnR = () => learnBlock(rB, add), learnM = () => learnBlock(mC, add);
  const gram = n => add({ kind: 'drill', title: 'Grammar: ' + gA.toLowerCase(), focus: gA, pool: GRAMMAR, n, mins: Math.round(n * 1.4), why: whyFor(gA, 'grammar') });
  const read = n => add({ kind: 'drill', title: SK[rB][0] === 'Craft and Structure' ? 'Craft and Structure: ' + rB.toLowerCase() : rB, focus: rB, pool: READING, n, mins: Math.round(n * 1.5), why: whyFor(rB, 'reading') });
  const math = n => add({ kind: 'drill', title: 'Hard math: ' + mC.toLowerCase(), focus: mC, pool: MATHS, n, lvBump: 1, mins: Math.round(n * 1.8), why: 'Math was ' + P.baseline.math + ' on ' + BD() + '. These are level 3, Module 2 style, aimed at ' + mC.toLowerCase() + ', your lowest math skill right now (' + Math.round(mastery(mC).m * 100) + '%).' });
  const iS = weakest(INFO)[0].s;
  const info = n => add({ kind: 'drill', title: 'Reading: ' + iS.toLowerCase(), focus: iS, pool: INFO, n, mins: Math.round(n * 1.5), why: 'Information and Ideas was ' + band('Information and Ideas') + ' on ' + BD() + '. A short set keeps it there while the weak areas get most of the time.' });
  const mini = sec => add({ kind: 'mini', sec, title: sec === 'rw' ? 'Timed: reading and writing' : 'Timed: math', sub: sec === 'rw' ? '10 questions in 12:00' : '8 questions in 13:00', mins: sec === 'rw' ? 12 : 13, why: 'Real test pace (' + PACE[sec] + ' seconds a question), no feedback until the end. Practice testing ranked second in the research (d = 0.74).' });
  const official = (skill, n) => { const ms = mastery(skill), lv = Math.min(3, levelFor(ms.m) + (SK[skill][0] === 'Math' ? 1 : 0)); add({ kind: 'official', focus: skill, n, lv, title: 'Official set: ' + skill.toLowerCase(), sub: n + ' College Board questions, ' + LV[lv], mins: Math.round(n * 1.3), why: 'Real College Board questions from their Question Bank, the closest thing to test day. Your score here counts in ' + skill.toLowerCase() + ' mastery.' }); };
  if (d === P.testDate) {
    add({ kind: 'note', title: 'SAT day', sub: 'Check in by 7:45 AM', mins: 0, why: 'Admission ticket, photo ID, charged device with Bluebook, pencils, approved calculator. Eat breakfast. No studying this morning.' });
  } else if (testIdx >= 0) {
    add({ kind: 'test', title: 'Full practice test ' + (testIdx + 1) + ' of 5', sub: '8:00 AM in Bluebook, about 2 h 15 min', mins: 0, why: 'The only real, adaptive, scored practice. Start at 8:00 like test day, no phone, take the 10 minute break. Then put your scores on the Tests tab.' });
    add({ kind: 'log', title: 'Log every miss from the test', sub: 'About 10 seconds each', mins: 20, why: 'Each miss you log counts double in that skill\u2019s mastery, so this decides next week\u2019s sets.' });
  } else if (dow === 0) {
    review(10);
    if (!due) add({ kind: 'note', title: 'Rest day', sub: 'Nothing due', mins: 0, why: 'Spacing works because of the gaps. Nothing is due today, so take the day.' });
  } else if (dow === 6) {
    review(10); learnG(); gram(8); learnR(); read(6); mini('rw'); mini('math'); info(6);
  } else {
    review(8);
    if (dow === 1) { learnG(); gram(7); read(5); math(4); }
    if (dow === 2) { learnG(); gram(7); read(4); learnM(); math(4); }
    if (dow === 3) { mini('rw'); learnR(); read(6); gram(4); }
    if (dow === 4) { learnG(); gram(7); learnR(); read(5); math(4); }
    if (dow === 5) { mini('math'); learnG(); gram(7); read(4); }
  }
  return { date: d, blocks: B, target: testIdx >= 0 ? 20 : dow === 0 && !due ? 0 : DAY_TARGET[dow] };
}
function ensureDay() { if (!S.day || S.day.date !== today()) { S.day = planDay(today()); save(); } return S.day; }
const blockById = id => S.day && S.day.blocks.find(b => b.id === id);
function addExtraBlock() {
  const day = ensureDay(), w = weakest(SKILLS.filter(s => s !== 'Cross text'), 3).map(x => x.s);
  day.blocks.push({ id: 'b' + day.blocks.length, kind: 'drill', title: 'Extra set: your 3 weakest skills', sub: w.join(', '), focusList: w, pool: w, n: 8, mins: 12, done: false, secs: 0, why: 'You finished the plan early. Minutes count only when you are actually working, so this set fills the rest of today\u2019s time with your lowest skills right now.' });
  save(); return day.blocks[day.blocks.length - 1];
}
function startBlock(b) {
  if (b.kind === 'mini') return startMini(b.sec, b.id);
  if (b.kind === 'learn') return openLesson(b.focus, b.rule, b.id);
  if (['official', 'test', 'log', 'note', 'checkin'].includes(b.kind)) return;
  const skip = new Set(); let queue = [];
  if (b.kind === 'review') queue = dueIds().slice(0, b.n);
  else if (b.focusList) { b.focusList.forEach(s => pick(q => q.skill === s, 3, skip, levelFor(mastery(s).m)).forEach(i => { queue.push(i); skip.add(i); })); queue = shuffle(queue).slice(0, b.n); }
  else {
    const lv = Math.min(3, levelFor(mastery(b.focus).m) + (b.lvBump || 0));
    const nFocus = Math.ceil(b.n * .6);
    pick(q => q.skill === b.focus, nFocus, skip, lv).forEach(i => { queue.push(i); skip.add(i); });
    pick(q => b.pool.includes(q.skill) && q.skill !== b.focus, b.n - queue.length, skip, lv).forEach(i => { queue.push(i); skip.add(i); });
    if (queue.length < b.n) pick(q => b.pool.includes(q.skill), b.n - queue.length, skip, lv).forEach(i => queue.push(i));
    queue = shuffle(queue);
  }
  if (!queue.length) { b.done = true; save(); toast('Nothing to review right now'); render(); return; }
  S.session = { date: today(), blockId: b.id, queue, idx: 0, right: 0, picked: null, t0: Date.now(), done: false };
  save(); go('drill');
}
const nextBlock = () => ensureDay().blocks.find(b => !b.done && b.kind !== 'note');
const LES = window.LESSONS || {};
function nextRule(skill) {
  const L = LES[skill]; if (!L) return -1;
  const seen = L.rules.map((_, i) => S.seenRules[skill + ':' + i] || '');
  const unseen = seen.findIndex(x => !x);
  if (unseen >= 0) return unseen;
  let oldest = 0; seen.forEach((d, i) => { if (d < seen[oldest]) oldest = i; });
  return daysBetween(seen[oldest], today()) >= 7 ? oldest : -1;
}
function learnBlock(skill, add) {
  const i = nextRule(skill); if (i < 0 || mastery(skill).m >= .85) return;
  const L = LES[skill], r = L.rules[i], fresh = !S.seenRules[skill + ':' + i];
  add({ kind: 'learn', focus: skill, rule: i, title: 'Learn: ' + r.t.toLowerCase(), sub: skill + ', rule ' + (i + 1) + ' of ' + L.rules.length, mins: 4, why: (fresh ? 'New rule. ' : 'Refresher, last seen over a week ago. ') + 'Learn the rule, see it done twice, then 2 check questions. Teaching first, then practice.' });
}
function openLesson(skill, rule, blockId, mode) {
  S.lesson = { skill, rule, blockId: blockId || null, mode: mode || 'one' };
  save(); go('learn');
}

// ================= numbers =================
function acc(filter, days) {
  const from = days ? addDays(today(), -days) : '0000';
  const a = S.attempts.filter(x => x.at >= from && BY[x.id] && filter(BY[x.id]));
  return { n: a.length, r: a.filter(x => x.ok).length };
}
function projection() {
  const t = S.tests.filter(x => x.kind === 'Bluebook').sort((a, b) => a.date < b.date ? -1 : 1);
  if (!t.length) return null;
  const last = t[t.length - 1];
  let p = last.total, note = 'Based on your one full practice test so far.';
  if (t.length >= 2) {
    const prev = t[t.length - 2];
    const avg = (last.total + prev.total) / 2;
    const perDay = (last.total - prev.total) / Math.max(1, daysBetween(prev.date, last.date));
    const gain = Math.max(-40, Math.min(60, perDay * Math.max(0, daysBetween(last.date, P.testDate))));
    p = avg + gain; note = 'Average of your last two full tests, plus the trend between them carried to March 6 (capped at +60).';
  }
  p = Math.min(1600, Math.round(p / 10) * 10);
  return { p, lo: Math.max(400, p - 40), hi: Math.min(1600, p + 40), note, n: t.length, last };
}
function weekTime(ws) {
  const out = { g: 0, c: 0, m: 0, x: 0, o: 0, t: 0, days: [] };
  for (let i = 0; i < 7; i++) { const d = addDays(ws, i), t = S.time[d] || {}; Object.keys(out).forEach(k => { if (k !== 'days') out[k] += t[k] || 0; }); out.days.push({ d, s: dayTotal(d) }); }
  out.total = out.g + out.c + out.m + out.x + out.o; return out;
}
function insight() {
  const g = acc(q => SK[q.skill][0] === 'Grammar', 7), c = acc(q => READING.includes(q.skill), 7);
  const m1 = S.misses.filter(m => m.module === '1' && m.reason === 'Careless').length;
  const wk = weekTime(weekStart(today()));
  if (!S.attempts.length && P.story) return P.story;
  if (m1 >= 2) return m1 + ' careless misses logged in Module 1. Those are your most expensive points, since Module 1 decides which Module 2 you get.';
  if (g.n >= 5 && c.n >= 5) return 'This week: grammar ' + pct(g.r, g.n) + '%, reading skills ' + pct(c.r, c.n) + '%. The lower one gets more of tomorrow\u2019s plan. ' + hm(wk.total) + ' of real study time so far this week.';
  if (g.n >= 3) return 'Grammar this week: ' + g.r + ' of ' + g.n + ' right. The rules repeat, so every miss you review now is a point on March 6.';
  return 'Day ' + S.streak.count + ' of the streak. Short daily sessions beat weekend cramming, because spacing had the largest effect in the research.';
}
const BD = () => P.baseline.date ? nice(P.baseline.date).slice(4) : 'your last SAT';
const band = d => (P.domains.find(x => x.short === d) || {}).sat || 'unknown';
const greet = () => { const h = new Date().getHours(); return (h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening') + ', ' + P.name + '.'; };

// ================= router =================
const $app = document.getElementById('app');
let route = 'today', timer = null;
function go(r) { if (location.hash !== '#' + r) location.hash = r; else render(); }
window.addEventListener('hashchange', render);
const NAV = [['today', 'Today'], ['rules', 'Rules'], ['tests', 'Tests'], ['log', 'Log'], ['progress', 'Progress']];
const nav = () => '<nav>' + NAV.map(([k, l]) => '<a href="#' + k + '" class="' + (route === k ? 'on' : '') + '">' + l + '</a>').join('') + '</nav>';
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function render() {
  clearInterval(timer); timer = null; document.querySelectorAll('.toast').forEach(x => x.remove());
  route = (location.hash || '#today').slice(1);
  if (!S.profile) { $app.innerHTML = vSetup(); window.scrollTo(0, 0); return; }
  const v = { today: vToday, plan: vPlan, learn: vLearn, rules: vRules, drill: vDrill, mini: vMini, results: vResults, tests: vTests, log: vLog, progress: vProgress }[route] || vToday;
  $app.innerHTML = v(); window.scrollTo(0, 0); paintClock();
  if (route === 'mini' && S.mini && !S.mini.done) timer = setInterval(tick, 1000);
}

// ================= first launch =================
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function readProfile(code) {
  const m = String(code).trim().match(/SAT1-([A-Za-z0-9_-]+)/); if (!m) return null;
  let v; try { v = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; }
  const num = x => typeof x === 'number' && x >= 200 && x <= 1600;
  if (!v || typeof v.name !== 'string' || !v.baseline || !num(v.baseline.total) || !num(v.baseline.rw) || !num(v.baseline.math) || !/^\d{4}-\d\d-\d\d$/.test(v.baseline.date) || !Array.isArray(v.domains) || !v.domains.length) return null;
  const p = { name: v.name.slice(0, 30), baseline: v.baseline, goal: num(v.goal) ? v.goal : 1500, story: typeof v.story === 'string' ? v.story.slice(0, 400) : '', psat: v.psat && num(v.psat.total) ? v.psat : null,
    domains: v.domains.filter(d => d && typeof d.short === 'string').map(d => ({ short: d.short, sat: String(d.sat || ''), w: Math.max(0, Math.min(100, +d.w || 0)), weak: !!d.weak })) };
  ['testDate', 'regDeadline', 'lateDeadline'].forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(v[k] || '')) p[k] = v[k]; });
  if (Array.isArray(v.fullTests) && v.fullTests.every(d => /^\d{4}-\d\d-\d\d$/.test(d))) p.fullTests = v.fullTests;
  return p;
}
function vSetup() {
  const tip = standalone() ? '' : isIOS()
    ? '<div class="hotbox small"><b>Do this first on your iPhone.</b> In Safari tap Share, then Add to Home Screen. Open the new icon and set up there. The home screen app keeps its own progress, separate from Safari.</div>'
    : '<div class="soft small">On a phone, add this page to your home screen first (iPhone: Safari, Share, Add to Home Screen. Android: Chrome menu, Add to Home screen), then open it from there and set up.</div>';
  return '<div class="hero col" style="gap:6px"><div class="small b mute">SAT plan</div><h1>Set up your plan.</h1><div class="small mute">One time, on the device you will study on.</div></div><main style="padding-top:0">' + tip +
    '<div class="card"><label for="setuptxt" class="b">Paste your setup code</label><p class="small mute">It starts with SAT1. It holds your score report, so the plan is built around you. It stays on this device.</p>' +
    '<textarea id="setuptxt" placeholder="SAT1-..." style="font-size:13px;min-height:90px" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><button class="btn" data-act="setup">Start my plan</button></div>' +
    '<p class="small mute">Moving from another device? Paste a backup from Progress, Backup and restore, into the same box.</p></main>';
}

// ================= views =================
const BAR = { checkin: '#2a5bd7', learn: '#1a7f4b', review: '#111418', drill: '#ff4a1c', mini: '#111418', official: '#2a5bd7', test: '#c2330a', log: '#111418', note: '#b8c0cc' };
function blockHTML(b, isNext) {
  const color = b.kind === 'drill' && b.pool === MATHS ? '#2a5bd7' : BAR[b.kind];
  const status = b.done ? '<span class="tag ok">Done' + (b.secs ? ' \u00b7 ' + mmss(b.secs) : '') + (b.n && b.right != null && b.kind !== 'official' ? ' \u00b7 ' + b.right + '/' + b.n : '') + '</span>' : b.mins ? '<span class="tag">' + b.mins + ' min</span>' : '';
  let body = '<div class="small mute">' + esc(b.why) + '</div>';
  if (b.kind === 'official' && !b.done) {
    const sk = SK[b.focus];
    body += '<div class="soft small"><b>In the Question Bank, set:</b> ' + esc(sk[1]) + ' \u203a ' + esc(sk[2]) + ' \u203a ' + esc(sk[3]) + ' \u203a ' + LV[b.lv] + '. Do ' + b.n + ' questions, then come back.</div>' +
      '<a class="btn sm ol" href="' + P.links.qbank + '" target="_blank" rel="noopener" data-act="away" data-b="' + b.id + '">Open the Question Bank</a>' +
      '<div class="row"><div class="col" style="flex:1"><label for="of-r-' + b.id + '">Right</label><input id="of-r-' + b.id + '" inputmode="numeric" placeholder="' + Math.round(b.n * .7) + '"></div><div class="col" style="flex:1"><label for="of-n-' + b.id + '">Out of</label><input id="of-n-' + b.id + '" inputmode="numeric" value="' + b.n + '"></div><div class="col" style="flex:1"><label for="of-m-' + b.id + '">Minutes</label><input id="of-m-' + b.id + '" inputmode="numeric" value="' + (S.away && S.away.b === b.id ? Math.max(1, Math.round(Math.min((Date.now() - S.away.t) / 1000, b.n * 150) / 60)) : '') + '" placeholder="?"></div></div>' +
      (S.away && S.away.b === b.id ? '<div class="small mute">Minutes measured from when you opened it (capped at 2.5 min a question). Fix it if you took a break.</div>' : '') +
      '<button class="btn sm dk" data-act="offsave" data-b="' + b.id + '">Save result</button>';
  } else if (b.kind === 'test' && !b.done) {
    body += '<div class="row"><a class="btn sm ol" href="' + P.links.bluebook + '" target="_blank" rel="noopener">Bluebook</a><a class="btn sm dk" href="#tests">Enter scores</a></div>';
  } else if (b.kind === 'log' && !b.done) {
    body += '<a class="btn sm ol" href="#log">Open the log</a>';
  } else if (b.kind === 'checkin' && !b.done) {
    body += '<a class="btn sm" href="#progress">Open the check-in</a>';
  } else if (!b.done && b.kind !== 'note') {
    body += '<button class="btn sm ' + (isNext ? '' : 'ol') + '" data-act="block" data-b="' + b.id + '">' + (isNext ? 'Start' : 'Start this one') + '</button>';
  }
  return '<div class="blk' + (b.done ? ' done' : '') + '"><div class="bar" style="background:' + color + '"></div><div class="col" style="gap:6px;flex:1"><div class="row sp" style="align-items:flex-start"><div class="col" style="gap:0"><span class="b">' + esc(b.title) + '</span>' + (b.sub ? '<span class="small mute">' + esc(b.sub) + '</span>' : '') + '</div>' + status + '</div>' + (b.done ? '' : body) + '</div></div>';
}
function agendaRow(b, isNext) {
  const color = b.kind === 'drill' && b.pool === MATHS ? '#2a5bd7' : BAR[b.kind];
  const left = b.done ? '\u2713' : b.mins ? b.mins + ' min' : b.kind === 'test' ? '8:00' : '';
  let sub = b.done ? 'Done' + (b.secs ? ' in ' + mmss(b.secs) : '') + (b.n && b.right != null ? ', ' + b.right + ' of ' + b.n : '') : (b.sub || '');
  let more = '';
  if (isNext && !b.done) {
    more = '<div class="small mute" style="margin-top:4px">' + esc(b.why) + '</div>';
    if (b.kind === 'test') more += '<div class="row" style="margin-top:8px"><a class="btn sm ol" href="' + P.links.bluebook + '" target="_blank" rel="noopener">Open Bluebook</a><a class="btn sm dk" href="#tests">Enter scores</a></div>';
    else if (b.kind === 'log') more += '<a class="btn sm" style="margin-top:8px" href="#log">Open the log</a>';
    else if (b.kind !== 'note') more += '<button class="btn" style="margin-top:8px" data-act="block" data-b="' + b.id + '">Start</button>';
  }
  const tap = !isNext && !b.done && !['note', 'test', 'log'].includes(b.kind);
  return '<div class="arow' + (b.done ? ' done' : '') + (isNext ? ' next' : '') + '"><span class="amin" style="color:' + (b.done ? 'var(--ok)' : 'var(--ink)') + '">' + left + '</span><span class="abar" style="background:' + color + '"></span><div class="col" style="gap:0;flex:1"><span class="b">' + esc(b.title) + '</span>' + (sub ? '<span class="small mute">' + esc(sub) + '</span>' : '') + more + '</div>' + (tap ? '<button class="go" data-act="block" data-b="' + b.id + '" aria-label="Start ' + esc(b.title) + '">Start</button>' : '') + '</div>';
}
function vToday() {
  const t = today(), day = ensureDay(), left = daysBetween(t, P.testDate), pr = projection();
  const cur = pr ? pr.p : P.baseline.total;
  const ss = S.session && S.session.date === t && !S.session.done ? S.session : null;
  const nb = nextBlock();
  const doneMin = Math.floor(dayTotal(t) / 60), tgt = day.target;
  const ws = weekStart(t), wk = weekTime(ws), wt = weekTargets(), wTot = Object.values(wt).reduce((a, b) => a + b, 0);
  const upcoming = P.fullTests.find(d => d > t && !S.tests.some(x => x.date === d));
  const real = day.blocks.filter(b => b.kind !== 'note');
  return '<div class="gp" style="flex:1;display:flex;flex-direction:column"><div class="hero col" style="gap:6px">' +
    '<div class="small b mute">' + greet() + '</div>' +
    (left > 0 ? '<h1>' + left + ' days.<br>' + Math.max(0, P.goal - cur) + '&#160;points.</h1>' : left === 0 ? '<h1>Test day.</h1>' : '<h1>Test day is done.</h1>') +
    '<div class="small mute">' + (pr ? 'Projected ' + pr.p + ', goal ' + P.goal + '.' : BD() + ' SAT ' + P.baseline.total + ', goal ' + P.goal + '.') + (S.streak.count ? ' Streak ' + S.streak.count + (S.streak.count === 1 ? ' day.' : ' days.') : '') + '</div></div>' +
    '<main style="padding-top:0">' +
    '<div class="card" style="gap:8px"><div class="row sp" style="align-items:flex-end"><div class="col" style="gap:0"><span class="small b mute">Due today</span><span class="num b" style="font-size:22px">' + DAY[new Date().getDay()] + ', ' + MON[new Date().getMonth()] + ' ' + new Date().getDate() + '</span></div><div class="col" style="gap:0;text-align:right"><span id="todaytx" class="num b" style="font-size:20px">' + tgtTxt(doneMin, tgt) + '</span><span class="small mute">real study time</span></div></div>' +
    '<div class="track" style="height:8px;flex:none"><i id="todaybar" style="width:' + Math.min(100, pct(doneMin, tgt)) + '%;background:var(--ink)"></i></div>' +
    (ss ? '<a class="hotbox" href="#drill" style="text-decoration:none;color:var(--ink)"><b>Keep going:</b> ' + esc((blockById(ss.blockId) || {}).title || 'your set') + ', question ' + (ss.idx + 1) + ' of ' + ss.queue.length + ' \u203a</a>' : '') +
    (real.length ? '<div class="col" style="gap:0">' + day.blocks.filter(b => b.kind !== 'note').map(b => agendaRow(b, !ss && nb && b.id === nb.id)).join('') + '</div>' : day.blocks.map(b => '<div class="soft"><b>' + esc(b.title) + '.</b> ' + esc(b.why) + '</div>').join('')) +
    (!nb && real.length && doneMin < tgt ? '<div class="soft"><b>List done, ' + (tgt - doneMin) + ' minutes to go.</b> Only real time counts, so this set finishes the day with your weakest skills.</div><button class="btn" data-act="extra">Extra set</button>' : '') +
    (!nb && real.length && doneMin >= tgt ? '<div class="soft"><b>Done for today.</b> ' + doneMin + ' minutes of real study. Sleep locks it in.</div>' : '') +
    '</div>' +
    '<div class="card" style="gap:10px"><div class="row sp"><span class="b">This week</span><span class="small b">' + hm(wk.total) + ' of ' + hm(wTot * 60) + '</span></div>' +
    '<div class="week">' + wk.days.map((x, i) => { const tg = DAY_TARGET[parse(x.d).getDay()], h = Math.min(100, pct(x.s / 60, tg)); return '<div class="wd' + (x.d === t ? ' now' : '') + '"><div class="wbar"><i style="height:' + h + '%"></i></div><span>' + 'MTWTFSS'[i] + '</span></div>'; }).join('') + '</div>' +
    ['g', 'c', 'm', 'x'].map(k => '<div class="row" style="gap:8px"><div class="small" style="width:108px;flex:none">' + AREA[k] + '</div><div class="track" style="height:10px"><i style="width:' + Math.min(100, pct(wk[k] / 60, wt[k])) + '%;background:' + (k === 'm' ? 'var(--blue)' : k === 'x' ? 'var(--ink)' : 'var(--hot)') + '"></i></div><div class="small mute" style="width:78px;text-align:right;flex:none">' + Math.round(wk[k] / 60) + ' / ' + wt[k] + ' min</div></div>').join('') +
    (wk.t ? '<div class="small mute">Plus ' + hm(wk.t) + ' of full practice tests.</div>' : '') + '</div>' +
    (upcoming ? '<a href="#tests" class="soft row sp" style="text-decoration:none;color:var(--ink)"><span><span class="small mute">In ' + daysBetween(t, upcoming) + (daysBetween(t, upcoming) === 1 ? ' day' : ' days') + ' \u00b7 ' + nice(upcoming) + ', 8:00 AM</span><br><b>Full practice test ' + (P.fullTests.indexOf(upcoming) + 1) + ' of 5, in Bluebook</b></span><span style="font-size:22px">\u203a</span></a>' : '') +
    (t <= P.regDeadline && daysBetween(t, P.regDeadline) <= 21 ? '<div class="hotbox small"><b>Register for March 6 by ' + nice(P.regDeadline) + '.</b> <a href="' + P.links.dates + '" target="_blank" rel="noopener">College Board dates</a></div>' : '') +
    '</main></div>' + nav() + (checkinDue() ? checkinModal() : '');
}
function checkinDue() {
  const t = today();
  if (S.ckSnooze === t || S.attempts.length < 20) return false;
  if (S.coach && daysBetween(S.coach.at, t) < 5) return false;
  return new Date().getDay() === 0 || (S.coach && daysBetween(S.coach.at, t) >= 7);
}
function checkinModal() {
  const hard = hurting().length;
  return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ckh"><div class="sheet col" style="gap:12px"><div class="small b" style="color:var(--blue)">Once a week</div><h2 id="ckh" style="margin:0;font-size:24px">Refresh your questions</h2>' +
    '<p style="font-size:15px">Your Claude writes 20 new questions aimed at ' + (hard ? 'the ' + hard + ' question' + (hard > 1 ? 's' : '') + ' you keep missing and ' : '') + 'your weakest skills right now, so practice never goes stale. About 2 minutes.</p>' +
    '<div class="col" style="gap:6px;font-size:15px"><div><b>1.</b> Copy the check-in.</div><div><b>2.</b> Paste it into your SAT project in Claude.</div><div><b>3.</b> Copy Claude\u2019s whole reply and paste it below.</div></div>' +
    '<button class="btn" data-act="ckcopy">Copy check-in</button><textarea id="cktxt" placeholder="Paste Claude\u2019s reply here" aria-label="Claude reply" style="font-size:13px;min-height:80px"></textarea>' +
    '<div class="row"><button class="btn sm ol" data-act="cklater">Later</button><button class="btn sm dk" data-act="cksync">Add questions</button></div></div></div>';
}
function hurting() {
  // questions he has missed at least twice, or missed the last two times, newest first
  const by = {};
  S.attempts.forEach(a => { const r = by[a.id] || (by[a.id] = { miss: 0, last: [] }); if (!a.ok) r.miss++; r.last.push(a.ok); });
  return Object.entries(by).filter(([id, r]) => BY[id] && (r.miss >= 2 || (r.last.length >= 2 && !r.last[r.last.length - 1] && !r.last[r.last.length - 2]))).map(([id]) => BY[id]).slice(-8);
}

function vPlan() {
  const methods = [['Spaced practice', '0.85', 85, 'Misses come back after 1, 3, 7 and 14 days.'], ['Practice testing', '0.74', 74, 'Timed sections, official sets and full tests, always with feedback after.'], ['Elaborative interrogation', '0.56', 56, 'Every explanation says why the right answer is right and names the trap.'], ['Interleaving', '0.47', 47, 'Each block mixes the focus skill with others from its area.'], ['Rereading, highlighting', '0.44 to 0.47', 45, 'Weakest. This app never asks you to reread notes.']];
  return '<div class="dark hero col" style="gap:8px"><a href="#today" style="color:#9fb6ff;font-weight:600;text-decoration:none;padding:6px 0">Back</a><h1 style="font-size:34px">How this plan works</h1><p style="opacity:.85">Every choice traces back to your score report, your own answers or a study. Here is the reasoning, ' + P.name + '.</p></div><main>' +
    '<h2>1. Where the points are</h2><p class="small mute">' + BD() + ' SAT, by domain. Red bars are the weak ones, and they get most of the time.</p>' +
    P.domains.map(d => '<div class="row" style="gap:8px"><div class="small" style="width:132px;flex:none">' + d.short + '</div><div class="track" style="height:12px"><i style="width:' + d.w + '%;background:' + (d.weak ? 'var(--hot)' : 'var(--blue)') + '"></i></div><div class="small mute" style="width:76px;text-align:right;white-space:nowrap;flex:none">' + d.sat + '</div></div>').join('') +
    (P.story ? '<div class="soft">' + esc(P.story) + '</div>' : '') +
    '<h2>2. How the app adapts</h2><p>Each of the 16 skills has a mastery score. It starts from your ' + BD() + ' report, and your own answers take over fast. It uses your last 20 answers in that skill. A right answer counts 1, a right but slow answer 0.6, and a miss 0. Official Question Bank sets count too. Every miss you log from a full test or the Question Bank counts double, because those are the real thing.</p>' +
    '<div class="soft">Every morning the plan picks your lowest grammar skill, your lowest reading skill and your lowest math skill, and builds the day around them. Below 60% you get easy and medium questions to fix the rule. From 60 to 85% you get medium and hard. Above 85% you get only hard. Once a whole area is above 85%, 15 minutes a week move from it to your weakest area. Your current scores are on the Progress tab.</div>' +
    '<h2>3. How time is counted</h2><p>The clock at the top of each set counts only time you actually work in the app. It stops when you switch apps, and pauses after 90 seconds with no tap or key (3 minutes in a timed section, since passages take longer). Finishing fast does not finish the day. Your target is real minutes: 35 on weekdays, 90 on Saturdays, about 4.5 hours a week. Official sets in the Question Bank are timed from when you open them.</p>' +
    '<h2>4. Module 1 is the gate</h2><p>Each section has two modules. Module 1 decides whether Module 2 is the harder or easier version. Scoring uses Item Response Theory, so harder questions you get right carry more weight.</p>' +
    '<div class="hotbox">So careless misses in Module 1 are the most expensive mistakes you can make. Log them with the module, and the app watches for them. College Board confirms the routing but does not publish how much the easier route caps a score.</div>' +
    '<h2>5. Methods ranked by evidence</h2><p class="small mute">Effect sizes (d) from a meta analysis of ten study techniques, Donoghue and Hattie, 2021. Bigger is better.</p>' +
    methods.map(m => '<div class="col" style="gap:4px"><div class="row sp small"><span class="b">' + m[0] + '</span><span>d = ' + m[1] + '</span></div><div class="track"><i style="width:' + m[2] + '%;background:' + (m[2] < 46 ? '#b8c0cc' : 'var(--ink)') + '"></i></div><div class="small mute">' + m[3] + '</div></div>').join('') +
    '<h2>6. Hours, honestly</h2><div class="row"><div class="soft" style="flex:1"><div class="num b" style="font-size:26px">+90</div><div class="small mute">avg with 6 to 8 hours of official practice</div></div><div class="soft" style="flex:1"><div class="num b" style="font-size:26px">+115</div><div class="small mute">avg with 20 hours</div></div></div>' +
    '<p class="small">College Board and Khan Academy data on about 250,000 students. It is a correlation, not proof, and most of those students started lower than you. Coaching studies (Briggs) show raw hours matter less than targeted practice with feedback. Your plan is about 45 hours aimed at your gaps.</p>' +
    '<h2>7. Where questions come from</h2><p class="small">' + BANK.length + ' questions live in this app, written for this plan and not copied from College Board. Once a week your Claude writes 20 more, aimed at your weakest skills, through the weekly check-in on the Progress tab. Official College Board questions stay on their site: the Question Bank for official sets and Bluebook for the five full tests.</p>' +
    '<h2>8. Pace</h2><p>Reading and Writing: 27 questions in 32 minutes, about 71 seconds each. Math: 22 in 35 minutes, about 95 seconds each. A right answer that took over 1.5 times the pace still comes back for review.</p>' +
    '<h2>9. What changed on recent tests</h2><p class="small">Student and tutor reports from 2026 (not official): longer science passages in Module 2, more sentence boundary and modifier questions, more "question or statement" punctuation, and harder transitions built on small phrases like "to this end." The grammar bank leans into those.</p>' +
    '<a class="btn dk" href="#today">Back to today</a></main>';
}

function ruleHTML(r, n, total) {
  return '<div class="card" style="gap:10px">' + (n != null ? '<div class="small b mute">Rule ' + (n + 1) + ' of ' + total + '</div>' : '') + '<h2 style="margin:0">' + esc(r.t) + '</h2><p>' + esc(r.r) + '</p>' +
    '<div class="col" style="gap:6px">' + r.ex.map(([x, v]) => '<div class="ex' + (/^Wrong/.test(v) ? ' no' : '') + '"><div class="exs">' + esc(x) + '</div><div class="small">' + esc(v) + '</div></div>').join('') + '</div>' +
    '<div class="hotbox"><b>How the test catches you:</b> ' + esc(r.trap) + '</div><div class="soft"><b>Fast check:</b> ' + esc(r.tip) + '</div></div>';
}
function vLearn() {
  const L = S.lesson, les = L && LES[L.skill];
  if (!les) return '<main><h1>No lesson open</h1><a class="btn" href="#rules">All rules</a></main>';
  const m = mastery(L.skill), head = '<div class="row" style="padding:12px 20px;border-bottom:1px solid var(--line)"><a href="' + (L.back === 'drill' ? '#drill' : L.blockId ? '#today' : '#rules') + '" style="font-weight:600;text-decoration:none;padding:8px 0">Back</a><span class="small b mute" style="flex:1">' + esc(L.skill) + ' \u00b7 ' + Math.round(m.m * 100) + '% mastery</span>' + clockPill() + '</div>';
  if (L.mode === 'all') {
    return head + '<main>' + (L.back === 'drill' ? '<div class="hotbox"><b>' + esc(L.skill) + ' is not clicking yet.</b> Here are the rules again. Read the one that matches the question you just missed, then go back. Two easier questions on this skill were added to your set.</div>' : '<h1 style="font-size:32px">' + esc(L.skill) + '</h1>') +
      '<p class="mute">' + esc(les.intro) + '</p>' + les.rules.map((r, i) => ruleHTML(r, i, les.rules.length)).join('') +
      (L.back === 'drill' ? '<a class="btn dk" href="#drill">Back to the set</a>' : '<button class="btn" data-act="lcheck">Practice: 4 questions on ' + esc(L.skill.toLowerCase()) + '</button><a class="btn ol" href="#rules">All skills</a>') + '</main>';
  }
  const key = L.skill + ':' + L.rule; if (S.seenRules[key] !== today()) { S.seenRules[key] = today(); save(); }
  const r = les.rules[L.rule];
  return head + '<main><div class="small b" style="color:var(--ok)">Learn \u00b7 ' + esc(L.skill) + '</div>' + (L.rule === 0 ? '<p class="mute">' + esc(les.intro) + '</p>' : '') + ruleHTML(r, L.rule, les.rules.length) +
    '<button class="btn" data-act="lcheck">Check it: 2 questions</button><button class="btn ol sm" data-act="lall">See every ' + esc(L.skill.toLowerCase()) + ' rule</button></main>';
}
function vRules() {
  const groups = [['Grammar', GRAMMAR], ['Reading and writing', READING.concat(INFO)], ['Math', MATHS]];
  return '<main><h1 style="font-size:34px">Rules library</h1><p class="mute">Every rule the plan teaches, by skill. Open one any time.</p>' +
    groups.map(([g, list]) => '<div class="col" style="gap:8px"><div class="small b">' + g + '</div>' + list.filter(s => LES[s]).map(s => { const p = Math.round(mastery(s).m * 100), L = LES[s], seen = L.rules.filter((_, i) => S.seenRules[s + ':' + i]).length; return '<button class="ch" data-act="rule" data-s="' + esc(s) + '"><span class="t"><b>' + esc(s) + '</b><br><span class="small mute">' + seen + ' of ' + L.rules.length + ' rules learned \u00b7 ' + p + '% mastery</span></span><span style="font-size:20px">\u203a</span></button>'; }).join('') + '</div>').join('') +
    '<a class="btn ol" href="#today">Back to today</a></main>' + nav();
}
function qView(q, picked, reveal, extra) {
  const stem = '<p class="stem">' + esc(q.stem) + '</p><p class="mute" style="font-size:15px">' + esc(q.q) + '</p>';
  const ch = q.ch.map((c, i) => {
    let cls = 'ch', tag = '';
    if (reveal) { if (i === q.a) { cls += ' good'; tag = 'Correct'; } else if (i === picked) { cls += ' bad'; tag = 'Your pick'; } }
    else if (i === picked) cls += ' sel';
    return '<button class="' + cls + '" data-act="pick" data-i="' + i + '"' + (reveal ? ' disabled' : '') + '><span class="l">' + 'ABCD'[i] + '</span><span class="t">' + esc(c) + '</span><span class="tag">' + tag + '</span></button>';
  }).join('');
  return stem + '<div class="col" style="gap:8px">' + ch + '</div>' + (extra || '');
}

function vDrill() {
  const ss = S.session;
  if (!ss || ss.date !== today()) return '<main><h1>No set running</h1><a class="btn" href="#today">Back to today</a></main>';
  const b = blockById(ss.blockId);
  if (ss.done || ss.idx >= ss.queue.length) {
    ss.done = true; if (b && !b.done) { b.done = true; b.right = ss.right; b.n = ss.queue.length; } save();
    const nb = nextBlock(), misses = ss.queue.length - ss.right;
    return '<main><div class="small b mute">' + esc(b ? b.title : 'Set') + '</div><h1>' + ss.right + ' of ' + ss.queue.length + '</h1><p>' + (b && b.secs ? mmss(b.secs) + ' of real work. ' : '') + (misses ? misses + (misses > 1 ? ' misses come' : ' miss comes') + ' back tomorrow. ' : 'Clean block. ') + 'Today: ' + Math.floor(dayTotal(today()) / 60) + ' of ' + ensureDay().target + ' min.</p>' +
      (nb ? '<div class="soft"><b>Next:</b> ' + esc(nb.title) + (nb.mins ? ', about ' + nb.mins + ' min' : '') + '</div><button class="btn" data-act="block" data-b="' + nb.id + '">' + (nb.kind === 'official' || nb.kind === 'test' || nb.kind === 'log' ? 'See it on Today' : nb.kind === 'learn' ? 'Start the lesson' : 'Start next block') + '</button>' : '') +
      '<a class="btn ol" href="#today">Back to today</a></main>';
  }
  const q = BY[ss.queue[ss.idx]];
  if (!q) { ss.idx++; save(); return vDrill(); }
  const reveal = ss.picked != null, it = S.items[q.id];
  const ms = mastery(q.skill);
  let extra = '';
  if (reveal) {
    const ok = ss.picked === q.a;
    extra = '<div class="card"><div class="num b" style="font-size:17px">' + (ok ? 'Right. Here is why it works' : 'Why ' + 'ABCD'[q.a] + ' is right') + '</div><p style="font-size:14px">' + esc(q.why) + '</p><div class="soft" style="font-size:13px"><b>The trap:</b> ' + esc(q.trap) + '</div></div>' +
      (!ok && ss.alert === q.skill ? '<div class="hotbox col" style="gap:8px"><div><b>' + esc(q.skill) + ' is not clicking yet.</b> ' + esc(ss.alertWhy || '') + ' Here is the rule again before you go on. Two easier ' + esc(q.skill.toLowerCase()) + ' questions were added to this set.</div><button class="btn sm dk" data-act="reteach" data-s="' + esc(q.skill) + '">Review the rule</button></div>' : '') +
      (ok ? '' : '<div class="col"><div class="small b">Why did you miss it? (logs it)</div><div class="chips">' + REASONS.map(r => '<button class="chip' + (ss.reason === r ? ' on' : '') + '" data-act="reason" data-r="' + r + '">' + r + '</button>').join('') + '</div></div>') +
      '<div class="small mute">' + (ok ? (n => 'Comes back in ' + n + (n === 1 ? ' day.' : ' days.'))(SR[Math.max(0, (S.items[q.id] || {}).box || 0)]) : 'Comes back tomorrow, then in 3 days, then 7.') + ' ' + esc(q.skill) + ' mastery now ' + Math.round(ms.m * 100) + '%.</div>' +
      '<button class="btn dk" data-act="next">' + (ss.idx + 1 < ss.queue.length ? 'Next question' : 'Finish block') + '</button>';
  }
  return '<div class="row" style="padding:12px 20px;border-bottom:1px solid var(--line)"><a href="#today" style="font-weight:600;text-decoration:none;padding:8px 0">Back</a><div class="track" style="height:6px"><i style="width:' + (100 * ss.idx / ss.queue.length) + '%;background:var(--ink)"></i></div><span class="small b mute">' + (ss.idx + 1) + ' of ' + ss.queue.length + '</span>' + clockPill() + '</div>' +
    '<main><div class="row sp small b"><span style="color:' + (q.sec === 'math' ? 'var(--blue)' : 'var(--hotText)') + '">' + (b && b.kind === 'review' ? 'Review \u00b7 ' : '') + esc(q.skill) + ' \u00b7 ' + LV[q.lv || 2] + '</span><span class="mute">' + (ms.seen ? Math.round(ms.m * 100) + '% mastery' : (it ? 'Seen ' + it.seen + 'x' : 'New')) + '</span></div>' +
    qView(q, ss.picked, reveal, extra) + '</main>';
}

function struggle(ss, q) {
  const sk = q.skill; ss.alerted = ss.alerted || {};
  if (ss.alerted[sk]) return;
  const inSet = ss.queue.slice(0, ss.idx + 1).filter((id, i) => BY[id] && BY[id].skill === sk && ss.res[i] === false).length;
  const last5 = S.attempts.filter(a => BY[a.id] && BY[a.id].skill === sk).slice(-5), miss5 = last5.filter(a => !a.ok).length;
  if (inSet < 2 && !(last5.length >= 5 && miss5 >= 3)) return;
  ss.alerted[sk] = true; ss.alert = sk;
  ss.alertWhy = inSet >= 2 ? inSet + ' misses on it in this set.' : miss5 + ' of your last 5 missed.';
  const add = pick(x => x.skill === sk && (x.lv || 2) <= 2, 2, new Set(ss.queue), 1);
  ss.queue.splice(ss.idx + 1, 0, ...add);
}
function startMini(sec, blockId) {
  const n = sec === 'rw' ? 10 : 8, secs = sec === 'rw' ? 720 : 780;
  const skills = sec === 'rw' ? GRAMMAR.concat(READING, INFO) : MATHS;
  const w = weakest(skills, 3).map(x => x.s), skip = new Set(), ids = [];
  w.forEach(s => pick(q => q.skill === s, sec === 'rw' ? 2 : 2, skip, 3).forEach(i => { ids.push(i); skip.add(i); }));
  pick(q => skills.includes(q.skill), n - ids.length, skip, 3).forEach(i => ids.push(i));
  shuffle(ids);
  S.mini = { sec, ids, ans: ids.map(() => null), ms: ids.map(() => 0), flag: ids.map(() => false), idx: 0, secs, started: Date.now(), qStart: Date.now(), done: false, blockId };
  save(); go('mini');
}
function miniLeft() { return Math.max(0, S.mini.secs - Math.floor((Date.now() - S.mini.started) / 1000)); }
function tick() {
  if (!S.mini || S.mini.done) return;
  const left = miniLeft(), el = document.getElementById('clock');
  if (el) el.textContent = mmss(left);
  if (left <= 0) finishMini();
}
function stampQ() { const m = S.mini; m.ms[m.idx] += Date.now() - m.qStart; m.qStart = Date.now(); }
function finishMini() {
  const m = S.mini; if (!m || m.done) return;
  stampQ(); m.done = true; m.used = m.secs - miniLeft();
  const rows = m.ids.map((id, i) => ({ id, ok: m.ans[i] === BY[id].a, ms: m.ms[i], ans: m.ans[i] }));
  rows.forEach(r => record(r.id, r.ok, r.ms, 'mini'));
  S.minis.push({ at: today(), sec: m.sec, n: rows.length, right: rows.filter(r => r.ok).length, used: m.used, secs: m.secs, rows });
  const b = blockById(m.blockId); if (b) { b.done = true; b.right = rows.filter(r => r.ok).length; b.n = rows.length; }
  save(); go('results');
}
function vMini() {
  const m = S.mini;
  if (!m || m.done) return '<main><h1>Timed sections</h1><p>Short, timed, no feedback until the end. Same pace as the real test.</p><button class="btn" data-act="mini" data-sec="rw">Reading and Writing: 10 questions, 12 min</button><button class="btn dk" data-act="mini" data-sec="math">Math: 8 questions, 13 min</button><a class="btn ol" href="#today">Back</a></main>';
  const q = BY[m.ids[m.idx]], answered = m.ans.filter(a => a != null).length;
  const elapsed = m.secs - miniLeft(), expected = m.idx * PACE[m.sec];
  const pace = elapsed <= expected + 20 ? 'on pace' : 'behind pace';
  return '<div class="dark" style="padding:14px 20px;display:flex;flex-direction:column;gap:10px"><div class="row sp"><span class="small b" style="opacity:.85">Timed \u00b7 ' + (m.sec === 'rw' ? 'Reading and Writing' : 'Math') + '</span><span id="clock" class="num b" style="font-size:26px">' + mmss(miniLeft()) + '</span></div>' +
    '<div class="dots">' + m.ids.map((_, i) => '<span style="background:' + (i === m.idx ? '#9fb6ff' : m.flag[i] ? 'var(--hot)' : m.ans[i] != null ? '#fff' : '#3a404a') + '"></span>').join('') + '</div>' +
    '<div class="row sp small" style="opacity:.85"><span>Question ' + (m.idx + 1) + ' of ' + m.ids.length + ' \u00b7 ' + answered + ' answered</span><span>' + PACE[m.sec] + ' sec each, ' + pace + '</span></div></div>' +
    '<main><div class="row sp"><span class="small b mute">' + esc(q.skill) + '</span>' + clockPill() + '</div>' +
    qView(q, m.ans[m.idx], false) +
    '<div class="row" style="margin-top:6px"><button class="btn ol" data-act="mprev"' + (m.idx ? '' : ' disabled') + '>Back</button>' + (m.idx + 1 < m.ids.length ? '<button class="btn dk" data-act="mnext">Next</button>' : '<button class="btn" data-act="msubmit">Submit</button>') + '</div>' +
    '<div class="row sp"><button class="btn ol sm" style="width:auto;min-height:40px;font-size:14px" data-act="flag">' + (m.flag[m.idx] ? 'Unmark' : 'Mark for review') + '</button><span class="small mute">No feedback until the end.</span></div></main>';
}
function vResults() {
  const r = S.minis[S.minis.length - 1];
  if (!r) return '<main><h1>No timed section yet</h1><a class="btn" href="#today">Back to today</a></main>';
  const pace = PACE[r.sec];
  const slow = r.rows.map((x, i) => ({ ...x, i })).filter(x => x.ok && x.ms / 1000 > pace * 1.5);
  const missed = r.rows.filter(x => !x.ok);
  const missSkills = {}; missed.forEach(x => { const s = BY[x.id].skill; missSkills[s] = (missSkills[s] || 0) + 1; });
  const worst = Object.entries(missSkills).sort((a, b) => b[1] - a[1])[0];
  const fast = r.used < r.secs * 0.75;
  const read = missed.length === 0 ? 'Clean. ' + (fast ? 'You finished with lots of time left, so use it to double check, the way you would in Module 1.' : 'Pace and accuracy both held.') : (worst ? 'Misses cluster in ' + worst[0].toLowerCase() + '. ' : '') + (fast ? 'You had time left, so the misses were not about speed.' : 'Time was tight, so practice the first read: predict the answer before looking at the choices.');
  const nb = nextBlock();
  return '<main><div class="row sp"><span class="small b mute">Timed \u00b7 ' + (r.sec === 'rw' ? 'Reading and Writing' : 'Math') + '</span>' + clockPill() + '</div><h1>' + r.right + ' of ' + r.n + '</h1><p>' + mmss(r.used) + ' used of ' + mmss(r.secs) + '. ' + esc(read) + '</p>' +
    '<table class="tbl"><tr><th>#</th><th>Skill</th><th class="r">Time</th><th class="r">Result</th></tr>' +
    r.rows.map((x, i) => { const s = x.ms / 1000, sl = x.ok && s > pace * 1.5; return '<tr style="background:' + (!x.ok ? 'var(--hotBg)' : sl ? 'var(--soft)' : '#fff') + '"><td class="b">' + (i + 1) + '</td><td>' + esc(BY[x.id].skill) + '</td><td class="r">' + Math.round(s) + 's</td><td class="r b" style="color:' + (!x.ok ? 'var(--hotText)' : sl ? 'var(--ink)' : 'var(--ok)') + '">' + (!x.ok ? 'Miss' : sl ? 'Slow' : 'Right') + '</td></tr>'; }).join('') + '</table>' +
    (slow.length ? '<div class="soft"><b>Q' + slow.map(x => x.i + 1).join(', Q') + ' right but slow.</b> Over ' + Math.round(pace * 1.5) + ' seconds costs time you need later. Slow and right still goes into your review queue.</div>' : '') +
    (missed.length ? '<h2>Your misses, explained</h2>' + missed.map(x => { const q = BY[x.id]; return '<div class="card" style="gap:8px"><div class="small b" style="color:var(--hotText)">' + esc(q.skill) + '</div><p class="stem" style="font-size:15px">' + esc(q.stem) + '</p><div class="small">You picked <b>' + (x.ans == null ? 'nothing' : 'ABCD'[x.ans] + ' (' + esc(q.ch[x.ans]) + ')') + '</b>. Answer: <b>' + 'ABCD'[q.a] + ' (' + esc(q.ch[q.a]) + ')</b></div><p class="small">' + esc(q.why) + '</p><div class="soft small"><b>The trap:</b> ' + esc(q.trap) + '</div><div class="chips">' + REASONS.map(rr => '<button class="chip' + (x.reason === rr ? ' on' : '') + '" data-act="mreason" data-id="' + q.id + '" data-r="' + rr + '">' + rr + '</button>').join('') + '</div></div>'; }).join('') : '') +
    (nb ? '<button class="btn" data-act="block" data-b="' + nb.id + '">Next: ' + esc(nb.title) + '</button>' : '') + '<a class="btn ol" href="#today">Back to today</a></main>';
}

function vTests() {
  const t = today();
  const notes = ['Baseline check against your ' + BD() + ' ' + P.baseline.total + '. Take it cold, no prep that morning.', 'Second data point. The projection needs two. Grammar should read 680 or higher by now.', 'Halfway check. The plan will already have shifted time toward whatever is still weak.', 'Last chance to fix a pacing problem before the final test.', 'The last full test. After this, only light sets and a steady sleep schedule.'];
  const rows = P.fullTests.map((d, i) => {
    const got = S.tests.find(x => x.date === d && x.kind === 'Bluebook');
    const isNext = !got && d >= t && !P.fullTests.slice(0, i).some(dd => dd >= t && !S.tests.find(x => x.date === dd));
    return { d, name: 'Full practice test ' + (i + 1), note: notes[i], got, isNext, past: d < t };
  });
  const items = [];
  rows.forEach(r => { items.push(r); if (r.d === '2027-02-06') items.push({ d: P.regDeadline, name: 'Register for March 6', note: 'Regular deadline. Late registration ends ' + nice(P.lateDeadline) + '.', key: true }); });
  items.push({ d: P.testDate, name: 'SAT', note: 'Check in 7:45 AM. Bring the admission ticket and photo ID.', key: true });
  return '<main><h1 style="font-size:34px">Tests to March 6</h1><p class="mute">Five full practice tests in Bluebook, every other Saturday at 8:00 AM. Everything else happens in this app.</p><div>' +
    items.map(r => { const dotc = r.key ? 'var(--hotText)' : r.got ? 'var(--ink)' : r.isNext ? 'var(--hot)' : '#b8c0cc'; const fill = r.key || r.got ? dotc : '#fff';
      return '<div class="tl"><div class="rail"><div class="dot" style="border-color:' + dotc + ';background:' + fill + '"></div><div class="ln"></div></div><div class="col" style="gap:1px;flex:1;padding-bottom:14px"><div class="row sp small mute"><span>' + nice(r.d) + (r.isNext && r.d > t ? ' \u00b7 in ' + daysBetween(t, r.d) + ' days' : '') + '</span><span class="b" style="color:var(--ink)">' + (r.got ? r.got.total + ' (' + r.got.rw + ' / ' + r.got.math + ')' : '') + '</span></div><div class="b">' + r.name + '</div><div class="small mute">' + r.note + '</div>' +
      (!r.key && !r.got && (r.isNext || r.past) ? '<details' + (r.isNext && r.d <= t ? ' open' : '') + '><summary class="small b" style="cursor:pointer;padding:6px 0;color:var(--blue)">Enter score</summary><div class="row" style="margin-top:6px"><div class="col" style="flex:1"><label for="rw-' + r.d + '">Reading and Writing</label><input id="rw-' + r.d + '" inputmode="numeric" placeholder="RW"></div><div class="col" style="flex:1"><label for="m-' + r.d + '">Math</label><input id="m-' + r.d + '" inputmode="numeric" placeholder="Math"></div></div><button class="btn sm dk" style="margin-top:8px" data-act="savetest" data-d="' + r.d + '">Save score</button></details>' : '') +
      '</div></div>'; }).join('') + '</div>' +
    '<div class="soft">Every two weeks is enough to measure change and leaves room to fix what each test shows. Start at 8:00 AM, no phone, real breaks, so test day feels routine. <a href="' + P.links.bluebook + '" target="_blank" rel="noopener">Bluebook</a> is only for these five tests.</div></main>' + nav();
}

function vLog() {
  const b = {}; REASONS.forEach(r => b[r] = 0); S.misses.forEach(m => { if (b[m.reason] != null) b[m.reason]++; });
  const mx = Math.max(1, ...Object.values(b));
  const top = Object.entries(b).sort((x, y) => y[1] - x[1])[0];
  const m1c = S.misses.filter(m => m.module === '1' && m.reason === 'Careless').length;
  const sk = {}; S.misses.forEach(m => sk[m.skill] = (sk[m.skill] || 0) + 1);
  const topSk = Object.entries(sk).sort((x, y) => y[1] - x[1]).slice(0, 4);
  const advice = { 'Careless': 'Slow down on Module 1 and reread the question line before you pick.', 'Trap answer': 'Predict the answer in your own words before you look at the choices, then eliminate.', 'Didn\u2019t know rule': 'These are fixable fast. The rule comes back in your review queue until it sticks.', 'Ran out of time': 'The timed sections on Wednesday and Friday train this. Skip and flag anything over 90 seconds.' };
  const d = S.logDraft || {};
  return '<main><div class="row sp"><h1 style="font-size:34px">Log a miss</h1>' + clockPill() + '</div><p class="mute">For misses on full practice tests and official sets. Misses in this app log themselves. Logged misses count double in that skill.</p>' +
    '<div class="row"><div class="col" style="flex:2"><label for="lg-skill">Skill</label><select id="lg-skill">' + SKILLS.map(s => '<option' + (d.skill === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div><div class="col" style="flex:1"><label for="lg-mod">Module</label><select id="lg-mod"><option value="1"' + (d.module === '1' ? ' selected' : '') + '>1</option><option value="2"' + (d.module === '2' ? ' selected' : '') + '>2</option><option value="?"' + (d.module === '?' ? ' selected' : '') + '>Not sure</option></select></div></div>' +
    '<div class="col"><label for="lg-src">Source</label><select id="lg-src">' + ['Full practice test', 'Question Bank', 'Other'].map(s => '<option' + (d.source === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' +
    '<div class="small b">Why did you miss it?</div><div class="chips">' + REASONS.map(r => '<button class="chip' + (d.reason === r ? ' on' : '') + '" data-act="lgreason" data-r="' + r + '">' + r + '</button>').join('') + '</div>' +
    '<div class="col"><label for="lg-note">Note (optional)</label><input id="lg-note" placeholder="Test 2, RW module 2, question 14"></div>' +
    '<button class="btn" data-act="savemiss">Save miss</button>' +
    '<div class="b" style="padding-top:4px">All misses \u00b7 ' + S.misses.length + '</div>' +
    REASONS.map(r => '<div class="row"><div class="small" style="width:118px;flex:none">' + r + '</div><div class="track" style="height:20px;border-radius:6px"><i style="width:' + (100 * b[r] / mx) + '%;border-radius:6px;background:' + (top && r === top[0] && top[1] ? 'var(--hot)' : r === 'Careless' ? 'var(--ink)' : 'var(--blue)') + '"></i></div><div class="small b" style="width:24px;text-align:right">' + b[r] + '</div></div>').join('') +
    (S.misses.length ? '<div class="card" style="gap:6px;font-size:14px"><div><b>Read:</b> ' + esc(top[0].toLowerCase()) + ' is your biggest bucket. ' + esc(advice[top[0]]) + '</div>' + (m1c ? '<div>' + m1c + ' careless miss' + (m1c > 1 ? 'es' : '') + ' in Module 1, the expensive spot.</div>' : '') + (topSk.length ? '<div class="mute">Most missed skills: ' + topSk.map(([s, n]) => esc(s) + ' (' + n + ')').join(', ') + '</div>' : '') + '</div>' : '<div class="soft">Nothing logged yet. After each full test, log every miss here. It takes about 10 seconds each, and it is how the plan learns what to give you.</div>') +
    (S.misses.length ? '<h2>Recent</h2>' + S.misses.slice(-6).reverse().map(m => '<div class="soft small"><b>' + esc(m.skill) + '</b> \u00b7 ' + esc(m.reason) + ' \u00b7 Module ' + esc(m.module) + '<br><span class="mute">' + nice(m.at) + ' \u00b7 ' + esc(m.source) + (m.note && !BY[m.note] ? ' \u00b7 ' + esc(m.note) : '') + '</span></div>').join('') : '') +
    '</main>' + nav();
}

function vProgress() {
  const pr = projection();
  const scale = v => Math.max(0, Math.min(100, (v - 1300) / 300 * 100));
  const hist = (P.psat ? [{ d: 'PSAT', v: P.psat.total, off: 1 }] : []).concat([{ d: BD() + ' SAT', v: P.baseline.total, off: 1 }]).concat(S.tests.filter(x => x.kind === 'Bluebook').sort((a, b) => a.date < b.date ? -1 : 1).map(x => ({ d: nice(x.date).slice(4), v: x.total })));
  const ws = weekStart(today()), wk = weekTime(ws), last = weekTime(addDays(ws, -7)), wt = weekTargets();
  const groups = [['Grammar', GRAMMAR], ['Reading skills', READING.concat(INFO)], ['Math', MATHS]];
  return '<div class="dark" style="padding:22px 20px 18px;display:flex;flex-direction:column;gap:8px">' +
    (pr ? '<div class="small b" style="opacity:.85">Projected March 6 score</div><div class="row" style="align-items:baseline"><span class="num b" style="font-size:48px;line-height:1">' + pr.p + '</span><span style="opacity:.85">likely ' + pr.lo + ' to ' + pr.hi + '</span></div>' +
      '<div style="position:relative;height:26px"><div style="position:absolute;left:0;right:0;top:11px;height:4px;background:#3a404a;border-radius:2px"></div><div style="position:absolute;left:' + scale(pr.lo) + '%;width:' + (scale(pr.hi) - scale(pr.lo)) + '%;top:8px;height:10px;background:var(--hot);border-radius:5px"></div><div style="position:absolute;left:' + scale(P.baseline.total) + '%;top:0;width:3px;height:26px;background:#9fb6ff"></div><div style="position:absolute;left:' + scale(P.goal) + '%;top:0;width:3px;height:26px;background:#fff"></div></div>' +
      '<div class="row sp small" style="opacity:.85"><span>1300</span><span>blue ' + P.baseline.total + ' ' + BD() + ' \u00b7 white goal ' + P.goal + '</span><span>1600</span></div><div class="small" style="opacity:.8">' + esc(pr.note) + ' The \u00b140 range matches the band College Board printed on your report (' + (P.baseline.total - 40) + ' to ' + (P.baseline.total + 40) + ').</div>'
      : '<div class="small b" style="opacity:.85">Projected March 6 score</div><div class="num b" style="font-size:30px">After full test 1</div><div class="small" style="opacity:.85">Enter a full practice test score on the Tests tab and the projection appears here. Baseline: ' + BD() + ' SAT ' + P.baseline.total + ' (' + P.baseline.rw + ' / ' + P.baseline.math + ').</div>') +
    '</div><main>' +
    '<div class="soft"><b>Insight.</b> ' + esc(insight()) + '</div>' +
    '<a href="#plan" class="row sp dark" style="border-radius:14px;padding:14px 16px;text-decoration:none"><span class="col" style="gap:2px"><span class="b" style="font-size:15px">How this plan works</span><span class="small" style="opacity:.8">Your scores, how it adapts, how time is counted</span></span><span style="font-size:22px">\u203a</span></a>' +
    '<h2>Score history</h2>' + hist.map(h => '<div class="row"><div class="small" style="width:84px;flex:none">' + esc(h.d) + '</div><div class="track" style="height:18px;border-radius:6px"><i style="width:' + scale(h.v) + '%;border-radius:6px;background:' + (h.off ? '#b8c0cc' : 'var(--blue)') + '"></i></div><div class="small b" style="width:44px;text-align:right">' + h.v + '</div></div>').join('') + '<div class="small mute">Grey bars are official scores. Blue are your full practice tests. Axis starts at 1300.</div>' +
    '<h2>Study time</h2><div class="row"><div class="soft" style="flex:1"><div class="num b" style="font-size:24px">' + hm(wk.total) + '</div><div class="small mute">this week, real time</div></div><div class="soft" style="flex:1"><div class="num b" style="font-size:24px">' + hm(last.total) + '</div><div class="small mute">last week</div></div></div>' +
    ['g', 'c', 'm', 'x', 'o'].map(k => '<div class="row" style="gap:8px"><div class="small" style="width:108px;flex:none">' + AREA[k] + '</div><div class="track" style="height:10px"><i style="width:' + (wt[k] ? Math.min(100, pct(wk[k] / 60, wt[k])) : 0) + '%;background:' + (k === 'm' ? 'var(--blue)' : k === 'x' || k === 'o' ? 'var(--ink)' : 'var(--hot)') + '"></i></div><div class="small mute" style="width:78px;text-align:right;flex:none">' + Math.round(wk[k] / 60) + (wt[k] ? ' / ' + wt[k] : '') + ' min</div></div>').join('') +
    '<div class="small mute">Weekly targets start at 85 grammar, 75 reading, 70 math and 45 timed. When an area passes 85% mastery, 15 minutes move to your weakest one.' + (wk.t ? ' Full tests this week: ' + hm(wk.t) + '.' : '') + '</div>' +
    '<h2>Skill mastery</h2><p class="small mute">What the daily plan is built from. Lowest in each group leads the next day.</p>' +
    groups.map(([g, list]) => '<div class="col" style="gap:6px"><div class="small b">' + g + '</div>' + list.map(s => { const m = mastery(s), p = Math.round(m.m * 100); return '<div class="row" style="gap:8px"><div class="small" style="width:132px;flex:none">' + esc(s.replace(' (notes)', '')) + '</div><div class="track" style="height:10px"><i style="width:' + p + '%;background:' + (p < 60 ? 'var(--hot)' : p < 85 ? 'var(--ink)' : 'var(--blue)') + '"></i><span style="position:absolute;left:85%;top:-3px;width:2px;height:16px;background:var(--mute)"></span></div><div class="small" style="width:70px;text-align:right;flex:none"><b>' + p + '%</b> <span class="mute">' + (m.n ? m.n : 'start') + '</span></div></div>'; }).join('') + '</div>').join('') +
    '<div class="small mute">The number after each score is how many of your answers it is based on. "start" means it is still the estimate from your score report. Tick at 85%.</div>' +
    '<div class="card" id="checkin"><div class="num b" style="font-size:17px">Weekly question refresh</div><p style="font-size:14px">This pops up on Sundays. You can also run it here. Your Claude writes 20 new questions aimed at what you keep missing.</p>' +
    (S.coach ? '<div class="soft small">Last sync ' + nice(S.coach.at) + (S.coach.focus.length ? '. Focus: ' + S.coach.focus.map(esc).join(', ') : '') + (S.coach.added ? '. Added ' + S.coach.added + (S.coach.added === 1 ? ' question' : ' questions') : '') + '.' + (coachLive() ? '' : ' Over a week old, so the plan is running on your numbers alone.') + '</div>' : '') +
    '<button class="btn sm ol" data-act="ckcopy">Copy check-in</button><textarea id="cktxt" placeholder="Paste Claude\u2019s reply here" aria-label="Claude reply" style="font-size:13px"></textarea><button class="btn sm dk" data-act="cksync">Add questions</button><p class="small mute">' + BANK.length + ' questions in your bank' + (S.packs.length ? ', ' + S.packs.length + ' written by your Claude' : '') + '.</p></div>' +
    '<details class="soft"><summary class="b" style="cursor:pointer">Backup and restore</summary><p class="small" style="margin:8px 0">Your progress lives on this device. Copy a backup now and then and keep it somewhere safe, like a note.</p><div class="row"><button class="btn sm dk" data-act="backup">Copy backup</button><button class="btn sm ol" data-act="restore">Restore</button></div><textarea id="restoretxt" placeholder="Paste a backup here, then press Restore" aria-label="Backup text" style="margin-top:8px"></textarea></details>' +
    '</main>' + nav();
}
function coachText() {
  const w = addDays(today(), -7), a = S.attempts.filter(x => x.at > w), wk = weekTime(weekStart(today())), wt = weekTargets();
  const by = {}; a.forEach(x => { const s = BY[x.id] ? BY[x.id].skill : '?'; by[s] = by[s] || [0, 0]; by[s][1]++; if (x.ok) by[s][0]++; });
  const ms = S.misses.filter(m => m.at > w), rb = {}; ms.forEach(m => rb[m.reason] = (rb[m.reason] || 0) + 1);
  const mini = S.minis.filter(m => m.at > w), off = S.official.filter(o => o.at > w), tests = S.tests.filter(t => t.kind === 'Bluebook'), pr = projection();
  return ['SAT weekly summary for ' + P.name + ', week ending ' + nice(today()),
    'Test: March 6, 2027 (' + daysBetween(today(), P.testDate) + ' days). Goal ' + P.goal + '.',
    'Baseline: ' + BD() + ' SAT ' + P.baseline.total + ' (RW ' + P.baseline.rw + ', Math ' + P.baseline.math + '). Domains: ' + P.domains.map(d => d.short + ' ' + d.sat + (d.weak ? ' (weak)' : '')).join(', ') + '.',
    'Real study time this week: ' + Math.round(wk.total / 60) + ' min (grammar ' + Math.round(wk.g / 60) + '/' + wt.g + ', reading ' + Math.round(wk.c / 60) + '/' + wt.c + ', math ' + Math.round(wk.m / 60) + '/' + wt.m + ', timed ' + Math.round(wk.x / 60) + '/' + wt.x + ').',
    'Questions in the app this week: ' + a.length + ', ' + a.filter(x => x.ok).length + ' right.',
    'By skill: ' + (Object.entries(by).map(([s, v]) => s + ' ' + v[0] + '/' + v[1]).join('; ') || 'none'),
    'Official Question Bank sets: ' + (off.map(o => o.skill + ' ' + o.right + '/' + o.n + ' (' + LV[o.lv] + ')').join('; ') || 'none'),
    'Lowest mastery now: ' + weakest(SKILLS, 4).map(x => x.s + ' ' + Math.round(x.m * 100) + '%').join(', ') + '.',
    'Misses logged this week: ' + ms.length + ' (' + (Object.entries(rb).map(([r, n]) => r + ' ' + n).join(', ') || 'none') + '). Module 1 careless: ' + ms.filter(m => m.module === '1' && m.reason === 'Careless').length + '.',
    'Timed sections: ' + (mini.map(m => (m.sec === 'rw' ? 'RW ' : 'Math ') + m.right + '/' + m.n + ' in ' + mmss(m.used)).join('; ') || 'none'),
    'Full practice tests so far: ' + (tests.map(t => nice(t.date) + ' ' + t.total + ' (' + t.rw + '/' + t.math + ')').join('; ') || 'none') + (pr ? '. Projection ' + pr.p + ' (' + pr.lo + '-' + pr.hi + ').' : '.'),
    'Streak: ' + S.streak.count + ' days.'].join('\n');
}
function checkinText() {
  const w = weakest(SKILLS.filter(x => !MATHS.includes(x)), 3).map(x => x.s).concat(weakest(MATHS, 1).map(x => x.s));
  const hq = hurting();
  return [coachText(), '',
    hq.length ? 'Questions I keep missing (write fresh questions that test the same rule with new content, never the same sentence):\n' + hq.map((q, i) => (i + 1) + '. [' + q.skill + '] ' + q.stem.replace(/\s+/g, ' ').slice(0, 220) + ' | Right answer: ' + q.ch[q.a]).join('\n') : 'No repeat misses yet.', '',
    '--- What I need back (one reply, JSON only) ---',
    'Write 20 new, original digital SAT practice questions for my app. Do not copy College Board questions.',
    (hq.length ? 'About 8 should retest the rules behind the questions I keep missing. The rest: ' : 'Split: ') + w.map((x, i) => x + ' ' + [5, 4, 3, 3][i]).join(', ') + '. Mostly lv 2 and 3.',
    'How to write them like the real digital SAT: Reading and Writing questions are one short passage (25 to 150 words) and one question with four choices. Grammar items use a blank and the line "Which choice completes the text so that it conforms to the conventions of Standard English?" Each wrong choice must be a real, common error (comma splice, wrong verb number, dangling modifier, the opposite meaning, a true but irrelevant detail). Words in context uses "Which choice completes the text with the most logical and precise word or phrase?" Transitions use "Which choice completes the text with the most logical transition?" Math is four choices, numbers that work out cleanly, and wrong choices that come from a specific mistake. Exactly one choice is correct. Solve every question yourself before answering, and check that "a" points to the right choice.',
    'Also add "note": 2 plain sentences on the pattern behind my misses. No pep talk.',
    'Reply with only this JSON, nothing before or after it:',
    '{"note": "text", "questions": [{"skill": "one of: ' + SKILLS.join(' | ') + '", "lv": 2, "stem": "passage or problem with ______ for a blank", "q": "question line", "ch": ["A", "B", "C", "D"], "a": 0, "why": "why the answer is right, 1 to 2 sentences", "trap": "why the most tempting wrong choice is wrong"}]}'].join('\n');
}
function addQuestions(arr) {
  const stamp = Date.now().toString(36); let ok = 0, bad = 0;
  (Array.isArray(arr) ? arr : []).forEach((x, i) => {
    const good = x && SK[x.skill] && typeof x.stem === 'string' && x.stem.trim() && Array.isArray(x.ch) && x.ch.length === 4 && x.ch.every(c => typeof c === 'string' && c.trim()) && new Set(x.ch).size === 4 && Number.isInteger(x.a) && x.a >= 0 && x.a <= 3 && typeof x.why === 'string';
    if (!good) { bad++; return; }
    S.packs.push({ id: 'k' + stamp + i, sec: MATHS.includes(x.skill) ? 'math' : 'rw', dom: SK[x.skill][0], skill: x.skill, lv: [1, 2, 3].includes(x.lv) ? x.lv : 2, stem: String(x.stem).slice(0, 2000), q: String(x.q || 'Which choice is correct?').slice(0, 400), ch: x.ch.map(c => String(c).slice(0, 400)), a: x.a, why: String(x.why).slice(0, 1200), trap: String(x.trap || '').slice(0, 800), pack: stamp });
    ok++;
  });
  return { ok, bad };
}
function syncCheckin(txt) {
  let v; const a = txt.indexOf('{'), b = txt.lastIndexOf('}'), la = txt.indexOf('[');
  try { v = la >= 0 && (a < 0 || la < a) ? { questions: JSON.parse(txt.slice(la, txt.lastIndexOf(']') + 1)) } : JSON.parse(txt.slice(a, b + 1)); } catch (e) { return 'That did not read as a reply. Copy Claude\u2019s whole answer, from { to }.'; }
  if (!v || typeof v !== 'object') return 'That did not read as a reply.';
  const focus = (Array.isArray(v.focus) ? v.focus : []).filter(x => SK[x]).slice(0, 3);
  let minutes = null;
  if (v.minutes && ['g', 'c', 'm', 'x'].every(k => Number.isFinite(v.minutes[k]) && v.minutes[k] >= 30 && v.minutes[k] <= 150)) {
    const tot = ['g', 'c', 'm', 'x'].reduce((s, k) => s + v.minutes[k], 0);
    if (tot >= 220 && tot <= 330) minutes = { g: Math.round(v.minutes.g), c: Math.round(v.minutes.c), m: Math.round(v.minutes.m), x: Math.round(v.minutes.x) };
  }
  const note = typeof v.note === 'string' ? v.note.slice(0, 600) : '';
  const r = addQuestions(v.questions);
  S.coach = { at: today(), focus, minutes, note, added: r.ok };
  save(); loadBank();
  return 'Added ' + r.ok + (r.ok === 1 ? ' question' : ' questions') + (r.bad ? ', ' + r.bad + ' skipped as incomplete' : '') + (focus.length ? '. Focus: ' + focus.join(', ') : '') + (v.minutes && !minutes ? '. Minute changes were outside the limits, so they were ignored' : '') + '.';
}

// ================= actions =================
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === 'block') { const b = blockById(el.dataset.b); if (!b) return; if (b.kind === 'checkin') go('progress'); else if (['official', 'test', 'log', 'note'].includes(b.kind)) go('today'); else startBlock(b); }
  else if (act === 'extra') startBlock(addExtraBlock());
  else if (act === 'rule') openLesson(el.dataset.s, 0, null, 'all');
  else if (act === 'lall') { S.lesson.mode = 'all'; save(); render(); }
  else if (act === 'reteach') { S.lesson = { skill: el.dataset.s, rule: 0, mode: 'all', back: 'drill' }; save(); go('learn'); }
  else if (act === 'lcheck') {
    const L = S.lesson, n = L.mode === 'all' ? 4 : 2, recent = new Set(S.attempts.slice(-60).map(a => a.id));
    let queue = pick(q => q.skill === L.skill && (q.lv || 2) <= 2 && !recent.has(q.id), n, new Set(), L.mode === 'all' ? 2 : 1);
    if (queue.length < n) queue = queue.concat(pick(q => q.skill === L.skill, n - queue.length, new Set(queue), 2));
    S.session = { date: today(), blockId: L.blockId, queue: shuffle(queue), idx: 0, right: 0, picked: null, t0: Date.now(), done: false };
    save(); go('drill');
  }
  else if (act === 'mini') startMini(el.dataset.sec);
  else if (act === 'away') { S.away = { b: el.dataset.b, t: Date.now() }; save(); }
  else if (act === 'offsave') {
    const b = blockById(el.dataset.b), g = id => document.getElementById(id + b.id);
    const r = parseInt(g('of-r-').value, 10), n = parseInt(g('of-n-').value, 10), mins = parseInt(g('of-m-').value, 10);
    if (!(n > 0 && n <= 50 && r >= 0 && r <= n)) { toast('Enter how many you got right out of how many'); return; }
    if (!(mins > 0 && mins <= 120)) { toast('Enter the minutes it took'); return; }
    S.official.push({ at: today(), skill: b.focus, n, right: r, lv: b.lv, mins }); bumpStreak();
    addTime(SK[b.focus][4], mins * 60); b.secs = mins * 60; b.done = true; b.right = r; b.n = n; S.away = null; save(); render();
    toast('Saved ' + r + ' of ' + n + '. Log any misses with the reason.');
  }
  else if (act === 'pick') {
    if (route === 'drill') { const ss = S.session; if (ss.picked != null) return; const q = BY[ss.queue[ss.idx]]; ss.picked = +el.dataset.i; ss.reason = null; const ok = ss.picked === q.a; if (ok) ss.right++; record(q.id, ok, Date.now() - ss.t0, 'drill'); (ss.res = ss.res || [])[ss.idx] = ok; if (!ok) struggle(ss, q); save(); render(); }
    else if (route === 'mini') { S.mini.ans[S.mini.idx] = +el.dataset.i; save(); render(); }
  }
  else if (act === 'reason') { const ss = S.session, q = BY[ss.queue[ss.idx]]; const prev = S.misses.find(m => m.sid === ss.date + ':' + ss.blockId + ':' + ss.idx); if (prev) prev.reason = el.dataset.r; else S.misses.push({ sid: ss.date + ':' + ss.blockId + ':' + ss.idx, at: today(), skill: q.skill, module: '?', reason: el.dataset.r, source: 'This app', note: q.id }); ss.reason = el.dataset.r; save(); render(); }
  else if (act === 'next') { const ss = S.session; ss.idx++; ss.picked = null; ss.reason = null; ss.alert = null; ss.t0 = Date.now(); if (ss.idx >= ss.queue.length) ss.done = true; save(); render(); }
  else if (act === 'flag') { S.mini.flag[S.mini.idx] = !S.mini.flag[S.mini.idx]; save(); render(); }
  else if (act === 'mnext' || act === 'mprev') { stampQ(); S.mini.idx += act === 'mnext' ? 1 : -1; save(); render(); }
  else if (act === 'msubmit') finishMini();
  else if (act === 'mreason') { const r = S.minis[S.minis.length - 1]; const row = r.rows.find(x => x.id === el.dataset.id); row.reason = el.dataset.r; const sid = 'mini:' + S.minis.length + ':' + row.id; const prev = S.misses.find(m => m.sid === sid); const q = BY[row.id]; if (prev) prev.reason = el.dataset.r; else S.misses.push({ sid, at: today(), skill: q.skill, module: '?', reason: el.dataset.r, source: 'Timed section', note: q.id }); save(); render(); }
  else if (act === 'lgreason') { S.logDraft = Object.assign(S.logDraft || {}, readLog(), { reason: el.dataset.r }); save(); render(); }
  else if (act === 'savemiss') { const d = Object.assign(S.logDraft || {}, readLog()); if (!d.reason) { toast('Pick why you missed it first'); return; } S.misses.push({ at: today(), skill: d.skill, module: d.module, reason: d.reason, source: d.source, note: d.note || '' }); S.logDraft = { skill: d.skill, module: d.module, source: d.source }; const lb = ensureDay().blocks.find(b => b.kind === 'log'); if (lb) { lb.right = (lb.right || 0) + 1; lb.sub = lb.right + ' logged today'; } save(); render(); toast('Saved. ' + S.misses.length + (S.misses.length === 1 ? ' miss' : ' misses') + ' logged.'); }
  else if (act === 'savetest') { const d = el.dataset.d, rw = +document.getElementById('rw-' + d).value, m = +document.getElementById('m-' + d).value; if (!(rw >= 200 && rw <= 800 && m >= 200 && m <= 800)) { toast('Scores run 200 to 800 per section'); return; } const had = S.tests.some(x => x.date === d); S.tests = S.tests.filter(x => x.date !== d); S.tests.push({ date: d, rw, math: m, total: rw + m, kind: 'Bluebook' }); if (!had) addTime('t', 134 * 60, d); const tb = S.day && S.day.date === today() && S.day.blocks.find(b => b.kind === 'test'); if (tb) tb.done = true; save(); render(); toast('Saved ' + (rw + m) + '. Now log the misses.'); }
  else if (act === 'ckcopy') copy(checkinText(), 'Copied. Paste it into your SAT project in Claude.', 'cktxt');
  else if (act === 'cklater') { S.ckSnooze = today(); save(); render(); }
  else if (act === 'cksync') { const msg = syncCheckin(document.getElementById('cktxt').value || ''); render(); toast(msg); }
  else if (act === 'setup') {
    const t = document.getElementById('setuptxt').value.trim();
    if (t.startsWith('{')) { try { const v = JSON.parse(t); if (!v || v.v !== 1 || !v.profile) throw 0; S = Object.assign(fresh(), v); Object.assign(P, S.profile); save(); loadBank(); go('today'); toast('Restored'); } catch (err) { toast('That backup could not be read'); } return; }
    const p = readProfile(t); if (!p) { toast('That code did not work. Copy the whole thing.'); return; }
    S.profile = p; Object.assign(P, p); S.day = null; save(); askPersist(); go('today'); toast('Your plan is ready');
  }
  else if (act === 'backup') copy(JSON.stringify(S), 'Backup copied');
  else if (act === 'restore') { try { const v = JSON.parse(document.getElementById('restoretxt').value); if (!v || v.v !== 1) throw 0; S = Object.assign(fresh(), v); if (S.profile) Object.assign(P, S.profile); save(); loadBank(); render(); toast('Restored'); } catch (err) { toast('That backup could not be read'); } }
});
function readLog() { const g = id => document.getElementById(id); return g('lg-skill') ? { skill: g('lg-skill').value, module: g('lg-mod').value, source: g('lg-src').value, note: g('lg-note').value.trim() } : {}; }
function copy(t, msg, fallbackId) {
  const fail = () => { const ta = fallbackId && document.getElementById(fallbackId); if (ta) { ta.value = t; ta.select(); } toast('Copy blocked here. The text is selected, copy it by hand.'); };
  try { navigator.clipboard.writeText(t).then(() => toast(msg), fail); } catch (e) { fail(); }
}
document.addEventListener('keydown', e => {
  if (route !== 'drill' && route !== 'mini') return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  const k = e.key.toUpperCase(), i = 'ABCD'.indexOf(k);
  if (i >= 0) { const b = document.querySelector('[data-act="pick"][data-i="' + i + '"]'); if (b && !b.disabled) b.click(); }
  else if (e.key === 'Enter') { const b = document.querySelector('[data-act="next"],[data-act="mnext"]'); if (b) b.click(); }
});
render();
}

// ================= phone app =================
function askPersist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { } }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
