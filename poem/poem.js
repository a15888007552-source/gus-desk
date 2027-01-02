// 诗集：诗名绕着圆，点开一首，圆涨成整面。书从 ?b= 取，全在这台浏览器里
(async()=>{
const $=s=>document.querySelector(s),B=document.body,R0=document.documentElement.style,TAU=Math.PI*2;
const rays=$('#rays'),page=$('#page'),moon=$('#moon'),nameB=$('#name b'),nameE=$('#name'),poem=$('#poem'),note=$('#note'),home=$('#home'),dot=$('#dot'),ecl=$('#ecl'),gro=$('#gro');
const ID=new URLSearchParams(location.search).get('b')||'',L={get(k,d){try{const v=localStorage.getItem('gusdesk:'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('gusdesk:'+k,JSON.stringify(v))}catch{}}};
let rnd=false;try{const r=sessionStorage.getItem('gusdesk:rand'),[,a,b]=location.hash.split('/');sessionStorage.removeItem('gusdesk:rand');rnd=r===`${ID}/${+a}/${+b}`}catch{}
const desk=()=>fade(()=>location.href='../#/'+(own||POEMS[ID]?'b/'+ID:'')),own=L.get('own',{})[ID];
const rec=own&&await new Promise(ok=>{setTimeout(ok,6000);const q=indexedDB.open('gusdesk',1);q.onupgradeneeded=()=>{q.result.createObjectStore('book');q.result.createObjectStore('blob')};q.onerror=()=>ok();q.onsuccess=()=>{const t=q.result.transaction('book').objectStore('book').get(ID);t.onsuccess=()=>ok(t.result);t.onerror=()=>ok()}});
// 站里公开的诗集：cut/ 只记哪几行是哪首、哪里空节，字从书的 epub 里现取
const unzip=buf=>{const v=new DataView(buf),o={};let e=buf.byteLength-22;while(v.getUint32(e,true)!==0x06054b50)e--;let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i--;){const m=v.getUint16(p+10,true),z=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),h=v.getUint32(p+42,true),nx=p+46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
 o[new TextDecoder().decode(new Uint8Array(buf,p+46,nl))]=()=>{const d=new Uint8Array(buf,h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),z);return new Response(m?new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw')):d).text()};p=nx}return o};
// 网断了就隔一会儿再取，直到取到；只有站里真没有这个文件才算失败
const toss=async u=>{try{await(await caches.open('gusdesk-ui-v2')).delete(new URL(u,location.href).href)}catch{}};
const get=async(u,k)=>{for(let i=0;;i++){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000*(i+1));try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Object.assign(Error(u+' '+r.status),{gone:r.status===404});return await r[k]()}catch(e){if(e.gone)throw e;if(i===2)await toss(u)}finally{clearTimeout(t)}
 await new Promise(r=>{setTimeout(r,Math.min(6000,500*2**i));addEventListener('online',r,{once:true})})}};
async function site(cut,buf){const P=cut.P||[];if(!cut.P){const z=unzip(buf),op=Object.keys(z).find(k=>/\.opf$/.test(k)),dir=op.replace(/[^/]*$/,''),x=new DOMParser().parseFromString(await z[op](),'application/xml'),q=t=>[...x.getElementsByTagNameNS('*',t)],it=Object.fromEntries(q('item').map(e=>[e.getAttribute('id'),e.getAttribute('href')]));
 const ta=document.createElement('textarea'),un=s=>{if(!s.includes('&'))return s;ta.innerHTML=s.replace(/</g,'&lt;');return ta.value};
 for(const h of await Promise.all(q('itemref').map(e=>z[dir+it[e.getAttribute('idref')]]())))for(const m of h.slice(h.indexOf('<body')).matchAll(/<(h[1-6]|p)\b[^>]*>([\s\S]*?)<\/\1>/g))P.push(un(m[2].replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim())}
 // 书换过版，行号就不作数了：退回翻页书
 if(P.length!==cut.n||P.reduce((a,s)=>a+s.length,0)!==cut.c)throw Error('cut '+P.length);
 const MK=/\[(\*+|\d{1,3})\]|[①-⑳]/g,en=l=>l.replace(/\s*([，；：！？])\s*/g,(m,c)=>',;:!?'['，；：！？'.indexOf(c)]+' ').replace(/([a-z])'([A-Z]?[a-z])/g,'$1’$2').trim();
 const secs=(S,o)=>S.map(s=>({...(s.h?{h:s.h}:{}),l:s.l.flatMap(([a,n])=>Array.from({length:n},(_,j)=>{const i=a+j,k=s.k?.[i],f=s.x?.[i];let t=P[i];if(f)for(const[p,d,c]of[...f].reverse())t=t.slice(0,p)+(c==='\n'?c:c?`\ue000${c}\ue001`:'')+t.slice(p+d);else{let c=0;t=t.replace(MK,()=>{const v=k?.[c++];return v?`\ue000${v}\ue001`:''})}return o?en(t):t}).flatMap(t=>t.split('\n')))}));
 return cut.g.map(G=>({...G,p:G.p.map(e=>({...e,s:secs(e.s),...(e.o?{o:secs(e.o,1)}:{}),...(e.n?{n:Object.fromEntries(Object.entries(e.n).map(([k,[a,n,s,e]])=>[k,P.slice(a,a+n).join('\n').slice(s||0,e||undefined).replace(MK,'').trim()]))}:{})}))}))}
// 还没开出来的时候也能退回去
// 重活（拆正文、启用整套字体、墨粉图）等开场动画走完再做；点了诗就立刻做
let settle;const calm=new Promise(r=>settle=()=>{r();window.FON=1;document.querySelectorAll('link[data-f]').forEach(l=>{if(l.ok)l.media='all'})});
let opened=false;const quit=e=>{if(!opened&&(e.type==='click'||e.key==='Escape'))location.href='../#/'+(own||POEMS[ID]?'b/'+ID:'')};home.addEventListener('click',quit);addEventListener('keydown',quit);
let G=rec?.v?.g,B0=own,full=true,text=null;
if(!own||!G){if(!POEMS[ID])return location.replace('../#/'+(own?'b/'+ID:''));const back=e=>{console.warn(e);location.replace('../folio/?b='+ID)},EU=`../folio/books/${ID}.epub?v=${POEMV}`,ep=get(EU,'arrayBuffer');ep.catch(()=>{});let c;try{c=await get(`cut/${ID}.json?v=${POEMV}`,'json')}catch(e){return back(e)}
 // 诗名先用分行表里的，正文随后到
 G=c.g;full=false;/* 存下来的那份要是坏了，扔掉重取一次；再对不上才是书换了版 */
 text=ep.then(b=>calm.then(()=>site(c,b).catch(async e=>{console.warn(e);await toss(EU);return site(c,await get(EU,'arrayBuffer'))}))).then(x=>{book.g=x;full=true;if(mode==='ring')[...rays.children].forEach((e,i)=>e.classList.toggle('bud',!!bud(list()[i])))},e=>{back(e);return new Promise(()=>{})});B0=POEMS[ID]}
const plain=s=>s.replace(/\ue000.*?\ue001/g,'');const hash=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const book={t:B0.t,a:B0.a||'',g:G};document.title=book.t;
// 无题的诗拿首句当题目，书里给它加了引号和省略号：绕着圆排的时候去掉。笔记认的是原来的题目，先记下
if(own)for(const x of G)for(const q of x.p){const bare=s=>plain(s).replace(/[\s\p{P}]/gu,''),m=/^[“"](.+?)[”"]$/.exec(q.t);let t=q.t.replace(/（“(.+?)…*”）$/,'（$1）');if(m){const k=bare(m[1]).slice(0,5),b=bare(q.s.flatMap(s=>s.l).join(''));if(b.startsWith(k)||k.length>4&&b.includes(k))t=m[1].replace(/…+$/,'')}if(t!==q.t){q._k=hash(q.t+plain(q.s[0].l[0]));q.t=t}}
// 诗太多的集子：拆成几颗行星，先给一张星图
const SK=own&&window.SKY?.[ID]&&book.g.length===SKY[ID].n.length&&SKY[ID].n.every((n,i)=>book.g[i].p.length===n)?SKY[ID]:null;let SJ=null,hv=-1;const sky=$('#sky');
if(SK){const O=book.g,cutOf=([i,a=0,z])=>[i,a,Math.min(z??1e9,O[i].p.length)];book.g=SK.s.map(([t,...R])=>({t,p:R.flatMap(r=>{const[i,a,z]=cutOf(r),h=r[3]&&O[i].t.replace(/^.*·/,'').replace(/（.*/,'');return O[i].p.slice(a,z).map(q=>{if(h&&!q.t.includes(h))q.f=h+'·'+(q.f||q.t);return q})})}));document.body.classList.add('sk');
 // 拆之前读到的地方换算过来
 const A=L.get('pos',{}),o=A[ID];if(o&&!o.k){o.k=1;SK.s.some(([,...R],k)=>{let n=0;return R.some(r=>{const[i,a,z]=cutOf(r);if(o.g===i&&o.p>=a&&o.p<z){o.p=n+o.p-a;o.g=k;return true}n+=z-a})});L.set('pos',A)}}
const KB=SK&&LUM(PAIR[0])<LUM(PAIR[1])?1:0,MR=SK?128:0;
const still=/still/.test(location.search)||matchMedia('(prefers-reduced-motion:reduce)').matches,raf=f=>still?setTimeout(()=>f(performance.now()),4):requestAnimationFrame(f),T=ms=>still?1:ms;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mod=(a,n)=>((a%n)+n)%n,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---- 墨粉：图由 toner.py 做好 ---- */
const N=12,masks=[...Array(N)].map((_,k)=>`url(m${k}.webp)`);
const load=u=>{const i=new Image();i.crossOrigin='anonymous';i.src=u;return i.decode().catch(()=>{})};
let inked=false;moon.style.visibility='hidden';
const moons={},SU=k=>`sky/${ID}${k==null?'':'-'+k}.webp?v=${SKYV}`,moonGet=k=>moons[k]||(moons[k]=load(SU(k))),setMoon=async(k,n=mode==='read'?'n':'')=>{await moonGet(k+n);if(g===k){moon.style.maskImage=moon.style.webkitMaskImage=`url(${SU(k+n)})`;moon.style.visibility=''}};
// 读诗的时候这颗星转到背光，只留远处一弯亮边，不压字
const phase=async n=>{if(!SK)return;const k=g;moonGet(k);moonGet(k+n);await anim(moon,[{opacity:1},{opacity:0}],{duration:240});await Promise.race([setMoon(k,n),sleep(1500)]);moon.style.opacity=1;anim(moon,[{opacity:0},{opacity:1}],{duration:560})};
async function crater(){if(SK)return setMoon(g);await load('moon.webp');moon.style.maskImage=moon.style.webkitMaskImage='url(moon.webp)';moon.style.visibility=''}
async function toner(){await Promise.all(masks.map((_,k)=>load(`m${k}.webp`)));
 for(const u of masks){const h=document.createElement('i');h.style.cssText=`position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;background:var(--bg);mask-image:${u};-webkit-mask-image:${u};pointer-events:none`;B.append(h)}
 inked=true}
const inkRun=new WeakMap();
function ink(el,on,ms){const id={};inkRun.set(el,id);const t0=performance.now();ms=T(ms);const set=m=>{el.style.maskImage=el.style.webkitMaskImage=m};
 return new Promise(ok=>{const r=v=>{clearTimeout(end);ok(v)},end=setTimeout(()=>{if(inkRun.get(el)===id){inkRun.set(el,0);set(on?'none':inked?masks[0]:'none');el.style.opacity=on?1:0}ok(true)},ms+400);const f=t=>{if(inkRun.get(el)!==id)return r(false);const q=clamp((t-t0)/ms,0,1);if(!inked){set('none');el.style.opacity=on?q:1-q;if(q<1)raf(f);else r(true);return}const k=Math.floor((on?q:1-q)*(N+1));if(k<=0){el.style.opacity=0}else{el.style.opacity=1;set(k>N?'none':masks[k-1])}if(q<1)raf(f);else r(true)};f(t0)})}

/* ---- 圆与花瓣 ---- */
let g=0,p=0,want=0,items=[],W=0,H=0,C={},wide=true,mode='load',busy=false,point=false,sc=0;
const list=()=>book.g[g].p;
const par=()=>SK?KB:g%2,color=()=>{const k=par();R0.setProperty('--bg',PAIR[k]);R0.setProperty('--ink',PAIR[1-k]);$('meta[name=theme-color]').content=PAIR[k]};
const place=()=>{W=innerWidth;H=innerHeight;wide=W>760&&W>H*.9;C=wide?{x:W/2,y:H/2,r:Math.min(H*.235,W*.17)}:{x:0,y:H*.5,r:Math.min(W*.4,H*.3)}};
const clip=(r,x=C.x,y=C.y)=>{page.style.setProperty('--r',r+'px');page.style.setProperty('--x',x+'px');page.style.setProperty('--y',y+'px')};
const moonAt=(x,y,r,rot=0)=>`translate(${x}px,${y}px) rotate(${rot+MR}deg) scale(${r/500})`;
// 诗名用字单独打成的小字体，一辑一个；花瓣用的那份把描边做进了字形，画起来不用逐字描
let tiny=!!POEMS[ID]&&!own;const faces={},bold=new Set(),thick=()=>{const on=bold.has(g);rays.classList.toggle('bold',on);if(on)R0.setProperty('--petal',`'Gus B${g}',var(${own?'--zh':'--ring'})`);else R0.removeProperty('--petal')},face1=(n,d,k)=>{const f=new FontFace(n+k,`url(fang/${d}/${ID}-${k}.woff2)`);document.fonts.add(f);return f.load()},ringFont=async k=>{if(!tiny)return;await(faces[k]||(faces[k]=Promise.all([own||face1('Gus R','r',k).catch(()=>{}),face1('Gus B','b',k).then(()=>{bold.add(k);thick()},()=>{})])))};
const refit=k=>{if(k!==g||mode==='load')return;for(const o of items)o.w=o.e.offsetWidth;if(mode==='ring'&&!busy){shown='';draw();label()}};
function fill(){if(tiny){if(!own)R0.setProperty('--ring',`'Gus R${g}',KaiTi,'Songti SC',serif`);thick();const k=g;ringFont(k).then(()=>refit(k));ringFont(mod(g+1,book.g.length))}rays.innerHTML=list().map((q,i)=>`<span data-i="${i}" role="option"${bud(q)?' class="bud"':''}>${esc(q.f||q.t)}</span>`).join('');items=[...rays.children].map(e=>({e,w:e.offsetWidth}))}
// 动的时候每个诗名自成一层，由显卡搬动；停下来再还原成清晰的字
let mvT=0,mvEnd=0;const move=ms=>{const t=performance.now()+ms;if(t<mvEnd)return;mvEnd=t;if(!mvT){rays.classList.add('mv');const f=()=>{const r=mvEnd-performance.now();if(r>0)mvT=setTimeout(f,r+20);else{mvT=0;rays.classList.remove('mv')}};mvT=setTimeout(f,ms)}};
function draw(){const n=items.length,at=p;
 if(wide){const A=1.75*clamp((n-14)/40,0,1),s=Math.max(2.2,n*.036),w=items.map((_,i)=>{let d=Math.abs(i-at);d=Math.min(d,n-d);return 1+A*Math.exp(-d*d/(s*s))});
  let sum=0;const c=w.map(v=>{const m=sum+v/2;sum+=v;return m}),f=Math.floor(mod(at,n)),fr=mod(at,n)-f,a=c[f],b=f+1<n?c[f+1]:c[0]+sum,cp=a+(b-a)*fr,th=TAU*mod(at,n)/n-Math.PI/2,Q=C.r+Math.max(12,C.r*.09);
  if(mode==='ring'&&!busy)moon.style.transform=moonAt(C.x,C.y,C.r*1.012,th*180/Math.PI-38);
  items.forEach((o,i)=>{const ang=th+(c[i]-cp)/sum*TAU,cx=Math.cos(ang),sy=Math.sin(ang),left=cx<-1e-6;let d=Math.abs(i-at);d=Math.min(d,n-d);const near=Math.exp(-d*d/1.1);o.c=cx;o.s=sy;o.d=d;
   const room=Math.min(Math.abs(cx)>.01?(W/2-16)/Math.abs(cx):9e9,Math.abs(sy)>.01?(H/2-14)/Math.abs(sy):9e9)-Q,k=Math.min(w[i]/sum*TAU*Q*(n>30?.86:.6),Math.min(34,H*.036)*(n>30?1:.8+.2*near),room/o.w*40)/40;
   const deg=ang*180/Math.PI+(left?180:0);if(o.lf!==left)o.e.classList.toggle('lf',o.lf=left);o.e.style.transform=`translate(${C.x}px,${C.y}px) rotate(${deg.toFixed(3)}deg) translateX(${(left?-(Q+o.w*k):Q).toFixed(2)}px) scale(${k.toFixed(4)})`;o.e.style.opacity=(point||!wide?.68+.32*near:.95).toFixed(3)})}
 else{const Q=C.r+16,fs=clamp(W*.045,15,22),st=fs*1.95/Q;items.forEach((o,i)=>{const d=i-at,ang=d*st;if(Math.abs(ang)>1.9){o.e.style.visibility='hidden';return}o.e.style.visibility='';o.c=Math.cos(ang);o.s=Math.sin(ang);o.d=Math.abs(d);const near=Math.exp(-d*d/.6),k=Math.min(fs*(1+.22*near),(W-Q-14)/o.w*40/Math.max(.35,Math.cos(ang)))/40;
   o.e.style.transform=`translate(${C.x}px,${C.y}px) rotate(${(ang*180/Math.PI).toFixed(3)}deg) translateX(${Q}px) scale(${k.toFixed(4)})`;o.e.style.opacity=(.62+.38*near).toFixed(3)})}}
let shown='',wt0=0;
function label(){const n=items.length,i=mod(Math.round(p),n),G=book.g[g],on=wide&&point,q=list()[i],t=on?q.f||q.t:(G.t||book.t).replace(/[（(].*/,'').trim()||book.t,key=t+on+C.r+g;if(key===shown)return;if(on){clearTimeout(wt0);wt0=setTimeout(()=>warm(q),180)}shown=key;nameB.innerHTML=esc(t)+(!on&&G.r?`<small>${G.r[0]}–${G.r[1]}</small>`:'');const D=C.r*2,L=t.length;
 nameE.style.cssText+=`;width:${wide?D:C.r}px;height:${D}px;transform:translate(${wide?C.x-C.r:0}px,${C.y-C.r}px)`;nameB.style.fontSize=(wide?D*(L<4?.17:L<7?.115:L<13?.088:.07):Math.min(C.r*.17,C.r*.8/L))+'px'}
let run=0,vel=0;
function tick(){run=0;const n=items.length;if(mode!=='ring')return;move(260);let d;if(wide){d=mod(want-p+n/2,n)-n/2}else{if(!drag&&Math.abs(vel)>.002){want=clamp(want+vel,0,n-1);vel*=.94}else if(!drag)want=Math.round(want);d=want-p}
 p+=d*(still?1:.2);if(wide)p=mod(p,n);draw();label();if(Math.abs(d)>.002||Math.abs(vel)>.002)go()}
const go=()=>{run||(run=raf(tick))};
function rest(){place();color();clip(C.r);moon.style.transform=moonAt(C.x,C.y,C.r*1.012,-128);shown='';nameE.style.opacity=1;draw();label()}

/* ---- 花瓣：从圆边上一瓣瓣开出来，走之前先收拢 ---- */
const petals=(k,o,each=0,cap=0)=>still||items.length>120&&wide?[]:items.filter(x=>x.c!=null&&x.e.style.visibility!=='hidden').map(x=>x.e.animate(k(x),{fill:'backwards',...o,delay:(o.delay||0)+Math.min(cap,x.d*each)}));
const bloom=(delay=0)=>{move(delay+1750);const q=C.r*.42;petals(x=>[{opacity:0,translate:`${(-x.c*q).toFixed(1)}px ${(-x.s*q).toFixed(1)}px`},{opacity:0,offset:.12},{translate:'0 0'}],{duration:1050,delay,easing:'cubic-bezier(.16,.84,.24,1)'},wide?Math.min(26,900/items.length):55,620);
 if(!still){rays.style.transformOrigin=`${C.x}px ${C.y}px`;const all=wide&&items.length>120;rays.animate([{transform:'rotate(-9deg)'+(all?' scale(.8)':''),...(all?{opacity:0}:{})},{transform:'none'}],{duration:1500,delay,easing:'cubic-bezier(.16,.84,.24,1)',fill:'backwards'})}};
const fold=keep=>{move(700);const q=C.r*.3,old=petals(x=>{const m=x===keep;return[{},{opacity:0,translate:`${(-x.c*q*(m?-.35:1)).toFixed(1)}px ${(-x.s*q*(m?-.35:1)).toFixed(1)}px`}]},{duration:440,easing:'cubic-bezier(.5,0,.8,.5)',fill:'both'},6,120);setTimeout(()=>old.forEach(a=>a.cancel()),T(1000))};
// 月缺转着进来
const wax=(ms=1100,delay=0)=>{if(still)return;const t=moon.style.transform;moon.animate([{opacity:0,transform:t.replace(/rotate\(([-.\d]+)deg\)/,(m,a)=>`rotate(${+a-85}deg)`)},{}],{duration:ms,delay,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})};
// 回主页：花瓣收拢，圆缩回书的大小
let going=false;async function fade(go){if(going)return;going=true;drop();for(let i=0;busy&&i<60;i++)await sleep(50);busy=true;point=false;const S=mode==='sky'?hub():C;if(mode==='sky'){moon.style.opacity=0;clip(S.r,S.x,S.y);B.classList.remove('sky')}else{fold();anim(moon,[{opacity:1},{opacity:0}],{duration:380})}rays.style.opacity=0;nameE.style.opacity=0;if(par())await circle(S.r,far(S.x,S.y),640,S.x,S.y);else{const r=200*Math.min(H/1050,W/760);await anim(page,[{clipPath:`circle(${S.r}px at ${S.x}px ${S.y}px)`},{clipPath:`circle(${r}px at ${W/2}px ${H/2}px)`}],{duration:560,easing:'cubic-bezier(.5,0,.15,1)'})}go()}
addEventListener('pageshow',e=>{if(e.persisted){going=busy=false;page.style.clipPath='';moon.style.opacity=1;rays.style.opacity='';if(mode==='ring'){rest();bloom()}else if(mode==='sky'){clip(0);B.classList.add('sky')}}});

/* ---- 换辑：圆涨满，成了新的底，新的圆从里面长出来 ---- */
const anim=(el,k,o)=>new Promise(ok=>{const a=el.animate(k,{fill:'forwards',easing:'cubic-bezier(.45,.05,.15,1)',...o,duration:T(o.duration)});let t=0,on=true;const end=()=>{if(!on)return;on=false;clearTimeout(t);try{a.finish();a.commitStyles()}catch{}a.cancel();ok()};/* 收尾只做一次：取消之后再 finish 会让它重新生效 */if(still)return end();t=setTimeout(end,o.duration+(o.delay||0)+250);a.finished.then(end,end)});
// 圆涨缩只放大一枚圆片，不逐帧重画整屏；页上别的东西都和外面同色，圆外看不见
let cirN=0;const circle=async(from,to,ms,x=C.x,y=C.y,ease)=>{const id=++cirN;if(!still){const at=r=>({transform:`translate(${x}px,${y}px) scale(${r/500})`});gro.style.transform=at(from).transform;page.classList.add('gd');await anim(gro,[at(from),at(to)],{duration:ms,...(ease?{easing:ease}:{})});if(id!==cirN)return}page.style.clipPath='';clip(to,x,y);page.classList.remove('gd')};
const far=(x=C.x,y=C.y)=>Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+4;
async function part(d){if(SK)return hop(d);if(busy)return;drop();busy=true;point=false;nameE.style.opacity=0;fold();rays.style.opacity=0;const off=anim(moon,[{opacity:1},{opacity:0}],{duration:350});await sleep(T(90));await circle(C.r,far(),640);await off;
 g=mod(g+d,book.g.length);p=want=0;clip(0);color();fill();draw();shown='';label();moon.style.opacity=1;busy=false;draw();busy=true;history.replaceState(null,'','#/'+g);rays.style.transition='none';rays.style.opacity='';rays.offsetWidth;rays.style.transition='';bloom(180);wax(1200,120);circle(0,C.r,760,C.x,C.y,'cubic-bezier(.2,.9,.2,1)');await sleep(T(320));nameE.style.opacity=1;ink(nameB,true,420);await sleep(T(440));busy=false}

/* ---- 星图 ---- */
let SS=1,SX=0,SY=0;const at=([x,y,r])=>({x:SX+x*SS,y:SY+y*SS,r:r*SS}),hub=()=>at(SJ.c);
const placeSky=()=>{SS=Math.min(H/900,W/1380);SX=W/2-720*SS;SY=H/2-450*SS;const[x,y,w,h]=SJ.b;sky.style.cssText=`left:${SX+x*SS}px;top:${SY+y*SS}px;width:${w*SS}px;height:${h*SS}px`};
const skyGet=()=>skyP||(skyP=Promise.race([Promise.all([get(`sky/${ID}.json?v=${SKYV}`,'json'),new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onerror=no;i.src=SU();i.decode().then(ok,no)})]).then(([j])=>{SJ=j;place();const[x,y,w,h]=j.b,u=`style="mask-image:url(${SU()});-webkit-mask-image:url(${SU()})"`;sky.innerHTML=`<i class="a" ${u}></i><i class="b" ${u}></i><svg viewBox="${x} ${y} ${w} ${h}">${j.l.map((l,k)=>`<path id="sk${k}" fill="none" d="M${l.p.map(v=>v.join(' ')).join('L')}"/><text font-size="${l.f}" dy=".33em"><textPath href="#sk${k}" startOffset="50%" text-anchor="middle">${l.t}</textPath></text>`).join('')}<text class="t" x="${j.c[0]}" y="${j.c[1]+j.c[2]*.36}" text-anchor="middle" font-size="${Math.min(.27,1.44/book.t.length)*j.c[2]}">${esc(book.t)}</text></svg>`;sky.hidden=false;placeSky();return true}),sleep(12000).then(()=>false)]).catch(e=>{console.warn(e);return false}));let skyP=null;
const hover=k=>{if(k===hv)return;hv=k;sky.classList.toggle('on',k>=0);sky.querySelectorAll('text').forEach((t,i)=>t.classList.toggle('h',i===k));B.style.cursor=k>=0?'pointer':'';if(k<0)return;moonGet(k);const[x,y,w,h]=SJ.b;sky.querySelector('.b').style.clipPath=`polygon(${SJ.l[k].h.map(([a,b])=>`${((a-x)/w*100).toFixed(2)}% ${((b-y)/h*100).toFixed(2)}%`).join()})`};
const hit=e=>{const x=(e.clientX-SX)/SS,y=(e.clientY-SY)/SS;return SJ.l.findIndex(l=>{if(Math.hypot(x-l.o[0],y-l.o[1])<l.o[2]+8||l.p.some(v=>Math.hypot(x-v[0],y-v[1])<l.f*.8))return true;let n=false;for(let i=0,j=l.h.length-1;i<l.h.length;j=i++){const[a,b]=l.h[i],[c,d]=l.h[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)n=!n}return n})};
// 圆和月亮一起从行星那里飞到正中，或者飞回去
const fly=async(S,out,ms)=>{const t=`translate(${S.x-C.x}px,${S.y-C.y}px) scale(${S.r/C.r})`,k=[{transform:t},{transform:'none'}];page.style.transformOrigin=`${C.x}px ${C.y}px`;await anim(page,out?k.reverse():k,{duration:ms,easing:'cubic-bezier(.5,0,.12,1)'});if(out)clip(0);page.style.transform=''};
const rested=()=>{moon.style.transform=moonAt(C.x,C.y,C.r*1.012,-128)};
async function land(k){if(busy||mode!=='sky')return;busy=true;g=clamp(k,0,book.g.length-1);p=want=0;point=false;await Promise.race([setMoon(g),sleep(1500)]);hover(-1);const S=at(SJ.l[g].o);moon.style.opacity=1;moon.style.visibility='';rested();rays.style.transition='none';rays.style.opacity=0;fill();mode='ring';draw();rested();clip(C.r);B.classList.remove('sky');document.title=book.g[g].t+' · '+book.t;
 const f=fly(S,false,880);await sleep(T(430));rays.style.opacity='';rays.offsetWidth;rays.style.transition='';bloom();await f;busy=false;go()}
async function soar(){if(busy||mode!=='ring')return;if(!await skyGet())return desk();drop();busy=true;point=false;place();placeSky();fold();rays.style.opacity=0;const to=moonAt(C.x,C.y,C.r*1.012,-128);slide(to,640);const f=fly(at(SJ.l[g].o),true,760);await sleep(T(330));mode='sky';B.classList.add('sky');document.title=book.t;await f;busy=false}
const up=()=>{if(/^#?\/?$/.test(location.hash))soar();else location.hash='#/'};
// 不回星图，直接换到前后一颗
async function hop(d){if(busy||mode!=='ring')return;drop();busy=true;point=false;fold();rays.style.opacity=0;const k=mod(g+d,book.g.length);await Promise.all([anim(moon,[{opacity:1},{opacity:0}],{duration:420}),Promise.race([moonGet(k),sleep(1500)])]);g=k;p=want=0;setMoon(g);fill();rest();document.title=book.g[g].t+' · '+book.t;moon.style.opacity=1;history.replaceState(null,'','#/'+g);rays.style.transition='none';rays.style.opacity='';rays.offsetWidth;rays.style.transition='';bloom();wax(1000);await sleep(T(600));busy=false;go()}

/* ---- 一首诗分成几屏 ---- */
const FAM="'Gus Fang','Noto Serif SC',serif",cx=document.createElement('canvas').getContext('2d');let orig=false;
let sheets=false;const css=(async()=>{for(let i=0;i<400;i++){if([...document.fonts].some(f=>/Gus Fang/.test(f.family)))break;await sleep(50)}sheets=true})();
const warmed=new WeakSet(),warm=q=>{if(!full||!sheets||warmed.has(q))return Promise.resolve();warmed.add(q);return document.fonts.load(`40px 'Gus Fang'`,q.t+book.a+q.s.flatMap(s=>s.l).join('')).catch(()=>{})};
const wid=s=>{const b=plain(s);return cx.measureText(b).width/100+b.length*(orig?.01:.05)+(s.match(/\ue000/g)||[]).length*.52+.15};
// 行带上它在整首里的位置，笔记靠它认地方
const flat=ss=>{let o=0;return ss.map(s=>({h:s.h,l:s.l.map(x=>{const v={x,o};o+=plain(x).length+1;return v})}))};
const END=/[。！？…”’」!?.]$/;
function split(q){cx.font=orig?"100px 'EB Garamond',serif":`100px ${FAM}`;const S=flat(orig?q.o:q.s),lh=orig?1.6:wide?1.9:1.84,n=S.reduce((a,s)=>a+s.l.length,0),MH=H*(wide?.78:.76),low=wide?19.5:15.5,W1=new Map(),w=l=>{let v=W1.get(l);if(v===undefined)W1.set(l,v=wid(l.x));return v};
 let ML=wide?W*.66:W-44;const mw=Math.max(...S.flatMap(s=>s.l.map(w))),loose=q.pr&&!orig||mw*low*1.08>ML;if(loose&&wide)ML=Math.min(ML,Math.max(620,H*.95));
 const cap=wide?(n<=3?Math.min(54,H*.062):n<=6?Math.min(46,H*.053):Math.min(40,H*.046)):n<=3?28:24;
 const row=(l,fs)=>{const x=w(l)*fs+(q.pr?fs*2:0);return x<=ML?1:1+Math.ceil((x-ML)/(ML-(q.pr?0:fs*2)-fs*.6))},rows=(ss,first,fs)=>ss.reduce((a,s)=>a+s.l.reduce((b,l)=>b+row(l,fs),0)+(s.h?.8:0),0)+(ss.length-1)*1.15/lh+(first?1.9:0);
 const ok=(ss,f,fs)=>rows(ss,f,fs)*lh*fs<=MH&&(loose||mw*fs<=ML),best=(ss,f,hi)=>{for(let fs=hi;fs>=low;fs-=.5)if(ok(ss,f,fs))return fs;return 0};
 const hi=loose&&n>3?Math.min(cap,wide?28:20):cap,all=best(S,true,hi);
 // 两栏错开：前半靠左上，后半沉到右下（十四行诗正好断在八行和六行之间；不分节的挑句号断）
 if(wide&&!loose&&n>8&&n<=22){let A,Z;if(S.length>1){let k=1,b=99,c=0;S.slice(0,-1).forEach((v,i)=>{c+=v.l.length;const d=Math.abs(c-n/2-.6);if(d<b){b=d;k=i+1}});A=S.slice(0,k);Z=S.slice(k)}
  else{const l=S[0].l;let k=0,b=99;for(let i=Math.ceil(n*.4);i<=Math.floor(n*.66);i++){const v=(END.test(plain(l[i-1].x))?0:3)+Math.abs(i-n*.55)*.7;if(v<b){b=v;k=i}}A=[{h:S[0].h,l:l.slice(0,k)}];Z=[{l:l.slice(k)}]}
  const wa=Math.max(...A.flatMap(v=>v.l.map(w))),wb=Math.max(...Z.flatMap(v=>v.l.map(w))),fs=Math.min(cap*.9,W*.83/(wa+wb+2.8),H*.8/((Math.max(rows(A,true,1),rows(Z,false,1))+2)*lh));if(fs>=20.5&&fs>all*1.08)return{fs,sc:[[...A,...Z]],two:A.length}}
 if(all)return{fs:all,sc:[S]};
 // 太长：一节一屏；没有分节的挑句号断开；零碎的几节并一屏
 const fs=loose?(wide?Math.min(27,H*.032):18):Math.max(low,Math.min(wide?Math.min(38,H*.044):23,ML/mw)),mx=Math.max(4,Math.min(loose?16:14,Math.floor(MH/(fs*lh))-2));
 const ss=S.flatMap(s=>{let l=s.l.flatMap(x=>{if(row(x,fs)<=mx)return[x];const o=[],lim=Math.floor(mx*.86*ML/fs/1.06),t=x.x;let a=0,at=x.o;while(a<t.length){let e=Math.min(t.length,a+lim);if(e<t.length){const c=t.slice(a,e),k=Math.max(...['。','！','？','”','；'].map(z=>c.lastIndexOf(z)));if(k>lim*.4)e=a+k+1;const m=t.slice(a,e).lastIndexOf('\ue000');if(m>=0&&t.slice(a,e).indexOf('\ue001',m)<0)e=a+m}const x2=t.slice(a,e);o.push({x:x2,o:at,go:a>0});at+=plain(x2).length;a=e}return o});
  const R=a=>a.reduce((n,x)=>n+row(x,fs),0);if(R(l)<=mx)return[{h:s.h,l}];const o=[];let h=s.h;while(l.length){if(R(l)<=mx){o.push({h,l});break}let k=1,b=1e9,c=0;for(let i=1;i<l.length;i++){c+=row(l[i-1],fs);if(c>mx)break;const v=(END.test(plain(l[i-1].x))?0:3)+Math.abs(c-mx*.72)*.4+(l.length-i<2?4:0);if(v<=b){b=v;k=i}}o.push({h,l:l.slice(0,k)});h=null;l=l.slice(k)}return o});
 const aim=ss.length>40?mx:n/ss.length<3?Math.min(7,mx):0,sc=[];for(const s of ss){const c=sc[sc.length-1];if(aim&&c&&!s.h&&rows([...c,s],false,fs)<=aim+.01)c.push(s);else sc.push([s])}
 return{fs,sc}}
let cut=null;
const SPOT=[[0,.5],[1,.42],[0,.7],[1,.6],[0,.3],[.5,.5],[1,.75]];
function compose(){const q=list()[p],s=cut.sc[sc],h=hash(q.t+p),many=cut.sc.length>1,N=q.n||{},mine=notesOf(q);
 // 注的小圆放在标点前面；自己写过想法的句子画一道细线
 const line=l=>{const x=l.x.replace(/([，。；：！？、…—]+)((?:\ue000\d+\ue001)+)/g,'$2$1');let o=l.o,t='';for(const k of x.split(/(\ue000\d+\ue001)/)){if(!k)continue;if(k[0]==='\ue000'){const n=k.slice(1,-1);if(N[n])t+=`<button class="nt" data-n="${n}" aria-label="注"></button>`;continue}
   let a=0;const z=o+k.length;for(const m of mine){const b=Math.max(m.s,o+a),e=Math.min(m.e,z);if(e<=b)continue;t+=esc(k.slice(a,b-o))+`<u data-u="${m.id}">${esc(k.slice(b-o,e-o))}</u>`;a=e-o}t+=esc(k.slice(a));o=z}return t};
 poem.style.fontSize=cut.fs+'px';poem.style.width='';const ML=wide?(q.pr?Math.min(W*.66,Math.max(620,H*.95)):W*.7):W-44;poem.classList.toggle('or',orig);
 const head=sc?'':`<h1>${esc(q.t)}${N['*']?'<button class="nt" data-n="*" aria-label="注"></button>':''}<small>${esc(book.a)}</small>${rnd?`<small class="src" role="button">《${esc(book.t)}》${book.g[g].t&&book.g[g].t!==book.t?' · '+esc(book.g[g].t):''} · 第 ${book.g[g].r?book.g[g].r[0]+p:p+1} 首</small>`:''}${q.o?'<button class="tw" aria-label="原文"></button>':''}${q.d?`<em>${esc(plain(q.d)).replace(/\n/g,'<br>')}</em>`:''}</h1>`,body=a=>a.map(v=>`<div>${v.h?`<h2>${esc(v.h)}</h2>`:''}${v.l.map(l=>`<p data-o="${l.o}" class="${q.pr&&!orig?'pr'+(l.go?' go':''):wid(l.x)*cut.fs<=ML?'fit':''}">${line(l)}</p>`).join('')}</div>`).join('');
 poem.classList.toggle('two',!!cut.two);poem.style.maxWidth=cut.two?'none':ML+2+'px';poem.style.left=poem.style.top='0px';const mx=wide?W*.115:22,my=H*(wide?.09:.085);let x,y,spot,b;
 if(cut.two){poem.innerHTML=`<section>${head+body(s.slice(0,cut.two))}</section><section>${body(s.slice(cut.two))}</section>`;const[A,Z]=poem.children;poem.style.left=poem.style.top='0px';b=poem.getBoundingClientRect();const h1=A.offsetHeight,h2=Z.offsetHeight,drop=Math.max(cut.fs*3.7,h1-h2),hh=Math.max(h1,drop+h2);Z.style.marginTop=drop+'px';spot=[0,.6];x=Math.max(24,(W-b.width)*.5);y=(H-hh)/2;poem.style.left=Math.round(x)+'px';poem.style.top=Math.round(y)+'px'}
 else{poem.innerHTML=head+body(s);b=poem.getBoundingClientRect();spot=many?[(h+sc)%2,.34+.32*((sc*.618+h%7/7)%1)]:SPOT[h%SPOT.length];
 x=wide?mx+(W-2*mx-b.width)*spot[0]:Math.max(22,(W-b.width)*(.5-.5*(1-spot[0])*.6));y=my+(H-2*my-b.height)*spot[1];poem.style.left=Math.round(x)+'px';poem.style.top=Math.round(Math.max(18,y))+'px'}
 const right=cut.two||x+b.width/2<W/2,mr=(wide?H*.62:W*.62),mxx=wide?(right?W-mr*.28:mr*.28):(right?W*.86:W*.14),myy=wide?H*(spot[1]>.55?.3:.72):(spot[1]>.5?H*.1:H*.95);
 const arc=(sc+1)/cut.sc.length,a=arc*TAU-Math.PI/2;home.querySelector('path').setAttribute('d',arc>.999?'M20 7a13 13 0 1 1-.01 0z':`M20 20V7A13 13 0 ${arc>.5?1:0} 1 ${(20+13*Math.cos(a)).toFixed(2)} ${(20+13*Math.sin(a)).toFixed(2)}z`);
 return moonAt(mxx,myy,mr,(right?(myy<H/2?-75:0):(myy<H/2?195:100))+(SK?32:0))}
const slide=(to,ms)=>{const from=getComputedStyle(moon).transform;moon.style.transform=to;const a=moon.animate([{transform:from},{transform:to}],{duration:T(ms),easing:'cubic-bezier(.4,.05,.1,1)'});if(still)a.finish()};
const noNote=()=>{dot.hidden=true;if(note.hidden)return;if(ed)done();note.hidden=true;note.innerHTML='';poem.querySelectorAll('.nt.on').forEach(e=>e.classList.remove('on'))};
const save=()=>{if(rnd)return;const a=L.get('pos',{});a[ID]={g,p,s:sc,at:Date.now(),...(SK?{k:1}:{})};L.set('pos',a)};

/* ---- 自己写的想法：划一句，点小圆，直接打字 ---- */
const NK='poem.'+ID,all=()=>L.get(NK,[]),qk=q=>q._k||(q._k=hash(q.t+plain(q.s[0].l[0]))),notesOf=q=>all().filter(n=>n.k===qk(q)&&!!n.o===orig).sort((a,b)=>a.s-b.s),bud=q=>{if(!full)return false;const k=qk(q);return all().some(n=>n.k===k)};
let ed=null;
const spot=()=>{const s=getSelection();if(!s.rangeCount||s.isCollapsed)return null;const r=s.getRangeAt(0);if(!poem.contains(r.startContainer)&&!poem.contains(r.endContainer))return null;
 const ps=[...poem.querySelectorAll('p')].filter(e=>r.intersectsNode(e));if(!ps.length)return null;const off=(e,n,o)=>{const x=document.createRange();x.setStart(e,0);x.setEnd(n,o);return x.toString().length},A=ps[0],Z=ps[ps.length-1];
 const a=+A.dataset.o+(A.contains(r.startContainer)?off(A,r.startContainer,r.startOffset):0),e=+Z.dataset.o+(Z.contains(r.endContainer)?off(Z,r.endContainer,r.endOffset):Z.textContent.length);if(e<=a||!String(s).trim())return null;
 const b=[...r.getClientRects()].filter(x=>x.width>1).pop();return{s:a,e,x:String(s).trim().slice(0,400),b}};
document.addEventListener('selectionchange',()=>{if(mode!=='read'||busy||ed)return;const s=spot();if(!s||!s.b){dot.hidden=true;return}dot.style.left=clamp(s.b.right+9,24,W-24)+'px';dot.style.top=clamp(s.b.top-9,24,H-24)+'px';dot.hidden=false});
dot.onpointerdown=e=>{e.preventDefault();e.stopPropagation()};
dot.onpointerup=e=>{e.stopPropagation();const s=spot();dot.hidden=true;if(!s)return;const q=list()[p],o=notesOf(q).find(n=>n.s<s.e&&n.e>s.s);getSelection().removeAllRanges();if(o){edit(o.id);return}
 const n={id:Date.now().toString(36),k:qk(q),t:q.f||q.t,s:s.s,e:s.e,x:s.x,n:'',at:Date.now(),...(orig?{o:1}:{})};L.set(NK,[...all(),n]);compose();edit(n.id)};
function edit(id){noNote();const n=all().find(z=>z.id===id),u=poem.querySelector(`[data-u="${id}"]`);if(!n||!u)return;note.innerHTML='<textarea rows="1" aria-label="想法"></textarea>';note.hidden=false;const t=note.firstChild;ed={id,t};B.classList.add('edit');t.value=n.n;
 const grow=()=>{t.style.height='auto';t.style.height=Math.min(t.scrollHeight,H*.5)+'px'};grow();put(u);ink(note,true,260);t.focus({preventScroll:true});t.setSelectionRange(9e9,9e9);
 t.oninput=()=>{const a=all(),m=a.find(z=>z.id===id);if(m){m.n=t.value;m.at=Date.now();L.set(NK,a)}grow();put(u)};
 t.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'&&!e.isComposing){e.preventDefault();noNote()}}}
// 空的不留
function done(){const{id,t}=ed;ed=null;B.classList.remove('edit');const v=t.value.trim();L.set(NK,all().filter(z=>z.id!==id||v).map(z=>z.id===id?{...z,n:v}:z));if(!v&&mode==='read')compose()}

// 等正文的时候不锁住页面：能退回去，也能改点别的
let pend=0,pendT=0;const drop=()=>{if(!pend)return false;pend=0;clearTimeout(pendT);ecl.classList.remove('on');return true};let turnN=0;
async function enter(i,at=0){if(busy||mode!=='ring')return;drop();settle();const id=pend=++turnN;pendT=setTimeout(()=>ecl.classList.add('on'),260);await Promise.all([full||text,sheets||Promise.race([css,sleep(1500)])]);while(busy&&id===pend)await sleep(40);if(id!==pend)return;pend=0;busy=true;p=want=mod(i,items.length);mode='read';orig=false;await Promise.race([warm(list()[p]),sleep(1800)]);clearTimeout(pendT);ecl.classList.remove('on');const o=L.get('pos',{})[ID];sc=at||(o&&o.g===g&&o.p===p&&o.s)||0;cut=split(list()[p]);sc=Math.min(sc,cut.sc.length-1);inkRun.set(poem,0);poem.style.opacity=0;nameE.style.opacity=0;fold(items[p]);B.classList.add('read');const to=compose();slide(to,1250);phase('n');await Promise.all([circle(C.r,far(),1000),sleep(T(620)).then(()=>ink(poem,true,720))]);clip(9999);busy=false;save();awake()}
async function leave(){if(busy||mode!=='read')return;busy=true;rnd=false;noNote();B.classList.remove('awake');await ink(poem,false,260);fill();rest();moon.style.transform=moonAt(C.x,C.y,C.r*1.012,wide?p/items.length*360-128:-128);const m=moon.style.transform;moon.style.transform=lastMoon;slide(m,900);phase('');nameE.style.opacity=0;rays.style.opacity=0;await sleep(20);const c=circle(far(),C.r,900);await sleep(T(420));B.classList.remove('read');rays.style.opacity='';bloom();await c;mode='ring';point=false;draw();label();nameE.style.opacity=1;ink(nameB,true,400);busy=false;go()}
let lastMoon='';
async function twin(){if(busy)return;noNote();busy=true;await ink(poem,false,300);orig=!orig;const f=sc/cut.sc.length;cut=split(list()[p]);sc=Math.min(Math.round(f*cut.sc.length),cut.sc.length-1);const to=compose();lastMoon=to;slide(to,1200);await ink(poem,true,520);busy=false}
async function step(d){if(busy||mode!=='read')return;noNote();let n=sc+d,i=p,G=g;if(n<0||n>=cut.sc.length){i=p+d;n=d>0?0:1e9;if(i<0||i>=list().length){G=mod(g+d,book.g.length);i=d>0?0:book.g[G].p.length-1}}
 busy=true;const nq=book.g[G].p[i];await Promise.all([ink(poem,false,380),Promise.race([warm(nq),sleep(1800)])]);if(nq!==list()[p]){orig=false;rnd=false}const turn=G!==g;if(turn){g=G;if(SK){document.title=book.g[g].t+' · '+book.t;await Promise.race([setMoon(g),sleep(900)])}fill();page.style.transition='background-color .8s';moon.style.transition='background-color .8s';color();setTimeout(()=>page.style.transition=moon.style.transition='',900)}
 if(turn||i!==p)cut=split(book.g[g].p[i]);p=want=i;sc=Math.min(n,cut.sc.length-1);const to=compose();lastMoon=to;slide(to,1500);history.replaceState(null,'',`#/${g}/${p}`);save();await sleep(T(120));await ink(poem,true,620);busy=false}

// 哪一步出了错也不把页面锁死：回到这一圈诗名
const safe=f=>async(...a)=>{try{return await f(...a)}catch(e){console.warn(e);drop();cirN++;page.classList.remove('gd');page.style.clipPath=page.style.transform='';B.classList.remove('read','awake','edit','sky');ed=null;note.hidden=dot.hidden=true;mode='ring';busy=false;rays.style.opacity='';moon.style.opacity=1;history.replaceState(null,'','#/'+g);p=want=clamp(p||0,0,items.length-1);rest()}};
enter=safe(enter);leave=safe(leave);step=safe(step);part=safe(part);twin=safe(twin);land=safe(land);soar=safe(soar);hop=safe(hop);
/* ---- 手和键 ---- */
let wake=0;const awake=()=>{B.classList.add('awake');clearTimeout(wake);wake=setTimeout(()=>B.classList.remove('awake'),2200)};
const angle=e=>mod((Math.atan2(e.clientY-C.y,e.clientX-C.x)+Math.PI/2)/TAU*items.length,items.length),inDisc=e=>Math.hypot(e.clientX-C.x,e.clientY-C.y)<C.r;
let drag=null;
const open=i=>{if(busy)return;const h=`#/${g}/${i}`;if(location.hash===h)enter(i).then(()=>lastMoon=moon.style.transform);else location.hash=h};
addEventListener('pointermove',e=>{if(mode==='read'){awake();return}if(mode==='sky'){if(!busy&&!drag)hover(hit(e));return}if(busy||mode!=='ring')return;if(drag){const y=e.clientY,dy=y-drag.y;if(Math.abs(y-drag.y0)+Math.abs(e.clientX-drag.x0)>7)drag.moved=true;if(!wide&&drag.moved){const Q=C.r+16,st=clamp(W*.045,15,22)*1.95/Q,dv=-dy/(Q*st);want=clamp(want+dv,0,items.length-1);p=want;vel=dv}drag.y=y}
 if(wide){const o=!inDisc(e);if(o!==point){point=o}if(o){const a=angle(e);want=items.length<30?mod(Math.round(a),items.length):a}}go()});
addEventListener('pointerdown',e=>{if(e.button)return;drag={x0:e.clientX,y0:e.clientY,y:e.clientY};vel=0});
addEventListener('pointercancel',()=>drag=null);
const out=()=>{if(mode!=='read')return;if(busy){setTimeout(out,60);return}if(location.hash==='#/'+g)leave();else location.hash='#/'+g};
addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||mode==='load')return;if(mode==='read'&&e.target.closest?.('#home')){out();return}if(mode==='read'&&e.pointerType!=='mouse'){const h=home.getBoundingClientRect();if(e.clientX>h.left&&e.clientY>h.top){awake();return}}if(busy)return;if(mode==='sky'){if(e.target.closest?.('#home')){desk();return}const k=hit(e);if(k>=0)location.hash='#/'+k;return}if(mode==='ring'){if(e.target.closest?.('#home')){SK?up():desk();return}if(d.moved&&!wide){go();return}if(inDisc(e)){SK?up():part(1);return}if(wide)open(mod(Math.round(angle(e)),items.length));else{const s=e.target.closest?.('#rays span');if(s)open(+s.dataset.i)}return}
 const n=e.target.closest('.nt'),u=e.target.closest('u');if(e.target.closest('.src')){const u=RANDPOEM('../',`${ID}/${g}/${p}`);if(u)location.replace(u);return}if(e.target.closest('.tw')){twin();return}if(n){show(n);return}if(e.target.closest('#note')||String(getSelection()))return;if(u){edit(u.dataset.u);return}
 const mx=e.clientX-d.x0,my=e.clientY-d.y0;if(e.pointerType!=='mouse'&&Math.hypot(mx,my)>40){step((Math.abs(mx)>Math.abs(my)?mx:my)<0?1:-1);return}if(!note.hidden){noNote();return}awake();step(e.clientX<W*.3?-1:1)});
document.addEventListener('pointerleave',()=>{if(mode==='sky')hover(-1);if(mode==='ring'&&wide){point=false;go()}});
let wt=0;addEventListener('wheel',e=>{const d=Math.sign(e.deltaY||e.deltaX);if(!d||mode==='load'||mode==='sky')return;if(mode==='read'){if(Date.now()-wt<700||busy)return;wt=Date.now();step(d)}else{if(wide){point=true;want=mod(Math.round(want)+d,items.length)}else want=clamp(want+d,0,items.length-1);go()}},{passive:true});
addEventListener('keydown',e=>{if(mode==='load')return;if(mode==='sky'){const n=book.g.length,f=/^(ArrowRight|ArrowDown|Tab)$/.test(e.key)&&!e.shiftKey?1:/^(ArrowLeft|ArrowUp|Tab)$/.test(e.key)?-1:0;if(busy)return;if(e.key==='Escape')desk();else if(f){e.preventDefault();hover(hv<0?(f>0?0:n-1):mod(hv+f,n))}else if(e.key==='Enter'){if(e.target.closest?.('#home'))desk();else if(hv>=0)location.hash='#/'+hv}return}if(e.key==='Escape'){if(!note.hidden)noNote();else if(mode==='read')out();else if(drop())history.replaceState(null,'','#/'+g);else SK?up():desk();return}const f=/^(ArrowRight|ArrowDown|PageDown| )$/.test(e.key)?1:/^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key)?-1:0;
 if(mode==='read'){if(f&&!e.target.closest?.('button')){e.preventDefault();step(f)}else if(e.key==='Enter'&&e.target.closest?.('.nt'))show(e.target);else if(e.key==='Enter'&&e.target.closest?.('.tw'))twin()}else if(f){point=true;want=wide?mod(Math.round(want)+f,items.length):clamp(want+f,0,items.length-1);go()}else if(e.key==='Enter'){if(e.target.closest?.('#home'))SK?up():desk();else open(mod(Math.round(want),items.length))}else if(e.key==='Tab'){e.preventDefault();part(e.shiftKey?-1:1)}});
function show(n){const was=n.classList.contains('on');noNote();if(was)return;n.classList.add('on');note.textContent=(list()[p].n||{})[n.dataset.n];note.hidden=false;put(n);ink(note,true,320)}
// 小字放在诗的旁边；旁边不够宽就放到下面
function put(n){poem.style.translate=note.style.translate='';const b=poem.getBoundingClientRect(),k=note.getBoundingClientRect(),m=wide?W*.05:22,gapR=W-b.right,left=b.left>gapR,nb=n.getBoundingClientRect();
 if(wide&&Math.max(b.left,gapR)>k.width+m*1.4){note.style.left=(left?Math.max(m,b.left-k.width-m*.9):Math.min(W-k.width-m,b.right+m*.9))+'px';note.style.top=clamp(nb.top-6,24,Math.max(24,H-k.height-24))+'px'}
 else{const under=H-b.bottom>k.height+30;note.style.left=clamp(wide?nb.left:b.left,m,W-k.width-m)+'px';note.style.top=(under?b.bottom+18:b.top>k.height+30?b.top-k.height-18:H-k.height-20)+'px'}lift()}
// 打字时手机键盘会改窗口高度：诗和便签一起上移，露在键盘上面；写完再重排
const vv=window.visualViewport,lift=()=>{const k=ed&&vv?Math.max(0,note.offsetTop+note.offsetHeight+18-vv.offsetTop-vv.height):0;poem.style.translate=note.style.translate=k?`0 ${-k}px`:''};
if(vv){vv.addEventListener('resize',lift);vv.addEventListener('scroll',lift)}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(function f(){if(ed){lift();rz=setTimeout(f,400);return}lift();if(W===innerWidth&&H===innerHeight)return;if(busy&&mode!=='load'){rz=setTimeout(f,120);return}place();if(SJ)placeSky();if(mode==='load'||mode==='sky')return;if(mode==='ring')rest();else{const f=sc/cut.sc.length;cut=split(list()[p]);sc=Math.min(Math.round(f*cut.sc.length),cut.sc.length-1);lastMoon=compose();moon.style.transform=lastMoon;noNote()}},120)});
let hq=0;addEventListener('hashchange',()=>{const[,a,b]=location.hash.split('/');if(mode==='load')return;if(SK){const s=!a,again=()=>{clearTimeout(hq);hq=setTimeout(()=>dispatchEvent(new Event('hashchange')),120)};if(busy&&(s||mode!=='read'))return again();if(s){if(mode==="ring")soar();else if(mode==="read")leave().then(()=>soar());return}if(mode==='sky'){land(+a||0).then(()=>{if(b!=null)return enter(+b).then(()=>lastMoon=moon.style.transform)});return}}if(busy){if(b==null)out();else{clearTimeout(hq);hq=setTimeout(()=>dispatchEvent(new Event('hashchange')),120)}return}const t=clamp(+a||0,0,book.g.length-1);if(mode==='read'&&b!=null&&(t!==g||+b!==p)){location.reload();return}if(mode==='ring'&&t!==g){g=t;p=want=0;if(SK)setMoon(g);color();fill();rest()}if(b!=null&&mode==='ring')enter(+b).then(()=>lastMoon=moon.style.transform);else if(b==null){if(mode==='read')leave();else drop()}});

