const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const {db,esc,money,cover,must,cats}=KP;
const view=$('#view');
let signedIn=false, token=0;

function say(text){const m=$('#msg');m.textContent=text||'';m.hidden=!text;if(text)scrollTo({top:0})}
const fail=e=>{console.error(e);say('Хато: '+(e.message||e))};
// RLS сатрҳои манъшударо бе хато нодида мегирад, бинобар ин натиҷаро месанҷем
const wrote=res=>{const d=must(res);if(!d.length)throw new Error('Амал иҷро нашуд: ҳуқуқи админ нест ё сатр ёфт нашуд.');return d};

const field=(n,label,v='',type='text',extra='')=>`<label>${label}<input type="${type}" name="${n}" value="${esc(v)}" ${type==='number'?'step="0.01" min="0"':''} ${extra}></label>`;
const area=(n,label,v='')=>`<label>${label}<textarea name="${n}" rows="4" maxlength="3000">${esc(v)}</textarea></label>`;
const back='<a class="btn back" href="#menu">← Қафо</a>';
const del=(table,id)=>`<button data-act="del" data-table="${table}" data-id="${esc(id)}">Нест</button>`;

function loginView(){
  $('#logout').hidden=true;
  view.innerHTML=`<form class="box" id="login" style="max-width:380px;margin:50px auto"><h2>Даромадан</h2>
${field('email','Email','','email','required autocomplete="username"')}${field('password','Парол','','password','required autocomplete="current-password"')}<button class="btn">Даромадан</button></form>`;
  $('#login').onsubmit=async ev=>{
    ev.preventDefault();say('');const f=ev.target,btn=f.querySelector('.btn');btn.disabled=true;
    const {error}=await db.auth.signInWithPassword({email:f.email.value,password:f.password.value});
    btn.disabled=false;
    if(error) return say('Email ё парол нодуруст.');
    start();
  };
}

const MENU=[['books-add','➕','Китоб илова кардан'],['books','📚','Китобҳои ман'],['sets-add','🎁','Набор сохтан'],['sets','📦','Наборҳои ман'],['orders','🧾','Фармоишҳо'],['ideas','💬','Фикрҳо'],['settings','⚙️','Танзимот']];

const newest=t=>db.from(t).select('*').order('created_at',{ascending:false});
const one=(t,id)=>db.from(t).select('*').eq('id',id).maybeSingle();
const settings=async()=>must(await db.from('settings').select('*').eq('id',1).single());

async function route(){
  if(!signedIn) return;
  const mine=++token; say(sessionStorage.getItem('kp_flash')); sessionStorage.removeItem('kp_flash');
  const [tab,mode,...rest]=(location.hash.slice(1)||'menu').split('-'), id=rest.join('-');
  const show=html=>{if(mine===token)view.innerHTML=html;return mine===token};
  show(back+'<p>Боркунӣ…</p>');
  try{
    if(tab==='books'&&mode) await bookForm(mode==='edit'?id:'',show);
    else if(tab==='sets'&&mode) await setForm(mode==='edit'?id:'',show);
    else if(tab==='books'||tab==='sets'){
      const list=must(await newest(tab));
      show(back+`<p style="margin:14px 0"><a class="btn" href="#${tab}-add">➕ Илова кардан</a></p>`+(list.length?'':'<p class="empty">Ҳоло холӣ аст.</p>')+
      list.map(x=>`<div class="item">${tab==='books'?`<div class="th">${cover(x)}</div>`:''}<div class="grow"><b>${esc(x.title)}</b><br>${money(x.price)}</div><div class="acts"><a href="#${tab}-edit-${x.id}">Таҳрир</a>${del(tab,x.id)}</div></div>`).join(''));
    }
    else if(tab==='ideas') await ideas(mode,id,show);
    else if(tab==='orders') await orders(show);
    else if(tab==='settings') await settingsForm(show);
    else show(`<h2 style="margin-top:20px">Чӣ кор мекунем?</h2><div class="menu">${MENU.map(([k,i,t])=>`<a href="#${k}"><span>${i}</span><b>${t}</b></a>`).join('')}</div>`);
  }catch(e){if(mine===token){view.innerHTML=back;fail(e)}}
}
function done(hash){sessionStorage.setItem('kp_flash','✓ Нигоҳ дошта шуд');if(location.hash==='#'+hash)route();else location.hash=hash}
function submit(fn){
  const f=view.querySelector('form');
  f.onsubmit=async ev=>{ev.preventDefault();say('');const btn=f.querySelector('.btn');btn.disabled=true;
    try{await fn(f)}catch(e){fail(e)}btn.disabled=false};
}
async function save(table,id,row){
  wrote(id?await db.from(table).update(row).eq('id',id).select():await db.from(table).insert(row).select());
}
const common=f=>{
  const title=f.title.value.trim(); if(!title) throw new Error('Ном холӣ аст.');
  return {title,price:+f.price.value||0,old_price:+f.old_price.value||0,description:f.description.value.trim()};
};

