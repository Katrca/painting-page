{
const $ = id => document.getElementById(id);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const TIMERS = [0, 5, 10, 15, 20, 30];
const REMINDERS = {
  reference: ['Reference', "Next one from this week's shortlist. One swap."],
  palette: ['Palette', "3 colors from today's palette + 1 optional accent."],
  done: ['Done looks like', 'One sentence, so I know when to stop.'],
  painting: PNC_CONTENT.copy.painting,
  thumb: PNC_CONTENT.thumbnails.card,
  thumbcopy: PNC_CONTENT.thumbnails.copy,
  photo: PNC_CONTENT.plan.photo,
  about: PNC_CONTENT.plan.about
};
const THUMB_MS = PNC_CONTENT.thumbnails.minutes * 60000;

// Every card is built from the checks library in content.js.
const LIB = PNC_CONTENT;
const cardLine = it => `<b>${it.label}:</b> ${it.line}`;
$('cards').innerHTML = LIB.quickIds.map(id =>
  `<article class="card" data-card="${id}"><h3><button type="button" class="pick">${LIB.cards[id].title}</button></h3>`
  + `<ul>${LIB.cardItems(id).map(it => `<li>${cardLine(it)}</li>`).join('')}</ul></article>`).join('');
$('full-list').innerHTML = LIB.cardItems('full').map(it => `<li>${cardLine(it)}</li>`).join('');

const cards = $$('[data-card]');
const cardEl = id => cards.find(c => c.dataset.card === id);
const COPY = PNC_CONTENT.copy;
const MODES = { copy: COPY, plan: PNC_CONTENT.plan };
const cardTitle = id => MODES[id]?.title ?? cardEl(id).querySelector('.pick').textContent;
const cardItems = id => MODES[id]?.checks ?? LIB.cardItems(id).map(cardLine);
const WILD_IDS = Object.keys(PNC.WILDS);
const WILD = PNC_CONTENT.wilds;

const setup = $('setup');
const focus = $('focus');
const roll = $('roll');
const toast = $('toast');
let session = PNC.getSession();
let pending = null;
let wildPicking = false;
const save = () => PNC.setSession(session);

/* ---------- start wizard ---------- */

// Step 0 starts with the last choices; Customize walks through timer, avoid card and wildcard.
// Skip on a step means "without it" (timer off, no avoid card, no wildcard).
const chip = (name, value, label, checked) =>
  `<label><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span>${esc(label)}</span></label>`;
const steps = $$('.step', setup);
const picked = name => setup.querySelector(`input[name=${name}]:checked`)?.value;

function showStep(n) {
  steps.forEach(s => { s.hidden = +s.dataset.step !== n; });
  $$('.dots', steps[n]).forEach(d => [...d.children].forEach((i, k) => i.classList.toggle('on', k < n)));
  steps[n].querySelector('.btn')?.focus();
}

function describe(p) {
  const parts = [];
  if (p.thumb) parts.push('thumbnail first');
  if (p.timer) parts.push(`${p.timer} min timer`);
  if (p.avoid) parts.push('avoid card');
  if (p.wild === 'surprise') parts.push('surprise wildcard');
  else if (p.wild in WILD) parts.push(`${PNC.WILDS[p.wild]} wildcard`);
  return parts.length ? `Last time: ${parts.join(' · ')}` : 'Just the card, nothing extra.';
}

function openSetup(id, source) {
  const plan = id === 'plan';
  const prefs = plan ? { timer: PNC.getPrefs().timer } : PNC.getPrefs();
  pending = { id, source };
  // Plan a photo has nothing to customize but the timer, so its wizard is only that step.
  setup.classList.toggle('plan', plan);
  $('setup-title').textContent = plan ? 'Ready to plan?' : 'Ready to paint?';
  steps[0].querySelector('.btn').textContent = plan ? 'Start planning' : 'Start painting';
  steps[2].querySelector('.btn').textContent = plan ? 'Start planning' : 'Next';
  $('setup-card').textContent = cardTitle(id);
  $$('.card-name', setup).forEach(el => { el.textContent = cardTitle(id); });
  $('setup-last').textContent = describe(prefs);
  $('thumb-preview').textContent = REMINDERS[id === 'copy' ? 'thumbcopy' : 'thumb'][1];
  $('thumb-opts').innerHTML = chip('thumb', 'yes', 'Yes', prefs.thumb) + chip('thumb', 'no', 'Not tonight', !prefs.thumb);
  $('timer-opts').innerHTML = TIMERS.map(m => chip('timer', m, m ? `${m} min` : 'Off', m === prefs.timer)).join('');
  $('avoid-opts').innerHTML = chip('avoid', 'yes', 'Yes', prefs.avoid) + chip('avoid', 'no', 'No', !prefs.avoid);
  $('avoid-preview').textContent = PNC_CONTENT.avoid.map(a => a.name).join(' · ');
  $('wild-opts').innerHTML = [['surprise', 'Surprise me'], ['none', 'None'], ...WILD_IDS.map(w => [w, PNC.WILDS[w]])]
    .map(([v, l]) => chip('wild', v, l, v === 'surprise')).join('');
  hideToast();
  setup.showModal();
  showStep(0);
}

function start(choice) {
  if (pending.id === 'plan') {
    PNC.setPrefs({ ...PNC.getPrefs(), timer: choice.timer });
    choice = { timer: choice.timer, thumb: false, avoid: false, wild: null };
  } else {
    PNC.setPrefs(choice);
  }
  let wild = choice.wild;
  if (wild === 'surprise') wild = WILD_IDS[Math.floor(Math.random() * WILD_IDS.length)];
  if (!(wild in WILD)) wild = null;
  session = {
    card: pending.id, started: Date.now(), ticks: [], rem: [], change: null, wild, wildTick: false, avoid: choice.avoid, plan: false,
    thumb: choice.thumb,
    timer: choice.timer ? { min: choice.timer, endsAt: Date.now() + choice.timer * 60000, left: null } : null
  };
  // With a thumbnail, the timer first gives it its own minutes; ticking the box starts the painting time.
  if (session.timer && session.thumb) Object.assign(session.timer, { phase: 'thumb', endsAt: Date.now() + THUMB_MS });
  save();
  forgetPhoto();
  setup.close();
  openFocus(pending.source);
}

const SKIP = { 1: ['thumb', 'no'], 2: ['timer', '0'], 3: ['avoid', 'no'], 4: ['wild', 'none'] };

setup.addEventListener('click', e => {
  const skip = e.target.closest('[data-skip]');
  if (skip) {
    const [name, value] = SKIP[skip.dataset.skip];
    setup.querySelector(`input[name=${name}][value="${value}"]`).checked = true;
  }
  let go = e.target.closest('[data-go]')?.dataset.go ?? (skip ? String(+skip.dataset.skip + 1) : null);
  if (pending?.id === 'plan') go = steps[0].hidden ? { 1: '0', 3: 'start' }[go] ?? go : { 1: '2' }[go] ?? go;
  if (go === null) return;
  if (go === 'cancel') setup.close();
  else if (go === 'start' && !steps[0].hidden) start(PNC.getPrefs());
  else if (go === 'start' || go === '5') start({ thumb: picked('thumb') === 'yes', timer: +picked('timer'), avoid: picked('avoid') === 'yes', wild: picked('wild') });
  else showStep(+go);
});

for (const c of cards) {
  c.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    openSetup(c.dataset.card, c);
  });
}

