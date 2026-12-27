// Равзанаи муфассали набор: китобҳо бо «+», тӯҳфа дар қуттии лентадор
(() => {
  const d = document.createElement('dialog');
  d.id = 'setInfo';
  document.body.append(d);
  const make = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  const title = c => c.querySelector('img') ? c.querySelector('img').alt : c.querySelector('.noimg b').textContent;
  function item(cover, name, cls) {
    const f = make('figure', cls), box = make('div', 'sv-cover');
    box.append(cover.cloneNode(true));
    f.append(box, make('figcaption', '', name));
    return f;
  }
  function open(set) {
    const books = [...set.querySelectorAll('.stack > div')];
    const gifts = [...set.querySelectorAll('.gift > span')];
    const close = make('button', 'sv-close', '✕');
    close.setAttribute('aria-label', 'Пӯшидан');
    close.onclick = () => d.close();
    const flow = make('div', 'sv-flow');
    books.forEach((b, i) => { if (i) flow.append(make('span', 'sv-plus', '+')); flow.append(item(b.firstElementChild, title(b.firstElementChild))); });
    d.replaceChildren(close, make('h3', '', set.querySelector('h3').textContent), make('p', 'sv-count', `Дар набор: ${books.length} китоб`), flow);
    if (gifts.length) {
      const box = make('div', 'sv-gift'), row = make('div', 'sv-flow');
      gifts.forEach(g => row.append(item(g.firstElementChild, g.querySelector('em').textContent)));
      box.append(make('b', 'sv-ribbon', '🎁 ТӮҲФА — РОЙГОН'), row);
      d.append(make('span', 'sv-plus big', '+'), box);
    }
    const info = set.querySelector(':scope > p').textContent.trim();
    if (info) d.append(make('h4', '', 'Маълумот'), make('p', 'sv-text', info));
    const price = set.querySelector('.price').cloneNode(true), old = price.querySelector('s');
    if (old) price.append(make('em', 'sv-save', `Сарфа: ${Math.round((parseFloat(old.textContent) - parseFloat(price.querySelector('b').textContent)) * 100) / 100} сом.`));
    const add = make('button', 'btn', 'Ба сабад');
    add.onclick = () => { set.querySelector('[data-add]').click(); d.close(); };
    d.append(price, add);
    if (typeof translate === 'function') translate(d);
    d.showModal();
    d.scrollTop = 0;
  }
  document.addEventListener('click', ev => {
    const set = ev.target.closest('.set');
    if (set && !ev.target.closest('[data-add]')) open(set);
    if (ev.target === d) d.close();
  });
  document.addEventListener('keydown', ev => {
    const set = ev.target.closest && ev.target.closest('.set');
    if (set && ev.target === set && ev.key === 'Enter') open(set);
  });
})();
