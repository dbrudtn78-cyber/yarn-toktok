(()=>{'use strict';
const $=id=>document.getElementById(id);
const DATA=JSON.parse($('data').textContent),ING=DATA.ing,RECIPES=DATA.recipes,BYID={};RECIPES.forEach(r=>BYID[r.id]=r);
const BUILD=(document.querySelector('meta[name="duri-bapsang-build"]')||{}).content||'';
const KEY='duri-bapsang-v1',DAY=864e5,WD='일월화수목금토';
const GROUPS=['채소','고기','해산물','달걀·유제품','두부·콩','가공식품','면·떡','양념'];
/* what to eat is decided by the main dish; soups and side dishes, and things that are more of a snack or a light bite, have groups of their own */
const MAIN=['찌개·탕','돼지고기','소고기','닭·오리','생선·해물','두부 요리','밥·덮밥','면·파스타'],SIDE=['국·스프','나물·무침','볶음·구이','조림·찜','전·부침','달걀·두부','김치·절임','샐러드·곁들이'],LITE=['분식·간식','브런치','빵·버거·피자','샐러드','죽·간단밥','술안주'],CATS=[...MAIN,...SIDE,...LITE];
// a dish everybody knows, as the picture of each cuisine on the home screen
const SIGN={'한식':['bibimbap','doenjang-jjigae','jjimdak','dolsot-bibimbap'],'중식':['jjajangmyeon','jjamppong','tangsuyuk'],'일식':['deungsim-donkkaseu','yeoneo-deopbap','shoyu-ramen'],'양식':['tomato-pasta','sogogi-steak','hambak-steak'],'아시안':['pad-thai','sogogi-ssalguksu']};
const GRP=[['main','메인 메뉴',MAIN],['side','반찬·국',SIDE],['lite','간식·브런치',LITE]],GOF={};GRP.forEach(g=>g[2].forEach(c=>GOF[c]=g[0]));
const CUS=['한식','중식','일식','양식','아시안'];
const LEVEL=['','왕초보','쉬움','손이 좀 가요'],SPICY=['안 매워요','살짝 매콤','매콤해요','많이 매워요'];
const DEF_PANTRY=['진간장','소금','설탕','후추','식용유','참기름','고춧가루','고추장','된장','다진 마늘','식초','통깨'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r2=n=>Math.round(n*100)/100,num=n=>String(r2(n));
const won=c=>'약 '+c.toLocaleString('ko-KR')+'원';
const mins=m=>m>=180?'전날 준비':m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const clock=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rnd=s=>hash(s+'~')/4294967296;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const I={
 home:'<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0zM9 20.5h6M8.5 3.5c0 1.6 1.2 1.6 1.2 3.2M12.5 3c0 1.6 1.2 1.6 1.2 3.2"/>',
 menu:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".8"/><circle cx="4.5" cy="12" r=".8"/><circle cx="4.5" cy="18" r=".8"/>',
 plan:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 cart:'<path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7"/><circle cx="9.2" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
 fridge:'<rect x="5.5" y="3" width="13" height="18" rx="3"/><path d="M5.5 10h13M9 6v2M9 13v3.5"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
 shuffle:'<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c1.6 0 2.7-1 3.6-2.3M13.4 9.3C14.3 8 15.4 7 17 7h3M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
 yt:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke="none"/>',
 share:'<path d="M12 15V4M8 8l4-4 4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
 trash:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>',
 bolt:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',coin:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 9l1.7 6 1.8-5 1.8 5 1.7-6M8 11.5h8"/>',
 leaf:'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l7-7"/>',soup:'<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0zM9 20h6"/><path d="M9 7.5c0-1.5 1.5-1.5 1.5-3M13.5 7.5c0-1.5 1.5-1.5 1.5-3"/>',
 drop:'<path d="M12 3.5c3.5 4.5 5.5 7.3 5.5 10a5.5 5.5 0 0 1-11 0c0-2.7 2-5.5 5.5-10z"/>',bowl:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'
};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const SUJEO=m=>`<svg class="sujeo" viewBox="0 0 44 200" aria-hidden="true"${m?' style="transform:scaleX(-1)"':''}><g fill="#e8eeea" stroke="#0e3a25" stroke-opacity=".25" stroke-width="1"><ellipse cx="13" cy="34" rx="11" ry="17"/><rect x="11" y="48" width="4" height="140" rx="2"/><rect x="27" y="14" width="3.4" height="174" rx="1.7"/><rect x="34" y="14" width="3.4" height="174" rx="1.7"/></g><ellipse cx="10.5" cy="29" rx="4" ry="8" fill="#fff" opacity=".5"/></svg>`;

/* ---------- saved state ---------- */
const fresh=()=>({v:1,fav:{},cooked:[],stock:{},pantry:Object.fromEntries(DEF_PANTRY.map(n=>[n,1])),shop:[],plan:{},avoid:[],maxSpicy:3,noTool:{},known:null,news:null,home:null,hero:null,dec:null,dev:''});
let st;
function load(){
  let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  st=Object.assign(fresh(),s&&s.v===1?s:{});
  const ids=RECIPES.map(r=>r.id);
  if(!st.known)st.known=ids;else{const k=new Set(st.known),nw=ids.filter(i=>!k.has(i));if(nw.length){st.news={ids:nw,t:Date.now()};st.known=ids}}
  if(st.news&&Date.now()-st.news.t>14*DAY)st.news=null;
  const t0=dkey(new Date(today()-DAY));for(const k in st.plan)if(k<t0)delete st.plan[k];
  for(const n in st.stock)if(!ING[n]||!ING[n].u)delete st.stock[n];
  if(!st.dev)st.dev=rndCode(6);
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
const ui={tab:'home',detail:null,me:false,cook:null,modal:null,q:'',grp:'main',cu:'',cat:'',f:{},sort:'rec',pick:null,seen:[],pOpen:false,swap:false,lim:40,rest:[]};

/* ---------- ingredients, stock ---------- */
const items=r=>[...r.ing,...r.sauce];
const have=n=>st.stock[n]?st.stock[n].amt:0;
const stepOf=n=>{const d=ING[n];return d.u==='g'?(d.p<=100?10:50):d.u==='ml'?100:d.p>=10?1:.5};
function addStock(n,a){const o=st.stock[n];st.stock[n]={amt:r2((o?o.amt:0)+a),t:o?o.t:Date.now()}}
function useStock(n,a){const o=st.stock[n];if(!o)return;o.amt=r2(o.amt-a);if(o.amt<=.02)delete st.stock[n]}   // three thirds (0.33) leave nothing behind
const age=n=>Math.floor((Date.now()-st.stock[n].t)/DAY);
function urgent(){return Object.keys(st.stock).filter(n=>ING[n].d&&age(n)>=Math.max(1,Math.round(ING[n].d*.6))).sort((a,b)=>age(b)/ING[b].d-age(a)/ING[a].d)}
/* what a recipe needs against the stock: counted ingredients that are short, pantry items not at home */
function cover(r,stock){
  let need=0,ok=0;const lack=[],plack=[];
  for(const it of items(r)){const d=ING[it.n];if(it.opt||!d||d.base)continue;
    if(d.u){need++;const h=stock?stock[it.n]||0:have(it.n);if(h>=it.amt-1e-6)ok++;else lack.push({n:it.n,short:r2(it.amt-h)})}
    else if(!st.pantry[it.n])plack.push(it.n)}
  return{need,ok,lack,plack,ratio:need?ok/need:0,ready:need>0&&ok===need};
}
const okFor=r=>r.spicy<=st.maxSpicy&&!r.tools.some(t=>st.noTool[t])&&!(st.avoid.length&&items(r).some(i=>!i.opt&&st.avoid.includes(i.n)));
const lastCooked=id=>{const c=st.cooked.find(x=>x.id===id);return c?(Date.now()-c.t)/DAY:1e9};
const isNew=r=>st.news&&st.news.ids.includes(r.id);
const stocked=()=>Object.keys(st.stock).length>0;
/* enough for a dinner on its own: a main dish, or a hearty stew (a light soup like 계란국 is something to add, not the meal) */
const main=r=>GOF[r.cat]==='main';
/* what a day can be decided on: also a light bite, when that is what someone picked */
const meal=r=>GOF[r.cat]!=='side';
const keyIng=r=>(r.ing.find(i=>ING[i.n]&&!ING[i.n].base)||{}).n;

/* ---------- shopping ---------- */
const needOf=x=>r2(Object.values(x.by||{}).reduce((a,b)=>a+b,0));
const buyOf=x=>{const d=ING[x.n];if(!d||!d.u)return null;if(x.buy!=null)return x.buy;const n=needOf(x);return Math.max(d.p,Math.ceil(n/d.p-1e-9)*d.p)};
function shopAdd(n,rid,a){let x=st.shop.find(y=>y.n===n&&!y.done);if(!x){x={n,by:{}};st.shop.push(x)}x.by[rid]=a||0;return x}
function addLack(r,stock){const c=cover(r,stock);c.lack.forEach(l=>shopAdd(l.n,r.id,l.short));c.plack.forEach(n=>shopAdd(n,r.id,0));return c.lack.length+c.plack.length}
function setBought(x,on){
  const d=ING[x.n];
  if(on){x.done=true;if(d&&d.u){x.got=buyOf(x);addStock(x.n,x.got)}else if(d&&!st.pantry[x.n]){st.pantry[x.n]=1;x.gotP=1}}
  else{x.done=false;if(x.got){useStock(x.n,x.got);x.got=0}if(x.gotP){delete st.pantry[x.n];x.gotP=0}}
}

/* ---------- plan ---------- */
const week=()=>Array.from({length:7},(_,i)=>new Date(+today()+i*DAY+36e5*2)).map(d=>{d.setHours(0,0,0,0);return d});
const dayName=(d,i)=>i===0?'오늘':i===1?'내일':WD[d.getDay()]+'요일';
const planned=()=>week().flatMap(d=>(st.plan[dkey(d)]||[]).map(id=>BYID[id]).filter(Boolean));
/* shortages for the whole plan: the stock is used up day by day, in order */
function planNeeds(){const s={};for(const n in st.stock)s[n]=st.stock[n].amt;const out=[];
  for(const r of planned()){const c=cover(r,s);out.push({r,c});for(const it of r.ing.concat(r.sauce)){const d=ING[it.n];if(d&&d.u&&!it.opt)s[it.n]=Math.max(0,(s[it.n]||0)-it.amt)}}
  return out}
function autoFill(){
  const seed=dkey(today())+'|'+Date.now(),virt={};for(const n in st.stock)virt[n]=st.stock[n].amt;
  const used=new Set(planned().map(r=>r.id)),cats={},keys={};let prev='',n=0;
  planned().forEach(r=>{keys[keyIng(r)]=1});
  for(const d of week()){const k=dkey(d);if((st.plan[k]||[]).length){prev=BYID[st.plan[k][0]]?BYID[st.plan[k][0]].cat:'';continue}
    let best=null,bs=-1e9;
    for(const r of RECIPES){if(!main(r)||!okFor(r)||used.has(r.id))continue;
      let s=rnd(seed+r.id)+cover(r,virt).ratio*.9-r.cost/40000-(r.level-1)*.1;
      if(r.cat===prev)s-=.7;s-=(cats[r.cat]||0)*.35+(keys[keyIng(r)]||0)*.9;const lc=lastCooked(r.id);if(lc<7)s-=1.5;
      if(s>bs){bs=s;best=r}}
    if(!best)break;
    st.plan[k]=[best.id];used.add(best.id);cats[best.cat]=(cats[best.cat]||0)+1;keys[keyIng(best)]=(keys[keyIng(best)]||0)+1;prev=best.cat;n++;
    /* what is left of each pack bought for this dish makes the next dishes cheaper */
    for(const it of best.ing){const dd=ING[it.n];if(!dd||!dd.u||it.opt)continue;const h=virt[it.n]||0;virt[it.n]=h>=it.amt?h-it.amt:r2(Math.ceil((it.amt-h)/dd.p)*dd.p-(it.amt-h))}
  }
  return n;
}

/* ---------- small pieces of markup ---------- */
const tint=r=>'t'+CATS.indexOf(r.cat)%4;
/* a real photo where there is one (r.p, set by the build), else the drawing. Photos sit beside the page; inside the phone app,
   which carries only the page and fonts, they come from GitHub and the ones already seen are kept for offline use. */
const PH=window.AndroidApp?'https://raw.githubusercontent.com/dbrudtn78-cyber/yarn-toktok/main/bapsang/photo/':'photo/';
const pic=(r,big)=>r.p?`<img class="ph" data-ph="${r.id}" src="${PH}${big?'':'s/'}${r.id}.webp?v=${r.p}" alt="" loading="${big?'eager':'lazy'}" decoding="async"${window.AndroidApp?' crossorigin="anonymous"':''}>`:Dish.svg(r.look,r.id);
const art=r=>`<span class="art ${tint(r)}${r.p?' hasph':''}">${pic(r)}</span>`;
const pstore=()=>window.AndroidApp&&window.caches?caches.open('bapsang-photo').catch(()=>null):Promise.resolve(null);
document.addEventListener('load',ev=>{const t=ev.target;if(!t.dataset||!t.dataset.ph||!t.src.startsWith('https://raw.'))return;const u=t.src;
  pstore().then(async c=>{if(!c||await c.match(u))return;const q=await fetch(u);if(q.ok){await c.delete(u,{ignoreSearch:true});await c.put(u,q)}}).catch(()=>{})},true);
document.addEventListener('error',ev=>{const t=ev.target;if(!t.dataset||!t.dataset.ph)return;const rr=BYID[t.dataset.ph],u=t.src;
  const draw=()=>{if(!t.isConnected)return;const h=t.closest('.hasph');if(h)h.classList.remove('hasph');t.outerHTML=Dish.svg(rr.look,rr.id)};
  if(t.dataset.off||u.startsWith('blob:'))return draw();t.dataset.off=1;
  pstore().then(c=>c&&c.match(u)).then(q=>q?q.blob():null).then(b=>{if(b)t.src=URL.createObjectURL(b);else draw()}).catch(draw)},true);
function sbadge(r,c){if(!stocked())return'';c=c||cover(r);return c.ready?`<span class="badge go">재료 다 있어요</span>`:c.ok?`<span class="badge">재료 ${c.ok}/${c.need}</span>`:''}
const mini=r=>`<button class="mini" data-a="open" data-id="${r.id}">${art(r)}<b>${esc(r.name)}</b><small>${mins(r.time)} · ${won(r.cost)}</small>${sbadge(r)}</button>`;
function row(r){const c=cover(r);return`<button class="row" data-a="${ui.pick?'pickadd':'open'}" data-id="${r.id}">${art(r)}<span class="tx"><span class="nm"><b>${esc(r.name)}</b><i></i><span class="num">${r.cost.toLocaleString('ko-KR')}원</span></span><span class="mt"><span>${mins(r.time)}</span><span>${LEVEL[r.level]}</span>${r.spicy>=2?'<span class="hv">'+SPICY[r.spicy]+'</span>':''}${sbadge(r,c)}${isNew(r)?'<span class="badge new">새 메뉴</span>':''}${st.fav[r.id]?'<span class="badge no">찜</span>':''}</span></span></button>`}
const top=(t,sub,right)=>`<header class="top"><div style="flex:1;min-width:0">${sub?`<div class="sub">${sub}</div>`:''}<h1>${t}</h1></div>${right||''}</header>`;

/* ---------- today ---------- */
/* The dish on the home screen. A main dish in today's plan is the decision: both phones show it, and looking at others
   (ui.peek) stays on this phone. Until then there is a proposal both phones share, st.hero = [half of the day, recipe, when
   someone asked for another one or 0, today's plan at that time]; it gives way when the plan changes or the dish was cooked.
   st.dec = [day, recipe, phone, when] says who pressed 정하기. */
const slotNow=()=>dkey(today())+(new Date().getHours()<10?'a':'b'),planSig=()=>(st.plan[dkey(today())]||[]).join();
const MORN=['브런치','빵·버거·피자','죽·간단밥'];
function findHero(seed){
  const hr=new Date().getHours(),has=Object.keys(st.stock).length>=3,ur=urgent();let best=null,bs=-1e9;
  for(const r of RECIPES){if(!(main(r)||hr<10&&MORN.includes(r.cat))||!okFor(r)||ui.seen.includes(r.id))continue;
    let s=rnd(seed+'#'+r.id)-r.cost/50000-(r.level-1)*.08-(r.time>45?.2:0)-(r.near?.25:0);if(has)s+=cover(r).ratio*.7;
    if(ur.length&&r.ing.some(i=>ur.includes(i.n)))s+=.35;
    const lc=lastCooked(r.id);if(lc<5)s-=2;else if(lc<14)s-=.5;
    if(hr<10&&r.tags.some(t=>t==='아침'||t==='브런치'))s+=.5;
    if(s>bs){bs=s;best=r}}
  return best||RECIPES[0];
}
const todayMain=()=>(st.plan[dkey(today())]||[]).map(i=>BYID[i]).find(r=>r&&meal(r));
function heroPick(){
  const k=dkey(today()),main=todayMain(),sig=planSig(),o=st.hero;
  if(main)return ui.peek&&ui.peek[1]===sig?{r:BYID[ui.peek[0]],back:true}:{r:main,planned:true};
  if(o&&(o[2]?o[0].slice(0,10)===k:o[0]===slotNow())&&o[3]===sig&&BYID[o[1]]&&okFor(BYID[o[1]])&&lastCooked(o[1])>.5)return{r:BYID[o[1]]};
  const r=findHero(slotNow());st.hero=[slotNow(),r.id,0,sig];return{r};
}
function vHome(){
  const h=heroPick(),r=h.r,d=new Date(),k=dkey(today()),hs=st.hero?st.hero[2]:0,dc=st.dec,by=st.home&&dc&&dc[0]===k&&dc[1]===r.id?(dc[2]===st.dev?'내가 정했어요':'짝꿍이 정했어요'):'',plus=h.planned?(st.plan[k]||[]).map(i=>BYID[i]).filter(x=>x&&x!==r):[];ui.hero=r.id;
  let s=top('오늘 뭐 먹지',`${d.getMonth()+1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`,`<button class="rnd" data-a="me" aria-label="찜한 메뉴와 설정">${ic('user')}</button>`);
  if(ui.newVer)s+=`<div class="note">새 메뉴와 고친 내용이 도착했어요<button class="btn sm" data-a="reload">지금 적용</button></div>`;
  s+=`<section class="hero${ui.swap?' swap':''}"><span class="eb">${h.planned?'오늘 메뉴'+(by?' · '+by:''):h.back?'다른 메뉴 구경':'오늘의 추천'} · 2인분</span>
   <div class="set">${SUJEO(0)}<button class="dishbtn" data-a="open" data-id="${r.id}" aria-label="${esc(r.name)} 레시피 보기">${pic(r,1)}</button>${SUJEO(1)}</div>
   <h2>${esc(r.name)}</h2><p class="d">${plus.length?'함께 '+esc(plus.map(x=>x.name).join(', ')):esc(r.desc)}</p>
   <div class="m"><span>${ic('clock')}${mins(r.time)}</span><span>${LEVEL[r.level]}</span><span>${won(r.cost)}</span></div>
   <div class="acts"><button class="btn yolk" data-a="open" data-id="${r.id}">레시피 보기</button><button class="btn ghost" data-a="shuffle">${ic('shuffle')}다른 메뉴</button></div>${h.planned?'':'<button class="btn decide" data-a="decide">'+ic('check')+'오늘은 이걸로 정하기</button>'}${h.back?'<button class="hback" data-a="hback">정해 둔 메뉴로 돌아가기</button>':''}</section>`;
  ui.swap=false;
  const ok=RECIPES.filter(okFor);
  if(stocked()){
    const can=ok.filter(x=>x.id!==r.id).map(x=>[x,cover(x)]).filter(x=>x[1].ok).sort((a,b)=>b[1].ratio-a[1].ratio||a[1].lack.length-b[1].lack.length||rnd(k+a[0].id)-rnd(k+b[0].id)).map(x=>x[0]);
    const cm=can.filter(main).slice(0,10),cs=can.filter(x=>!meal(x)).slice(0,10);
    const ur=urgent();
    if(ur.length)s+=`<section class="sec"><h2>먼저 써야 하는 재료</h2><p class="hint">산 지 며칠 됐어요. 눌러서 이 재료로 만드는 메뉴를 보세요.</p><div class="chips">${ur.map(n=>`<button class="chip warn" data-a="bying" data-n="${esc(n)}">${esc(n)} · ${age(n)}일째</button>`).join('')}</div></section>`;
    if(cm.length)s+=`<section class="sec"><h2>지금 있는 재료로 메인</h2><div class="strip">${cm.map(mini).join('')}</div></section>`;
    if(cs.length)s+=`<section class="sec"><h2>지금 있는 재료로 반찬·국</h2><div class="strip">${cs.map(mini).join('')}</div></section>`;
  }else s+=`<section class="sec"><div class="empty"><b>냉장고에 뭐가 있나요?</b>있는 재료를 알려 주면 그걸로 만들 수 있는 메뉴부터 보여 드려요. 요리하면 쓴 만큼 알아서 줄어요.<button class="btn soft sm" data-a="tab" data-t="fridge">재료 등록하기</button></div></section>`;
  if(st.news){const nw=st.news.ids.map(i=>BYID[i]).filter(x=>x&&okFor(x)).sort((a,b)=>rnd(k+'w'+a.id)-rnd(k+'w'+b.id)),n3=[nw.filter(main),nw.filter(x=>!meal(x)),nw.filter(x=>GOF[x.cat]==='lite')];
    if(nw.length)s+=`<section class="sec"><h2>새로 들어온 메뉴</h2><p class="hint">${['메인','반찬·국','간식·브런치'].map((w,i)=>n3[i].length?w+' '+n3[i].length+'개':'').filter(Boolean).join(', ')}가 새로 들어왔어요.</p><div class="strip">${[...n3[0].slice(0,8),...n3[1].slice(0,6),...n3[2].slice(0,3)].map(mini).join('')}</div></section>`}
  /* the country tiles carry a photo of a dish of that country, another one every day */
  const nat=CUS.map(c=>{const v=(SIGN[c]||[]).map(i=>BYID[i]).filter(x=>x&&x.p&&!x.near);return[c,v[Math.floor(rnd(k+'n'+c)*v.length)]||RECIPES.find(x=>x.cu===c&&main(x)&&x.p)]}).filter(x=>x[1]);
  s+=`<section class="sec"><h2>어느 나라 음식이 좋아요?</h2><div class="nat">${nat.map(([c,x])=>`<button data-a="nat" data-c="${c}"><span class="art hasph">${pic(x)}</span>${c}</button>`).join('')}</div></section>`;
  const pool=ok.filter(x=>x.id!==r.id&&main(x)&&!x.near).sort((a,b)=>rnd(k+hs+'s'+a.id)-rnd(k+hs+'s'+b.id));
  s+=`<section class="sec"><h2>이런 메인은 어때요</h2><div class="strip">${pool.slice(0,10).map(mini).join('')}</div></section>`;
  const side=ok.filter(x=>!meal(x)&&!x.near).sort((a,b)=>rnd(k+'b'+a.id)-rnd(k+'b'+b.id)).slice(0,10);
  if(side.length)s+=`<section class="sec"><h2>곁들일 반찬·국<button data-a="grp" data-g="side">모두 보기</button></h2><div class="strip">${side.map(mini).join('')}</div></section>`;
  const T=[['t15','bolt','15분 완성','t0'],['cheap','coin','5천원 이하','t1'],['easy','leaf','왕초보','t0'],['soup','soup','국물 요리','t3'],['mild','drop','안 매운','t3'],['one','bowl','한 그릇','t1']];
  s+=`<section class="sec"><h2>메인 골라 보기</h2><div class="tiles">${T.map(t=>`<button class="tile" data-a="quick" data-f="${t[0]}"><i class="${t[3]}">${ic(t[1])}</i>${t[2]}</button>`).join('')}</div></section>`;
  return s+`<p class="fine">메인 ${RECIPES.filter(main).length}개, 반찬·국 ${RECIPES.filter(r=>!meal(r)).length}개, 간식·브런치 ${RECIPES.filter(r=>GOF[r.cat]==='lite').length}개 · 재료비는 대략 계산한 값이에요</p>`;
}

/* ---------- menu board ---------- */
const FL=[['t15','15분 이내'],['t30','30분 이내'],['easy','왕초보'],['cheap','5천원 이하'],['mild','안 매운'],['soup','국물'],['one','한 그릇'],['fav','찜한 메뉴']];
/* a search, or all dishes for one ingredient, looks through mains and side dishes at once and shows them under two headings */
const both=()=>!!(ui.q.trim()||ui.f.ing);
function menuList(g){
  const q=g?'':ui.q.trim(),f=g?{...ui.f,ing:''}:ui.f,k=dkey(today()),b=!g&&both(),gn=g||ui.grp;
  const a=RECIPES.filter(r=>okFor(r)&&(b||GOF[r.cat]===gn&&(!ui.cu||r.cu===ui.cu)&&(g||!ui.cat||r.cat===ui.cat))&&(!f.t15||r.time<=15)&&(!f.t30||r.time<=30)&&(!f.easy||r.level===1)&&(!f.cheap||r.cost<=5000)&&(!f.mild||r.spicy===0)
    &&(!f.soup||r.tags.includes('국물'))&&(!f.one||r.tags.includes('한그릇'))&&(!f.fav||st.fav[r.id])&&(!f.ing||items(r).some(i=>i.n===f.ing))
    &&(!q||r.name.replace(/\s/g,'').includes(q.replace(/\s/g,''))||r.cat.includes(q)||r.cu===q||r.tags.some(t=>t.includes(q))||items(r).some(i=>i.n.includes(q))));
  const cv=new Map(a.map(r=>[r,cover(r)]));
  if(g)return a;
  if(ui.sort==='time')a.sort((x,y)=>x.time-y.time||x.cost-y.cost);
  else if(ui.sort==='cost')a.sort((x,y)=>x.cost-y.cost||x.time-y.time);
  else if(ui.sort==='stock')a.sort((x,y)=>cv.get(y).ratio-cv.get(x).ratio||cv.get(x).lack.length-cv.get(y).lack.length||rnd(k+x.id)-rnd(k+y.id));
  else a.sort((x,y)=>rnd(k+x.id)-rnd(k+y.id));
  // when searching, a dish of that very name comes first, then names that contain it, then dishes that only use it
  if(q){const z=q.replace(/\s/g,''),rk=r=>{const n=r.name.replace(/\s/g,'');return n===z?0:n.startsWith(z)||n.endsWith(z)?1:n.includes(z)?2:3};a.sort((x,y)=>rk(x)-rk(y));
    if(b){const o={};GRP.forEach((g,i)=>o[g[0]]=Math.min(9,...a.filter(r=>GOF[r.cat]===g[0]).map(rk))+i/10);a.sort((x,y)=>o[GOF[x.cat]]-o[GOF[y.cat]])}}
  else if(b){const o=r=>GRP.findIndex(g=>g[0]===GOF[r.cat]);a.sort((x,y)=>o(x)-o(y))}
  return a;
}
function lrows(from,to){const a=ui.rest,b=both();return a.slice(from,to).map((r,i)=>{const p=a[from+i-1],gr=GOF[r.cat],h=b&&(!p||GOF[p.cat]!==gr);
  return(h?`<h2 class="gh">${GRP.find(g=>g[0]===gr)[1]} <small>${a.filter(x=>GOF[x.cat]===gr).length}개</small></h2>`:'')+row(r)}).join('')}
function mlist(){const a=ui.rest=menuList();return`<div class="bar"><span>${a.length}개</span><select id="sort" aria-label="정렬"><option value="rec">오늘의 순서</option><option value="stock">있는 재료 많은 순</option><option value="time">빨리 되는 순</option><option value="cost">싼 순</option></select></div>`
  +(a.length?`<div class="list">${lrows(0,ui.lim)}</div>`:`<div class="empty"><b>맞는 메뉴가 없어요</b>조건을 하나 풀어 보세요.<button class="btn soft sm" data-a="clearf">조건 지우기</button></div>`)}
/* hundreds of rows would make every tap slow: draw a screenful or two and add more as the list is scrolled */
const PAGE=40;
function moreRows(){const v=$('view'),l=document.querySelector('#mlist .list');if(ui.tab!=='menu'||!l||ui.lim>=ui.rest.length||v.scrollTop+v.clientHeight<v.scrollHeight-900)return;
  l.insertAdjacentHTML('beforeend',lrows(ui.lim,ui.lim+PAGE));ui.lim+=PAGE}
function vMenu(){
  const f=ui.f;let s=top('메뉴판');
  if(ui.pick){const d=new Date(ui.pick+'T00:00');s+=`<div class="note">${d.getMonth()+1}월 ${d.getDate()}일 식단에 넣을 메뉴를 골라요<button class="btn sm line" data-a="pickx">취소</button></div>`}
  s+=`<label class="search">${ic('search')}<input id="q" type="search" placeholder="메뉴나 재료 이름 (예: 두부)" value="${esc(ui.q)}" autocomplete="off" enterkeyhint="search"></label>`;
  const G=GRP.find(g=>g[0]===ui.grp),inG=RECIPES.filter(r=>okFor(r)&&GOF[r.cat]===ui.grp),cus=CUS.filter(c=>c===ui.cu||inG.some(r=>r.cu===c)),cats=G[2].filter(c=>c===ui.cat||inG.some(r=>r.cat===c&&(!ui.cu||r.cu===ui.cu)));
  s+=`<div id="mcat"${both()?' hidden':''}><div class="mside" role="group" aria-label="메인, 반찬, 간식 나누기">${GRP.map(g=>`<button data-a="grp" data-g="${g[0]}" aria-pressed="${g===G}">${g[1]}<small>${menuList(g[0]).length}</small></button>`).join('')}</div>
   <div class="cus" role="group" aria-label="나라별로 보기"><button data-a="cu" data-c="" aria-pressed="${!ui.cu}">모두</button>${cus.map(c=>`<button data-a="cu" data-c="${c}" aria-pressed="${ui.cu===c}">${c}</button>`).join('')}</div>
   <div class="chips"><button class="chip" data-a="cat" data-c="" aria-pressed="${!ui.cat}">전체</button>${cats.map(c=>`<button class="chip" data-a="cat" data-c="${c}" aria-pressed="${ui.cat===c}">${c}</button>`).join('')}</div></div>`;
  s+=`<div class="chips" style="margin-top:8px">${f.ing?`<button class="chip" data-a="flt" data-f="ing" aria-pressed="true">${esc(f.ing)} 들어간 메뉴 ✕</button>`:''}${FL.filter(x=>x[0]!=='one'||ui.grp!=='side'||f.one).map(x=>`<button class="chip" data-a="flt" data-f="${x[0]}" aria-pressed="${!!f[x[0]]}">${x[1]}</button>`).join('')}</div>`;
  return s+`<div id="mlist">${mlist()}</div>`;
}

/* ---------- recipe ---------- */
function ingRow(it){
  const d=ING[it.n]||{},nm=`<span class="n">${esc(it.n)}${it.opt?'<small>선택</small>':''}</span>`;
  if(d.u){const h=have(it.n);let c='',t='';if(stocked()){if(h>=it.amt-1e-6){c=' ok';t=`<span class="st ok">${num(h)}${d.u} 있어요</span>`}else if(h>0){c=' part';t=`<span class="st">${num(it.amt-h)}${d.u} 모자라요</span>`}else t='<span class="st">없어요</span>'}
    return`<div class="ing"><span class="dot${c}">${c?ic('check'):''}</span>${nm}<span class="q">${esc(it.q)}${t?'<br>'+t:''}</span></div>`}
  if(d.base)return`<div class="ing"><span class="dot ok">${ic('check')}</span>${nm}<span class="q">${esc(it.q)}</span></div>`;
  const on=!!st.pantry[it.n];
  return`<button class="ing" data-a="pantry" data-n="${esc(it.n)}" style="width:100%" aria-pressed="${on}"><span class="dot${on?' ok':''}">${on?ic('check'):''}</span>${nm}<span class="q">${esc(it.q)}${on?'':'<br><span class="st">없어요 · 눌러서 있음 표시</span>'}</span></button>`;
}
function pairs(r){
  const k=r.id,by=f=>RECIPES.filter(x=>x.id!==r.id&&okFor(x)&&f(x)).sort((a,b)=>rnd(k+a.id)-rnd(k+b.id));
  const side=by(x=>x.role==='side'&&x.cat!=='샐러드·곁들이'&&(x.cu==='한식'||x.cu===r.cu)),soup=by(x=>x.cat==='국·스프'&&!/스프$/.test(x.name)&&(x.spicy<2||r.spicy<2)),mains=by(x=>['돼지고기','소고기','닭·오리','생선·해물','두부 요리'].includes(x.cat));
  if(r.cat==='찌개·탕'||r.cat==='면·파스타'||GOF[r.cat]==='lite')return side.slice(0,3);
  if(r.cat==='국·스프')return[...mains.slice(0,2),...side.slice(0,2)];
  if(!meal(r))return[...mains.slice(0,2),...soup.slice(0,1)];
  return[...soup.slice(0,1),...side.slice(0,2)];
}
function vDetail(){
  const r=BYID[ui.detail],c=cover(r),fav=!!st.fav[r.id],n=c.lack.length+c.plack.length;
  const pr=prep(r,r.steps.map(said).join('')),note=pr?`<div class="tipl prep" style="margin:0 0 10px">${esc(pr)}</div>`:'';
  const yt='https://www.youtube.com/results?search_query='+encodeURIComponent(r.yt+' 레시피');
  let s=`<div class="sc"><div class="dh ${tint(r)}${r.p?' hasph':''}"><div class="nav"><button class="rnd" data-a="closed" aria-label="뒤로">${ic('back')}</button><button class="rnd" data-a="fav" data-id="${r.id}" aria-pressed="${fav}" aria-label="찜하기" style="${fav?'color:var(--chili)':''}"><svg class="ic" viewBox="0 0 24 24"${fav?' style="fill:currentColor"':''}>${I.heart}</svg></button></div>
   <span class="big">${pic(r,1)}${r.near?`<span class="nearp">비슷한 음식 사진이에요 · ${esc(r.near)}</span>`:''}</span><h1>${esc(r.name)}</h1><p>${esc(r.desc)}</p></div>
   <div class="facts"><div class="fact"><small>시간</small><b>${mins(r.time)}</b></div><div class="fact"><small>난이도</small><b>${LEVEL[r.level]}</b></div><div class="fact"><small>재료비</small><b class="num">${r.cost.toLocaleString('ko-KR')}원</b></div><div class="fact"><small>맵기</small><b>${SPICY[r.spicy].replace('해요','').replace('워요','움')}</b></div></div>
   <div class="quick"><a class="btn yt" href="${yt}" target="_blank" rel="noopener" data-a="yt">${ic('yt')}영상 보기</a><button class="btn line" data-a="toplan" data-id="${r.id}">${ic('plan')}식단에</button><button class="btn line" data-a="lack" data-id="${r.id}">${ic('cart')}장보기</button></div>
   ${r.src?`<button class="srcj" data-a="srcj">실제 레시피 ${r.src.r.length}개와 비교했어요 <u>출처 보기</u></button>`:''}
   <div class="cols"><div><div class="blk"><h2>재료 <small>2인분</small></h2><div class="ings">${r.ing.map(ingRow).join('')}</div></div>
   ${r.sauce.length?`<div class="blk"><h2>양념 <small>눌러서 집에 있는지 표시</small></h2><div class="ings">${r.sauce.map(ingRow).join('')}</div></div>`:''}
   <div class="blk">${n?`<div class="lack"><span>모자란 재료 ${n}가지</span><button class="btn sm" data-a="lack" data-id="${r.id}">장보기에 담기</button></div>`:`<div class="lack ok">재료가 다 있어요. 바로 만들 수 있어요.</div>`}</div></div>
   <div><div class="blk"><h2>만드는 순서</h2>${note}<div class="steps">${r.steps.map((p,i)=>`<div class="step">${esc(p.t)}${p.timer?`<br><button class="tm" data-a="timer" data-id="${r.id}" data-i="${i}">${ic('clock')}${clock(p.timer)} 타이머</button>`:''}${p.tip?`<div class="tipl">${esc(p.tip)}</div>`:''}</div>`).join('')}</div></div>
   <div class="blk"><div class="box"><b>알아 두면 좋아요</b>${esc(r.tip)}${r.keep?`<br><br><b>보관</b>${esc(r.keep)}`:''}</div></div></div></div>${srcBlk(r)}`;
  const p=pairs(r);if(p.length)s+=`<div class="blk"><h2>같이 차리면 좋아요</h2></div><div class="strip" style="margin:0;padding:2px 16px 6px">${p.map(mini).join('')}</div>`;
  return s+`<div style="height:18px"></div></div><div class="cta"><button class="btn" data-a="cook" data-id="${r.id}">요리 시작하기</button></div>`;
}

// where the recipe comes from: real published recipes it was compared with (data/sources.json)
function srcBlk(r){
  const x=r.src;if(!x)return'';
  const row=([u,t,by,rate,rev,near])=>{
    const w=u.includes('wtable.co.kr')?['우리의식탁',by&&by!=='우리의식탁'?by:'요리 전문 사이트']:u.includes('semie.cooking')?['샘표 새미네부엌','식품회사 샘표의 레시피']:['만개의레시피',by+(rev?` · ★ ${rate.toFixed(1)} · 후기 ${rev.toLocaleString('ko-KR')}개`:'')];
    return`<a href="${esc(u)}" target="_blank" rel="noopener" data-a="yt"><span class="tx"><b>${esc(t)}</b><small><i>${w[0]}</i> ${esc(w[1])}</small>${near?`<small>똑같은 요리는 아니에요: ${esc(near)}</small>`:''}</span>${ic('next')}</a>`};
  return`<div class="blk" style="scroll-margin-top:16px"><h2>레시피 출처</h2><div class="srcs"><p>AI가 2인분으로 쓴 레시피예요. 아래 실제 레시피와 재료, 분량, 시간을 비교했어요. 눌러서 직접 확인해 보세요.</p>${x.r.map(row).join('')}${x.c?`<p class="cmp"><b>비교해 보니</b>${esc(x.c)}</p>`:''}</div></div>`;
}

/* ---------- cooking ---------- */
// said once for every dish instead of in 405 recipes: wash the vegetables, keep raw meat away from them
const said=p=>p.t+(p.tip||'');
const NOTRAW=['훈제오리','황태채','황태포','잔멸치','미역줄기','김밥김','어묵','게맛살','진미채','명란젓','참치캔','꽁치캔','골뱅이캔','건새우','날치알','훈제연어'];
function prep(r,near){   // near: the text shown with it; not said twice
  const c=x=>(ING[x.n]||{}).c,veg=r.ing.some(x=>c(x)==='채소'),raw=r.ing.some(x=>(c(x)==='고기'||c(x)==='해산물')&&!NOTRAW.includes(x.n))&&!near.includes('세제');
  return(veg?'채소는 흐르는 물에 씻어서 써요.':'')+(veg&&raw?' ':'')+(raw?'생고기나 생선을 만진 손, 칼, 도마는 바로 세제로 씻고 다음 재료를 만져요.':'');
}
const STOP=['다진','냉동','슬라이스','플레인','샐러드','국물용'];
function mentioned(r,t){return items(r).filter(it=>{const w=[it.n],p=it.n.split(' ');if(p.length>1){if(!STOP.includes(p[0]))w.push(p[0]);w.push(p[p.length-1])}if(it.n==='진간장')w.push('간장');return w.some(x=>x.length>1&&t.includes(x))})}
function vCook(){
  const r=BYID[ui.cook.id],n=r.steps.length,i=ui.cook.i;
  let s=`<div class="hd"><button class="rnd" data-a="cookx" aria-label="요리 그만하기">${ic('x')}</button><b>${esc(r.name)}</b><button class="rnd" data-a="cooking" aria-label="재료 다시 보기">${ic('menu')}</button></div><div class="pg">${r.steps.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div>`;
  if(i>=n)return s+`<div class="body"><div class="fin">${pic(r,1)}<h2>완성이에요!</h2><p style="font-size:17px;font-weight:600">둘이서 맛있게 드세요.</p></div></div><div class="ft"><button class="btn prev" data-a="cprev">이전</button><button class="btn yolk" data-a="cdone">다 만들었어요</button></div>`;
  const p=r.steps[i],m=mentioned(r,p.t);
  s+=`<div class="body"><div class="no">${i+1} / ${n} 단계</div><div class="tx">${esc(p.t)}</div>${p.tip?`<div class="tipl">${esc(p.tip)}</div>`:''}${!i&&prep(r,said(p))?`<div class="tipl prep">${esc(prep(r,said(p)))}</div>`:''}`;
  if(p.timer)s+=`<button class="timer" data-a="timer" data-id="${r.id}" data-i="${i}" data-tw="${r.id}|${i}"><span class="ring"><span>${ic('clock')}</span></span><span><span class="t num">${clock(p.timer)}</span><small>눌러서 타이머 시작</small></span></button>`;
  if(m.length)s+=`<div class="use">${m.map(it=>`<span>${esc(it.n)} ${esc(it.q)}</span>`).join('')}</div>`;
  return s+`</div><div class="ft"><button class="btn prev" data-a="cprev"${i?'':' disabled'}>이전</button><button class="btn yolk" data-a="cnext">${i===n-1?'마지막 단계 끝':'다음'}</button></div>`;
}

/* ---------- plan ---------- */
function vPlan(){
  const w=week(),pn=planNeeds(),cost=pn.reduce((a,x)=>a+x.r.cost,0),lack=new Set();pn.forEach(x=>{x.c.lack.forEach(l=>lack.add(l.n));x.c.plack.forEach(n=>lack.add(n))});
  let s=top('이번 주 식단');
  s+=`<div class="sum"><div><small>예상 재료비</small><b class="num">${pn.length?won(cost):'-'}</b></div><div><small>사야 하는 재료</small><b class="num">${pn.length?lack.size+'가지':'-'}</b></div></div>`;
  s+=`<div class="dayadd" style="margin-bottom:14px"><button class="btn soft" data-a="autofill">${ic('shuffle')}빈 날 채워 줘</button><button class="btn" data-a="planshop"${pn.length?'':' disabled'}>${ic('cart')}장보기 만들기</button></div><div class="list">`;
  w.forEach((d,i)=>{const k=dkey(d),a=(st.plan[k]||[]).map(id=>BYID[id]).filter(Boolean).sort((x,y)=>meal(y)-meal(x));
    s+=`<div class="day${i?'':' today'}"><header><b>${dayName(d,i)}</b><small>${d.getMonth()+1}월 ${d.getDate()}일${i>1?'':' '+WD[d.getDay()]+'요일'}</small></header>`;
    a.forEach(r=>{s+=`<div class="pl"><button class="pl" style="flex:1;min-width:0" data-a="open" data-id="${r.id}">${art(r)}<span class="tx"><b>${esc(r.name)}</b><small>${mins(r.time)} · ${won(r.cost)}</small></span></button><button class="x" data-a="planswap" data-d="${k}" data-id="${r.id}" aria-label="다른 메뉴로 바꾸기">${ic('shuffle')}</button><button class="x" data-a="plandel" data-d="${k}" data-id="${r.id}" aria-label="빼기">${ic('x')}</button></div>`});
    s+=`<div class="dayadd"><button class="btn line sm" data-a="pick" data-d="${k}">${ic('plus')}${a.some(meal)?'반찬·국 더 넣기':'메인 고르기'}</button></div></div>`});
  return s+`</div><p class="fine">식단은 한 번 사서 여러 번 쓰는 재료가 겹치도록 골라요.</p>`;
}

/* ---------- shopping ---------- */
function shopRow(x){
  const d=ING[x.n],need=needOf(x),from=Object.keys(x.by||{}).map(id=>BYID[id]&&BYID[id].name).filter(Boolean),sub=[];
  if(d&&d.u&&need)sub.push(`필요 ${num(need)}${d.u}`);if(from.length)sub.push(from.join(', '));if(x.done&&x.got)sub.push('냉장고에 넣었어요');
  return`<div class="it${x.done?' done':''}"><button class="ck" data-a="bought" data-k="${st.shop.indexOf(x)}" aria-label="${esc(x.n)} ${x.done?'안 샀어요':'샀어요'}">${ic('check')}</button><button class="tx" data-a="bought" data-k="${st.shop.indexOf(x)}"><b>${esc(x.n)}</b>${sub.length?`<small>${esc(sub.join(' · '))}</small>`:''}</button>${d&&d.u&&!x.done?`<button class="buy num" data-a="buyq" data-k="${st.shop.indexOf(x)}" aria-label="살 양 바꾸기">${num(buyOf(x))}${d.u}</button>`:''}${x.done?'':`<button class="x" style="width:34px;height:34px;display:grid;place-items:center;color:var(--ink2)" data-a="shopdel" data-k="${st.shop.indexOf(x)}" aria-label="${esc(x.n)} 빼기">${ic('x')}</button>`}</div>`;
}
function vShop(){
  const open=st.shop.filter(x=>!x.done),done=st.shop.filter(x=>x.done);
  let s=top('장보기',open.length?`살 것 ${open.length}가지`:'',st.shop.length?`<button class="rnd" data-a="share" aria-label="목록 보내기">${ic('share')}</button>`:'');
  s+=`<div class="addrow"><label class="search">${ic('plus')}<input id="shopin" placeholder="직접 추가 (예: 우유, 휴지)" autocomplete="off" enterkeyhint="done"></label><button class="btn" data-a="shopadd">추가</button></div>`;
  if(!st.shop.length)return s+`<div class="empty" style="margin-top:14px"><b>아직 살 게 없어요</b>식단을 짜면 모자란 재료만 골라서 담아 드려요.<button class="btn soft sm" data-a="tab" data-t="plan">식단 짜러 가기</button></div>`;
  for(const g of [...GROUPS,'기타']){const a=open.filter(x=>(ING[x.n]?ING[x.n].c:'기타')===g);if(a.length)s+=`<div class="grp"><h3>${g}<span>${a.length}</span></h3><div class="items">${a.map(shopRow).join('')}</div></div>`}
  if(done.length)s+=`<div class="grp"><h3>산 것<span>${done.length}</span><button class="btn sm line" style="margin-left:auto;min-height:30px" data-a="shopclear">목록에서 지우기</button></h3><div class="items">${done.map(shopRow).join('')}</div></div>`;
  return s+`<p class="fine">체크하면 냉장고 재고에 들어가요. 오른쪽 숫자를 눌러 실제로 산 양으로 바꿀 수 있어요.</p>`;
}

/* ---------- fridge ---------- */
function vFridge(){
  const names=Object.keys(st.stock),ur=urgent();
  let s=top('냉장고',(names.length?`재료 ${names.length}가지`:'')+(FB.project&&st.home?(names.length?' · ':'')+'둘이 같이 봐요':''),`<button class="btn sm" data-a="addstock">${ic('plus')}재료 추가</button>`);
  if(!names.length)s+=`<div class="empty"><b>아직 비어 있어요</b>산 재료를 넣어 두면 요리할 때마다 쓴 만큼 줄고, 남은 양으로 만들 수 있는 메뉴를 알려 드려요. 장보기에서 체크한 재료는 자동으로 들어와요.<button class="btn soft sm" data-a="addstock">재료 넣기</button></div>`;
  else s+=`<button class="btn soft wide" data-a="canmake">${ic('menu')}이 재료로 만들 수 있는 메뉴 보기</button>`;
  for(const g of GROUPS){const a=names.filter(n=>ING[n].c===g).sort((x,y)=>x.localeCompare(y,'ko'));if(!a.length)continue;
    s+=`<div class="grp"><h3>${g}<span>${a.length}</span></h3><div class="items">${a.map(n=>{const d=ING[n],ag=age(n),old=ur.includes(n);
      return`<div class="it"><button class="tx" data-a="amt" data-n="${esc(n)}"><b>${esc(n)}</b><small>${old?`<span class="old">산 지 ${ag}일 · 먼저 쓰세요</span>`:ag?`산 지 ${ag}일`:'오늘 넣었어요'}</small></button><button class="stp s" data-a="dec" data-n="${esc(n)}" aria-label="${esc(n)} 줄이기">${ic('minus')}</button><button class="qty num" data-a="amt" data-n="${esc(n)}" aria-label="${esc(n)} 양 고치기">${num(st.stock[n].amt)}${d.u}</button><button class="stp s" data-a="inc" data-n="${esc(n)}" aria-label="${esc(n)} 늘리기">${ic('plus')}</button></div>`}).join('')}</div></div>`}
  const pn=Object.keys(ING).filter(n=>!ING[n].u&&!ING[n].base),on=pn.filter(n=>st.pantry[n]).length;
  s+=`<div class="grp"><h3>양념과 가루</h3><button class="fold" data-a="pfold" aria-expanded="${ui.pOpen}">집에 있는 양념 ${on}가지<small>${ui.pOpen?'접기':'펼쳐서 고치기'}</small></button>`;
  if(ui.pOpen)s+=`<div class="pchips" style="margin-top:10px">${pn.sort((a,b)=>(st.pantry[b]?1:0)-(st.pantry[a]?1:0)||a.localeCompare(b,'ko')).map(n=>`<button class="chip" data-a="pantry" data-n="${esc(n)}" aria-pressed="${!!st.pantry[n]}">${esc(n)}</button>`).join('')}</div>`;
  return s+`</div><p class="fine">양념은 양을 세지 않고 있는지 없는지만 표시해요.</p>${FB.project&&!st.home?`<button class="btn line wide" data-a="me">${ic('user')}다른 폰에서도 같이 보기</button>`:''}`;
}

/* ---------- favourites, history, settings ---------- */
function vMe(){
  const fav=Object.keys(st.fav).map(i=>BYID[i]).filter(Boolean),ck=st.cooked.filter(c=>BYID[c.id]).slice(0,30),RT={3:'또 해 먹을래요',2:'괜찮았어요',1:'별로였어요'};
  let s=`<div class="sc" style="padding:max(14px,env(safe-area-inset-top)) 16px 30px"><header class="top"><button class="rnd" data-a="mex" aria-label="뒤로">${ic('back')}</button><h1>내 요리</h1></header>`+vHomeLink();
  s+=`<section class="sec"${FB.project?'':' style="margin-top:6px"'}><h2>찜한 메뉴</h2>${fav.length?`<div class="strip">${fav.map(mini).join('')}</div>`:'<p class="hint">레시피에서 하트를 누르면 여기에 모여요.</p>'}</section>`;
  s+=`<section class="sec"><h2>만들어 본 메뉴</h2>${ck.length?`<div class="list" style="margin-top:12px">${ck.map(c=>{const r=BYID[c.id],d=new Date(c.t);return`<button class="row" data-a="open" data-id="${r.id}">${art(r)}<span class="tx"><span class="nm"><b>${esc(r.name)}</b></span><span class="mt"><span>${d.getMonth()+1}월 ${d.getDate()}일</span>${c.rate?`<span class="badge${c.rate===3?' go':c.rate===1?' no':''}">${RT[c.rate]}</span>`:''}</span></span></button>`}).join('')}</div>`:'<p class="hint">요리를 끝내면 여기에 기록돼요.</p>'}</section>`;
  s+=`<section class="sec"><h2>입맛과 주방</h2>${st.home?'<p class="hint">두 폰에 같이 적용돼요.</p>':''}<div style="display:grid;gap:8px;margin-top:12px">
   <div class="setrow col"><span>매운 정도<small>이보다 매운 메뉴는 숨겨요</small></span><span class="seg">${[[0,'안 매운 것만'],[1,'살짝까지'],[2,'매콤까지'],[3,'다 괜찮아요']].map(x=>`<button data-a="spicy" data-v="${x[0]}" aria-pressed="${st.maxSpicy===x[0]}">${x[1]}</button>`).join('')}</span></div>
   ${['에어프라이어','전자레인지','밥솥'].map(t=>`<div class="setrow"><span>${t}<small>없으면 꺼 주세요</small></span><button class="sw" role="switch" data-a="tool" data-t="${t}" aria-checked="${!st.noTool[t]}" aria-label="${t} 있음"></button></div>`).join('')}
   <div class="setrow col"><span>못 먹거나 싫어하는 재료<small>들어간 메뉴는 추천하지 않아요</small></span><div class="pchips">${st.avoid.map(n=>`<button class="chip" data-a="avoidx" data-n="${esc(n)}" aria-pressed="true">${esc(n)} ✕</button>`).join('')}<button class="chip" data-a="avoid">${ic('plus')}재료 추가</button></div></div>
  </div></section>`;
  const cr=DATA.credits||[];
  if(cr.length)s+=`<section class="sec"><button class="fold" data-a="cfold" aria-expanded="${!!ui.cOpen}">사진 출처 ${cr.length}장<small>${ui.cOpen?'접기':'펼치기'}</small></button>${ui.cOpen?`<div class="cred">${cr.map(c=>`<a href="${esc(c[3])}" target="_blank" rel="noopener" data-a="yt"><b>${esc(BYID[c[0]].name)}</b> ${esc(c[1])} · ${esc(c[2])}</a>`).join('')}</div><p class="fine">사진은 크기에 맞게 잘라 썼어요.</p>`:''}</section>`;
  return s+`<p class="fine">메뉴 ${RECIPES.length}개 · 버전 ${BUILD.slice(2,8)}-${BUILD.slice(8,12)}<br>재료비와 보관 기간은 대략적인 값이에요.<br>레시피는 AI가 쓰고 실제 레시피와 비교했어요. 링크는 메뉴마다 맨 아래에 있어요.<br><button data-a="reset" style="text-decoration:underline;margin-top:8px">기록 전부 지우기</button></p></div>`;
}

/* ---------- sheets ---------- */
function vModal(){
  const m=ui.modal,hd=t=>`<header><h2>${t}</h2><button class="rnd" data-a="mclose" aria-label="닫기">${ic('x')}</button></header>`;
  if(m.t==='amt'||m.t==='buyq'){const d=ING[m.n],stp=stepOf(m.n);
    return`<div class="sh">${hd(esc(m.n)+(m.t==='buyq'?' 살 양':''))}<div class="sc"><div class="amt"><button class="stp" data-a="mstep" data-v="${-stp}" aria-label="줄이기">${ic('minus')}</button><input id="amtin" class="num" inputmode="decimal" value="${num(m.v)}" aria-label="양"><span class="u">${d.u}</span><button class="stp" data-a="mstep" data-v="${stp}" aria-label="늘리기">${ic('plus')}</button></div>
     <div class="pchips" style="justify-content:center"><button class="chip" data-a="mstep" data-v="${d.p}">+ ${num(d.p)}${d.u} (보통 한 번 사는 양)</button></div>${m.t==='amt'&&d.d?`<p class="fine" style="margin:0">냉장 보관 기준 ${d.d}일쯤 가요.</p>`:''}</div>
     <div class="ft">${m.t==='amt'&&st.stock[m.n]?`<button class="btn line" data-a="mdel" style="flex:0 0 auto">${ic('trash')}다 썼어요</button>`:''}<button class="btn" data-a="msave">저장</button></div></div>`}
  if(m.t==='pickIng'){const q=(m.q||'').trim(),a=Object.keys(ING).filter(n=>(m.pantry?!ING[n].base:ING[n].u)&&(!q||n.includes(q))&&!(m.avoid&&st.avoid.includes(n))).sort((x,y)=>(q?(x.startsWith(q)?0:1)-(y.startsWith(q)?0:1):0)||GROUPS.indexOf(ING[x].c)-GROUPS.indexOf(ING[y].c)||x.localeCompare(y,'ko'));
    return`<div class="sh" style="height:88%">${hd(m.avoid?'안 먹는 재료':'어떤 재료를 넣을까요?')}<div style="padding:0 18px"><label class="search">${ic('search')}<input id="pq" placeholder="재료 이름" value="${esc(m.q||'')}" autocomplete="off"></label></div><div class="sc"><div class="pick" id="plist">${pickList(a,m)}</div></div></div>`}
  if(m.t==='plan'){const r=BYID[m.id];return`<div class="sh">${hd('언제 먹을까요?')}<div class="sc"><p style="font-weight:600">${esc(r.name)}</p><div class="days">${week().map((d,i)=>{const k=dkey(d),a=(st.plan[k]||[]).map(x=>BYID[x]&&BYID[x].name).filter(Boolean);return`<button class="btn ${a.includes(r.name)?'':'line'}" data-a="planset" data-d="${k}" data-id="${r.id}"><span>${dayName(d,i)} <small>${d.getMonth()+1}/${d.getDate()}</small></span><small>${a.includes(r.name)?'넣었어요':a.length?esc(a[0]):'비어 있어요'}</small></button>`}).join('')}</div></div></div>`}
  if(m.t==='done'){const r=BYID[m.id],ks=Object.keys(m.use);
    return`<div class="sh">${hd('수고했어요!')}<div class="sc">${ks.length?`<p style="font-weight:600">쓴 재료를 냉장고에서 뺄게요. 실제로 쓴 양과 다르면 고쳐 주세요.</p><div class="use">${ks.map(n=>{const d=ING[n];return`<div class="urow"><span class="n">${esc(n)}<small>${num(have(n))}${d.u} 중에서 · 남는 양 ${num(Math.max(0,have(n)-m.use[n]))}${d.u}</small></span><button class="stp s" data-a="ustep" data-n="${esc(n)}" data-v="-1" aria-label="덜 썼어요">${ic('minus')}</button><span class="v num">${num(m.use[n])}${d.u}</span><button class="stp s" data-a="ustep" data-n="${esc(n)}" data-v="1" aria-label="더 썼어요">${ic('plus')}</button></div>`}).join('')}</div>`:`<p style="font-weight:600">${esc(r.name)}, 어땠어요?</p>`}
     <div class="rate">${[[3,'또 해 먹을래요'],[2,'괜찮았어요'],[1,'별로였어요']].map(x=>`<button class="btn line" data-a="rate" data-v="${x[0]}" aria-pressed="${m.rate===x[0]}">${x[1]}</button>`).join('')}</div></div>
     <div class="ft"><button class="btn" data-a="finish">${ks.length?'냉장고에서 빼고 끝내기':'끝내기'}</button></div></div>`}
  if(m.t==='ings'){const r=BYID[m.id];return`<div class="sh" style="max-height:80%">${hd('재료')}<div class="sc"><div class="ings">${items(r).map(it=>`<div class="ing"><span class="n">${esc(it.n)}${it.opt?'<small>선택</small>':''}</span><span class="q">${esc(it.q)}</span></div>`).join('')}</div></div></div>`}
  if(m.t==='alarm')return`<div class="sh">${hd('타이머가 끝났어요')}<div class="sc"><p style="font-size:17px;font-weight:600;line-height:1.6">${esc(m.text)}</p></div><div class="ft"><button class="btn" data-a="alarmok">확인</button></div></div>`;
  if(m.t==='hcode')return`<div class="sh">${hd('우리집 코드')}<div class="sc"><p>이 코드를 다른 폰의 <b>내 요리 → 받은 코드 넣기</b>에 붙여 넣으면 연결돼요.</p><p class="code num">${showCode(st.home.code)}</p><p class="fine" style="margin:0">코드를 아는 사람은 우리집 기록을 보고 고칠 수 있어요. 둘만 알고 계세요.</p></div><div class="ft"><button class="btn line" data-a="hcopy">복사</button><button class="btn" data-a="hsend">${ic('share')}카톡으로 보내기</button></div></div>`;
  if(m.t==='hjoin')return`<div class="sh">${hd('받은 코드 넣기')}<div class="sc"><p>받은 메시지를 통째로 붙여 넣어도 돼요.</p><textarea id="hin" rows="3" placeholder="abcd-efgh-…" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(m.v||'')}</textarea>${m.err?`<p class="err" role="alert">${esc(m.err)}</p>`:''}</div><div class="ft"><button class="btn" data-a="hgo"${m.busy?' disabled':''}>${m.busy?'찾는 중…':'연결하기'}</button></div></div>`;
  if(m.t==='hpick')return`<div class="sh">${hd('우리집을 찾았어요')}<div class="sc"><p>이 폰에도 적어 둔 기록이 있어요. 어떻게 할까요?</p><div class="days" style="grid-template-columns:1fr;margin-top:12px"><button class="btn" data-a="hlink" data-v="house">우리집 기록만 쓰기<small>이 폰 기록은 지워져요</small></button><button class="btn line" data-a="hlink" data-v="merge">이 폰 기록도 합치기<small>두 폰에 다 보여요</small></button></div></div></div>`;
  if(m.t==='confirm')return`<div class="sh">${hd(esc(m.title))}<div class="sc"><p>${esc(m.text)}</p></div><div class="ft"><button class="btn line" data-a="mclose">취소</button><button class="btn" data-a="cyes">${esc(m.yes)}</button></div></div>`;
  return'';
}
const pickList=(a,m)=>a.length?a.map(n=>`<button data-a="pickn" data-n="${esc(n)}">${esc(n)}<small>${m.avoid?ING[n].c:st.stock[n]?'지금 '+num(st.stock[n].amt)+ING[n].u:ING[n].c}</small></button>`).join(''):'<p class="hint">그런 재료는 목록에 없어요.</p>';

/* ---------- one household on two phones ----------
   A household is one Firestore document named by a long random code that only its phones know. It holds every shared entry
   (stock, pantry, shopping, plan, favourites, cooked) under a flat key. Each phone keeps the state both last agreed on
   (st.home.base), so it can tell its own changes from the other phone's and merge them entry by entry. */
const FB=window.__fb||{project:'ks-project-37a3f',host:'https://firestore.googleapis.com'};
const LET='abcdefghjkmnpqrstuvwxyz23456789',POLL=6000;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),canon=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
const rndCode=n=>{const o=[];while(o.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n)))if(b<248&&o.length<n)o.push(LET[b%31]);return o.join('')};
const mine=k=>k[0]==='s'?!!(ING[k.slice(2)]&&ING[k.slice(2)].u):'yfpcbanxhd'.includes(k[0]);
let seq=0;
const shopKey=x=>x.k||(x.k=Date.now().toString(36)+(1296+seq++%1296).toString(36)+rndCode(4));
function flat(){
  const e={},b=st.home?st.home.base:{};
  for(const n in st.stock)e['s|'+n]=[st.stock[n].amt,st.stock[n].t];
  for(const n in st.pantry)if(st.pantry[n])e['y|'+n]=1;
  for(const i in st.fav)e['f|'+i]=1;
  for(const d in st.plan)if(st.plan[d].length)e['p|'+d]=st.plan[d];
  for(const c of st.cooked)e['c|'+c.t+'|'+c.id]=c.rate||0;
  for(const x of st.shop){const v={...x};delete v.k;e['b|'+shopKey(x)]=v}
  for(const n of st.avoid)e['a|'+n]=1;
  for(const t in st.noTool)e['n|'+t]=1;
  e['x|spicy']=st.maxSpicy;if(st.hero)e['h|today']=st.hero;if(st.dec)e['d|today']=st.dec;
  /* what a newer version on the other phone knows and this one does not is carried along untouched */
  for(const k in b)if(!(k in e)&&!mine(k))e[k]=b[k];
  return JSON.parse(JSON.stringify(e));
}
function unflat(e){
  const s={stock:{},pantry:{},fav:{},plan:{},cooked:[],shop:[],avoid:[],noTool:{},hero:null,dec:null},was=ui.hero;
  for(const k of Object.keys(e).sort()){if(!mine(k))continue;const n=k.slice(2),v=e[k];
    if(k[0]==='s')s.stock[n]={amt:+v[0],t:+v[1]};else if(k[0]==='y')s.pantry[n]=1;else if(k[0]==='f')s.fav[n]=1;else if(k[0]==='p')s.plan[n]=[...v];
    else if(k[0]==='a')s.avoid.push(n);else if(k[0]==='n')s.noTool[n]=1;else if(k[0]==='x')s.maxSpicy=+v;else if(k[0]==='h')s.hero=[...v];else if(k[0]==='d')s.dec=[...v];
    else if(k[0]==='c'){const i=n.indexOf('|');s.cooked.unshift({id:n.slice(i+1),t:+n.slice(0,i),rate:v})}
    else s.shop.push({by:{},...JSON.parse(JSON.stringify(v)),k:n})}
  Object.assign(st,s);if(ui.hero&&heroPick().r.id!==was)ui.swap=true;
}
/* entries this phone only carried along become its own once an update understands them */
function adopt(){
  const h=st.home;if(!h)return;
  const ks=(h.skip||Object.keys(h.base).filter(k=>'anxhd'.includes(k[0]))).filter(k=>k in h.base&&mine(k));
  if(ks.length){const e=flat();for(const k of ks)e[k]=h.base[k];unflat(e)}
  h.skip=Object.keys(h.base).filter(k=>!mine(k));
}
/* both phones changed the same entry since they last agreed */
function clash(t,B,L,R){
  if(t==='s'){const a=x=>x?x[0]:0;if(a(L)===a(R))return R;if(!B)return[Math.max(a(L),a(R)),Math.min(L[1],R[1])];
    const v=r2(a(R)+a(L)-a(B));return v>.005?[v,(R||L)[1]]:undefined}
  if(t==='p'){B=B||[];L=L||[];const x=(R||[]).filter(i=>!B.includes(i)||L.includes(i));L.forEach(i=>{if(!B.includes(i)&&!x.includes(i))x.push(i)});return x.length?x:undefined}
  if(t==='b'){if(!L||!R)return undefined;B=B||{};const v={...R,by:{...R.by,...L.by}};for(const k of['buy','done','got','gotP'])if(!same(L[k],B[k]))v[k]=L[k];return v}
  if(t==='x')return B==null?Math.min(L,R):L;
  if(t==='d')return!L?R:!R||L[3]>R[3]?L:R;
  if(t==='h')return!L?R:!R?L:L[2]>R[2]||L[2]===R[2]&&L[0]>R[0]?L:R;
  return L;
}
function merge3(b,l,r){
  const o={};
  for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const B=b[k],L=l[k],R=r[k],v=same(L,R)||same(B,L)?R:same(B,R)?L:clash(k[0],B,L,R);if(v!==undefined)o[k]=v}
  /* the same thing put on the list on both phones is one line */
  const f={};for(const k of Object.keys(o).filter(k=>k[0]==='b').sort()){const x=o[k];if(x.done)continue;const p=f[x.n];if(!p){f[x.n]=o[k]={...x,by:{...x.by}};continue}Object.assign(p.by,x.by);if(p.buy==null&&x.buy!=null)p.buy=x.buy;delete o[k]}
  Object.keys(o).filter(k=>k[0]==='c').sort().slice(0,-300).forEach(k=>delete o[k]);
  return o;
}
const FBD=`projects/${FB.project}/databases/(default)/documents`;
async function fbGet(c){const r=await fetch(`${FB.host}/v1/${FBD}/homes/${c}`,{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw Error('get '+r.status);const j=await r.json();return{u:j.updateTime,e:JSON.parse(j.fields.d.stringValue).e||{}}}
/* writes only if nobody else wrote since version u; null = somebody did */
async function fbPut(c,e,u){
  const r=await fetch(`${FB.host}/v1/${FBD}:commit`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({writes:[{update:{name:`${FBD}/homes/${c}`,fields:{d:{stringValue:JSON.stringify({v:1,e})}}},currentDocument:u?{updateTime:u}:{exists:false}}]})});
  const j=await r.json().catch(()=>({}));if(r.ok)return j.writeResults[0].updateTime;
  if(j.error&&/FAILED_PRECONDITION|ABORTED|ALREADY_EXISTS/.test(j.error.status))return null;throw Error('put '+r.status);
}
let syT=0,syBusy=false,syWait=0,syOk=0,syBad=0,typed=0;
const dirty=()=>!!st.home&&canon(flat())!==canon(st.home.base);
function poke(){if(FB.project&&dirty()){clearTimeout(syT);syT=setTimeout(sync,900)}}
async function sync(){
  if(!FB.project||!st.home||syBusy)return;
  if(ui.modal||Date.now()-typed<3000){clearTimeout(syT);syT=setTimeout(sync,3000);return}
  syBusy=true;const was=syBad;
  try{
    for(let i=0;i<5;i++){
      const h=st.home,r=await fbGet(h.code);if(st.home!==h)return;
      const l=flat(),m=r?merge3(h.base,l,r.e):l;let u=r&&r.u;
      if(!r||canon(m)!==canon(r.e)){u=await fbPut(h.code,m,u);if(st.home!==h)return;if(!u)continue}
      /* what was tapped here while the answer was on its way comes on top */
      const now=flat(),n=merge3(l,now,m),ch=canon(n)!==canon(now);
      h.base=m;h.skip=Object.keys(m).filter(k=>!mine(k));const tm=todayMain();if(ch){unflat(n);const t=todayMain();if(t&&t!==tm)toast('오늘 메뉴가 정해졌어요: '+t.name)}save();syOk=Date.now();syBad=0;if(ch||was)redraw();
      if(dirty())poke();return;
    }
  }catch(e){syBad++;syWait=Date.now()+Math.min(60,5*2**syBad)*1000;if(!was)redraw()}
  finally{syBusy=false}
}
/* draws new data under the reader's hands: keeps the place, an open sheet and half-typed words */
function redraw(){
  if(ui.modal)return;
  const a=document.activeElement,id=a&&(a.id==='shopin'||a.id==='q')?a.id:'',at=id?a.selectionStart:0,sh=$('shopin'),v=sh?sh.value:'';
  render(true);if(v&&$('shopin'))$('shopin').value=v;
  if(id&&$(id)){$(id).focus({preventScroll:true});$(id).setSelectionRange(at,at)}
}
const noGo=x=>/403/.test(x&&x.message)?'저장소 보안 규칙이 아직 적용되지 않았어요':'인터넷 연결을 확인하고 다시 눌러 주세요';
const showCode=c=>c.match(/.{4}/g).join('-');
const readCode=t=>{t=String(t).toLowerCase();const m=t.match(/[a-z2-9]{4}(?:-[a-z2-9]{4}){5}/);t=m?m[0]:t;t=t.replace(/[^a-z0-9]/g,'');return t.length===24&&[...t].every(c=>LET.includes(c))?t:''};
const hasOwn=()=>st.cooked.length||st.shop.length||stocked()||Object.keys(st.fav).length||Object.keys(st.plan).length;
function vHomeLink(){
  if(!FB.project)return'';
  const h=st.home,ago=Math.round((Date.now()-syOk)/6e4);
  return`<section class="sec" style="margin-top:6px"><h2>둘이 같이 보기</h2><div class="setrow col" style="margin-top:12px">${h?`<span><span class="dot${syBad?' off':''}"></span>${syBad?'인터넷이 안 돼서 잠시 멈췄어요':'두 폰이 연결돼 있어요'}<small>${syBad?'바꾼 내용은 이 폰에 남아 있고, 다시 연결되면 저절로 보내요.':!syOk?'새로 바뀐 게 있는지 보고 있어요.':ago<1?'방금 맞췄어요.':ago+'분 전에 맞췄어요.'} 오늘 메뉴, 냉장고, 장보기, 식단, 찜을 같이 봐요.</small></span><div class="two"><button class="btn sm" data-a="hcode">${ic('share')}코드 보내기</button><button class="btn sm line" data-a="hoff">연결 끊기</button></div>`
   :`<span>한 사람이 등록하면 다른 폰에도 보여요<small>오늘 메뉴, 냉장고 재료, 장보기, 식단, 찜을 두 폰이 같이 써요. 한 폰에서 코드를 만들고 다른 폰에 넣으면 끝이에요.</small></span><div class="two"><button class="btn sm" data-a="hmake">우리집 코드 만들기</button><button class="btn sm line" data-a="hjoin">받은 코드 넣기</button></div>`}</div></section>`;
}

/* ---------- drawing ---------- */
const TABS=[['home','오늘','home'],['menu','메뉴','menu'],['plan','식단','plan'],['shop','장보기','cart'],['fridge','냉장고','fridge']];
function render(keep){ui.day=slotNow();
  const v=$('view'),y=v.scrollTop;if(!keep)ui.lim=PAGE;
  v.innerHTML={home:vHome,menu:vMenu,plan:vPlan,shop:vShop,fridge:vFridge}[ui.tab]();
  v.scrollTop=keep?y:0;
  const n=st.shop.filter(x=>!x.done).length;
  $('tabs').innerHTML=TABS.map(t=>`<button data-a="tab" data-t="${t[0]}"${ui.tab===t[0]?' aria-current="page"':''}><i>${ic(t[2])}</i>${t[1]}${t[0]==='shop'&&n?`<b>${n}</b>`:''}</button>`).join('');
  if($('sort'))$('sort').value=ui.sort;
  over('detail',ui.detail&&vDetail,keep);over('me',ui.me&&vMe,keep);over('cook',ui.cook&&vCook,keep);
  const m=$('modal');m.hidden=!ui.modal;m.innerHTML=ui.modal?vModal():'';
  paintTimer();
}
function over(id,fn,keep){const e=$(id),sc=e.querySelector('.sc'),y=sc?sc.scrollTop:0,was=!e.hidden;e.hidden=!fn;if(!fn){e.innerHTML='';return}e.innerHTML=fn();if(was)e.style.animation='none';else e.style.animation='';const n=e.querySelector('.sc');if(n&&keep&&was)n.scrollTop=y}
let toastT=0,undo=null;
function toast(t,u){const e=$('toast');undo=u||null;e.innerHTML=esc(t)+(u?'<button data-a="undo">되돌리기</button>':'');e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),u?4200:2200)}
function go(keep){save();render(keep);poke()}