$('copy-btn').addEventListener('click', e => openSetup('copy', e.currentTarget));
$('plan-btn').addEventListener('click', e => openSetup('plan', e.currentTarget));
$('full-btn').addEventListener('click', e => openSetup('full', e.currentTarget));

roll.addEventListener('click', () => {
  const id = LIB.quickIds[Math.floor(Math.random() * LIB.quickIds.length)];
  openSetup(id, cardEl(id));
});

/* ---------- focus mode ---------- */

const remButton = (key, text = REMINDERS[key]) =>
  `<button class="rem" type="button" data-rem="${key}" aria-pressed="${session.rem.includes(key)}"><b>${text[0]}</b><span>${esc(text[1])}</span></button>`;
const tickRow = (checked, html, attr) =>
  `<label><input type="checkbox" ${attr}${checked ? ' checked' : ''}><span>${html}</span></label>`;

function renderFocus() {
  const id = session.card;
  const full = id === 'full';
  const copy = id === 'copy';
  const plan = id === 'plan';
  $('focus-title').textContent = full ? 'Full card' : cardTitle(id);
  focus.querySelector('.f-top .k').textContent = copy ? 'Paint night · step 1 toward my own' : plan ? 'Paint night · pen only' : 'Paint night';
  $('done').textContent = plan ? 'Done planning' : 'Done painting';
  const photo = !!(session.photo && photoUrl);
  focus.classList.toggle('wide', session.plan || photo);
  $('photo-toggle').setAttribute('aria-pressed', photo);
  $('f-photo').hidden = !photo;
  $('plan-toggle').setAttribute('aria-pressed', session.plan);
  $('f-plan').hidden = !session.plan;

  // The full card already lists reference, palette and done-looks-like as its own questions.
  const thumb = session.thumb ? remButton('thumb', REMINDERS[copy ? 'thumbcopy' : 'thumb']) : '';
  $('rem-top').innerHTML = plan ? remButton('photo') + remButton('about') : full ? thumb : remButton(copy ? 'painting' : 'reference') + thumb + remButton('palette');
  $('f-change').hidden = !copy;
  $('f-change').innerHTML = copy
    ? `<p class="f-label" id="change-label">My one change</p><div class="chips" role="radiogroup" aria-labelledby="change-label">`
      + COPY.changes.map((c, i) => `<label><input type="radio" name="change" value="${i}"${session.change === i ? ' checked' : ''}><span>${esc(c)}</span></label>`).join('')
      + '</div>'
    : '';
  $('rem-bottom').innerHTML = full || plan ? '' : remButton('done');

  $('f-list').innerHTML = cardItems(id)
    .map((html, i) => `<li>${tickRow(session.ticks.includes(i), html, `data-tick="${i}"`)}</li>`).join('');

  $('f-wild').hidden = plan;
  const w = session.wild;
  const picker = `<div class="wild-pick">${WILD_IDS.map(k => `<button type="button" data-act="wild" data-wild="${k}">${PNC.WILDS[k]}</button>`).join('')}`
    + `<button type="button" data-act="wild" data-wild="surprise">Surprise me</button>`
    + (w ? `<button type="button" data-act="wild" data-wild="none">No wildcard</button>` : '') + '</div>';
  $('f-wild').innerHTML = (w
    ? `<div class="wildrow ticks">${tickRow(session.wildTick, `<b>Wildcard · ${esc(WILD[w].name)}:</b> ${esc(WILD[w].text)}`, 'data-wildtick')}`
      + `<button class="link" type="button" data-act="pickwild">${wildPicking ? 'Close' : 'Change'}</button></div>`
    : `<button class="link add-wild" type="button" data-act="pickwild">+ Add a wildcard</button>`)
    + (wildPicking ? picker : '');

  $('f-avoid').hidden = !session.avoid;
  $('f-avoid').innerHTML = `<b>Avoid:</b> ${PNC_CONTENT.avoid.map(x => esc(x.name)).join(' · ')}`;
  paintTimer();
}