async function bookForm(id,show){
  const [s,x]=await Promise.all([settings(),id?one('books',id).then(must):null]);
  if(id&&!x) throw new Error('Китоб ёфт нашуд.');
  const b=x||{tags:[],category:''};
  const options=[...new Set([...cats(s),b.category].filter(Boolean))];
  if(!show(back+`<form class="box"><h2>${id?'Таҳрир':'Илова кардан'}</h2>
${field('title','Номи китоб',b.title,'text','required maxlength="200"')}${field('author','Муаллиф',b.author,'text','maxlength="200"')}
<label>Акси китоб (JPG, PNG, WEBP, то 5 МБ)<input type="file" name="img" accept="image/jpeg,image/png,image/webp"></label>
${b.img?`<div style="width:90px;aspect-ratio:2/3">${cover(b)}</div>`:''}
${field('price','Нархи ҳозира (сомонӣ)',b.price,'number','required')}${field('old_price','Нархи пештара (агар бошад)',b.old_price||'','number')}${area('description','Маълумот',b.description)}
<label>Категория<select name="category"><option value="">—</option>${options.map(c=>`<option${c===b.category?' selected':''}>${esc(c)}</option>`).join('')}</select></label>
<div class="tags">${[['popular','Машҳур'],['new','Нав'],['russian','Русӣ']].map(([k,n])=>`<label><input type="checkbox" name="tags" value="${k}"${b.tags.includes(k)?' checked':''}> ${n}</label>`).join('')}</div>
<button class="btn">Нашр кардан</button></form>`)) return;
  submit(async f=>{
    const row={...common(f),author:f.author.value.trim(),category:f.category.value,tags:$$('[name=tags]:checked').map(c=>c.value)};
    const file=f.img.files[0]; let uploaded='';
    if(file){
      const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];
      if(!ext||file.size>5*1024*1024) throw new Error('Акс қабул нашуд: танҳо JPG, PNG, WEBP то 5 МБ.');
      uploaded=`${crypto.randomUUID()}.${ext}`;
      must(await db.storage.from('covers').upload(uploaded,file,{contentType:file.type,cacheControl:'31536000'}));
      row.img=uploaded;
    }
    try{await save('books',id,row)}
    catch(e){if(uploaded)await db.storage.from('covers').remove([uploaded]);throw e}
    if(uploaded&&b.img) await db.storage.from('covers').remove([b.img]);
    done('books');
  });
}

async function setForm(id,show){
  const [books,x]=await Promise.all([newest('books').then(must),id?one('sets',id).then(must):null]);
  if(id&&!x) throw new Error('Набор ёфт нашуд.');
  const s=x||{books:[],gifts:[]};
  const picks=(name,label)=>`<b>${label}</b><div class="picks">${books.map(b=>`<label><input type="checkbox" name="${name}" value="${b.id}"${s[name].includes(b.id)?' checked':''}><div class="th">${cover(b)}</div>${esc(b.title)}</label>`).join('')}</div>`;
  if(!show(back+`<form class="box"><h2>${id?'Таҳрир':'Илова кардан'}</h2>
${field('title','Номи набор',s.title,'text','required maxlength="200"')}${field('price','Нархи ҳозира (сомонӣ)',s.price,'number','required')}${field('old_price','Нархи пештара (агар бошад)',s.old_price||'','number')}${area('description','Маълумот',s.description)}
${picks('books','Китобҳои набор — аксашонро пахш кунед')}${picks('gifts','🎁 Тӯҳфа (ихтиёрӣ)')}<button class="btn">Нашр кардан</button></form>`)) return;
  submit(async()=>{
    const f=view.querySelector('form'), picked=n=>$$(`[name=${n}]:checked`).map(c=>c.value);
    const row={...common(f),books:picked('books'),gifts:picked('gifts')};
    if(!row.books.length) throw new Error('Барои набор камаш як китоб интихоб кунед.');
    await save('sets',id,row); done('sets');
  });
}

