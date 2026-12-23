{
const $ = id => document.getElementById(id);
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEK = 7 * 864e5;
const fmtDay = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtTime = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function vbars(el, labelsEl, counts, labels, showLabel, describe) {
  const max = Math.max(...counts);
  const peak = counts.indexOf(max);
  el.innerHTML = counts.map((n, i) => {
    const h = max ? n / max * 100 : 0;
    const peakLabel = max && i === peak ? `<span class="peak" style="bottom:calc(${h}% + 4px)">${n}</span>` : '';
    return `<div class="col" tabindex="0" role="img" aria-label="${esc(describe(i, n))}" data-tip="${esc(describe(i, n))}">`
      + `<div class="bar" style="height:${h}%"></div>${peakLabel}</div>`;
  }).join('');
  labelsEl.innerHTML = labels.map((l, i) => `<span>${showLabel(i) ? l : ''}</span>`).join('');
}

function hbars(el, rows) {
  const max = Math.max(1, ...rows.map(r => r.n));
  el.innerHTML = rows.map(r =>
    `<span class="lab">${esc(r.label)}</span>`
    + `<div class="track"><div class="bar" style="width:${r.n / max * 100}%${r.n ? '' : ';min-width:0'}"></div></div>`
    + `<span class="num">${r.n}</span>`).join('');
}

// One tooltip, shown on hover, keyboard focus or tap.
const tip = document.createElement('div');
tip.className = 'tip';
tip.hidden = true;
function showTip(col) {
  const chart = col.parentElement;
  chart.append(tip);
  tip.textContent = col.dataset.tip;
  tip.style.left = `${col.offsetLeft + col.offsetWidth / 2}px`;
  const bar = col.querySelector('.bar');
  tip.style.top = `${Math.min(bar.offsetTop, chart.clientHeight - 4)}px`;
  tip.hidden = false;
  document.querySelectorAll('.col.hit').forEach(c => c.classList.remove('hit'));
  col.classList.add('hit');
}
function hideTip() {
  tip.hidden = true;
  document.querySelectorAll('.col.hit').forEach(c => c.classList.remove('hit'));
}
document.addEventListener('pointerover', e => { const c = e.target.closest('.col'); if (c) showTip(c); });
document.addEventListener('pointerout', e => { if (e.target.closest('.col') && !e.relatedTarget?.closest?.('.col')) hideTip(); });
document.addEventListener('focusin', e => { const c = e.target.closest('.col'); if (c) showTip(c); });
document.addEventListener('focusout', e => { if (e.target.closest('.col')) hideTip(); });
document.addEventListener('click', e => { const c = e.target.closest('.col'); if (c) showTip(c); else hideTip(); });

const lookLines = look => PNC_CONTENT.lookback.all
  .filter(q => look?.[q.id]).map(q => `<small class="said"><b>${q.name}:</b> ${esc(look[q.id])}</small>`).join('');

function render() {
  const log = PNC.getLog().sort((a, b) => a.t - b.t);
  const empty = log.length === 0;
  $('empty').hidden = !empty;
  $('charts').hidden = empty;

  $('total').textContent = log.length;
  $('since').innerHTML = empty ? '&nbsp;' : `since ${fmtDay.format(log[0].t)}`;

  const week = PNC.thisWeek(log);
  $('week').textContent = week;
  $('goal').textContent = week >= 2 ? 'Goal met, with a bonus' : week === 1 ? 'Goal met' : 'Goal: one a week';

  const weeks = new Set(log.map(e => PNC.weekStart(new Date(e.t))));
  $('weeks').textContent = weeks.size;
  let w = PNC.weekStart();
  if (!weeks.has(w)) w -= WEEK;
  let streak = 0;
  // Step back by date rather than a fixed 7 days so daylight-saving weeks still line up.
  while (weeks.has(w)) { streak++; const d = new Date(w); d.setDate(d.getDate() - 7); w = d.getTime(); }
  $('streak').innerHTML = streak ? `${plural(streak, 'week', 'weeks')} in a row` : '&nbsp;';

  const last = log[log.length - 1];
  $('last').textContent = last ? fmtDay.format(last.t) : '–';
  $('lastcard').innerHTML = last ? esc(`${PNC.CARDS[last.card]}, ${fmtTime.format(last.t)}`) : '&nbsp;';

  if (!empty) {
    hbars($('bycard'), Object.entries(PNC.CARDS).map(([id, label]) =>
      ({ label, n: log.filter(e => e.card === id).length })));

    hbars($('bywild'), [...Object.entries(PNC.WILDS).map(([id, label]) =>
      ({ label, n: log.filter(e => e.wild === id).length })),
      { label: 'No wildcard', n: log.filter(e => !e.wild && e.card !== 'plan').length }]);

    // Toward my own: nights per step; the step painted most this month is highlighted.
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const steps = Object.entries(PNC_CONTENT.steps).map(([n, st]) => ({
      n: +n, ...st,
      all: log.filter(e => e.step === +n).length,
      month: log.filter(e => e.step === +n && e.t >= monthStart).length
    }));
    const top = steps.reduce((a, b) => (b.month > a.month ? b : a), { month: 0 });
    $('ladder').innerHTML = steps.map(st =>
      `<li class="${st.n === top.n ? 'cur' : ''}"><span class="n">${st.n}</span>`
      + `<span class="t">${esc(st.name)}${st.text ? `<small>${esc(st.text)}</small>` : ''}</span>`
      + `<span class="c">${plural(st.all, 'night', 'nights')}</span></li>`).join('');
    const untagged = log.filter(e => !e.step && e.card !== 'plan').length;
    $('ladder-note').textContent = (top.n ? 'Highlighted: the step painted most this month. ' : '')
      + (untagged ? `${plural(untagged, 'night', 'nights')} without a step.` : '');

    const day = Array(7).fill(0);
    const hour = Array(24).fill(0);
    for (const e of log) {
      const d = new Date(e.t);
      day[(d.getDay() + 6) % 7]++;
      hour[d.getHours()]++;
    }
    vbars($('byday'), $('daylabels'), day, DAYS, () => true,
      (i, n) => `${DAYS[i]}: ${plural(n, 'paint night', 'paint nights')}`);
    const hourLabel = h => `${String(h).padStart(2, '0')}:00`;
    vbars($('byhour'), $('hourlabels'), hour, hour.map((_, h) => String(h).padStart(2, '0')), h => h % 3 === 0,
      (h, n) => `${hourLabel(h)}–${hourLabel((h + 1) % 24)}: ${plural(n, 'paint night', 'paint nights')}`);
  }

  const shown = log.slice(-30).reverse();
  $('recent').innerHTML = shown.length ? shown.map(e =>
    `<tr><td>${esc(fmtDay.format(e.t))}</td><td>${esc(fmtTime.format(e.t))}</td><td>${esc(PNC.CARDS[e.card] + (e.change in PNC_CONTENT.copy.changes ? `: ${PNC_CONTENT.copy.changes[e.change]}` : '') + (e.wild ? ` + ${PNC.WILDS[e.wild]}` : '') + (e.timer ? `, ${e.timer} min` : '') + (e.step ? ` · step ${e.step}` : ''))}${lookLines(e.look)}</td>`
    + `<td><button class="del" type="button" data-t="${e.t}" aria-label="Remove ${esc(fmtDay.format(e.t))} ${esc(PNC.CARDS[e.card])}">Remove</button></td></tr>`).join('')
    : '<tr><td colspan="4">Nothing yet.</td></tr>';
  $('more').hidden = log.length <= 30;
  $('more').textContent = `Showing the latest 30 of ${log.length}. The export has all of them.`;
}

$('recent').addEventListener('click', e => {
  const b = e.target.closest('.del');
  if (!b || !confirm('Remove this paint night from the history?')) return;
  PNC.setLog(PNC.getLog().filter(x => x.t !== +b.dataset.t));
  render();
});

$('export').addEventListener('click', () => {
  const data = { app: 'paint-night-card', version: 1, exported: new Date().toISOString(), log: PNC.getLog(), finished: PNC.getFinished() };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  a.download = `paint-nights-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('msg').textContent = 'Backup downloaded.';
});

$('import').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const incoming = (Array.isArray(data) ? data : data.log || [])
      .filter(x => x && typeof x.t === 'number' && x.card in PNC.CARDS)
      .map(x => ({ t: x.t, card: String(x.card),
        ...(x.wild in PNC.WILDS ? { wild: x.wild } : {}), ...(x.timer > 0 ? { timer: +x.timer } : {}), ...(typeof x.thumb === 'boolean' ? { thumb: x.thumb } : {}),
        ...([1, 2, 3].includes(x.step) ? { step: x.step } : {}),
        ...(Number.isInteger(x.change) && x.change in PNC_CONTENT.copy.changes ? { change: x.change } : {}),
        ...(PNC.cleanLook(x.look) ? { look: PNC.cleanLook(x.look) } : {}) }));
    const current = PNC.getLog();
    const seen = new Set(current.map(x => x.t));
    const added = incoming.filter(x => !seen.has(x.t));
    PNC.setLog(current.concat(added).sort((a, b) => a.t - b.t));
    const finished = (Array.isArray(data.finished) ? data.finished : []).filter(t => typeof t === 'number');
    PNC.setFinished([...new Set([...PNC.getFinished(), ...finished])].sort((a, b) => a - b));
    $('msg').textContent = `Imported ${plural(added.length, 'paint night', 'paint nights')}`
      + (incoming.length > added.length ? ` (${incoming.length - added.length} already here).` : '.');
    render();
  } catch {
    $('msg').textContent = "That file isn't a Paint Night backup.";
  }
});

addEventListener('pageshow', render);
render();
}