function planPanel() {
  const src = $('value').parentElement;
  $('f-plan').innerHTML = '<h3>Value plan</h3>'
    + src.querySelector('.thumbs').outerHTML
    + `<p>${src.querySelector('p').innerHTML}</p>`;
}

// Focus mode only ends through Done or Stop; browsers may still force-close a dialog (e.g. repeated Escape).
let closingOnPurpose = false;
focus.addEventListener('cancel', e => e.preventDefault());
focus.addEventListener('keydown', e => { if (e.key === 'Escape') e.preventDefault(); });
focus.addEventListener('close', () => {
  if (!closingOnPurpose && session) openFocus(null);
});

focus.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.tick !== undefined) {
    session.ticks = $$('[data-tick]', focus).flatMap(x => x.checked ? [+x.dataset.tick] : []);
  } else if (t.hasAttribute('data-wildtick')) {
    session.wildTick = t.checked;
  } else if (t.name === 'change') {
    session.change = +t.value;
  }
  save();
});

focus.addEventListener('click', e => {
  const rem = e.target.closest('.rem');
  if (rem) {
    const on = rem.getAttribute('aria-pressed') !== 'true';
    rem.setAttribute('aria-pressed', on);
    session.rem = $$('.rem', focus).filter(r => r.getAttribute('aria-pressed') === 'true').map(r => r.dataset.rem);
    const t = session.timer;
    if (on && rem.dataset.rem === 'thumb' && t?.phase === 'thumb') {
      Object.assign(t, { phase: 'paint', endsAt: Date.now() + t.min * 60000, left: null });
    }
    save();
    paintTimer();
    return;
  }
  const act = e.target.closest('[data-act]');
  if (!act) return;
  if (act.dataset.act === 'pickwild') {
    wildPicking = !wildPicking;
  } else if (act.dataset.act === 'wild') {
    let w = act.dataset.wild;
    if (w === 'surprise') w = WILD_IDS.filter(k => k !== session.wild)[Math.floor(Math.random() * (WILD_IDS.length - (session.wild ? 1 : 0)))];
    session.wild = w === 'none' ? null : w;
    session.wildTick = false;
    wildPicking = false;
    save();
  }
  renderFocus();
});

