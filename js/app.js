(()=>{
const {L,I}=Store,$=(s,r=document)=>r.querySelector(s),V=$('#view'),TOP=$('#top'),LY=$('#layer');
const num=n=>n>=10000?Math.round(n/10000)+' 万字':n+' 字';
const ready=b=>b.n>0||b.own;
const sorted=()=>{const o=Object.fromEntries(MOODS.map((m,i)=>[m.k,i]));return Store.books().sort((a,b)=>o[a.e]-o[b.e])};
const darkNow=()=>document.documentElement.dataset.theme==='dark';
const applyTheme=dark=>{document.documentElement.dataset.theme=dark?'dark':'light';L.set('theme',dark?'dark':'light');const b=$('[data-a="theme"]',TOP);if(b){b.setAttribute('aria-pressed',String(dark));b.title=dark?'切回浅色':'切到深色';b.innerHTML=dark?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/></svg>'}};
window.setMood=k=>{const m=MOOD[k],s=document.documentElement.style;s.setProperty('--f',m.f);s.setProperty('--t',m.t);$('meta[name=theme-color]').content=darkNow()?'#16130f':m.f};
let _swp;const loadSweep=()=>_swp||(_swp=import('./theme-sweep.js?v=16').catch(()=>{_swp=null;return null}));
const head=()=>{if(TOP.firstChild)return;TOP.innerHTML=`<a class="logo" href="#/" aria-label="Gus的书桌">${DeskSwitch.svg(DeskSwitch.BOOK)}</a><nav class="bar" aria-label="十二情绪"><div class="sw">${MOODS.map(m=>`<button data-m="${m.k}" style="background-color:${m.f}" title="${m.z}" aria-label="${m.z}"></button>`).join('')}</div><div class="bar-sub"><button data-step="-1" class="nav-p"></button><span class="nav-c"></span><button data-step="1" class="nav-n"></button></div></nav><div class="acts"><button data-a="theme" aria-label="切换明暗" title="切到深色"></button><button data-a="find" aria-label="找书" title="找书"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.5 15.5 21 21"/></svg></button><button data-a="verse" aria-label="随手翻一首诗" title="随手翻一首诗"><svg viewBox="0 0 24 24"><path d="M12 3c5.2 4.2 5.2 13.8 0 18c-5.2-4.2-5.2-13.8 0-18Z"/><path d="M12 9.5V21"/></svg></button><button data-a="add" aria-label="放入书" title="放入书"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/></svg></button><button class="to" data-a="thesis" aria-label="去论文工作台" title="论文工作台">${DeskSwitch.svg(DeskSwitch.ROMB)}</button></div>`;applyTheme(L.get('theme')==='dark')};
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
 if(a==='find')find();if(a==='verse'){const u=RANDPOEM();if(u)leave(u)}if(a==='add')$('#file').click();if(a==='thesis')DeskSwitch.go(THESIS,btn,false)});
TOP.addEventListener('pointerover',e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(m&&now)syncBar(now,m);const tb=e.target.closest('[data-a="theme"]');if(tb&&!tb._w){tb._w=1;loadSweep().then(mod=>mod&&mod.warm(tb))}});
TOP.addEventListener('pointerout',e=>{if(e.target.closest('.sw')&&!e.relatedTarget?.closest?.('.sw')&&now)syncBar(now)});
TOP.addEventListener('mouseover',e=>{const b=e.target.closest('.to');if(b&&!b._h){b._h=1;DeskSwitch.morph(b,DeskSwitch.ROMB,DeskSwitch.BOOK,260);b.addEventListener('mouseleave',()=>{b._h=0;DeskSwitch.morph(b,DeskSwitch.BOOK,DeskSwitch.ROMB,260)},{once:true})}});

/* ---- 圆 ---- */
const last=()=>{const p=L.get('pos',{});return Object.keys(p).filter(k=>Store.book(k)).sort((a,b)=>p[b].at-p[a].at)[0]};
const RAD=324;let now=null,pin=null;
// 书名绕圆排：书按等角分，上半圈头朝外，下半圈翻正
const wid=c=>c===' '?.5:c==='·'?.7:/[\x20-\x7e\u00c0-\u024f]/.test(c)?.68:1.42;
// 一圈坐不下就往外扩：每圈都留够空，字不缩；圈距相等，长书名多放外圈，内外的空档错开
function ring(a){const len=a.map(b=>[...b.t].reduce((n,c)=>n+wid(c),0)),sum=len.reduce((x,y)=>x+y,0),W=innerWidth,H=innerHeight,px=Math.min(H/1050,W/760),TA=2*Math.PI,low=H<520,B=low?130:200;
 let fs=Math.min(46,Math.max(28,(low?14:15.5)/px));const max=Math.min(W/2/px-20-fs/2,H/2/px-(low?38:70)/px-fs*.6),need=sum+2.3*a.length,rad=k=>{if(k===1)return[Math.min(RAD,max)];const e=(max+fs/2-B)/k,s=Math.min(96,(max-B)/k);return Array.from({length:k},(_,i)=>k>2&&e<96?B+e*(i+1)-fs/2:B+s*(i+1))},cap=r=>r.reduce((n,x)=>n+TA*x/fs,0);
 let k=1;while(k<6&&cap(rad(k))*(k>1?1.1:1)<need&&(max+fs/2-B)/(k+1)>=fs*1.15)k++;const R=rad(k);if(cap(R)<need)fs*=cap(R)/need;
 const T=R.map(r=>({r,c:TA*r/fs,s:0,i:[]}));len.map((l,i)=>[l,i]).sort((x,y)=>y[0]-x[0]).forEach(([l,i])=>{const t=T.reduce((x,y)=>(y.c-y.s-l-2.3)/y.c>(x.c-x.s-l-2.3)/x.c+1e-9?y:x);t.i.push(i);t.s+=l+2.3});
 let inner=null;const step=k>1?R[1]-R[0]:120;
 return `<svg class="ring" viewBox="-500 -500 1000 1000" style="font-size:${fs.toFixed(1)}px">${T.filter(t=>t.i.length).map((t,ti)=>{t.i.sort((x,y)=>x-y);const L=t.i.map(i=>len[i]),n=L.length,g=(t.c-L.reduce((x,y)=>x+y,0))/n;let at=-L[0]/2;const mid=L.map(l=>{const m=(at+l/2)*fs/t.r;at+=l+g;return m}),gaps=mid.map((m,i)=>m+(L[i]/2+g/2)*fs/t.r);let ph=0;
  if(inner){let best=-1;for(let q=0;q<72;q++){const f=q*TA/72,d=Math.min(...gaps.map(x=>Math.min(...inner.map(y=>{const z=Math.abs((x+f-y)%TA+TA)%TA;return Math.min(z,TA-z)}))));if(d>best+1e-6){best=d;ph=f}}}
  inner=gaps.map(x=>x+ph);
  return `<g class="tr">${t.i.map((bi,i)=>{const b=a[bi],m=mid[i]+ph,dn=Math.cos(m)<-.05,l=L[i];let q=-l/2;
   const w=[...b.t].map(c=>{const o=(q+wid(c)/2)*fs/t.r;q+=wid(c);return `<text transform="rotate(${((m+(dn?-o:o))*180/Math.PI).toFixed(2)}) translate(0 ${-t.r.toFixed(1)})${dn?' rotate(180)':''}">${esc(c)}</text>`}).join('');
   const h=(l/2+.6)*fs/t.r,X=v=>(t.r*Math.sin(v)).toFixed(1)+' '+(-t.r*Math.cos(v)).toFixed(1);
   return `<g class="bk" data-id="${b.id}" tabindex="0" role="button" aria-label="${esc(b.t)}"><path d="M${X(m-h)}A${t.r} ${t.r} 0 ${h>Math.PI/2?1:0} 1 ${X(m+h)}" style="stroke-width:${Math.min(fs*3,step*.96).toFixed(0)}"/>${w}</g>`}).join('')}</g>`}).join('')}</svg>`}
const pics={},pic=u=>pics[u]||(pics[u]=(async()=>{const i=new Image();i.src=u;await i.decode().catch(()=>{});return i})());
// 新画叠在旧画上淡入，盖满后撤掉旧的
async function paint(box,u,k,ms){await pic(u);if(now!==k||!box.isConnected||box.lastElementChild?.dataset.k===k)return;const e=document.createElement('i');e.dataset.k=k;e.style.backgroundImage=`url(${u})`;const first=!box.firstChild;box.append(e);if(first&&box.className==='bg')ms=500;await anim(e,[{opacity:0},{opacity:1}],{duration:ms,easing:'ease-in-out'});while(box.firstChild!==e&&e.isConnected)box.firstChild.remove()}
function wheel(k,id){head();const m=MOOD[k],a=sorted().filter(b=>b.e===k),I0=MOODS.findIndex(x=>x.k===k),fresh=!$('.o'),was=now;setMood(k);syncBar(k);L.set('at',k);
 if(fresh)V.innerHTML=`<section class="o"><div class="bg"></div><div class="hold"></div><button class="disc"><span class="pic"></span><b></b></button><div class="see"></div></section>`;
 const dir=was&&was!==k?((I0-MOODS.findIndex(x=>x.k===was)+12)%12<=6?1:-1):1;now=k;
 if(fresh||was!==k||!$('.ring')){const H=$('.hold');H.querySelectorAll('.ring:not(.go)').forEach(o=>{const c=getComputedStyle(o),s={transform:c.transform,opacity:c.opacity};o.classList.add('go');anim(o,[s,{transform:`rotate(${-34*dir}deg)`,opacity:0}],{duration:420,easing:'cubic-bezier(.5,0,.8,.5)',fill:'forwards'}).then(()=>o.remove())});
  if(a.length){H.insertAdjacentHTML('beforeend',ring(a));anim(H.lastChild,[{transform:`rotate(${34*dir}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:1000,delay:was?260:120,easing:'cubic-bezier(.16,.8,.2,1)',fill:'backwards'});[...H.lastChild.children].forEach((g,i)=>i&&anim(g,[{transform:`rotate(${-62*dir*i}deg)`},{transform:'none'}],{duration:1150+150*i,delay:was?260:120,easing:'cubic-bezier(.16,.8,.2,1)',fill:'backwards'}))}
  const D=$('.disc'),t=D.lastElementChild;D.setAttribute('aria-label',m.z+'，下一种情绪');t.textContent=m.z;anim(t,[{opacity:0},{opacity:1}],{duration:700,delay:was?200:0,fill:'backwards'});
  paint($('.bg'),`mood/${k}_b.webp?2`,k,900);paint($('.pic'),`mood/${k}.webp?2`,k,900);
  a.forEach(b=>{const u=rimg(b.id);if(u&&!got.has(u))pic(u).then(()=>got.add(u));if(plateKey(b.id))preloadPlate(b.id).then(()=>gotP.add(b.id))});
  for(const n of[1,-1]){const x=MOODS[(I0+n+12)%12].k;setTimeout(()=>{pic(`mood/${x}_b.webp?2`);pic(`mood/${x}.webp?2`)},700)}}
 pin=null;see(null);if(id){pin=id;see(id);}}
let shown=null;
const preGot=new Set(),preGet=id=>{const b=id&&Store.book(id);if(b?.own&&SKY[id]&&!preGot.has(id)){preGot.add(id);PREGET('prefetch',SKYGET(id));return}if(!b?.v||b.own||preGot.has(id))return;preGot.add(id);PREGET('prefetch',PRE(id,null,''))};
function see(id){if(shown===id&&id)return;shown=id;preGet(id);if(id&&Store.book(id)?.lock===1)Vault.load();const e=$('.see'),r=$('.ring:not(.go)');if(!e)return;const b=id&&Store.book(id);const art=b&&(hasCover(b.id)||b.v);e.parentNode.classList.toggle('dim',!!b);r&&r.querySelectorAll('.bk').forEach(g=>g.classList.toggle('on',g.dataset.id===id));
 const off=()=>{e.classList.remove('on');e.parentNode.classList.remove('solo')},show=async()=>{if(shown!==id||!e.isConnected)return;e.innerHTML=b.v&&(b.own||!hasCover(b.id))?moon(b):round(b);if(plateKey(id))await Promise.all([...e.querySelectorAll('.pl:empty')].map(async p=>{p.innerHTML=await preloadPlate(id)}));if(shown!==id||!e.isConnected)return;e.offsetWidth;e.classList.add('on');e.parentNode.classList.add('solo')};
 if(!art){off();return}const u=rimg(id);if(u&&!got.has(u)){off();pic(u).then(()=>{got.add(u);show()})}else if(plateKey(id)&&!gotP.has(id)){off();preloadPlate(id).then(()=>{gotP.add(id);show()})}else show()}
// 诗集没有封面画：两种颜色一轮褪了墨的月亮
const moon=b=>`<div class="vs" style="--a:${MOOD[b.e].t};--b:${MOOD[b.e].f}"><i></i><b>${esc(b.t)}</b></div>`;
const got=new Set(),gotP=new Set(),rimg=id=>{const b=Store.book(id);if(b?.v&&(b.own||!hasCover(b.id)))return'poem/moon.png';const k=roundImg(id);return k&&`covers/${k}-r.webp`};
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const r=$('.ring:not(.go)');if(!r||!now)return;r.outerHTML=ring(sorted().filter(b=>b.e===now));const s=shown;shown=null;if(s)see(s)},180)});
// 站里的书去第二页（folio/）；自己放进来的书还在这里读
const leave=(u,c)=>{const o=$('.o');if(o){if(c){document.body.style.setProperty('--v',c);o.classList.add('v')}o.classList.add('leave')}setTimeout(()=>location.href=u,300)};
addEventListener('pageshow',e=>{if(e.persisted){const o=$('.o');o?.classList.remove('leave','v','dive');o?.querySelectorAll('.see>.vs:not(:first-child),.see>.ecl').forEach(x=>x.remove());o?.querySelectorAll('.see,.ring').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))}});
// 进诗集：书名散开，月亮留在原地长成诗集里的圆，下一页从同一个圆接着开
const dive=async(id,c)=>{const o=$('.o'),e=$('.see'),u='poem/?b='+id;for(let i=0;i<12&&!e?.classList.contains('on');i++)await new Promise(r=>setTimeout(r,40));if(!o||!e.classList.contains('on')){leave(u,c);return}if(o.classList.contains('dive'))return;
 // 有封面的：封面化进月亮
 if(!e.querySelector('.vs')){e.insertAdjacentHTML('beforeend',moon(Store.book(id)));const m=e.lastElementChild;m.lastElementChild.remove();anim(m,[{opacity:0},{opacity:1}],{duration:340,easing:'ease-in'})}
 const W=innerWidth,H=innerHeight,w=W>760&&W>H*.9,r=w?Math.min(H*.235,W*.17):Math.min(W*.4,H*.3),q=e.getBoundingClientRect(),g=$('.ring:not(.go)');document.body.style.setProperty('--v',c);o.classList.add('v','dive');try{sessionStorage.setItem('gusdesk:via',id)}catch{}
 g&&anim(g,[{transform:'none',opacity:1},{transform:'scale(1.14) rotate(7deg)',opacity:0}],{duration:520,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
 anim(e,[{transform:'none'},{transform:`translate(${(w?W/2:0)-q.left-q.width/2}px,${H/2-q.top-q.height/2}px) scale(${2*r/q.width})`}],{duration:640,easing:'cubic-bezier(.5,0,.15,1)',fill:'forwards'});e.insertAdjacentHTML('beforeend',`<i class="ecl" style="background:${c}"></i>`);setTimeout(()=>location.href=u,650)};
const lite=()=>matchMedia('(max-width:820px) and (pointer:coarse)').matches||(innerWidth<820&&navigator.maxTouchPoints>0);
const enter=id=>{const b=Store.book(id);if(b.lock){b.lock===2?Shelf.enter(id):Vault.ask(id);return}if(b.v){dive(id,MOOD[b.e].f);return}if(BOOKS.some(x=>x.id===id)&&!b.own){if(lite()){location.hash='#/read/'+id;return}leave('folio/?b='+id);return}if(ready(b))location.hash='#/read/'+id;else{toast(`选《${b.t}》的文件`);put(id)}};
const turn=n=>{const i=MOODS.findIndex(m=>m.k===now);location.hash='#/m/'+MOODS[(i+n+12)%12].k};
V.addEventListener('click',e=>{if(!$('.o'))return;const g=e.target.closest('.bk')?.dataset.id;
 if(e.target.closest('.disc')&&!pin){turn(1);return}
 if(g||e.target.closest('.see')){const id=g||pin||shown;pin=id;see(id);enter(id);return}
 pin=null;see(null)});
V.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!$('.o'))return;const g=e.target.closest('.bk');if(g)see(g.dataset.id);else if(!e.target.closest('.see'))see(pin)});
// 自己放进来的书：右键（手机长按）换情绪或移走
V.addEventListener('contextmenu',e=>{const b=Store.book(e.target.closest('.bk')?.dataset.id||(e.target.closest('.see')&&shown)||'');if(b?.own&&!b.lock){e.preventDefault();mood(b)}});
V.addEventListener('focusin',e=>{const g=e.target.closest?.('.bk');if(g&&g.matches(':focus-visible'))see(g.dataset.id)});
let wt=0;V.addEventListener('wheel',e=>{if(!$('.o')||Date.now()-wt<650||Math.abs(e.deltaY)+Math.abs(e.deltaX)<8)return;wt=Date.now();turn((e.deltaY||e.deltaX)>0?1:-1)},{passive:true});
let sw=null,lp=0,held=false;V.addEventListener('touchstart',e=>{sw=$('.o')&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;clearTimeout(lp);held=false;const b=sw&&Store.book(e.target.closest('.bk')?.dataset.id||(e.target.closest('.see')&&shown)||'');if(b?.own&&!b.lock)lp=setTimeout(()=>{held=true;if(!LY.className)mood(b)},550)},{passive:true});
V.addEventListener('touchmove',e=>{const t=e.touches[0];if(sw&&Math.hypot(t.clientX-sw[0],t.clientY-sw[1])>10)clearTimeout(lp)},{passive:true});V.addEventListener('touchcancel',()=>clearTimeout(lp));
V.addEventListener('touchend',e=>{clearTimeout(lp);if(held){held=false;sw=null;e.preventDefault();return}if(!sw)return;const t=e.changedTouches[0],x=t.clientX-sw[0],y=t.clientY-sw[1];sw=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.3){e.preventDefault();turn(x<0?1:-1)}});
let want=null;const put=id=>{want=id;$('#file').click()};
$('#file').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)Import.files(f,want);want=null});

/* ---- 浮层 ---- */
let back=null;
const behind=x=>[TOP,V,$('#seal')].forEach(e=>e&&(e.inert=x));
const close=()=>{LY.className='';LY.innerHTML='';behind(false);const b=back;back=null;b&&b.isConnected&&b.focus()};
const open=(cls,html,name='')=>{back=document.activeElement;behind(true);LY.className='on '+cls;LY.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(name)}">${html}</div>`;const f=$('input,textarea,button,a',LY);f&&f.focus()};
LY.addEventListener('mousedown',e=>{if(e.target===LY||e.target.matches('.find .sheet,.find .res,.pick .sheet,.pick .grid'))close()});
window.UI={open,close,layer:LY,enter,again:()=>{now=null;route()}};
const ask=(t,y,f)=>{open('ask',`<p>${esc(t)}</p><div><button data-n>算了</button><button class="yes">${y}</button></div>`,t);$('[data-n]',LY).onclick=close;$('.yes',LY).onclick=()=>{close();f()}};
async function toc(b,cur,pick){const t=await Store.toc(b);let g=null;open('toc',`<h2>${esc(b.t)}</h2><ol>${t.map((x,i)=>{const h=x[4]&&x[4]!==g?`<li class="g">${esc(Store.show(b,x[4]))}</li>`:'';g=x[4]||g;return h+`<li><button data-i="${i}"${i===cur?' class="on"':''}>${esc(Store.show(b,x[0]))}</button></li>`}).join('')||'<li class="g">没有目录</li>'}</ol>`,b.t);$('.on',LY)?.scrollIntoView({block:'center'});
 $('ol',LY).onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;close();pick?pick(+i):location.hash=`#/read/${b.id}/${i}/0`}}
window.UI.toc=toc;
window.UI.desk=b=>{location.href='folio/?b='+b.id};
window.UI.orig=b=>{const o=L.get('orig',{}),ps=L.get('pos',{}),k=b.id+'~',t=ps[b.id];if(o[b.id])delete o[b.id];else o[b.id]=1;if(ps[k])ps[b.id]=ps[k];else delete ps[b.id];if(t)ps[k]=t;else delete ps[k];L.set('orig',o);L.set('pos',ps);route()};
window.UI.off=b=>ask(`把《${b.t}》从这台浏览器移走？`,'移走',async()=>{location.hash='#/m/'+b.e;const o=L.get('own',{});delete o[b.id];L.set('own',o);await I.del('book',b.id);await I.del('blob',b.id);now=null;route()});
function mood(b){open('pick',`<div class="grid">${MOODS.map((m,i)=>`<button data-k="${m.k}" class="${m.k===b.e?'on':''}" style="--a:${i*30}deg;--i:${i};background-image:url(mood/${m.k}.webp?2)" aria-label="${m.z}"><b>${m.z}</b></button>`).join('')}<p>${esc(b.t)}${b.own?'<button class="off">移走</button>':''}</p></div>`,b.t);$('.on',LY)?.focus();if(b.own)$('.off',LY).onclick=()=>UI.off(b);
 $('.grid',LY).onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;const a=L.get('mood',{});a[b.id]=k;L.set('mood',a);close();now=null;route()}}
window.UI.mood=mood;
function find(){open('find',`<input type="search" placeholder="书名、作者、人物" aria-label="搜索" enterkeyhint="go"><button class="x" aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="res"></div>`,'搜索');$('.x',LY).onclick=close;const i=$('input',LY),r=$('.res',LY);
 const last=a=>{const x=a.split(/[·\s]/).pop();return x.length>1?x:a},who=()=>{const m={};for(const b of Store.books())for(const a of (b.a||'').split(/[、，]/))if(/[\u4e00-\u9fff]/.test(a))(m[a]??=[]).push(b);const k=Object.keys(m);return Object.entries(m).filter(x=>x[1].length>2).sort((a,b)=>b[1].length-a[1].length).map(([a,v])=>[k.filter(x=>x.endsWith(last(a))).length>1?a:last(a),v])};
 const go=()=>{const q=i.value.trim().toLowerCase(),a=sorted().filter(b=>!q||[b.t,b.a,b.c,b.o,MOOD[b.e].z].join(' ').toLowerCase().includes(q));let e='';r.scrollTop=0;r.innerHTML=(q?'':`<div class="who">${who().map(([k,v])=>`<button data-w="${esc(k)}">${esc(k)}<sup>${v.length}</sup></button>`).join('')}</div>`)+a.map(b=>{const z=b.e===e?'':MOOD[b.e].z;e=b.e;return `<a href="#/b/${b.id}"${z?' class="n"':''}><i>${z}</i><b>${esc(b.t)}</b><span>${esc(b.a||'')}</span></a>`}).join('')||'<p>没有</p>'};
 i.oninput=go;go();r.onclick=e=>{const w=e.target.closest('[data-w]');if(w){i.value=w.dataset.w;go();i.focus();return}if(e.target.closest('a'))close()};i.onkeydown=e=>{if(e.key==='Enter'){const a=$('a',r);if(a){e.preventDefault();close();location.hash=a.getAttribute('href')}}};
 LY.onkeydown=e=>{if(!LY.classList.contains('find')||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const a=[...r.querySelectorAll('a')],k=a.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);(k<0?i:a[Math.min(k,a.length-1)])?.focus()}}

/* ---- 路由 ---- */
async function route(){const[,k,id,c,o]=location.hash.split('/');close();
 if(k==='read'){const b=Store.book(id);if(!b||!ready(b))return location.replace('#/b/'+(id||''));if(b.lock)return location.replace('#/b/'+id);if(b.v)return location.replace('poem/?b='+id);TOP.innerHTML='';V.innerHTML='';now=null;setMood(b.e);await Reader.open(b,c==null?null:+c,+o||0);return}
 if(Reader.on){Reader.quit();V.innerHTML='';now=null}
 const b=k==='b'?Store.book(id):null,l=!k&&last();
 wheel(b?b.e:MOOD[id]?id:MOOD[L.get('at')]?L.get('at'):l?Store.book(l).e:'ai',b&&b.id)}
window.route=route;
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!Reader.on){e.preventDefault();find();return}
 if(e.key==='Escape'&&LY.className){e.stopImmediatePropagation();close();return}if(LY.className||Reader.on||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(/^Arrow(Right|Down)$/.test(e.key))turn(1);else if(/^Arrow(Left|Up)$/.test(e.key))turn(-1);else if(e.key==='Enter'||e.key===' '){const ae=document.activeElement,g=ae?.closest?.('.bk'),id=g?g.dataset.id:!ae||ae===document.body||ae.closest('.disc')?pin:null;if(id){e.preventDefault();enter(id)}}else if(e.key==='Escape'){pin=null;see(null)}});
let dg=0;addEventListener('dragenter',e=>{if([...e.dataTransfer?.types||[]].includes('Files')){dg++;document.body.classList.add('drop')}});addEventListener('dragleave',()=>{if(--dg<=0){dg=0;document.body.classList.remove('drop')}});addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dg=0;document.body.classList.remove('drop');const f=[...e.dataTransfer.files];if(f.length)Import.files(f)});
addEventListener('DOMContentLoaded',route);
})();
// 持久化 12 种情绪颜色表，供下次首帧零闪色恢复；空闲时分波预缓存全站颜色/图标/情绪画/圆封面/版画/书台贴图
(()=>{
 try{Store.L.set('palette',Object.fromEntries(MOODS.map(m=>[m.k,[m.f,m.t]])))}catch{}
 if('serviceWorker' in navigator && isSecureContext)navigator.serviceWorker.register('./sw.js?v=22').catch(()=>{});
 if(navigator.connection?.saveData)return;
 const liteMob=matchMedia('(max-width:820px) and (pointer:coarse)').matches||(innerWidth<820&&navigator.maxTouchPoints>0);
 const done=new Set,q=[];let on=0;
 const go=()=>{while(on<3&&q.length){const u=q.shift();on++;fetch(u,{priority:'low'}).then(r=>{const k=r.clone();if(r.ok&&typeof caches!=='undefined'&&(!/^folio\/books\//.test(u)||/\?v=/.test(u))&&!(u==='poem/'&&navigator.serviceWorker?.controller))caches.open('gusdesk-ui-v2').then(c=>c.put(u,k)).catch(()=>{});return r.blob()}).catch(()=>{}).finally(()=>{on--;go()})}};
 const add=u=>{if(u&&!done.has(u)){done.add(u);q.push(u)}};
 const ed=i=>5+(globalThis.BOOKREV?.[i]||0)/100;
 const ring=()=>{if(liteMob)return;document.querySelectorAll('.bk[data-id]').forEach(e=>{const i=e.dataset.id;if(!POEMS[i]&&BOOKS.some(b=>b.id===i)){add(`folio/books/${i}.json?${ed(i)}`);add(`folio/books/${i}.jpg?${ed(i)}`)}});go()};
 const warm=async()=>{
  // 桌面端先预热 3D 阅读页程序；手机轻装模式下不抢跑 4 MB 3D 资产，把带宽留给当前点开的书
  if(!liteMob){try{const a=await(await fetch('folio/preload.json?6',{priority:'low'})).json();['folio/css/app.css','folio/css/desk.css','folio/fonts/folio-serif.woff2','folio/assets/gus-song.woff2'].forEach(add);a.forEach(x=>add('folio/'+x));go()}catch(e){}}
  // 第一波：图标、版画 SVG、12 情绪底图（合计约 650 KB）
  ['icon.svg','icon-180.png','manifest.webmanifest'].forEach(add);
  ['baofali','bianxing','chahua','honghei','huoluan'].forEach(k=>add(`covers/${k}.svg`));
  MOODS.forEach(m=>add(`mood/${m.k}_b.webp?2`));
  // 诗集：桌面端预热读诗页与六本诗集正文；手机轻装模式下不抢占 35 KB/s 带宽
  add('./');
  if(!liteMob){
   add('poem/');add('poem/moon.webp');fetch('poem/',{priority:'low'}).then(r=>r.text()).then(t=>{for(const m of t.matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g))add(new URL(m[1],new URL('poem/',location.href)).href.slice(new URL('.',location.href).href.length));go()}).catch(()=>{});
   Object.keys(POEMS).forEach(i=>PRE(i).forEach(x=>add(x[0])));
  }
  // 第二波：桌面端再预热 Folio 界面贴图/字体；手机轻装模式下不抢跑 3D 资产与整站 179 本圆封面
  if(!liteMob){
   ['bindings','boards','faces','lights','papers','skins','tray'].forEach(k=>add(`folio/assets/ui/${k}.webp`));
   ['folio/assets/bindings/cloth.webp','folio/assets/book/edges.webp','folio/fonts/folio-serif.woff2','folio/assets/gus-song.woff2','folio/css/app.css','folio/css/desk.css'].forEach(add);
   BOOKS.forEach(b=>{const img=roundImg(b.id);if(img)add(`covers/${img}-r.webp`)});
  }
  MOODS.forEach(m=>add(`mood/${m.k}.webp?2`));
  ring();
  go();
 };
 const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:2200}):setTimeout(fn,900);
 addEventListener('load',()=>setTimeout(()=>idle(warm),700),{once:true});
 addEventListener('hashchange',()=>setTimeout(ring,1000));
})();