/* ---- 开始 ---- */
function boot(){window.PO={get s(){return{g,p,sc,mode,busy,fs:cut?.fs,n:cut?.sc.length}},book,split,step,W:()=>[W,H,wide],ready:Math.round(performance.now())};}
const[,a,b]=location.hash.split('/');g=clamp(+a||0,0,book.g.length-1);const ps=L.get('pos',{})[ID];if(!location.hash){if(ps&&book.g[ps.g])g=ps.g;else g=Math.max(0,book.g.findIndex(x=>x.p.length>2))}
// 不等图和字：诗名先开出来，月亮的颗粒和字体到了再补上
if(own)settle();
// 自己放进来的那份，诗名用字和站里的一样，就也用做好粗细的小字体
if(own&&POEMS[ID])Promise.all([get(`cut/${ID}.json?v=${POEMV}`,'json'),calm]).then(([c])=>{if(!book.g.every((x,i)=>{const h=new Set((c.g[i]?.p||[]).map(q=>q.f||q.t).join(''));return x.p.every(q=>[...(q.f||q.t)].every(z=>h.has(z)))}))return;tiny=true;const k=g;ringFont(k).then(()=>refit(k));ringFont(mod(k+1,book.g.length))}).catch(()=>{});
const face=tiny?ringFont(g):css.then(()=>document.fonts.load(`40px 'Gus Fang'`,list().map(q=>q.f||q.t).join('')+book.g.map(x=>x.t).join('')+book.t+book.a)).catch(()=>{}),first=SK&&!a,skyOn=first&&await skyGet(),grain=skyOn?Promise.resolve():crater();let dressed=false;if(skyOn){sky.classList.add('nf');Promise.race([css.then(()=>Promise.all([...sky.querySelectorAll('text')].map(t=>document.fonts.load('40px '+getComputedStyle(t).fontFamily,t.textContent)))).catch(()=>{}),sleep(4000)]).then(()=>sky.classList.remove('nf'))}else await Promise.race([Promise.all([face,grain]).then(()=>dressed=true),sleep(1500)]);opened=true;Promise.all([face,grain,calm]).then(toner);setTimeout(settle,2100);
if(!dressed){grain.then(()=>{if(mode==='ring'&&!busy)wax(900)});face.then(()=>refit(g))}
const RT=document.documentElement,via=RT.classList.contains('via')&&!still;RT.classList.remove('via');
if(SK&&!skyOn)calm.then(()=>skyGet());
if(skyOn){g=ps&&book.g[ps.g]?ps.g:0;place();placeSky();const flip=via&&KB;if(!via||KB)R0.setProperty('--r',C.r+'px');moon.style.opacity=0;nameE.style.opacity=0;clip(C.r);if(flip)await circle(C.r,far(),640);else if(via)await fly(hub(),true,760);color();clip(0);mode='sky';B.classList.add('sky');history.replaceState(null,'','#/');(async()=>{await sleep(1600);for(const n of['','n'])for(let k=0;k<book.g.length;k++)await moonGet(k+n)})();return boot()}
mode='ring';if(SK)document.title=book.g[g].t+' · '+book.t;place();if(!via)color();fill();if(b==null&&ps&&ps.g===g)p=want=clamp(ps.p||0,0,items.length-1);if(b!=null){p=want=clamp(+b,0,items.length-1);rest();await enter(p);lastMoon=moon.style.transform}else{
 // 从主页那轮月亮接过来；这一辑要是反色，就让它先涨满
 const flip=via&&g%2&&!location.hash;if(flip){busy=true;rays.style.opacity=0;moon.style.opacity=0;clip(C.r);await circle(C.r,far(),680);rays.style.transition='none';rays.style.opacity='';rays.offsetWidth;rays.style.transition='';moon.style.opacity=1;busy=false}
 const grow=!via||flip;rest();nameE.style.opacity=0;if(grow){clip(0);circle(0,C.r,900,C.x,C.y,'cubic-bezier(.2,.9,.2,1)')}bloom(grow?220:60);wax(1300,grow?120:0);await sleep(T(grow?420:260));nameE.style.opacity=1;ink(nameB,true,520)}
boot();
})();
