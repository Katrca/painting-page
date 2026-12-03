{
const item = ({ name, text }) => `<li><b>${name}:</b> ${text}</li>`;
document.getElementById('wild-list').innerHTML = Object.values(PNC_CONTENT.wilds).map(item).join('');
document.getElementById('avoid-list').innerHTML = PNC_CONTENT.avoid.map(item).join('');
document.getElementById('copy-list').innerHTML = PNC_CONTENT.copy.changes.map(c => `<li>${c}</li>`).join('');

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