$('plan-toggle').addEventListener('click', () => {
  session.plan = !session.plan;
  session.photo = false;
  save();
  renderFocus();
});

/* ---------- reference photo ---------- */

let photoUrl = null;
const big = $('big');
const bigImg = big.querySelector('img');
const smallShot = $('photo-small');

function showPhoto(blob) {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = blob ? URL.createObjectURL(blob) : null;
  for (const img of [smallShot.firstElementChild, bigImg]) {
    if (photoUrl) img.src = photoUrl; else img.removeAttribute('src');
  }
}
function forgetPhoto() {
  showPhoto(null);
  PNCPhoto.clear().catch(() => {});
}
async function restorePhoto() {
  const night = session;
  const blob = await PNCPhoto.load().catch(() => null);
  if (!blob || session !== night || photoUrl) return;
  showPhoto(blob);
  renderFocus();
}

$('photo-toggle').addEventListener('click', () => {
  if (!photoUrl) { $('photo-file').click(); return; }
  session.photo = !session.photo;
  if (session.photo) session.plan = false;
  save();
  renderFocus();
});
$('photo-change').addEventListener('click', () => $('photo-file').click());

$('photo-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file || !session) return;
  const night = session;
  let blob;
  try { blob = await PNCPhoto.shrink(file); } catch { alert('Could not open that photo.'); return; }
  if (session !== night) return;
  showPhoto(blob);
  session.photo = true;
  session.plan = false;
  // Having the photo is the reference step, whichever form it takes on this card.
  const add = (list, x) => { if (!list.includes(x)) list.push(x); };
  if (session.card === 'full') {
    const i = LIB.cardItems('full').findIndex(it => it.id === 'reference');
    if (i >= 0) add(session.ticks, i);
  } else {
    add(session.rem, { copy: 'painting', plan: 'photo' }[session.card] ?? 'reference');
  }
  save();
  renderFocus();
  await PNCPhoto.save(blob).catch(() => {});
  if (!photoUrl) PNCPhoto.clear().catch(() => {});
});

