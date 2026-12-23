{
const item = ({ name, text }) => `<li><b>${name}:</b> ${text}</li>`;
document.getElementById('wild-list').innerHTML = Object.values(PNC_CONTENT.wilds).map(item).join('');
document.getElementById('avoid-list').innerHTML = PNC_CONTENT.avoid.map(item).join('');
const T = PNC_CONTENT.thumbnails;
document.getElementById('thumb-list').innerHTML = item(T.main)
  + T.more.map((t, i) => `<li>${i ? '' : '<span class="tag-line">More energy:</span>'}<b>${t.name}:</b> ${t.text}</li>`).join('');
document.getElementById('look-list').innerHTML = PNC_CONTENT.lookback.all.map(item).join('');
document.getElementById('copy-list').innerHTML = PNC_CONTENT.copy.changes.map(c => `<li>${c}</li>`).join('');

// All checks, one panel per skill; setup, finishing and avoid share the last panel.
const L = PNC_CONTENT;
const groups = [['Composition'], ['Value'], ['Color'], ['Edges and marks'], ['Mood'], ['Setup', 'Finishing', 'Avoid']];
document.getElementById('library').innerHTML = groups.map(skills => {
  const ids = Object.keys(L.checks).filter(id => skills.includes(L.checks[id].skill));
  const title = skills.length > 1 ? 'Setup, finishing and avoid' : skills[0];
  return `<div class="panel"><h3>${title}</h3><ul class="list library">${ids.map(id => {
    const c = L.checks[id];
    const where = L.usedOn(id);
    return `<li class="${where ? '' : 'unused'}"><span class="lib-head"><b>${c.name}</b><small>${where || 'not on a card'}</small></span>${c.ask}</li>`;
  }).join('')}</ul></div>`;
}).join('');

// A tap highlights one panel as a reading aid.
const panels = [...document.querySelectorAll('.panel')];
for (const p of panels) {
  p.dataset.lit = '';
  p.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const on = !p.classList.contains('lit');
    panels.forEach(x => x.classList.remove('lit'));
    p.classList.toggle('lit', on);
  });
}
}
