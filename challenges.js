{
const list = document.getElementById('challenges');

function render() {
  const log = PNC.getLog();
  const rows = PNC_CONTENT.challenges.map(c =>
    ({ ...c, n: c.card ? log.filter(e => e.card === c.card).length : PNC.getFinished().length }));
  const now = rows.find(c => c.n < c.goal);
  list.innerHTML = rows.map(c => {
    const n = Math.min(c.n, c.goal);
    const done = n === c.goal;
    const circles = Array.from({ length: c.goal }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    const byHand = c.card ? '' : '<div class="row">'
      + (done ? '' : `<button class="btn${c === now ? '' : ' ghost'}" type="button" data-add>I finished one</button>`)
      + (n ? '<button class="link" type="button" data-remove>Take one back</button>' : '') + '</div>';
    return `<div class="panel challenge"><p class="k">${done ? 'Done' : c === now ? 'Now' : 'Next'}</p><h2>${c.title}</h2><p>${c.text}</p>`
      + `<div class="circles" aria-hidden="true">${circles}</div><p class="k">${n} of ${c.goal}</p>${byHand}</div>`;
  }).join('');
}

list.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (!add && !e.target.closest('[data-remove]')) return;
  const finished = PNC.getFinished();
  if (!PNC.setFinished(add ? [...finished, Date.now()] : finished.slice(0, -1))) { alert('Could not save on this device.'); return; }
  render();
  list.querySelector('[data-add],[data-remove]')?.focus();
});

addEventListener('pageshow', render);
render();
}
