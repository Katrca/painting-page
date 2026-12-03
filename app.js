{
const PIPS = {1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const cards = $$('[data-card]');
const rules = $$('.rule');
const roll = document.getElementById('roll');
const toast = document.getElementById('toast');
let state = PNC.getState();
const save = () => PNC.setState(state);

for (const c of $$('.card')) {
  c.querySelector('.die').innerHTML = PIPS[c.dataset.card]
    .map(k => `<i style="grid-area:${Math.ceil(k / 3)}/${(k - 1) % 3 + 1}"></i>`).join('');
}

const boxesOf = c => $$('input[type=checkbox]', c);

function paintSelection() {
  for (const c of cards) {
    const on = c.dataset.card === state.sel;
    c.classList.toggle('on', on);
    c.querySelector('.pick').setAttribute('aria-pressed', on);
  }
}

function select(id) {
  state.sel = id;
  save();
  paintSelection();
}

function paintTicks() {
  for (const c of cards) {
    const ticked = state.ticks[c.dataset.card] || [];
    boxesOf(c).forEach((b, i) => { b.checked = ticked.includes(i); });
  }
  for (const r of rules) r.setAttribute('aria-pressed', state.rules.includes(r.dataset.rule));
}

for (const c of cards) {
  const id = c.dataset.card;
  const boxes = boxesOf(c);
  boxes.forEach(b => b.addEventListener('change', () => {
    state.ticks[id] = boxes.flatMap((x, j) => x.checked ? [j] : []);
    save();
  }));
  const toggle = () => select(state.sel === id ? null : id);
  c.querySelector('.pick').addEventListener('click', toggle);
  c.querySelector('.die')?.addEventListener('click', toggle);

  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'done';
  done.textContent = 'Done painting';
  done.addEventListener('click', () => finish(c, done));
  c.append(done);
}

for (const r of rules) r.addEventListener('click', () => {
  const on = r.getAttribute('aria-pressed') !== 'true';
  r.setAttribute('aria-pressed', on);
  state.rules = rules.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.rule);
  save();
});

roll.addEventListener('click', () => {
  const n = String(1 + Math.floor(Math.random() * 6));
  select(n);
  cards.find(c => c.dataset.card === n)
    .scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
  roll.textContent = `Rolled ${n} · roll again`;
});

let toastTimer;
function showToast(text, onUndo) {
  toast.querySelector('span').textContent = text;
  toast.querySelector('button').onclick = () => { hideToast(); onUndo(); };
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 7000);
}
function hideToast() { toast.classList.remove('show'); }

function finish(card, button) {
  const id = card.dataset.card;
  const before = structuredClone(state);
  const entry = { t: Date.now(), card: id };
  const log = PNC.getLog();
  log.push(entry);
  if (!PNC.setLog(log)) { showToast('Could not save on this device', () => {}); return; }

  const r = button.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height / 2);

  state = { sel: null, ticks: { ...state.ticks, [id]: [] }, rules: [] };
  save();
  paintSelection();
  paintTicks();
  roll.textContent = 'Roll a card';

  const week = PNC.thisWeek(log);
  showToast(`Logged ${PNC.CARDS[id]}. ${week} this week.`, () => {
    PNC.setLog(PNC.getLog().filter(e => e.t !== entry.t));
    state = before;
    save();
    paintSelection();
    paintTicks();
  });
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
  const bits = Array.from({ length: 140 }, () => {
    const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.1;
    const v = 6 + Math.random() * 9;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4,
      r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: colors[Math.floor(Math.random() * colors.length)] };
  });
  const start = performance.now();
  (function frame(now) {
    const life = (now - start) / 1800;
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

paintSelection();
paintTicks();
}
