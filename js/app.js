(()=>{
const {L,I}=Store,$=(s,r=document)=>r.querySelector(s),V=$('#view'),TOP=$('#top'),LY=$('#layer');
const num=n=>n>=10000?Math.round(n/10000)+' 万字':n+' 字';
const ready=b=>b.n>0||b.own;
const sorted=()=>{const o=Object.fromEntries(MOODS.map((m,i)=>[m.k,i]));return Store.books().sort((a,b)=>o[a.e]-o[b.e])};
const darkNow=()=>document.documentElement.dataset.theme==='dark';
const applyTheme=dark=>{document.documentElement.dataset.theme=dark?'dark':'light';L.set('theme',dark?'dark':'light');const b=$('[data-a="theme"]',TOP);if(b){b.setAttribute('aria-pressed',String(dark));b.title=dark?'切回浅色':'切到深色';b.innerHTML=dark?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/></svg>'}};
window.setMood=k=>{const m=MOOD[k],s=document.documentElement.style;s.setProperty('--f',m.f);s.setProperty('--t',m.t);$('meta[name=theme-color]').content=darkNow()?'#16130f':m.f};
let _swp;const loadSweep=()=>_swp||(_swp=import('./theme-sweep.js?v=16').catch(()=>{_swp=null;return null}));
const head=()=>{if(TOP.firstChild)return;TOP.innerHTML=`<a class="logo" href="#/" aria-label="Gus的书桌">${DeskSwitch.svg(DeskSwitch.BOOK)}</a><nav class="bar" aria-label="十二情绪"><div class="sw">${MOODS.map(m=>`<button data-m="${m.k}" style="background-color:${m.f}" title="${m.z}" aria-label="${m.z}"></button>`).join('')}</div><div class="bar-sub"><button data-step="-1" class="nav-p"></button><span class="nav-c"></span><button data-step="1" class="nav-n"></button></div></nav><div class="acts"><button data-a="theme" aria-label="切换明暗" title="切到深色"></button><button data-a="add" aria-label="放入书" title="放入书"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/></svg></button><button class="to" data-a="thesis" aria-label="去论文工作台" title="论文工作台">${DeskSwitch.svg(DeskSwitch.ROMB)}</button></div>`;applyTheme(L.get('theme')==='dark')};
const syncBar=(k,hover)=>{const bar=$('.bar',TOP);if(!bar||!MOOD[k])return;const i=MOODS.findIndex(m=>m.k===k),prev=MOODS[(i+11)%12],cur=MOODS[i],next=MOODS[(i+1)%12];
 bar.querySelectorAll('.sw button').forEach(b=>{const on=b.dataset.m===k;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'true':'false')});
 const p=$('.nav-p',bar),c=$('.nav-c',bar),n=$('.nav-n',bar);
 if(hover&&MOOD[hover]){const cnt=sorted().filter(b=>b.e===hover).length;p.textContent='';n.textContent='';c.textContent=`${MOOD[hover].z} · ${cnt} 本`;c.className='nav-c nav-h'}
 else{p.textContent=`‹ ${prev.z}`;p.title=`上一情绪：${prev.z}`;c.textContent=cur.z;c.className='nav-c';n.textContent=`${next.z} ›`;n.title=`下一情绪：${next.z}`}};
const THESIS='../masters-thesis-workbench/';
const TO=()=>$('.to svg');
TOP.addEventListener('click',e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(m){if(m!==now)location.hash='#/m/'+m;return}
 const st=e.target.closest('[data-step]')?.dataset.step;if(st){turn(+st);return}
 const btn=e.target.closest('[data-a]'),a=btn?.dataset.a;
 if(a==='theme'){const next=!darkNow(),mm=MOOD[now]||MOODS[0],cols=next?['#16130f',mm.t,'#b38936','#e9e2d4']:[mm.t,mm.f,'#c9a54e','#fbf8f1'],go=()=>{applyTheme(next);if(now)setMood(now)};loadSweep().then(mod=>mod?mod.runSweep({el:btn,toDark:next,colors:cols,change:go}):go());return}
 if(a==='add')$('#file').click();if(a==='thesis')DeskSwitch.go(THESIS,btn,false)});
TOP.addEventListener('pointerover',e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(m&&now)syncBar(now,m);const tb=e.target.closest('[data-a="theme"]');if(tb&&!tb._w){tb._w=1;loadSweep().then(mod=>mod&&mod.warm(tb))}});
TOP.addEventListener('pointerout',e=>{if(e.target.closest('.sw')&&!e.relatedTarget?.closest?.('.sw')&&now)syncBar(now)});
TOP.addEventListener('mouseover',e=>{const b=e.target.closest('.to');if(b&&!b._h){b._h=1;DeskSwitch.morph(b,DeskSwitch.ROMB,DeskSwitch.BOOK,260);b.addEventListener('mouseleave',()=>{b._h=0;DeskSwitch.morph(b,DeskSwitch.BOOK,DeskSwitch.ROMB,260)},{once:true})}});

/* ---- 圆 ---- */
const last=()=>{const p=L.get('pos',{});return Object.keys(p).filter(k=>Store.book(k)).sort((a,b)=>p[b].at-p[a].at)[0]};
const RAD=324;let now=null,pin=null;
// 书名绕圆排：书按等角分，上半圈头朝外，下半圈翻正
const wid=c=>c===' '?.5:c==='·'?.7:/[\x20-\x7e\u00c0-\u024f]/.test(c)?.68:1.42;
function ring(a){const len=a.map(b=>[...b.t].reduce((n,c)=>n+wid(c),0)),sum=len.reduce((x,y)=>x+y,0),px=Math.min(innerHeight/1050,innerWidth/760),C=2*Math.PI*RAD;
 let fs=Math.min(46,Math.max(25,15.5/px));const slot=C/a.length,even=len.every(l=>(l+.8)*fs<=slot);if(!even)fs=Math.min(fs,C/(sum+.9*a.length));const fit=len.every(l=>(l+.8)*fs<=slot),gap=(C/fs-sum)/a.length;let at=-len[0]/2;
 return `<svg class="ring" viewBox="-500 -500 1000 1000" style="font-size:${fs.toFixed(1)}px">${a.map((b,i)=>{const L=len[i],mid=fit?i*2*Math.PI/a.length:(at+L/2)*fs/RAD,low=Math.cos(mid)<-.05;at+=L+gap;let q=-L/2;
  const g=[...b.t].map(c=>{const o=(q+wid(c)/2)*fs/RAD;q+=wid(c);return `<text transform="rotate(${((mid+(low?-o:o))*180/Math.PI).toFixed(2)}) translate(0 ${-RAD})${low?' rotate(180)':''}">${esc(c)}</text>`}).join('');
  const h=(L/2+.35)*fs/RAD,X=t=>(RAD*Math.sin(t)).toFixed(1)+' '+(-RAD*Math.cos(t)).toFixed(1);
  return `<g class="bk" data-id="${b.id}" tabindex="0" role="button" aria-label="${esc(b.t)}"><path d="M${X(mid-h)}A${RAD} ${RAD} 0 ${h>Math.PI/2?1:0} 1 ${X(mid+h)}" style="stroke-width:${(fs*3).toFixed(0)}"/>${g}</g>`}).join('')}</svg>`}
const pics={},pic=u=>pics[u]||(pics[u]=(async()=>{const i=new Image();i.src=u;await i.decode().catch(()=>{});return i})());
// 新画叠在旧画上淡入，盖满后撤掉旧的
async function paint(box,u,k,ms){await pic(u);if(now!==k||!box.isConnected||box.lastElementChild?.dataset.k===k)return;const e=document.createElement('i');e.dataset.k=k;e.style.backgroundImage=`url(${u})`;const first=!box.firstChild;box.append(e);if(first&&box.className==='bg')ms=500;await anim(e,[{opacity:0},{opacity:1}],{duration:ms,easing:'ease-in-out'});while(box.firstChild!==e&&e.isConnected)box.firstChild.remove()}
function wheel(k,id){head();const m=MOOD[k],a=sorted().filter(b=>b.e===k),I0=MOODS.findIndex(x=>x.k===k),fresh=!$('.o'),was=now;setMood(k);syncBar(k);L.set('at',k);
 if(fresh)V.innerHTML=`<section class="o"><div class="bg"></div><div class="hold"></div><button class="disc"><span class="pic"></span><b></b></button><div class="see"></div></section>`;
 const dir=was&&was!==k?((I0-MOODS.findIndex(x=>x.k===was)+12)%12<=6?1:-1):1;now=k;
 if(fresh||was!==k||!$('.ring')){const H=$('.hold');H.querySelectorAll('.ring').forEach(o=>{o.classList.add('go');anim(o,[{transform:'none',opacity:1},{transform:`rotate(${-34*dir}deg)`,opacity:0}],{duration:420,easing:'cubic-bezier(.5,0,.8,.5)',fill:'forwards'}).then(()=>o.remove())});
  if(a.length){H.insertAdjacentHTML('beforeend',ring(a));anim(H.lastChild,[{transform:`rotate(${34*dir}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:1000,delay:was?260:120,easing:'cubic-bezier(.16,.8,.2,1)',fill:'backwards'})}
  const D=$('.disc'),t=D.lastElementChild;D.setAttribute('aria-label',m.z+'，下一种情绪');t.textContent=m.z;anim(t,[{opacity:0},{opacity:1}],{duration:700,delay:was?200:0,fill:'backwards'});
  paint($('.bg'),`mood/${k}_b.webp?2`,k,900);paint($('.pic'),`mood/${k}.webp?2`,k,900);
  a.forEach(b=>{const u=rimg(b.id);if(u&&!got.has(u))pic(u).then(()=>got.add(u));if(plateKey(b.id))preloadPlate(b.id).then(()=>gotP.add(b.id))});
  for(const n of[1,-1]){const x=MOODS[(I0+n+12)%12].k;setTimeout(()=>{pic(`mood/${x}_b.webp?2`);pic(`mood/${x}.webp?2`)},700)}}
 pin=null;see(null);if(id){pin=id;see(id)}}
let shown=null;
function see(id){if(shown===id&&id)return;shown=id;const e=$('.see'),r=$('.ring:not(.go)');if(!e)return;const b=id&&Store.book(id);const art=b&&(hasCover(b.id)||b.v);e.parentNode.classList.toggle('dim',!!b);r&&r.querySelectorAll('.bk').forEach(g=>g.classList.toggle('on',g.dataset.id===id));
 const off=()=>{e.classList.remove('on');e.parentNode.classList.remove('solo')},show=async()=>{if(shown!==id||!e.isConnected)return;e.innerHTML=b.v?moon(b):round(b);if(plateKey(id))await Promise.all([...e.querySelectorAll('.pl:empty')].map(async p=>{p.innerHTML=await preloadPlate(id)}));if(shown!==id||!e.isConnected)return;e.offsetWidth;e.classList.add('on');e.parentNode.classList.add('solo')};
 if(!art){off();return}const u=rimg(id);if(u&&!got.has(u)){off();pic(u).then(()=>{got.add(u);show()})}else if(plateKey(id)&&!gotP.has(id)){off();preloadPlate(id).then(()=>{gotP.add(id);show()})}else show()}
// 诗集没有封面画：两种颜色一轮褪了墨的月亮
const moon=b=>`<div class="vs" style="--a:${MOOD[b.e].t};--b:${MOOD[b.e].f}"><i></i><b>${esc(b.t)}</b></div>`;
const got=new Set(),gotP=new Set(),rimg=id=>{if(Store.book(id)?.v)return'poem/moon.png';const k=roundImg(id);return k&&`covers/${k}-r.webp`};
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const r=$('.ring:not(.go)');if(!r||!now)return;r.outerHTML=ring(sorted().filter(b=>b.e===now));const s=shown;shown=null;if(s)see(s)},180)});
// 站里的书去第二页（folio/）；自己放进来的书还在这里读
const leave=(u,c)=>{const o=$('.o');if(o){if(c){document.body.style.setProperty('--v',c);o.classList.add('v')}o.classList.add('leave')}setTimeout(()=>location.href=u,300)};
addEventListener('pageshow',e=>{if(e.persisted){const o=$('.o');o?.classList.remove('leave','v','dive');o?.querySelectorAll('.see,.ring').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))}});
// 进诗集：书名散开，月亮留在原地长成诗集里的圆，下一页从同一个圆接着开
const dive=async(id,c)=>{const o=$('.o'),e=$('.see'),u='poem/?b='+id;for(let i=0;i<12&&!e?.classList.contains('on');i++)await new Promise(r=>setTimeout(r,40));if(!o||!e.classList.contains('on')||!e.querySelector('.vs')){leave(u,c);return}if(o.classList.contains('dive'))return;
 const W=innerWidth,H=innerHeight,w=W>760&&W>H*.9,r=w?Math.min(H*.235,W*.17):Math.min(W*.4,H*.3),q=e.getBoundingClientRect(),g=$('.ring:not(.go)');document.body.style.setProperty('--v',c);o.classList.add('v','dive');try{sessionStorage.setItem('gusdesk:via',id)}catch{}
 g&&g.animate([{transform:'none',opacity:1},{transform:'scale(1.14) rotate(7deg)',opacity:0}],{duration:520,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
 e.animate([{transform:'none'},{transform:`translate(${(w?W/2:0)-q.left-q.width/2}px,${H/2-q.top-q.height/2}px) scale(${2*r/q.width})`}],{duration:640,easing:'cubic-bezier(.5,0,.15,1)',fill:'forwards'});setTimeout(()=>location.href=u,650)};
const enter=id=>{const b=Store.book(id);if(b.v){dive(id,MOOD[b.e].f);return}if(BOOKS.some(x=>x.id===id)&&!b.own){leave('folio/?b='+id);return}if(ready(b))location.hash='#/read/'+id;else{toast(`选《${b.t}》的文件`);put(id)}};
const turn=n=>{const i=MOODS.findIndex(m=>m.k===now);location.hash='#/m/'+MOODS[(i+n+12)%12].k};
V.addEventListener('click',e=>{if(!$('.o'))return;const g=e.target.closest('.bk')?.dataset.id;
 if(e.target.closest('.disc')&&!pin){turn(1);return}
 if(g||e.target.closest('.see')){const id=g||pin||shown;pin=id;see(id);enter(id);return}
 pin=null;see(null)});
V.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!$('.o'))return;const g=e.target.closest('.bk');if(g)see(g.dataset.id);else if(!e.target.closest('.see'))see(pin)});
// 自己放进来的书：右键（手机长按）换情绪或移走
V.addEventListener('contextmenu',e=>{const b=Store.book(e.target.closest('.bk')?.dataset.id||(e.target.closest('.see')&&shown)||'');if(b?.own){e.preventDefault();mood(b)}});
V.addEventListener('focusin',e=>{const g=e.target.closest?.('.bk');if(g&&g.matches(':focus-visible'))see(g.dataset.id)});
let wt=0;V.addEventListener('wheel',e=>{if(!$('.o')||Date.now()-wt<650||Math.abs(e.deltaY)+Math.abs(e.deltaX)<8)return;wt=Date.now();turn((e.deltaY||e.deltaX)>0?1:-1)},{passive:true});
let sw=null;V.addEventListener('touchstart',e=>{sw=$('.o')&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
V.addEventListener('touchend',e=>{if(!sw)return;const t=e.changedTouches[0],x=t.clientX-sw[0],y=t.clientY-sw[1];sw=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.3){e.preventDefault();turn(x<0?1:-1)}});
let want=null;const put=id=>{want=id;$('#file').click()};
$('#file').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)Import.files(f,want);want=null});

/* ---- 浮层 ---- */
let back=null;
const close=()=>{LY.className='';LY.innerHTML='';const b=back;back=null;b&&b.isConnected&&b.focus()};
const open=(cls,html)=>{back=document.activeElement;LY.className='on '+cls;LY.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;const f=$('input,textarea,button,a',LY);f&&f.focus()};
LY.addEventListener('mousedown',e=>{if(e.target===LY)close()});
window.UI={open,close,layer:LY};
const ask=(t,y,f)=>{open('ask',`<p>${esc(t)}</p><div><button data-n>算了</button><button class="yes">${y}</button></div>`);$('[data-n]',LY).onclick=close;$('.yes',LY).onclick=()=>{close();f()}};
async function toc(b,cur,pick){const t=await Store.toc(b);let g=null;open('toc',`<h2>${esc(b.t)}</h2><ol>${t.map((x,i)=>{const h=x[4]&&x[4]!==g?`<li class="g">${esc(Store.show(b,x[4]))}</li>`:'';g=x[4]||g;return h+`<li><button data-i="${i}"${i===cur?' class="on"':''}>${esc(Store.show(b,x[0]))}</button></li>`}).join('')||'<li class="g">没有目录</li>'}</ol>`);$('.on',LY)?.scrollIntoView({block:'center'});
 $('ol',LY).onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;close();pick?pick(+i):location.hash=`#/read/${b.id}/${i}/0`}}
window.UI.toc=toc;
window.UI.orig=b=>{const o=L.get('orig',{}),ps=L.get('pos',{}),k=b.id+'~',t=ps[b.id];if(o[b.id])delete o[b.id];else o[b.id]=1;if(ps[k])ps[b.id]=ps[k];else delete ps[b.id];if(t)ps[k]=t;else delete ps[k];L.set('orig',o);L.set('pos',ps);route()};
window.UI.off=b=>ask(`把《${b.t}》从这台浏览器移走？`,'移走',async()=>{location.hash='#/m/'+b.e;const o=L.get('own',{});delete o[b.id];L.set('own',o);await I.del('book',b.id);await I.del('blob',b.id);now=null;route()});
function mood(b){open('pick',`<div class="grid">${MOODS.map(m=>`<button data-k="${m.k}" class="${m.k===b.e?'on':''}" style="background:${m.f}" aria-label="${m.z}"><i style="background-image:url(mood/${m.k}.webp?2)"></i><b>${m.z}</b></button>`).join('')}</div>${b.own?'<button class="off">移走</button>':''}`);if(b.own)$('.off',LY).onclick=()=>UI.off(b);
 $('.grid',LY).onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;const a=L.get('mood',{});a[b.id]=k;L.set('mood',a);close();route()}}
window.UI.mood=mood;
function find(){open('find',`<input type="search" placeholder="书名、作者、人物" aria-label="搜索"><div class="res"></div>`);const i=$('input',LY),r=$('.res',LY);
 const go=()=>{const q=i.value.trim().toLowerCase(),a=sorted().filter(b=>!q||[b.t,b.a,b.c,b.o,MOOD[b.e].z].join(' ').toLowerCase().includes(q));r.innerHTML=a.map(b=>`<a href="#/b/${b.id}" style="--c:${MOOD[b.e].f};--i:${MOOD[b.e].t}"><b>${esc(b.t)}</b><span>${esc(b.a||'')}</span><em>${esc(b.c||'')}</em></a>`).join('')||'<p>没有</p>'};
 i.oninput=go;go();r.onclick=e=>{if(e.target.closest('a'))close()};i.onkeydown=e=>{if(e.key==='Enter'){const a=$('a',r);if(a){close();location.hash=a.getAttribute('href')}}}}

/* ---- 路由 ---- */
async function route(){const[,k,id,c,o]=location.hash.split('/');close();
 if(k==='read'){const b=Store.book(id);if(!b||!ready(b))return location.replace('#/b/'+(id||''));if(b.v)return location.replace('poem/?b='+id);TOP.innerHTML='';V.innerHTML='';now=null;setMood(b.e);await Reader.open(b,c==null?null:+c,+o||0);return}
 if(Reader.on){Reader.quit();V.innerHTML='';now=null}
 const b=k==='b'?Store.book(id):null,l=!k&&last();
 wheel(b?b.e:MOOD[id]?id:MOOD[L.get('at')]?L.get('at'):l?Store.book(l).e:'ai',b&&b.id)}
window.route=route;
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!Reader.on){e.preventDefault();find();return}
 if(e.key==='Escape'&&LY.className){close();return}if(LY.className||Reader.on||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(/^Arrow(Right|Down)$/.test(e.key))turn(1);else if(/^Arrow(Left|Up)$/.test(e.key))turn(-1);else if(e.key==='Enter'||e.key===' '){const g=document.activeElement?.closest?.('.bk'),id=g?g.dataset.id:pin;if(id){e.preventDefault();enter(id)}}else if(e.key==='Escape'){pin=null;see(null)}});
let dg=0;addEventListener('dragenter',e=>{if([...e.dataTransfer?.types||[]].includes('Files')){dg++;document.body.classList.add('drop')}});addEventListener('dragleave',()=>{if(--dg<=0){dg=0;document.body.classList.remove('drop')}});addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dg=0;document.body.classList.remove('drop');const f=[...e.dataTransfer.files];if(f.length)Import.files(f)});
addEventListener('DOMContentLoaded',route);
})();
// 持久化 12 种情绪颜色表，供下次首帧零闪色恢复；空闲时分波预缓存全站颜色/图标/情绪画/圆封面/版画/书台贴图
(()=>{
 try{Store.L.set('palette',Object.fromEntries(MOODS.map(m=>[m.k,[m.f,m.t]])))}catch{}
 if('serviceWorker' in navigator && isSecureContext)navigator.serviceWorker.register('./sw.js?v=18').catch(()=>{});
 if(navigator.connection?.saveData)return;
 const done=new Set,q=[];let on=0;
 const go=()=>{while(on<3&&q.length){const u=q.shift();on++;fetch(u,{priority:'low'}).then(r=>{if(r.ok&&typeof caches!=='undefined'&&!/^folio\/books\//.test(u))caches.open('gusdesk-ui-v2').then(c=>c.put(u,r.clone())).catch(()=>{});return r.blob()}).catch(()=>{}).finally(()=>{on--;go()})}};
 const add=u=>{if(u&&!done.has(u)){done.add(u);q.push(u)}};
 const ring=()=>{document.querySelectorAll('.bk[data-id]').forEach(e=>{const i=e.dataset.id;if(BOOKS.some(b=>b.id===i)){add(`folio/books/${i}.json?4`);add(`folio/books/${i}.jpg?4`)}});go()};
 const warm=()=>{
  // 第一波：图标、版画 SVG、12 情绪底图（合计约 650 KB）
  ['icon.svg','icon-180.png','manifest.webmanifest'].forEach(add);
  ['baofali','bianxing','chahua','honghei','huoluan'].forEach(k=>add(`covers/${k}.svg`));
  MOODS.forEach(m=>add(`mood/${m.k}_b.webp?2`));
  // 第二波：Folio 界面图标/贴图/字体、12 情绪主圆画、13 张名画圆封面
  ['bindings','boards','faces','lights','papers','skins','tray'].forEach(k=>add(`folio/assets/ui/${k}.webp`));
  ['folio/assets/bindings/cloth.webp','folio/assets/book/edges.webp','folio/fonts/folio-serif.woff2','folio/assets/gus-song.woff2','folio/css/app.css','folio/css/desk.css'].forEach(add);
  MOODS.forEach(m=>add(`mood/${m.k}.webp?2`));
  BOOKS.forEach(b=>{const img=roundImg(b.id);if(img)add(`covers/${img}-r.webp`)});
  ring();
  fetch('folio/preload.json?3',{priority:'low'}).then(r=>r.json()).then(a=>{a.forEach(x=>add('folio/'+x));go()}).catch(()=>{});
  go();
 };
 const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:2200}):setTimeout(fn,900);
 addEventListener('load',()=>setTimeout(()=>idle(warm),700),{once:true});
 addEventListener('hashchange',()=>setTimeout(ring,1000));
})();