// The photo grows out of the card and shrinks back into it.
let bigMoving = false;
let closeNext = false; // tapped again while still opening
async function moveBig(opening) {
  if (reduceMotion()) return [];
  const s = smallShot.getBoundingClientRect();
  const b = bigImg.getBoundingClientRect();
  const k = s.width / b.width;
  const dx = s.left + s.width / 2 - (b.left + b.width / 2);
  const dy = s.top + s.height / 2 - (b.top + b.height / 2);
  const opts = { duration: opening ? 480 : 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' };
  const move = (el, from, to) => el.animate(opening ? [from, to] : [to, from], opts);
  smallShot.style.visibility = 'hidden';
  const moves = [
    move(bigImg, { transform: `translate(${dx}px,${dy}px) scale(${k})`, borderRadius: `${12 / k}px` }, { transform: 'none', borderRadius: '0px' }),
    move(big, { backgroundColor: 'rgba(21,25,28,0)' }, { backgroundColor: 'rgb(21,25,28)' }),
    move($('big-time'), { opacity: 0 }, { opacity: 1 })
  ];
  await Promise.all(moves.map(m => m.finished)).catch(() => {});
  return moves;
}
smallShot.addEventListener('click', async () => {
  if (bigMoving || big.open) return;
  bigMoving = true;
  closeNext = false;
  await bigImg.decode().catch(() => {});
  bigImg.style.setProperty('--ratio', bigImg.naturalWidth / bigImg.naturalHeight);
  paintTimer();
  big.showModal();
  (await moveBig(true)).forEach(m => m.cancel());
  bigMoving = false;
  if (closeNext) closeBig();
});
async function closeBig() {
  if (bigMoving) { closeNext = true; return; }
  if (!big.open) return;
  bigMoving = true;
  const moves = await moveBig(false);
  big.close();
  moves.forEach(m => m.cancel());
  bigMoving = false;
}
big.addEventListener('click', closeBig);
big.addEventListener('cancel', e => { e.preventDefault(); closeBig(); });
big.addEventListener('close', () => { smallShot.style.visibility = ''; });

/* ---------- timer ---------- */

let tickTimer;
const timerLeft = () => {
  const t = session?.timer;
  if (!t) return null;
  return Math.max(0, t.endsAt ? t.endsAt - Date.now() : t.left);
};

function paintTimer() {
  const btn = $('timer');
  const t = session?.timer;
  btn.hidden = !t;
  $('big-time').hidden = !t;
  if (!t) return;
  const left = timerLeft();
  const thumbing = t.phase === 'thumb';
  const total = thumbing ? THUMB_MS : t.min * 60000;
  const up = left === 0;
  const secs = Math.ceil(left / 1000);
  const upText = thumbing ? "Time's up · tick when done" : "Time's up";
  btn.classList.toggle('up', up);
  btn.classList.toggle('paused', !up && !t.endsAt);
  btn.querySelector('.arc').style.strokeDashoffset = up ? 0 : 100 * left / total;
  btn.querySelector('small').textContent = t.phase ? (thumbing ? 'Thumbnail' : 'Painting') : '';
  btn.querySelector('.t-text>span').textContent = up ? upText : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  $('big-time').textContent = (thumbing && !up ? 'Thumbnail ' : '') + btn.querySelector('.t-text>span').textContent;
  btn.setAttribute('aria-label', (t.phase ? `${thumbing ? 'Thumbnail' : 'Painting'}: ` : '') + (up ? upText
    : `${Math.floor(secs / 60)} minutes ${secs % 60} seconds left. ${t.endsAt ? 'Tap to pause' : 'Paused, tap to resume'}`));
  focus.querySelector('[data-rem=thumb]')?.classList.toggle('now', thumbing);
}

$('timer').addEventListener('click', () => {
  const t = session.timer;
  const left = timerLeft();
  if (!left) return;
  if (t.endsAt) { t.left = left; t.endsAt = null; }
  else { t.endsAt = Date.now() + left; t.left = null; }
  save();
  paintTimer();
});

/* ---------- open, close, finish ---------- */

let wakeLock = null;
async function keepAwake() {
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && focus.open) keepAwake();
});

function openFocus(source) {
  wildPicking = false;
  planPanel();
  renderFocus();
  hideToast();
  focus.showModal();
  focus.scrollTop = 0;
  keepAwake();
  clearInterval(tickTimer);
  tickTimer = setInterval(paintTimer, 500);
  if (!source || reduceMotion()) return;
  const r = source.getBoundingClientRect();
  const f = focus.getBoundingClientRect();
  const dx = r.left + r.width / 2 - (f.left + f.width / 2);
  const dy = r.top + r.height / 2 - (f.top + f.height / 2);
  focus.animate(
    [{ transform: `translate(${dx}px,${dy}px) scale(${r.width / f.width},${r.height / f.height})` }, { transform: 'none' }],
    { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  for (const part of focus.children) {
    part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 200, fill: 'backwards' });
  }
}

async function closeFocus() {
  clearInterval(tickTimer);
  wakeLock?.release().catch(() => {});
  wakeLock = null;
  if (!reduceMotion()) {
    await focus.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }],
      { duration: 220, easing: 'ease-in' }).finished.catch(() => {});
  }
  closingOnPurpose = true;
  focus.close();
  closingOnPurpose = false;
}

$('stop').addEventListener('click', async () => {
  if (!confirm('Stop this paint night without logging it?')) return;
  session = null;
  save();
  await closeFocus();
  forgetPhoto();
});

