(()=>{
const {L,I,simp,json}=Store,$=(s,r=document)=>r.querySelector(s),V=()=>$('#view');
const G=80;let S=null,busy=0,run=0,pop=null,saveT;
const P=()=>({fs:20,font:'song',vert:0,trad:0,night:0,...L.get('read',{})});const setP=o=>L.set('read',{...L.get('read',{}),...o});
const plain=s=>s.replace(/\x03\d+\x04|[\x01\x02\n]/g,'');
const conv=t=>S.b.lang==='zh'&&!S.b.own&&!S.pf.trad?simp(t):t;
const clip=(s,n)=>s.length>n?s.slice(0,n)+'…':s;

/* 章节 → HTML；偏移只数正文字，划线靠它 */
function html(ch,ci,hit){
 const hs=Store.notes().filter(n=>n.b===S.b.id&&n.c===ci&&!n.w===!S.b.own).map(n=>({s:n.s,e:n.e,id:n.id}));if(hit)hs.push({...hit,hit:1});hs.sort((a,b)=>a.s-b.s);
 let off=0;const g=ch.g?`<small>${esc(conv(ch.g))}</small>`:'';
 let out=ch.t?`<h2>${g}${esc(conv(ch.t))}</h2>`:'';
 for(const[t,raw]of ch.p){const s0=off,tx=conv(raw);let o='',it=0;
  for(const k of tx.split(/(\x01|\x02|\x03\d+\x04|\n)/)){if(!k)continue;
   if(k==='\x01'){o+='<em>';it++;continue}if(k==='\x02'){if(it){o+='</em>';it--}continue}if(k==='\n'){o+='<br>';continue}
   if(k[0]==='\x03'){o+=`<sup data-n="${k.slice(1,-1)}" role="button" aria-label="注"></sup>`;continue}
   let a=0;const end=off+k.length;for(const h of hs){const x=Math.max(h.s,off+a),y=Math.min(h.e,end);if(y<=x)continue;o+=esc(k.slice(a,x-off))+`<mark ${h.hit?'class="hit"':`data-h="${h.id}"`}>${esc(k.slice(x-off,y-off))}</mark>`;a=y-off}
   o+=esc(k.slice(a));off=end}
  while(it--)o+='</em>';out+=`<p class="t${t||(raw.includes('\n')?5:0)}" data-s="${s0}">${o}</p>`}
 return{h:out,len:off}}

function size(){const w=innerWidth,h=innerHeight,solo=w<820||w/h<1.02,s=S.s={};s.solo=solo;const H=h-(solo?84:96);
 if(solo){s.W=Math.min(w,H*.86);s.H=H}else{s.H=H-14;s.W=Math.floor(Math.min(s.H*(S.ratio||.76),(w-120)/2));if(S.ratio)s.H=Math.min(s.H,Math.round(s.W/S.ratio))}
 if(solo&&S.ratio){s.W=Math.min(w,Math.floor(H*S.ratio));s.H=Math.min(H,Math.round(s.W/S.ratio))}
 const fs=S.pf.fs*(solo?.92:1),lh=S.b.lang==='en'?1.58:1.86,line=Math.round(fs*lh);
 s.mx=Math.round(solo?Math.max(20,s.W*.065):s.W*.115);s.mt=Math.round(s.H*(solo?.035:.075));const mb=Math.round(s.H*(solo?.07:.095));
 let cw=Math.floor(s.W-2*s.mx),chh=s.H-s.mt-mb;s.v=S.b.lang==='zh'&&S.pf.vert;
 if(s.v){const n=Math.floor(cw/line);s.mx+=(cw-n*line)/2;cw=n*line;chh=Math.floor(chh/fs)*fs}else{chh=Math.floor(chh/line)*line;if(S.b.lang==='zh'){const n=Math.floor(cw/fs)*fs;s.mx+=(cw-n)/2;cw=n}}
 s.cw=cw;s.ch=chh;s.fs=fs;s.line=line;
 S.el.classList.toggle('solo',solo);S.el.classList.toggle('night',!!S.pf.night);
 S.bk.style.width=(solo?1:2)*s.W+'px';S.bk.style.height=s.H+'px';const e=S.el.style;e.setProperty('--fs',fs+'px');e.setProperty('--lh',line+'px');
 e.setProperty('--ff',S.b.lang==='en'?(S.pf.font==='kai'?"'Literata',":"'EB Garamond',")+"'Noto Serif SC',serif":(S.pf.font==='kai'?"'LXGW WenKai','Kaiti SC',KaiTi,":'')+"'Noto Serif SC',serif")}

/* ---- 文字书 ---- */
const T={
 async load(c){if(S.fl.has(c))return S.fl.get(c);const p=(async()=>{const ch=await Store.chapter(S.b,S.toc,c),r=html(ch,c,S.hit&&S.hit.c===c?S.hit:null),f=document.createElement('div'),s=S.s;
  f.className='flow'+(S.b.lang==='en'?' en':'')+(s.v?' v':'');f.lang=S.b.lang==='en'?'en':'zh-Hans';
  f.style.cssText=s.v?`width:${s.cw}px;height:${s.ch}px;column-width:${s.ch}px;column-gap:${G}px`:`width:${s.cw}px;height:${s.ch}px;column-width:${s.cw}px;column-gap:${G}px`;
  f.innerHTML=r.h;const h=S.host;h.style.cssText=`position:absolute;left:0;top:0;width:${s.cw}px;height:${s.ch}px;overflow:hidden;visibility:hidden`;h.replaceChildren(f);
  const me=S,tx=f.textContent,ff=getComputedStyle(f).fontFamily,hf=getComputedStyle(f.querySelector('h2')||f).fontFamily;let late=0;
  const w=Promise.all([document.fonts.load(`400 20px ${ff}`,tx),document.fonts.load(`700 20px ${hf}`,conv((ch.t||'')+(ch.g||''))+'一A'),...(S.b.lang==='en'?[document.fonts.load(`italic 400 20px ${ff}`,'Aa')]:[])]).catch(()=>{});
  await Promise.race([w,new Promise(z=>setTimeout(()=>{late=1;z()},6000))]);if(late)w.then(()=>{if(S===me)relay()});if(S!==me)throw Error('gone');
  if(!h.contains(f))h.replaceChildren(f);
  const n=Math.max(1,Math.round(((s.v?h.scrollHeight:h.scrollWidth)+G)/((s.v?s.ch:s.cw)+G)));
  return{f,n,ch,len:r.len,c}})();S.fl.set(c,p);if(S.fl.size>7){const k=S.fl.keys().next().value;if(k!==c)S.fl.delete(k)}return p},
 mount(x){S.host.replaceChildren(x.f);S.host.scrollTo(0,0)},
 col(x,r){const o=S.host.getBoundingClientRect(),s=S.s;return s.v?Math.floor((r.top-o.top+2)/(s.ch+G)):Math.floor((r.left-o.left+2)/(s.cw+G))},
 async page(c,o){const x=await T.load(c);if(!o||!S)return 0;T.mount(x);const ps=x.f.querySelectorAll('p');let p=ps[0];for(const q of ps){if(+q.dataset.s>o)break;p=q}if(!p)return 0;
  const r=at(p,o-+p.dataset.s);return Math.min(x.n-1,Math.max(0,T.col(x,r)))},
 async off(ref){const x=await T.load(ref.c);if(!S)throw 0;if(!ref.p)return 0;T.mount(x);for(const p of x.f.querySelectorAll('p')){const rs=[...p.getClientRects()].filter(r=>r.width&&r.height);if(!rs.length)continue;const a=T.col(x,rs[0]),z=T.col(x,rs[rs.length-1]);if(z<ref.p)continue;const s=+p.dataset.s;if(a>=ref.p)return s;
   let l=0,h=p.textContent.length;while(l<h){const m=(l+h)>>1;T.col(x,at(p,m))<ref.p?l=m+1:h=m}return s+l}return x.len},
 async step(ref,n){let{c,p}=ref;p+=n;for(;;){if(p<0){if(!c)return null;c--;p+=(await T.load(c)).n;continue}const x=await T.load(c);if(p>=x.n){p-=x.n;if(++c>=S.toc.length)return null;continue}return{c,p}}},
 async face(ref){const x=await T.load(ref.c),s=S.s,w=document.createElement('div'),f=x.f.cloneNode(true);w.className='win';w.dataset.c=ref.c;w.style.cssText=`left:${s.mx}px;top:${s.mt}px;width:${s.cw}px;height:${s.ch}px`;s.v?f.style.top=-ref.p*(s.ch+G)+'px':f.style.left=-ref.p*(s.cw+G)+'px';w.append(f);
  const o=document.createElement('div');o.className='fo';o.textContent=`${ref.p+1} / ${x.n}`;return[w,o]},
 frac(ref,n){let a=0;for(let i=0;i<ref.c;i++)a+=S.toc[i][3];return Math.min(1,(a+S.toc[ref.c][3]*(ref.p/(n||1)))/S.tot)},
 async seek(v){let a=v*S.tot;for(let c=0;c<S.toc.length;c++){if(a<=S.toc[c][3]||c===S.toc.length-1){const x=await T.load(c);return{c,p:Math.min(x.n-1,Math.floor(a/Math.max(1,S.toc[c][3])*x.n))}}a-=S.toc[c][3]}},
};
function at(p,o){const w=document.createTreeWalker(p,4);let n,last;while(n=w.nextNode()){last=n;if(o<n.length){const r=document.createRange();r.setStart(n,o);r.setEnd(n,Math.min(n.length,o+1));return r.getBoundingClientRect()}o-=n.length}if(last&&last.length){const r=document.createRange();r.setStart(last,last.length-1);r.setEnd(last,last.length);return r.getBoundingClientRect()}return p.getBoundingClientRect()}
/* ---- 扫描书：原页 ---- */
const D={step:async(r,n)=>{const p=r.p+n;return p<0||p>=S.b.pages?null:{p}},
 async face(ref){const c=document.createElement('canvas'),pg=await S.doc.getPage(ref.p+1),v0=pg.getViewport({scale:1}),k=Math.min(S.s.W/v0.width,S.s.H/v0.height),dp=Math.min(devicePixelRatio||1,2),v=pg.getViewport({scale:k*dp});c.width=v.width;c.height=v.height;c.style.width=v0.width*k+'px';await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;return[c]},
 frac:r=>S.b.pages>1?r.p/(S.b.pages-1):0,seek:async v=>({p:Math.round(v*(S.b.pages-1))}),off:async()=>0};

async function pageEl(ref,side){const d=document.createElement('div');d.className='pg '+side;d.style.cssText=`width:${S.s.W}px;height:${S.s.H}px;${side==='R'&&!S.s.solo?`left:${S.s.W}px`:'left:0'}`;if(ref)d.append(...await S.M.face(ref));return d}
/* 当前跨页：first 是先读的一页。竖排时先读右页 */
async function spread(first){if(S.s.solo)return[first];return[first,await S.M.step(first,1)]}
const sides=r=>S.s.solo?[r[0]]:S.s.v?[r[1],r[0]]:r;
async function paint(){const me=S,r=await spread(S.at),[a,b]=sides(r),e=[await pageEl(a,'L')];if(!S.s.solo)e.push(await pageEl(b,'R'));if(S!==me)return;S.bk.replaceChildren(...e);after()}
async function after(){const me=S,x=S.M===T?await T.load(S.at.c):null;if(S!==me)return;const f=S.M.frac(S.at,x&&x.n);S.bar.value=Math.round(f*1000);S.pc.textContent=Math.round(f*100)+'%';
 const ct=x&&conv(x.ch.t||'');S.tt.textContent=!ct?S.b.t:ct.length<5&&/^[\dIVXLC.]+$/.test(ct)?`${S.b.t}  ${ct}`:ct;clearTimeout(saveT);saveT=setTimeout(()=>save().catch(()=>{}),90);
 if(x)S.M.step(S.at,S.s.solo?1:2).catch(()=>{})}
async function save(){const me=S;if(!S||!S.at||!S.M)return;if(S.M===D){Store.setPos(S.b.id,{p:S.at.p,c:0,o:0});return}
 const o=await T.off(S.at),x=await T.load(S.at.c);if(S!==me)return;let n=0,t='';for(const[,s]of x.ch.p){const q=conv(plain(s));if(n+q.length>o&&t.length<66)t+=n<o?q.slice(o-n):q;n+=q.length;if(t.length>=66)break}
 if(/^[a-z]/i.test(t))t=t.replace(/^\S*\s/,(m)=>/^[A-Z]/.test(m)?m:m);S.o=o;Store.setPos(S.b.id,{c:S.at.c,o,x:clip(t.trim(),66)});history.replaceState(null,'',`#/read/${S.b.id}`)}
async function turn(n){if(!S||busy){return}hide();busy=1;const me=S,id=++run;try{
 const k=S.s.solo?1:2;let nx=await S.M.step(S.at,n*k);if(!nx&&n<0&&!S.s.solo)nx=await S.M.step(S.at,-1);if(!nx||S!==me)return;
 const[a,b]=sides(await spread(nx)),els=[await pageEl(a,'L')];if(!S.s.solo)els.push(await pageEl(b,'R'));if(S!==me)return;
 const cur=[...S.bk.children],fwd=S.s.v?n<0:n>0;S.at=nx;const quick=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(quick){S.bk.replaceChildren(...els)}
 else if(S.s.solo){const o=cur[0],w=S.s.W;fwd?S.bk.prepend(els[0]):S.bk.append(els[0]);await(fwd?anim(o,[{transform:'none'},{transform:`translateX(${-w-10}px)`}],{duration:260,easing:'ease-in-out',fill:'forwards'}):anim(els[0],[{transform:`translateX(${-w-10}px)`},{transform:'none'}],{duration:260,easing:'ease-in-out'}));S.bk.replaceChildren(els[0])}
 else{const W=S.s.W,leaf=document.createElement('div'),[oL,oR]=cur,[nL,nR]=els;leaf.className='leaf';leaf.style.cssText=`width:${W}px;height:${S.s.H}px;left:${fwd?W:0}px;transform-origin:${fwd?'0':'100%'} 50%`;
  const back=(fwd?nL:nR).cloneNode(true),front=fwd?oR:oL;copyCanvas(fwd?nL:nR,back);S.bk.append(fwd?nR:nL);front.style.left='0';back.style.left='0';back.classList.add('bk2');S.bk.append(leaf);leaf.append(front,back);
  await anim(leaf,[{transform:'rotateY(0)'},{transform:`rotateY(${fwd?-180:180}deg)`}],{duration:620,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'});if(S!==me)return;S.bk.replaceChildren(nL,nR)}
 after()}finally{if(id===run)busy=0}}
function copyCanvas(a,b){const x=a.querySelector('canvas'),y=b.querySelector('canvas');if(x&&y)y.getContext('2d').drawImage(x,0,0)}
async function go(c,o){hide();S.at=S.M===D?{p:c}:{c,p:await T.page(c,o)};await paint()}
async function relay(){if(!S)return;const at=S.at,o=S.M===T?await T.off(at):0;S.fl=new Map();size();S.at=S.M===T?{c:at.c,p:await T.page(at.c,o)}:at;await paint()}
const redraw=async()=>{const c=S.at.c;S.fl.delete(c);await paint()};

/* ---- 小窗 ---- */
const hide=()=>{pop&&pop.remove();pop=null};
function show(cls,h,x,y){hide();pop=document.createElement('div');pop.className='pop '+cls;pop.innerHTML=h;S.el.append(pop);if(x!=null){const r=pop.getBoundingClientRect();pop.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x-r.width/2))+'px';pop.style.top=(y-r.height-12>8?y-r.height-12:Math.min(innerHeight-r.height-8,y+30))+'px'}return pop}
const offOf=(n,o)=>{const p=(n.nodeType===3?n.parentElement:n).closest('p[data-s]');if(!p)return null;const r=document.createRange();r.setStart(p,0);r.setEnd(n,o);return+p.dataset.s+r.toString().length};
function selection(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const r=s.getRangeAt(0),w=(r.startContainer.parentElement||r.startContainer).closest?.('.win');if(!w)return null;
 let a=offOf(r.startContainer,r.startOffset),b=w.contains(r.endContainer)?offOf(r.endContainer,r.endOffset):null;const c=+w.dataset.c;if(b==null){const ps=w.querySelectorAll('p[data-s]'),l=ps[ps.length-1];b=+l.dataset.s+l.textContent.length;b=Math.min(b,a+s.toString().length)}
 if(a==null)a=0;if(b<=a)return null;return{c,s:a,e:b,r:r.getBoundingClientRect()}}
async function textOf(c,s,e){const x=await T.load(c);let n=0,t='';for(const[,p]of x.ch.p){const q=conv(plain(p));const a=Math.max(0,s-n),b=Math.min(q.length,e-n);if(b>a)t+=(t?'\n':'')+q.slice(a,b);n+=q.length;if(n>=e)break}return t}
async function mark(sel,edit){const x=await T.load(sel.c),t=await textOf(sel.c,sel.s,sel.e),n={id:Date.now().toString(36),b:S.b.id,w:S.b.own?1:0,bt:S.b.t,e0:S.b.e,c:sel.c,s:sel.s,e:sel.e,x:t,ct:conv(x.ch.t||''),n:'',at:Date.now()};Store.setNotes([...Store.notes(),n]);getSelection().removeAllRanges();await redraw();if(edit)note(n.id,sel.r.left+sel.r.width/2,sel.r.top)}
function note(id,x,y){const a=Store.notes(),n=a.find(z=>z.id===id);if(!n)return;const p=show('nt',`<textarea aria-label="想法" placeholder="想法">${esc(n.n||'')}</textarea><div><button data-d>擦掉</button><button data-o>好</button></div>`,x,y),t=$('textarea',p);t.focus();
 const keep=()=>{const b=Store.notes(),m=b.find(z=>z.id===id);if(m){m.n=t.value.trim();Store.setNotes(b)}};t.oninput=keep;$('[data-o]',p).onclick=()=>{keep();hide()};$('[data-d]',p).onclick=async()=>{Store.setNotes(Store.notes().filter(z=>z.id!==id));hide();await redraw()}}
async function word(w,x,y){const k=w.toLowerCase().replace(/’/g,"'").replace(/'s$/,'');if(!/^[a-z]/.test(k))return;let d;try{d=await json(`dict/${k[0]}.json`)}catch{return}let e=d[k],b=k;if(e&&e[2]){const l=await json(`dict/${e[2][0]}.json`).catch(()=>({}));if(l[e[2]]&&!/[\u4e00-\u9fff]{2}/.test(e[1].replace(/的(过去|现在|复数|第三).*/g,''))){b=e[2];e=l[b]}}
 show('tx',e?`<b>${esc(b)}</b>${e[0]?`<small>/${esc(e[0])}/</small>`:''}\n${esc(e[1])}`:`<b>${esc(w)}</b>`,x,y)}
function settings(){if(pop&&pop.classList.contains('st'))return hide();const p=S.pf,z=S.b.lang==='zh',b=(k,v,t)=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(p[k])===String(v)}">${t}</button>`;
 const text=S.M===T?`<div><button data-fs="-1" aria-label="小一点">小</button><output>${p.fs}</output><button data-fs="1" aria-label="大一点">大</button></div><div>${b('font','song',z?'宋体':'Garamond')}${b('font','kai',z?'楷体':'Literata')}</div>`+(z?`<div>${b('vert',0,'横排')}${b('vert',1,'竖排')}</div>`:'')+(z&&!S.b.own?`<div>${b('trad',0,'简体')}${b('trad',1,'繁體')}</div>`:''):'';
 const site=!S.b.own&&BOOKS.some(x=>x.id===S.b.id);
 show('st',text+`<div>${b('night',0,'日')}${b('night',1,'夜')}</div>`+(S.b.two||S.b.own||site?`<div>${site?'<button data-x="desk">3D 书桌</button>':''}${S.b.two?`<button data-x="orig">${S.b.own?'原文':'译本'}</button>`:''}${S.b.own?'<button data-x="off">移走</button>':''}</div>`:'')).onclick=async e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.x){const k=S.b;hide();UI[q.dataset.x](k);return}if(q.dataset.fs)S.pf.fs=Math.max(15,Math.min(34,S.pf.fs+ +q.dataset.fs));else S.pf[q.dataset.k]=q.dataset.k==='font'?q.dataset.v:+q.dataset.v;setP(S.pf);const w=pop;pop=null;w.remove();await relay();settings()}}
function search(){UI.open('find',`<input type="search" aria-label="在书里找" placeholder="在书里找"><button class="x" aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="res"></div>`);$('.x',UI.layer).onclick=UI.close;const i=$('input',UI.layer),r=$('.res',UI.layer);let no=0;
 const f=async()=>{const q=i.value.trim(),me=++no;if(!q||(S.b.lang==='en'&&q.length<3)){r.innerHTML='';return}const norm=s=>S.b.lang==='zh'&&!S.b.own?simp(s).toLowerCase():s.toLowerCase().replace(/’/g,"'"),k=norm(q);let h='',n=0;
  for(let c=0;c<S.toc.length&&n<150;c++){const ch=await Store.chapter(S.b,S.toc,c);if(me!==no||!S)return;let off=0;for(const[,raw]of ch.p){const t=conv(plain(raw)),l=norm(t);let a=-1;while((a=l.indexOf(k,a+1))>=0&&n<150){n++;h+=`<button data-c="${c}" data-s="${off+a}" data-e="${off+a+k.length}">${esc(t.slice(Math.max(0,a-24),a))}<b>${esc(t.slice(a,a+k.length))}</b>${esc(t.slice(a+k.length,a+k.length+44))}<small>${esc(conv(ch.t||''))}</small></button>`}off+=t.length}if(c%6===5){r.innerHTML=h;await new Promise(z=>setTimeout(z))}}
  r.innerHTML=h||'<p>没有</p>'};let tm;i.oninput=()=>{clearTimeout(tm);tm=setTimeout(f,220)};
 r.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const c=+b.dataset.c,s=+b.dataset.s;S.hit={c,s,e:+b.dataset.e};UI.close();S.fl.delete(c);await go(c,s)}}

