window.KP = (() => {
  const c = window.KP_CONFIG || {};
  function secretKey(k) {
    if (k.startsWith('sb_secret_')) return true;
    try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; }
    catch (e) { return false; }
  }
  let db = null, problem = '';
  if (!c.url || !c.anonKey || c.url.includes('YOUR-PROJECT') || c.anonKey.includes('YOUR-'))
    problem = 'Supabase ҳанӯз пайваст нашудааст. Файли config.js-ро пур кунед.';
  else if (secretKey(c.anonKey))
    problem = 'ХАТАР: дар config.js калиди махфӣ гузошта шудааст! Онро фавран нест кунед ва дар Supabase иваз намоед.';
  else db = window.supabase.createClient(c.url, c.anonKey);

  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const money = n => (Math.round(n * 100) / 100) + ' сом.';
  const imgUrl = path => path ? db.storage.from('covers').getPublicUrl(path).data.publicUrl : '';
  const cover = b => b.img
    ? `<img src="${esc(imgUrl(b.img))}" alt="${esc(b.title)}" loading="lazy">`
    : `<div class="noimg"><b>${esc(b.title)}</b><span>KitobPrime</span></div>`;
  const must = ({ data, error }) => { if (error) throw error; return data; };
  const cats = s => (s.cats || '').split(',').map(x => x.trim()).filter(Boolean);
  return { db, problem, esc, money, imgUrl, cover, must, cats };
})();