$('done').addEventListener('click', async () => {
  const entry = { t: Date.now(), card: session.card };
  if (session.wild) entry.wild = session.wild;
  if (session.timer) entry.timer = session.timer.min;
  if (session.thumb) entry.thumb = session.rem.includes('thumb');
  if (session.card === 'copy') {
    entry.step = 1;
    if (session.change !== null) entry.change = session.change;
  }
  const log = PNC.getLog();
  log.push(entry);
  if (!PNC.setLog(log)) { alert('Could not save on this device.'); return; }
  const before = session;
  const r = $('done').getBoundingClientRect();
  session = null;
  save();
  await closeFocus();
  confetti(r.left + r.width / 2, r.top + r.height / 2);
  if (entry.card !== 'plan') {
    const extra = await askAfter(!entry.step);
    PNC.setLog(PNC.getLog().map(e => e.t === entry.t ? { ...e, ...extra } : e));
  }
  const week = PNC.thisWeek(log);
  showToast(`Logged ${PNC.CARDS[entry.card]}. ${week} this week.`, () => {
    PNC.setLog(PNC.getLog().filter(e => e.t !== entry.t));
    session = before;
    save();
    openFocus(null);
  });
});

/* ---------- after Done: just done, one question or the full look back ---------- */

const after = $('after');
const LOOK = PNC_CONTENT.lookback;
let answers = {};
let stepPicked = null;
$('one-title').textContent = LOOK.one;
$('look-fields').innerHTML = LOOK.all.map(q =>
  `<label class="look"><span><b>${q.name}:</b> ${q.text}</span><input class="field" type="text" data-look="${q.id}" autocomplete="off"></label>`).join('');
$('step-opts').innerHTML = Object.entries(PNC_CONTENT.steps)
  .map(([n, st]) => `<button class="chip-btn" type="button" value="${n}" aria-pressed="false">${esc(st.name)}</button>`).join('');

function showAfter(view) {
  $$('[data-view]', after).forEach(v => { v.hidden = v.dataset.view !== view; });
  $$('[data-look]', after).forEach(f => { f.value = answers[f.dataset.look] ?? ''; });
  after.scrollTop = 0;
  after.querySelector(`[data-view=${view}] h2`).focus();
}
function paintStep() {
  $$('#step-opts button').forEach(b => b.setAttribute('aria-pressed', +b.value === stepPicked));
}

after.addEventListener('input', e => { answers[e.target.dataset.look] = e.target.value; });
after.addEventListener('click', e => {
  const chosen = e.target.closest('#step-opts button');
  if (chosen) {
    stepPicked = +chosen.value === stepPicked ? null : +chosen.value;
    paintStep();
  }
  const to = e.target.closest('[data-after]')?.dataset.after;
  if (to === 'close') after.close();
  else if (to) showAfter(to);
});

// Resolves with whatever was filled in, however the sheet closes.
function askAfter(withStep) {
  return new Promise(resolve => {
    answers = {};
    stepPicked = null;
    paintStep();
    $('after-step').hidden = !withStep;
    after.addEventListener('close', () => {
      const look = PNC.cleanLook(answers);
      resolve({ ...(stepPicked ? { step: stepPicked } : {}), ...(look ? { look } : {}) });
    }, { once: true });
    after.showModal();
    showAfter('choose');
  });
}

/* ---------- toast and confetti ---------- */

let toastTimer;
function showToast(text, onUndo) {
  toast.querySelector('span').textContent = text;
  toast.querySelector('button').onclick = () => { hideToast(); onUndo(); };
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 7000);
}
function hideToast() {
  toast.classList.remove('show');
  // Undo brings the night back right after this call, so the photo goes only once that chance has passed.
  queueMicrotask(() => { if (!session) forgetPhoto(); });
}

function confetti(x, y) {
  if (reduceMotion()) return;
  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  document.body.append(cv);
  const dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);
  const colors = ['#5c7489', '#b4c2aa', '#c9958f', '#dfe6da', '#9fb4c6', '#eef1f2'];
  const bits = Array.from({ length: 160 }, () => {
    const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.1;
    const v = 7 + Math.random() * 10;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 7, h: 4 + Math.random() * 4,
      r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: colors[Math.floor(Math.random() * colors.length)] };
  });
  const start = performance.now();
  (function frame(now) {
    const life = (now - start) / 1900;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of bits) {
      b.vy += .32; b.vx *= .985; b.vy *= .985;
      b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - life * life);
      ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
    if (life < 1) requestAnimationFrame(frame); else cv.remove();
  })(start);
}

if (session) { openFocus(null); restorePhoto(); } else forgetPhoto();
}