async function ideas(mode,id,show){
  if(mode){
    const x=mode==='edit'?must(await one('ideas',id)):null, v=x||{};
    if(!show(back+`<form class="box"><h2>${x?'Таҳрир':'Илова кардан'}</h2>${field('title','Сарлавҳа',v.title,'text','required maxlength="200"')}${area('text','Матн',v.text)}<button class="btn">Нашр кардан</button></form>`)) return;
    submit(async f=>{const title=f.title.value.trim();if(!title)throw new Error('Ном холӣ аст.');
      await save('ideas',x?x.id:'',{title,text:f.elements.text.value.trim()});done('ideas')});
    return;
  }
  const [own,reviews]=(await Promise.all([newest('ideas'),newest('reviews').limit(200)])).map(must);
  show(back+`<p style="margin:14px 0"><a class="btn" href="#ideas-add">➕ Илова кардан</a></p>`+
  own.map(x=>`<div class="item"><div class="grow"><b>${esc(x.title)}</b></div><div class="acts"><a href="#ideas-edit-${x.id}">Таҳрир</a>${del('ideas',x.id)}</div></div>`).join('')+
  `<h2 style="margin-top:30px">Фикрҳои муштариён</h2>`+(reviews.length?'':'<p class="empty">Ҳоло холӣ аст.</p>')+
  reviews.map(r=>`<div class="item"><div class="grow"><b>${esc(r.name)}</b> · ${new Date(r.created_at).toLocaleDateString('ru-RU')}${r.approved?'':' · <b>НАВ</b>'}<p>${esc(r.text)}</p></div><div class="acts">${r.approved?'':`<button data-act="ok" data-id="${r.id}">Нашр</button>`}${del('reviews',r.id)}</div></div>`).join(''));
}

async function orders(show){
  const list=must(await newest('orders').limit(200));
  show(back+'<h2 style="margin-top:20px">Фармоишҳо</h2><p>Фармоиш вақте сабт мешавад, ки муштарӣ тугмаи WhatsApp-ро пахш кунад. Паёмро дар WhatsApp санҷед.</p>'+(list.length?'':'<p class="empty">Ҳоло холӣ аст.</p>')+
  list.map(o=>`<div class="item"><div class="grow"><b>${esc(o.name||'Бе ном')}</b> · ${new Date(o.created_at).toLocaleString('ru-RU')}${o.done?' · ✓ Иҷро шуд':''}<p>${esc(o.address)}\n${o.items.map(i=>`${esc(i.title)} × ${+i.qty} = ${money(i.price*i.qty)}`).join('\n')}</p><b>${money(o.total)}${o.free_delivery?' · расондан ройгон':''}</b></div><div class="acts">${o.done?'':`<button data-act="done" data-id="${o.id}">Иҷро шуд</button>`}${del('orders',o.id)}</div></div>`).join(''));
}

async function settingsForm(show){
  const s=await settings();
  const url=(k,n)=>field(k,n,s[k],'url','required pattern="https://.*"');
  if(!show(back+`<form class="box">${field('hero','Сарлавҳаи асосӣ',s.hero)}${field('sub','Матни зери сарлавҳа',s.sub)}${field('cats','Категорияҳо (бо вергул)',s.cats)}
${field('whatsapp','Рақами WhatsApp (бо 992)',s.whatsapp,'tel','required')}${url('instagram','Instagram')}${url('tiktok','TikTok')}${url('telegram','Telegram')}
${field('newpass','Пароли нав (агар иваз кардан хоҳед)','','password','minlength="8" autocomplete="new-password"')}<button class="btn">Нигоҳ доштан</button></form>`)) return;
  submit(async f=>{
    const row={};for(const k of ['hero','sub','cats','instagram','tiktok','telegram'])row[k]=f[k].value.trim();
    row.whatsapp=f.whatsapp.value.replace(/\D/g,''); if(!row.whatsapp) throw new Error('Рақами WhatsApp холӣ аст.');
    wrote(await db.from('settings').update(row).eq('id',1).select());
    if(f.newpass.value) must(await db.auth.updateUser({password:f.newpass.value}));
    done('settings');
  });
}

view.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-act]'); if(!b) return;
  const {act,table,id}=b.dataset;
  if(act==='del'&&!confirm('Нест карда шавад?')) return;
  b.disabled=true;
  try{
    if(act==='del'){
      const [row]=wrote(await db.from(table).delete().eq('id',id).select());
      if(table==='books'&&row.img) await db.storage.from('covers').remove([row.img]);
    }
    if(act==='ok') wrote(await db.from('reviews').update({approved:true}).eq('id',id).select());
    if(act==='done') wrote(await db.from('orders').update({done:true}).eq('id',id).select());
    route();
  }catch(e){b.disabled=false;fail(e)}
});

async function start(){
  if(!db) return say(KP.problem);
  try{
    const {data:{session}}=await db.auth.getSession();
    if(!session){signedIn=false;return loginView()}
    if(!must(await db.rpc('is_admin'))){await db.auth.signOut();loginView();return say('Ин корбар админ нест. Қадами "админ"-ро дар README санҷед.')}
    signedIn=true;$('#logout').hidden=false;route();
  }catch(e){fail(e)}
}
$('#logout').onclick=async()=>{await db.auth.signOut();signedIn=false;token++;say('');location.hash='';loginView()};
addEventListener('hashchange',route);
start();