async function open(b,c,o){quit();const pf=P(),el=document.createElement('section'),me={b,pf,fl:new Map()};S=me;Reader.on=1;busy=0;
 if(b.lang==='zh'&&!b.own)await Store.t2s();
 el.className='rd';el.style.setProperty('--mk',({jing:'#E98B5B',mi:'#D8CF2A'})[b.e]||(b.e==='gu'?'#FFB938':MOOD[b.e].f));
 const ic=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
 el.innerHTML=`<header><button data-a="back" aria-label="回书桌">${ic('M15 4L7 12l8 8')}</button><button data-a="toc">目录</button><span class="tt">${esc(b.t)}</span>${b.mode==='pages'?'':`<button data-a="find" aria-label="在书里找">${ic('M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5L21 21')}</button>`}<button data-a="set">字</button></header><div class="bkx"><div class="ld"><b>${esc(b.t)}</b><i><span></span></i></div></div><footer><input type="range" min="0" max="1000" aria-label="进度"><span class="pc"></span></footer><div class="hh"></div>`;
 V().replaceChildren(el);Object.assign(S,{el,bk:$('.bkx',el),bar:$('input',el),pc:$('.pc',el),tt:$('.tt',el),host:$('.hh',el)});
 const barEl=$('.ld span',el);
 try{S.toc=await Store.toc(b,v=>{if(S===me&&barEl)barEl.style.transform=`scaleX(${Math.max(.06,v)})`});if(S!==me)return;
  if(b.mode==='pages'){S.M=D;S.doc=await Import.doc(await I.get('blob',b.id));if(S!==me)return;const v=(await S.doc.getPage(Math.ceil(b.pages/2))).getViewport({scale:1});if(S!==me)return;S.ratio=v.width/v.height}else{S.M=T;S.tot=S.toc.reduce((a,x)=>a+x[3],0)||1}
  size();const p=Store.pos(b.id);if(S.M===D)S.at={p:c!=null?(S.toc[c]?S.toc[c][1]:0):p?p.p:0};else{if(c==null){c=p?p.c:0;o=p?p.o:0}c=Math.min(c,S.toc.length-1);S.at={c,p:await T.page(c,o)}}
  await paint();anim(S.bk,[{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
 catch(e){if(S===me)console.error(e);if(S===me){toast('这本书没打开');location.hash='#/b/'+b.id}return}
 S.bar.onchange=async()=>{S.at=await S.M.seek(S.bar.value/1000);await paint()};
 let down=null;S.bk.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,Date.now()];if(pop)hide()});
 el.addEventListener('pointerup',e=>{if(!S||!down)return;const[x,y,t]=down;down=null;const dx=e.clientX-x,dy=e.clientY-y;
  setTimeout(()=>{if(!S)return;const s=S.M===T&&selection();if(s){const q=show('bar','<button data-m="0">划线</button><button data-m="1">想法</button><button data-m="2">复制</button>',s.r.left+s.r.width/2,s.r.top);q.onpointerdown=z=>z.preventDefault();q.onclick=async z=>{const m=z.target.dataset.m;if(m==null)return;hide();if(m==='2'){await navigator.clipboard.writeText(await textOf(s.c,s.s,s.e));toast('复制了')}else mark(s,m==='1')};return}
   if(e.pointerType==='touch'&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4){turn((dx<0?1:-1)*(S.s.v?-1:1));return}
   if(Math.abs(dx)>6||Math.abs(dy)>6||Date.now()-t>500)return;
   const h=e.target.closest?.('mark[data-h]');if(h)return note(h.dataset.h,e.clientX,e.clientY);const n=e.target.closest?.('sup');if(n){const w=n.closest('.win');T.load(+w.dataset.c).then(q=>show('tx',esc(conv(plain((q.ch.n||[])[+n.dataset.n-1]||''))),e.clientX,e.clientY));return}
   if(S.b.lang==='en'&&S.M===T){const z=document.caretRangeFromPoint?document.caretRangeFromPoint(e.clientX,e.clientY):(q=>q&&{startContainer:q.offsetNode,startOffset:q.offset})(document.caretPositionFromPoint?.(e.clientX,e.clientY));if(z&&z.startContainer.nodeType===3&&z.startContainer.parentElement.closest('.win p')){const s=z.startContainer.data,i=z.startOffset;let a=i,b=i;while(a&&/[\w’'-]/.test(s[a-1]))a--;while(b<s.length&&/[\w’'-]/.test(s[b]))b++;const r=document.createRange();r.setStart(z.startContainer,a);r.setEnd(z.startContainer,b);const q=r.getBoundingClientRect();if(b>a&&e.clientX>=q.left-3&&e.clientX<=q.right+3&&e.clientY>=q.top-3&&e.clientY<=q.bottom+3){word(s.slice(a,b).replace(/^[-'’]+|[-'’]+$/g,''),e.clientX,q.top);return}}}
   const r=S.bk.getBoundingClientRect(),right=e.clientX>r.left+r.width/2;turn((right?1:-1)*(S.s.v?-1:1))},10)});
 el.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='back')location.hash='#/b/'+b.id;if(a==='set')settings();if(a==='find')search();if(a==='toc'){hide();UI.toc(b,S.M===T?S.at.c:null,i=>go(S.M===D?S.toc[i][1]:i,0))}});
 let wh=0;el.addEventListener('wheel',e=>{if(e.target.closest('.pop'))return;const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(Math.abs(d)<12||Date.now()-wh<420)return;wh=Date.now();turn(d>0?1:-1)},{passive:true})}
function quit(){if(!S)return;clearTimeout(saveT);const s=S;if(s.at&&s.M===D)Store.setPos(s.b.id,{p:s.at.p,c:0,o:0});s.doc&&s.doc.destroy&&s.doc.loadingTask.destroy();S=null;pop=null;Reader.on=0}
addEventListener('keydown',e=>{if(!S||UI.layer.className||/TEXTAREA|INPUT/.test(e.target.tagName)&&e.target.type!=='range')return;const v=S.s&&S.s.v?-1:1;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&S.M===T){e.preventDefault();search();return}if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowRight')turn(v);else if(e.key==='ArrowLeft')turn(-v);else if([' ','PageDown','ArrowDown'].includes(e.key)){e.preventDefault();turn(e.shiftKey?-1:1)}else if(['PageUp','ArrowUp'].includes(e.key)){e.preventDefault();turn(-1)}else if(e.key==='Escape'){pop?hide():location.hash='#/b/'+S.b.id}});
let rz;addEventListener('resize',()=>{if(!S||!S.at)return;clearTimeout(rz);rz=setTimeout(relay,180)});
window.Reader={on:0,open,quit,_s:()=>S,turn};
})();
