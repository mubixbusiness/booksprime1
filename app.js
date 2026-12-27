const WORDS={'Асосӣ':['Главная','Home'],'Каталог':['Каталог','Catalog'],'Наборҳо':['Наборы','Sets'],'Китобҳои русӣ':['Русские книги','Russian books'],'Китобҳои нав':['Новинки','New books'],'Китобҳои машҳур':['Популярные книги','Popular books'],'Машҳур':['Популярные','Popular'],'Фикрҳо':['Отзывы и идеи','Ideas & reviews'],'Бо мо тамос':['Связаться с нами','Contact us'],'Тамос бо мо':['Связаться с нами','Contact us'],'Савол доред? Ба мо нависед.':['Есть вопрос? Напишите нам.','Questions? Write to us.'],'Баҳри дониш, барои оянда!':['Знания для будущего!','Knowledge for the future!'],'Китоби хуб — беҳтарин тӯҳфа':['Хорошая книга — лучший подарок','A good book is the best gift'],'Китобҳои машҳур, нав ва русӣ. Фармоиш тавассути WhatsApp.':['Популярные, новые и русские книги. Заказ через WhatsApp.','Popular, new and Russian books. Order via WhatsApp.'],'Дидани каталог':['Смотреть каталог','View catalog'],'Ҷустуҷӯи китоб...':['Поиск книг...','Search books...'],'Аввал нав':['Сначала новые','Newest first'],'Аввал арзон':['Сначала дешёвые','Price: low to high'],'Аввал қимат':['Сначала дорогие','Price: high to low'],'Ҳама':['Все','All'],'Бизнес':['Бизнес','Business'],'Психология':['Психология','Psychology'],'Рушди шахсӣ':['Саморазвитие','Self-growth'],'Адабиёт':['Литература','Literature'],'Дигар +':['Ещё +','More +'],'Тахфиф':['Скидка','Sale'],'Нав':['Новинка','New'],'Ба сабад':['В корзину','Add to cart'],'Сабад':['Корзина','Cart'],'Ҳамагӣ:':['Итого:','Total:'],'Сабад холӣ аст.':['Корзина пуста.','Your cart is empty.'],'Номи шумо':['Ваше имя','Your name'],'Шаҳр / суроға':['Город / адрес','City / address'],'Заказ кардан (WhatsApp)':['Заказать (WhatsApp)','Order (WhatsApp)'],'Фикри худро нависед':['Напишите свой отзыв','Write your review'],'Фикри шумо...':['Ваш отзыв...','Your review...'],'Фиристодан':['Отправить','Send'],'Чизе ёфт нашуд.':['Ничего не найдено.','Nothing found.'],'Ба зудӣ.':['Скоро.','Coming soon.'],'🎁 Тӯҳфа:':['🎁 Подарок:','🎁 Gift:'],'Ба сабад илова шуд ✓':['Добавлено в корзину ✓','Added to cart ✓']};
let lang='tj'; try{lang=localStorage.getItem('kp_lang')||'tj'}catch(e){}
const seen=new WeakMap();
function word(node,value){const o=seen.get(node)??value;seen.set(node,o);const w=WORDS[o.trim()];return w&&lang!=='tj'?w[lang==='ru'?0:1]:o}
function translate(root){
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while(n=walk.nextNode()) if(!['SCRIPT','STYLE'].includes(n.parentNode.nodeName)) n.nodeValue=word(n,n.nodeValue);
  root.querySelectorAll('[placeholder]').forEach(x=>x.placeholder=word(x,x.placeholder));
}
function setLang(l){lang=l;try{localStorage.setItem('kp_lang',l)}catch(e){}translate(document.body);$$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===l))}
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const {db,esc,cover,must}=KP;
const ITEMS={}; let WA='992119910064', loaded=false;
let cart={}; try{cart=JSON.parse(localStorage.getItem('kp_cart'))||{}}catch(e){}
const money=KP.money;
const total=()=>Object.entries(cart).reduce((s,[id,q])=>s+ITEMS[id].p*q,0);
function el(tag,text,fn){const x=document.createElement(tag);x.textContent=text;if(fn)x.onclick=fn;return x}
function render(){
  if(!loaded) return;
  try{localStorage.setItem('kp_cart',JSON.stringify(cart))}catch(e){}
  $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0);
  const box=$('#items'); box.textContent='';
  for(const [id,q] of Object.entries(cart)){
    const row=el('div',''); row.className='row';
    const inf=el('div',''); inf.append(el('strong',ITEMS[id].t),el('small',money(ITEMS[id].p*q)));
    const ctr=el('div','');
    ctr.append(el('button','−',()=>{if(--cart[id]<1)delete cart[id];render()}),el('span',q),el('button','+',()=>{cart[id]++;render()}));
    row.append(inf,ctr); box.append(row);
  }
  if(!Object.keys(cart).length) box.append(el('p','Сабад холӣ аст.'));
  $('#total').textContent=money(total());
  const nb=Object.entries(cart).reduce((s,[id,q])=>s+(ITEMS[id].n||1)*q,0);
  const dl=$('#delivery'); dl.classList.toggle('free',nb>=3);
  dl.textContent=nb>=3?'🎉 Расондан РОЙГОН! Дар Душанбе то дари шумо, берун аз шаҳр то пеши такси.':`🚚 Боз ${3-nb} китоб гиред — расондан ройгон мешавад (${nb}/3)`;
  translate($('#cart'));
}
let timer;
function add(id){cart[id]=(cart[id]||0)+1;render();const t=$('#toast');t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),1500)}
document.addEventListener('click',ev=>{
  const a=ev.target.closest('[data-add]'); if(a) add(a.dataset.add);
  const i=ev.target.closest('[data-info]');
  if(i){const x=ITEMS[i.dataset.info],d=$('#info');d.querySelector('h3').textContent=x.t;d.querySelector('.who').textContent=x.a+' · '+money(x.p);d.querySelector('.text').textContent=x.d;d.querySelector('.btn').onclick=()=>{add(i.dataset.info);d.close()};d.showModal()}
});
$('[data-x]').onclick=()=>$('#info').close();
$('#cartBtn').onclick=()=>$('#cart').classList.add('open');
$('[data-close]').onclick=()=>$('#cart').classList.remove('open');
$('#sort').onchange=ev=>{const v=ev.target.value;[...$$('#all .card')].sort((a,b)=>v?(a.dataset.price-b.dataset.price)*(v==='up'?1:-1):a.dataset.i-b.dataset.i).forEach(c=>$('#all').append(c))};
$('#order').onclick=async()=>{
  const list=Object.entries(cart); if(!list.length) return alert('Сабад холӣ аст.');
  const name=$('#name').value.trim(), addr=$('#addr').value.trim();
  let m='Салом! Мехоҳам фармоиш диҳам:\n\n';
  list.forEach(([id,q],k)=>{const x=ITEMS[id];m+=`${k+1}. ${x.t} × ${q} = ${money(x.p*q)}\n`;if(x.set)m+=`   (${x.a})\n`});
  if($('#delivery').classList.contains('free'))m+='\nРасондан: РОЙГОН (Душанбе, ё то пеши такси)';
  m+=`\nҲамагӣ: ${money(total())}\nНом: ${name}\nСуроға: ${addr}`;
  const btn=$('#order'); btn.disabled=true;
  // Фармоиш дар база сабт мешавад; агар сабт нашавад ҳам, WhatsApp кушода мешавад.
  try{await Promise.race([db.rpc('place_order',{p_items:list.map(([id,q])=>({id,qty:q})),p_name:name,p_address:addr}),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  btn.disabled=false;
  location.href=`https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
};

const PAGES=['home','popular','new','russian','sets','catalog','ideas','contact'];
function route(){
  const h=location.hash.slice(1), page=PAGES.includes(h)?h:'home';
  $$('main>section, main>[data-page]').forEach(x=>x.hidden=(x.dataset.page||x.id)!==page);
  $$('#nav a').forEach(a=>{const on=a.hash==='#'+page;a.classList.toggle('on',on);if(on)$('#nav').scrollLeft=a.offsetLeft-16});
  scrollTo({top:0,behavior:'instant'});
}
addEventListener('hashchange',route); route();
$$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));setLang(lang);


function prices(x){return `<div class="price"><b>${money(x.price)}</b>${+x.old_price>+x.price?`<s>${money(x.old_price)}</s>`:''}</div>`}
function card(b,i){
  const off=(+b.old_price>+b.price?'<i class="off">Тахфиф</i>':'')+(b.tags.includes('new')?'<i class="fresh">Нав</i>':'');
  return `<article class="card" data-i="${i}" data-q="${esc((b.title+' '+b.author).toLowerCase())}" data-cat="${esc(b.category)}" data-price="${+b.price}">
<button class="pic" data-info="${esc(b.id)}">${off}${cover(b)}</button><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>${prices(b)}<button class="btn" data-add="${esc(b.id)}">Ба сабад</button></article>`;
}
function fill(sel,books){
  const sec=$(sel); sec.querySelector('.grid').innerHTML=books.map(card).join('');
  const em=sec.querySelector('.empty'); if(em) em.hidden=books.length>0;
}
let filter='';
function apply(){const q=$('#search').value.trim().toLowerCase();let n=0;
  $$('#all .card').forEach(c=>{const ok=c.dataset.q.includes(q)&&(!filter||c.dataset.cat===filter);c.hidden=!ok;n+=ok});
  $('#none').hidden=!loaded||n>0}
$('#search').oninput=()=>{if(location.hash!=='#catalog')location.hash='catalog';apply()};

function chips(list){
  const box=$('.chips');
  box.innerHTML='<button class="on" data-f="">Ҳама</button>'+list.map((c,i)=>`<button data-f="${esc(c)}"${i>3?' class="more" hidden':''}>${esc(c)}</button>`).join('')+(list.length>4?'<button id="more">Дигар +</button>':'');
  box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f;box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));apply()});
  const more=$('#more'); if(more) more.onclick=()=>{box.querySelectorAll('.more').forEach(x=>x.hidden=false);more.hidden=true};
}

async function load(){
  const status=$('#status');
  if(!db){status.textContent=KP.problem;return}
  status.hidden=false; status.textContent='Боркунӣ…';
  try{
    const [books,sets,ideas,reviews,s]=(await Promise.all([
      db.from('books').select('*').order('created_at',{ascending:false}),
      db.from('sets').select('*').order('created_at',{ascending:false}),
      db.from('ideas').select('*').order('created_at',{ascending:false}),
      db.from('reviews').select('name,text,created_at').eq('approved',true).order('created_at',{ascending:false}).limit(50),
      db.from('settings').select('*').eq('id',1).maybeSingle()
    ])).map(must);
    const byId=Object.fromEntries(books.map(b=>[b.id,b]));
    for(const b of books) ITEMS[b.id]={t:b.title,a:b.author,p:+b.price,d:b.description,n:1};
    const tag=t=>books.filter(b=>b.tags.includes(t));
    fill('#popular',tag('popular')); fill('#new',tag('new')); fill('#russian',tag('russian'));
    fill('#home-popular',tag('popular').slice(0,4)); $('#home-popular').hidden=!tag('popular').length;
    $('#all').innerHTML=books.map(card).join('');
    $('#sets .sets').innerHTML=sets.map(x=>{
      const inside=x.books.map(i=>byId[i]).filter(Boolean), gifts=x.gifts.map(i=>byId[i]).filter(Boolean);
      ITEMS[x.id]={t:'Набор: '+x.title,a:inside.map(b=>b.title).join(', ')+(gifts.length?' + тӯҳфа: '+gifts.map(b=>b.title).join(', '):''),p:+x.price,d:x.description,n:inside.length,set:true};
      return `<article class="set" tabindex="0"><div class="stack">${inside.map(b=>`<div>${cover(b)}</div>`).join('')}</div><h3>${esc(x.title)}</h3><p style="white-space:pre-line">${esc(x.description)}</p>
${gifts.length?`<div class="gift"><strong>🎁 Тӯҳфа:</strong>${gifts.map(b=>`<span>${cover(b)}<em>${esc(b.title)}</em></span>`).join('')}</div>`:''}${prices(x)}<button class="btn" data-add="${esc(x.id)}">Ба сабад</button></article>`}).join('');
    $('#sets .empty').hidden=sets.length>0;
    $('#ideaList').innerHTML=ideas.map(x=>`<article><h3>${esc(x.title)}</h3><p style="white-space:pre-line">${esc(x.text)}</p></article>`).join('');
    $('#noIdeas').hidden=ideas.length>0;
    $('#reviewList').innerHTML=reviews.map(x=>`<article><h3>${esc(x.name)}</h3><small>${new Date(x.created_at).toLocaleDateString('ru-RU')}</small><p style="white-space:pre-line">${esc(x.text)}</p></article>`).join('');
    if(s){
      WA=s.whatsapp; $('#heroTitle').textContent=s.hero; $('#heroSub').textContent=s.sub;
      $('#waLink').href=`https://wa.me/${s.whatsapp}`; $('#waLink').textContent='WhatsApp: +'+s.whatsapp;
      for(const k of ['instagram','tiktok','telegram']) if(/^https:\/\//.test(s[k])) $('#'+k).href=s[k];
    }
    chips(s?KP.cats(s):[]);
    loaded=true; status.hidden=true;
    for(const id in cart) if(!ITEMS[id]) delete cart[id];
    render(); apply(); translate(document.body);
  }catch(e){
    console.error(e);
    status.textContent='Маълумот бор нашуд. Интернетро санҷида, саҳифаро нав кунед.';
  }
}

$('.review').onsubmit=async ev=>{
  ev.preventDefault();
  const f=ev.target, msg=$('#rmsg'), say=t=>{msg.hidden=false;msg.textContent=t};
  const name=f.rname.value.trim(), text=f.review.value.trim();
  let last=0; try{last=+localStorage.getItem('kp_rev')||0}catch(e){}
  if(!db||!name||!text||f.website.value||Date.now()-last<60000) return say('Фиристода нашуд. Пас аз як дақиқа такрор кунед.');
  const btn=f.querySelector('.btn'); btn.disabled=true;
  const {error}=await db.from('reviews').insert({name,text});
  btn.disabled=false;
  if(error) return say('Фиристода нашуд. Пас аз як дақиқа такрор кунед.');
  try{localStorage.setItem('kp_rev',Date.now())}catch(e){}
  f.reset(); say('Ташаккур! Фикри шумо баъд аз санҷиш нашр мешавад.');
};
$('#year').textContent=new Date().getFullYear();
load();
