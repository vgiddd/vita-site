// Прайс-лист: вкладки разделов, поиск, аккордеон на телефоне.
const PRICE = window.PRICE || [];
const rub = n => (n ? n.toLocaleString('ru-RU') + ' ₽' : '— ₽');
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const hl = (s, q) => {
  const t = esc(s);
  if (!q) return t;
  const i = t.toLowerCase().indexOf(q);
  return i < 0 ? t : t.slice(0, i) + '<mark>' + t.slice(i, i + q.length) + '</mark>' + t.slice(i + q.length);
};
const plural = n => {
  const t = n % 100, o = n % 10;
  if (t > 10 && t < 20) return 'услуг';
  if (o === 1) return 'услуга';
  if (o > 1 && o < 5) return 'услуги';
  return 'услуг';
};

const desktop = matchMedia('(min-width: 900px)');
const tabs = document.getElementById('tabs');
const body = document.getElementById('priceBody');
const q = document.getElementById('q');
let active = 'all';

tabs.innerHTML = [['all', 'Все услуги'], ...PRICE.map(c => [c.id, c.title])]
  .map(([id, t], i) => `<button class="tab" role="tab" data-cat="${id}" aria-selected="${i === 0}">${t}</button>`).join('');

function render() {
  const term = q.value.trim().toLowerCase();
  const cats = PRICE.filter(c => active === 'all' || c.id === active);
  const openAll = desktop.matches || !!term;
  let html = '', idx = 0;
  for (const c of cats) {
    const groups = c.groups
      .map(g => ({ ...g, items: g.items.filter(it => !term || it[0].toLowerCase().includes(term)) }))
      .filter(g => g.items.length);
    if (!groups.length) continue;
    const count = groups.reduce((n, g) => n + g.items.length, 0);
    const min = Math.min(...groups.flatMap(g => g.items.map(it => it[1])));
    const open = openAll || idx === 0 ? ' open' : '';
    idx++;
    html += `<details class="cat" id="cat-${c.id}"${open}>
      <summary>
        <span class="cat-name">${c.title}</span>
        <span class="cat-meta">${count} ${plural(count)}${min ? ' · от ' + rub(min) : ''}</span>
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>` + groups.map(g => `
      <div class="grp">${g.title ? `<h4>${g.title}</h4>` : ''}
        ${g.items.map(it => `<div class="row">
            <span class="nm">${hl(it[0], term)}</span><span class="dots"></span>
            <span class="pr">${it[2] || rub(it[1])}</span>
          </div>`).join('')}
        ${g.note ? `<p class="note">${g.note}</p>` : ''}
      </div>`).join('') + '</details>';
  }
  body.innerHTML = html || `<p class="empty">Ничего не нашли по запросу «${esc(q.value.trim())}». Позвоните нам — подскажем, как называется услуга.</p>`;
  if (location.hash.startsWith('#cat-')) {
    const target = document.querySelector(location.hash);
    if (target) target.open = true;
  }
}

tabs.addEventListener('click', e => {
  const b = e.target.closest('.tab');
  if (!b) return;
  active = b.dataset.cat;
  [...tabs.children].forEach(t => t.setAttribute('aria-selected', t === b));
  render();
});

q.addEventListener('input', () => {
  if (q.value.trim() && active !== 'all') {
    active = 'all';
    [...tabs.children].forEach((t, i) => t.setAttribute('aria-selected', i === 0));
  }
  render();
});

desktop.addEventListener('change', render);
body.addEventListener('click', e => {
  if (desktop.matches && e.target.closest('summary')) e.preventDefault();
});

render();
if (location.hash.startsWith('#cat-')) document.querySelector(location.hash)?.scrollIntoView();