/* ---------- timer ---------- */
let T=null,AC=null,ringT=0;
const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}};
function beep(){if(!AC)return;try{const t=AC.currentTime;[880,1108,1318].forEach((f,k)=>{const o=AC.createOscillator(),g=AC.createGain(),d=k*.17;o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.4,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.3);o.connect(g);g.connect(AC.destination);o.start(t+d);o.stop(t+d+.32)})}catch(e){}}
/* asks the Android app for something; quietly does nothing in a browser or an older app */
const nat=(f,...a)=>{try{if(window.AndroidApp&&AndroidApp[f])return AndroidApp[f](...a)}catch(e){}};
const buzz=ms=>{try{window.AndroidApp&&AndroidApp.vibrate?AndroidApp.vibrate(ms):navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
function timerTap(id,i){
  audio();const sec=BYID[id].steps[i].timer;
  if(T&&T.id===id&&T.i===i&&!T.done){if(T.run){T.run=false;T.left=Math.max(0,(T.end-Date.now())/1000)}else{T.run=true;T.end=Date.now()+T.left*1000}}
  else{stopAlarm();T={id,i,total:sec,left:sec,end:Date.now()+sec*1000,run:true,done:false};toast(clock(sec)+' 타이머를 시작했어요')}
  /* the phone rings by itself if the time is up while another app is on screen */
  if(T.run)nat('alarm',Math.ceil(T.left),BYID[id].name+' '+(i+1)+'단계');else nat('cancelAlarm');
  paintTimer();
}
function stopAlarm(){clearInterval(ringT);ringT=0}
function dropTimer(){stopAlarm();nat('cancelAlarm');T=null}
function tick(){
  if(T&&T.run){T.left=Math.max(0,(T.end-Date.now())/1000);
    if(T.left<=0){T.run=false;T.done=true;stopAlarm();
      /* off screen inside the Android app, the phone's own alarm is the one that rings */
      if(!(document.hidden&&window.AndroidApp&&AndroidApp.alarm&&nat('notifyAllowed')!==false)){nat('cancelAlarm');let n=0;const ring=()=>{beep();buzz(500);if(++n>=10)stopAlarm()};ring();ringT=setInterval(ring,1500)}
      ui.modal={t:'alarm',text:BYID[T.id].steps[T.i].t};render(true)}}
  paintTimer();
}
function paintTimer(){
  const p=$('pill'),w=T?document.querySelector(`[data-tw="${T.id}|${T.i}"]`):null;
  if(w){w.classList.toggle('done',T.done);w.querySelector('.t').textContent=T.done?'끝!':clock(T.left);w.querySelector('small').textContent=T.done?'눌러서 다시 시작':T.run?'눌러서 잠깐 멈춤':'멈췄어요 · 눌러서 계속';w.querySelector('.ring').style.setProperty('--p',String(100-T.left/T.total*100))}
  if(!T||w&&!$('cook').hidden){p.hidden=true;return}
  p.hidden=false;p.className=T.done?'done':'';p.dataset.a='pill';p.innerHTML=ic('clock')+`<span class="num">${T.done?'타이머 끝!':clock(T.left)}</span><span style="font-weight:500;opacity:.8">${esc(BYID[T.id].name)}</span>`;
}
let wl=null;
function awake(on){try{if(window.AndroidApp&&AndroidApp.keepAwake)AndroidApp.keepAwake(!!on);else if(on&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>wl=l).catch(()=>{});else if(wl){wl.release();wl=null}}catch(e){}}

/* ---------- actions ---------- */
const A={
 tab(e){ui.tab=e.dataset.t;if(ui.tab!=='menu')ui.pick=null;ui.detail=null;ui.me=false;go()},
 me(){ui.me=true;go(true)},mex(){ui.me=false;go(true)},
 open(e){ui.detail=e.dataset.id;go(true);const s=$('detail').querySelector('.sc');if(s)s.scrollTop=0},
 closed(){ui.detail=null;go(true)},
 shuffle(){ui.seen.push(ui.hero);if(ui.seen.length>150)ui.seen=[];const t=Date.now(),id=findHero(String(t)).id;if(todayMain())ui.peek=[id,planSig()];else st.hero=[slotNow(),id,t,planSig()];ui.swap=true;go()},
 hback(){ui.peek=null;ui.swap=true;go()},
 decide(){const k=dkey(today()),id=ui.hero,o=st.plan[k],d=st.dec;st.plan[k]=[id,...(o||[]).filter(i=>!BYID[i]||!meal(BYID[i]))];st.dec=[k,id,st.dev,Date.now()];ui.peek=null;
   toast('오늘 메뉴로 정했어요',()=>{if(o)st.plan[k]=o;else delete st.plan[k];st.dec=d});go()},
 fav(e){const id=e.dataset.id;if(st.fav[id])delete st.fav[id];else{st.fav[id]=1;toast('찜했어요')}go(true)},
 quick(e){ui.f={[e.dataset.f]:1};ui.grp='main';ui.cu='';ui.cat='';ui.q='';ui.tab='menu';go()},
 nat(e){ui.f={};ui.grp='main';ui.cu=e.dataset.c;ui.cat='';ui.q='';ui.tab='menu';go()},
 bying(e){ui.f={ing:e.dataset.n};ui.cu='';ui.cat='';ui.q='';ui.tab='menu';ui.sort='stock';go()},
 canmake(){ui.f={};ui.grp='main';ui.cu='';ui.cat='';ui.q='';ui.sort='stock';ui.tab='menu';go()},
 cat(e){ui.cat=e.dataset.c;go(true)},
 cu(e){ui.cu=e.dataset.c;if(ui.cat&&ui.cu&&!RECIPES.some(r=>r.cat===ui.cat&&r.cu===ui.cu&&okFor(r)))ui.cat='';go(true)},
 grp(e){ui.grp=e.dataset.g;ui.cat='';if(ui.grp==='side')delete ui.f.one;const m=ui.tab==='menu';ui.tab='menu';if(!m){ui.f={};ui.q='';ui.cu=''}else if(ui.cu&&!RECIPES.some(r=>GOF[r.cat]===ui.grp&&r.cu===ui.cu&&okFor(r)))ui.cu='';go(m)},
 flt(e){const f=e.dataset.f;if(ui.f[f])delete ui.f[f];else{ui.f[f]=1;if(f==='t15')delete ui.f.t30;if(f==='t30')delete ui.f.t15}go(true)},
 clearf(){ui.f={};ui.cu='';ui.cat='';ui.q='';go()},
 pantry(e){const n=e.dataset.n;if(st.pantry[n])delete st.pantry[n];else st.pantry[n]=1;go(true)},
 lack(e){const r=BYID[e.dataset.id],n=addLack(r);toast(n?`모자란 재료 ${n}가지를 장보기에 담았어요`:'재료가 다 있어서 담을 게 없어요');go(true)},
 srcj(){const x=document.querySelector('#detail .srcs');if(x)x.parentNode.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})},
 yt(e,ev){if(window.AndroidApp&&AndroidApp.openUrl){ev.preventDefault();AndroidApp.openUrl(e.href)}},
 toplan(e){ui.modal={t:'plan',id:e.dataset.id};go(true)},
 planset(e){const k=e.dataset.d,id=e.dataset.id,a=st.plan[k]||(st.plan[k]=[]);if(a.includes(id))a.splice(a.indexOf(id),1);else a.push(id);if(!a.length)delete st.plan[k];go(true)},
 /* a day that already has its main dish most likely wants a side dish or a soup next */
 pick(e){ui.pick=e.dataset.d;ui.tab='menu';ui.q='';ui.f={};ui.cu='';ui.cat='';ui.grp=(st.plan[ui.pick]||[]).some(i=>BYID[i]&&meal(BYID[i]))?'side':'main';go()},pickx(){ui.pick=null;ui.tab='plan';go()},
 pickadd(e){const a=st.plan[ui.pick]||(st.plan[ui.pick]=[]);if(!a.includes(e.dataset.id))a.push(e.dataset.id);ui.pick=null;ui.tab='plan';toast(BYID[e.dataset.id].name+'을(를) 넣었어요');go()},
 plandel(e){const a=st.plan[e.dataset.d];a.splice(a.indexOf(e.dataset.id),1);if(!a.length)delete st.plan[e.dataset.d];go(true)},
 planswap(e){const k=e.dataset.d,a=st.plan[k],old=BYID[e.dataset.id],used=new Set(planned().map(r=>r.id)),seed=k+Date.now();
   const c=RECIPES.filter(r=>GOF[r.cat]===GOF[old.cat]&&(meal(old)||r.role===old.role)&&okFor(r)&&!used.has(r.id)).sort((x,y)=>rnd(seed+x.id)-cover(x).ratio-(rnd(seed+y.id)-cover(y).ratio))[0];
   if(c){a[a.indexOf(old.id)]=c.id;toast(c.name+'(으)로 바꿨어요')}go(true)},
 autofill(){const n=autoFill();toast(n?`${n}일 치 메뉴를 골랐어요`:'빈 날이 없어요');go(true)},
 planshop(){
   /* what an earlier plan asked for is worked out again from scratch */
   const ids=new Set(planned().map(r=>r.id));
   for(const x of st.shop){if(x.done||x.custom)continue;for(const id of Object.keys(x.by||{}))if(ids.has(id))delete x.by[id]}
   st.shop=st.shop.filter(x=>x.done||x.custom||Object.keys(x.by||{}).length);
   planNeeds().forEach(({r,c})=>{c.lack.forEach(l=>shopAdd(l.n,r.id,l.short));c.plack.forEach(p=>shopAdd(p,r.id,0))});
   ui.tab='shop';toast(st.shop.filter(x=>!x.done).length?'모자란 재료를 장보기에 담았어요':'재료가 다 있어요. 살 게 없어요');go()},
 bought(e){const x=st.shop[+e.dataset.k];if(!x)return;setBought(x,!x.done);if(x.done&&x.got)toast(`${x.n} ${num(x.got)}${ING[x.n].u}을(를) 냉장고에 넣었어요`);go(true)},
 buyq(e){const x=st.shop[+e.dataset.k];ui.modal={t:'buyq',n:x.n,k:shopKey(x),v:buyOf(x)};go(true)},
 shopdel(e){const k=+e.dataset.k,x=st.shop[k];st.shop.splice(k,1);toast(x.n+'을(를) 뺐어요',()=>{st.shop.splice(k,0,x)});go(true)},
 shopadd(){const i=$('shopin'),v=i.value.trim();if(!v){i.focus();return}const n=ING[v]&&!ING[v].base?v:null;if(n)shopAdd(n,'_me',0);else st.shop.push({n:v,custom:1,by:{}});go(true);$('shopin').focus()},
 shopclear(){const d=st.shop.filter(x=>x.done);st.shop=st.shop.filter(x=>!x.done);toast(`산 것 ${d.length}개를 목록에서 지웠어요`);go(true)},
 share(){const open=st.shop.filter(x=>!x.done);let t='장보기 목록\n';for(const g of [...GROUPS,'기타']){const a=open.filter(x=>(ING[x.n]?ING[x.n].c:'기타')===g);if(a.length)t+=`\n[${g}]\n`+a.map(x=>{const b=buyOf(x);return'- '+x.n+(b?` ${num(b)}${ING[x.n].u}`:'')}).join('\n')+'\n'}
   const copy=()=>navigator.clipboard.writeText(t).then(()=>toast('목록을 복사했어요. 카톡에 붙여 넣으세요'),()=>toast('복사하지 못했어요'));
   try{if(window.AndroidApp&&AndroidApp.share)AndroidApp.share(t);else if(navigator.share)navigator.share({text:t}).catch(e=>{if(!e||e.name!=='AbortError')copy()});else copy()}catch(err){toast('보내지 못했어요')}},
 addstock(){ui.modal={t:'pickIng',q:''};go(true);setTimeout(()=>$('pq')&&$('pq').focus(),60)},
 avoid(){ui.modal={t:'pickIng',q:'',avoid:1,pantry:1};go(true)},
 avoidx(e){st.avoid=st.avoid.filter(n=>n!==e.dataset.n);go(true)},
 pickn(e){const n=e.dataset.n,m=ui.modal;if(m.avoid){st.avoid.push(n);ui.modal=null;toast(n+' 들어간 메뉴는 이제 추천하지 않아요');go(true)}else{ui.modal={t:'amt',n,v:r2(have(n)+ING[n].p),add:1};go(true)}},
 amt(e){const n=e.dataset.n;ui.modal={t:'amt',n,v:have(n)};go(true)},
 inc(e){const n=e.dataset.n;addStock(n,stepOf(n));go(true)},
 dec(e){const n=e.dataset.n,o={...st.stock[n]};useStock(n,stepOf(n));if(!st.stock[n])toast(n+'을(를) 다 썼어요',()=>{st.stock[n]=o});go(true)},
 mstep(e){const m=ui.modal,i=$('amtin'),v=Math.max(0,r2((parseFloat(i.value)||0)+ +e.dataset.v));m.v=v;i.value=num(v)},
 msave(){const m=ui.modal,v=Math.max(0,r2(parseFloat($('amtin').value)||0));
   if(m.t==='buyq'){const x=st.shop.find(y=>y.k===m.k);if(x)x.buy=v||null}
   else if(v<=0)delete st.stock[m.n];else{const o=st.stock[m.n];st.stock[m.n]={amt:v,t:o?o.t:Date.now()};if(m.add)toast(`${m.n} ${num(v)}${ING[m.n].u} 있어요`)}
   ui.modal=null;go(true)},
 mdel(){const n=ui.modal.n,o=st.stock[n];delete st.stock[n];ui.modal=null;toast(n+'을(를) 뺐어요',()=>{st.stock[n]=o});go(true)},
 mclose(){if(ui.modal&&ui.modal.t==='alarm')return A.alarmok();ui.modal=null;go(true)},
 cfold(){ui.cOpen=!ui.cOpen;go(true)},
 pfold(){ui.pOpen=!ui.pOpen;go(true)},
 spicy(e){st.maxSpicy=+e.dataset.v;go(true)},tool(e){const t=e.dataset.t;if(st.noTool[t])delete st.noTool[t];else st.noTool[t]=1;go(true)},
 reset(){ui.modal={t:'confirm',title:'기록을 전부 지울까요?',text:'찜, 식단, 장보기, 냉장고 재고, 만들어 본 기록이 모두 사라져요.'+(st.home?' 이 폰만 지워지고 연결도 끊겨요. 다른 폰 기록은 그대로예요.':''),yes:'전부 지우기',fn:()=>{const k=st.known;st=fresh();st.known=k;ui.me=false;ui.tab='home';toast('처음 상태로 돌아갔어요')}};go(true)},
 cyes(){const f=ui.modal.fn;ui.modal=null;f();go()},
 /* two phones */
 async hmake(e){if(e.disabled)return;e.disabled=true;const code=rndCode(24),l=flat();
   try{if(!await fbPut(code,l,null))throw 0;st.home={code,base:l,skip:[]};syOk=Date.now();syBad=0;ui.modal={t:'hcode'}}catch(x){toast(noGo(x))}go(true)},
 hcode(){ui.modal={t:'hcode'};go(true)},
 hjoin(){ui.modal={t:'hjoin',v:''};go(true);setTimeout(()=>$('hin')&&$('hin').focus(),60)},
 async hgo(){const m=ui.modal,c=readCode(m.v);if(m.busy)return;
   if(!c){m.err='코드가 맞지 않아요. 네 글자씩 여섯 묶음인지 봐 주세요.';return go(true)}
   m.busy=1;m.err='';go(true);let r;try{r=await fbGet(c);m.err=r?'':'그런 코드를 찾지 못했어요. 한 글자도 빠지지 않았는지 봐 주세요.'}catch(x){m.err=noGo(x)}
   m.busy=0;if(ui.modal!==m)return;if(m.err)return go(true);
   ui.modal={t:'hpick',code:c,e:r.e};if(hasOwn())go(true);else A.hlink({dataset:{v:'house'}})},
 hlink(e){const m=ui.modal,own=e.dataset.v==='merge';ui.modal=null;
   if(own){const p={};for(const k in m.e)if(k[0]==='y')p[k.slice(2)]=1;st.pantry=p;st.home={code:m.code,base:{},skip:[]}}
   else{const e={...m.e};if(!('x|spicy' in e)){const l=flat();for(const k in l)if('anx'.includes(k[0]))e[k]=l[k]}st.home={code:m.code,base:m.e,skip:Object.keys(m.e).filter(k=>!mine(k))};unflat(e)}
   syOk=Date.now();syBad=0;toast('두 폰이 연결됐어요');go(true);sync()},
 hsend(){const t=`[오늘 뭐 먹지] 우리집 코드\n\n${showCode(st.home.code)}\n\n앱 첫 화면 오른쪽 위 사람 모양 → '받은 코드 넣기'에 이 메시지를 붙여 넣으세요.`;if(window.AndroidApp&&AndroidApp.share)nat('share',t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else A.hcopy()},
 hcopy(){navigator.clipboard.writeText(showCode(st.home.code)).then(()=>toast('코드를 복사했어요'),()=>toast('복사하지 못했어요. 코드를 길게 눌러 복사해 주세요'))},
 hoff(){ui.modal={t:'confirm',title:'연결을 끊을까요?',text:'지금 기록은 두 폰에 그대로 남고, 앞으로는 따로 저장돼요. 같은 코드를 넣으면 다시 연결할 수 있어요.',yes:'연결 끊기',fn:()=>{st.home=null;toast('연결을 끊었어요')}};go(true)},
 /* cooking */
 cook(e){audio();ui.cook={id:e.dataset.id,i:0};awake(1);go(true)},
 cookx(){ui.cook=null;awake(0);go(true)},
 cooking(){ui.modal={t:'ings',id:ui.cook.id};go(true)},
 cnext(){ui.cook.i++;buzz(15);go()},cprev(){if(ui.cook.i>0)ui.cook.i--;go()},
 timer(e){timerTap(e.dataset.id,+e.dataset.i)},
 pill(){if(T.done){dropTimer();paintTimer();return}ui.detail=T.id;ui.cook={id:T.id,i:T.i};awake(1);go(true)},
 alarmok(){if(T&&T.done)dropTimer();ui.modal=null;go(true)},
 cdone(){const r=BYID[ui.cook.id],use={};for(const it of r.ing.concat(r.sauce)){const d=ING[it.n];if(d&&d.u&&have(it.n)>0)use[it.n]=Math.min(have(it.n),it.amt)}ui.modal={t:'done',id:r.id,use,rate:null};go(true)},
 ustep(e){const m=ui.modal,n=e.dataset.n,s=stepOf(n);m.use[n]=Math.max(0,Math.min(have(n),r2(m.use[n]+ +e.dataset.v*s)));go(true)},
 rate(e){ui.modal.rate=ui.modal.rate===+e.dataset.v?null:+e.dataset.v;go(true)},
 finish(){const m=ui.modal,ks=Object.keys(m.use);ks.forEach(n=>useStock(n,m.use[n]));st.cooked.unshift({id:m.id,t:Date.now(),rate:m.rate||0});st.cooked.length=Math.min(st.cooked.length,300);
   ui.modal=null;ui.cook=null;ui.detail=null;awake(0);if(T&&T.id===m.id)dropTimer();toast(ks.length?'쓴 재료를 냉장고에서 뺐어요':'기록했어요');go()},
 reload(){save();location.reload()},
 undo(){if(undo){undo();undo=null;$('toast').classList.remove('on');go(true)}}
};
document.addEventListener('click',ev=>{const e=ev.target.closest('[data-a]');if(!e){if(ev.target.id==='modal')A.mclose();return}const f=A[e.dataset.a];if(f)f(e,ev)});
document.addEventListener('input',ev=>{const t=ev.target;typed=Date.now();
  if(t.id==='hin'&&ui.modal)ui.modal.v=t.value;
  if(t.id==='q'){ui.q=t.value;ui.lim=PAGE;$('mlist').innerHTML=mlist();$('mcat').hidden=both();$('sort').value=ui.sort}
  else if(t.id==='pq'){const m=ui.modal;m.q=t.value;const q=m.q.trim();$('plist').innerHTML=pickList(Object.keys(ING).filter(n=>(m.pantry?!ING[n].base:ING[n].u)&&(!q||n.includes(q))&&!(m.avoid&&st.avoid.includes(n))).sort((x,y)=>(q?(x.startsWith(q)?0:1)-(y.startsWith(q)?0:1):0)||GROUPS.indexOf(ING[x].c)-GROUPS.indexOf(ING[y].c)||x.localeCompare(y,'ko')),m)}
  else if(t.id==='amtin'&&ui.modal)ui.modal.v=parseFloat(t.value)||0});
$('view').addEventListener('scroll',moreRows,{passive:true});
document.addEventListener('change',ev=>{if(ev.target.id==='sort'){ui.sort=ev.target.value;ui.lim=PAGE;$('mlist').innerHTML=mlist();$('mcat').hidden=both();$('sort').value=ui.sort}});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.id==='shopin')A.shopadd();if(ev.key==='Enter'&&ev.target.id==='amtin')A.msave();if(ev.key==='Escape')window.__back()});
/* the Android app calls these: back button, and before it goes to the background */
window.__back=()=>{if(ui.modal){A.mclose();return true}if(ui.cook){A.cookx();return true}if(ui.detail){A.closed();return true}if(ui.me){A.mex();return true}if(ui.tab!=='home'){ui.tab='home';ui.pick=null;go();return true}return false};
window.__save=save;
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(dirty())sync()}else{syWait=0;sync();if(ui.day!==slotNow()&&!ui.modal&&!ui.cook)go(true);if(ui.cook)awake(1);if(T&&T.done)nat('cancelAlarm');tick()}});
/* the Android app has downloaded a newer page (new menus, fixes) while this one was open */
window.__newVersion=()=>{ui.newVer=true;if(!ui.cook&&!ui.modal)render(true)};
document.body.insertAdjacentHTML('beforeend',Dish.defs);
load();adopt();save();render();setInterval(tick,250);
if(FB.project){sync();setInterval(()=>{if(!document.hidden&&Date.now()>syWait)sync()},POLL);addEventListener('online',()=>{syWait=0;sync()})}
})();
