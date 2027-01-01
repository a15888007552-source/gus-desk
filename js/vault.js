// 加密的诗集：网站上只有密文，输一次密码，解开后存进这台浏览器
(()=>{
const {L,I}=Store,U='poem/vault/',b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));let head=null,B=null;
const aad=h=>new TextEncoder().encode(h.id);
async function unseal(h,pass,blob){const S=crypto.subtle,k0=await S.importKey('raw',new TextEncoder().encode(pass.normalize('NFKC')),'PBKDF2',false,['deriveKey']),
 kek=await S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(h.salt),iterations:h.it},k0,{name:'AES-GCM',length:256},false,['decrypt']);
 const raw=await S.decrypt({name:'AES-GCM',iv:b64(h.kiv),additionalData:aad(h)},kek,b64(h.key)),dek=await S.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 return async()=>{const z=await S.decrypt({name:'AES-GCM',iv:b64(h.iv),additionalData:aad(h)},dek,await blob());return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}}
async function put(list){const own=L.get('own',{});for(const x of list){await I.put('book',x.id,x.r);await I.del('blob',x.id);own[x.id]=x.m}L.set('own',own)}
/* 圆里打开一片夜海；敲一个字亮一分；输错云过来遮住，输对月光铺满，再收成书的圆 */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=x=>new Promise(r=>setTimeout(r,calm?1:x));
let up=false;
async function ask(id){if(up)return;up=true;const v=document.createElement('div'),s=getComputedStyle(document.documentElement),sea=Sea(v,s.getPropertyValue('--f').trim(),s.getPropertyValue('--t').trim());v.id='vault';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','密码');v.style.color=sea.light;
 v.insertAdjacentHTML('beforeend',`<i class="lit" style="background:${sea.light}"></i><form><input type="password" autocomplete="current-password" aria-label="密码" enterkeyhint="go"></form><button type="button" class="home" aria-label="回书桌">${DeskSwitch.svg(DeskSwitch.BOOK)}</button>`);
 const q=x=>v.querySelector(x),inp=q('input'),foc=()=>inp.focus({preventScroll:true}),size=()=>[...inp.value].length,far=()=>Math.hypot(innerWidth,innerHeight)/2+60;let busy=false,hold=false;
 // 圆从书的圆（或角上的小圆）长出来，也收回那里
 const hole=()=>{const e=(id?document.querySelector('.disc'):B)?.getBoundingClientRect();return e&&e.width?[e.width/2,e.left+e.width/2,e.top+e.height/2]:[0,innerWidth/2,innerHeight/2]},C=(r,x,y)=>`circle(${r}px at ${x}px ${y}px)`,big=([,x,y])=>C(far()+Math.hypot(x-innerWidth/2,y-innerHeight/2),x,y);
 const move=(a,b,o)=>anim(v,[a,b],{fill:'both',...o});
 const o0=hole();v.style.clipPath=C(o0[0],o0[1],o0[2]);document.body.append(v);document.body.classList.add('sealing');const rest=[document.querySelector('#top'),document.querySelector('#view'),B].filter(Boolean);rest.forEach(e=>e.inert=true);foc();
 const over=()=>{sea.end();v.remove();document.body.classList.remove('sealing');rest.forEach(e=>e.inert=false);up=false};
 const shut=async()=>{if(busy)return;busy=true;inp.blur();inp.value='';const h=hole();document.body.classList.remove('sealing');await move({clipPath:big(h)},{clipPath:C(h[0],h[1],h[2])},{duration:760,easing:'cubic-bezier(.5,0,.1,1)'});await move({opacity:1},{opacity:0},{duration:260});over();(id?document.querySelector(`.bk[data-id="${CSS.escape(id)}"]`):B)?.focus({preventScroll:true})};
 inp.oninput=()=>{if(!hold)sea.set(size())};q('.home').onclick=shut;
 v.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();shut()}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===inp?q('.home'):inp).focus()}};v.onpointerdown=e=>{if(!e.target.closest('.home')){e.preventDefault();foc()}};
 q('form').onsubmit=async e=>{e.preventDefault();if(busy||hold||!inp.value)return;busy=true;inp.readOnly=true;
  // 解开要等一会儿：光一道一道往天边走
  let on=true;(async()=>{while(on){sea.sweep();await wait(1250)}})();const t0=performance.now();let open=null,a=null,net=false;
  try{open=await unseal(head,inp.value,async()=>{const r=await fetch(U+head.id+'.bin');if(!r.ok)throw Error(r.status);return r.arrayBuffer()})}catch{}
  if(open)try{a=await open();await put(a)}catch(x){console.warn(x);net=true;a=null}
  await wait(Math.max(0,900-(performance.now()-t0)));on=false;inp.readOnly=false;
  if(!a){// 没取下来就留着字，回车再试；输错了云遮过来，云还没散时敲的字也算
   if(net){busy=false;foc();toast('没取下来，再试一次');return}
   hold=true;busy=false;inp.value='';foc();await sea.cloud();hold=false;if(up&&!busy)sea.set(size());return}
  inp.blur();inp.value='';L.set('vault',head.id);navigator.storage?.persist?.().catch(()=>{});q('.home').classList.add('off');await sea.flood();q('.lit').style.opacity=1;
  const to=id&&a.some(x=>x.id===id)?id:a[0].id,h0='#/b/'+to;B?.remove();B=null;if(location.hash===h0)await route();else location.hash=h0;
  for(let i=0;i<30&&!document.querySelector('.see.on');i++)await new Promise(r=>setTimeout(r,40));
  const g=document.querySelector('.see')?.getBoundingClientRect(),h=g&&g.width?[g.width/2,g.left+g.width/2,g.top+g.height/2]:hole();await move({clipPath:big(h)},{clipPath:C(h[0],h[1],h[2])},{duration:900,easing:'cubic-bezier(.5,0,.1,1)'});await move({opacity:1},{opacity:0},{duration:420,easing:'ease'});over();if(id)UI.enter(to)};
 move({clipPath:C(o0[0],o0[1],o0[2])},{clipPath:big(o0)},{duration:1100,easing:'cubic-bezier(.6,0,.2,1)'});await sea.ready}
window.Vault={unseal,ask,load:()=>Sea.load()};
// 还没解开的诗集：书名照样坐在各自的情绪里，点进去先到海边
const can=window.crypto?.subtle&&window.DecompressionStream,shutd=h=>can&&h?.books&&L.get('vault')!==h.id,books=Store.books;
Store.books=function(){const a=books.call(this);if(!shutd(head))return a;const mood=L.get('mood',{}),bare=s=>s.replace(/[\s，,、·.]/g,'');for(const b of head.books)if(!a.some(x=>x.id===b.id||x.v&&bare(x.t)===bare(b.t)))a.push({...b,e:mood[b.id]||b.e,c:'',n:1,v:1,own:1,lock:1});return a};
head=L.get('vaulth',null);
fetch(U+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(h=>{if(!h)return;const was=head?.id;head=h;L.set('vaulth',h.books?h:null);
 if(was!==h.id&&(shutd(h)||was)&&document.querySelector('.o')&&!up)UI.again();
 if(!can||h.books||L.get('vault')===h.id)return;
 B=document.createElement('button');B.id='seal';B.setAttribute('aria-label','打开加密的诗集');B.innerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="3.4"/></svg>';B.onclick=()=>ask();document.body.append(B)}).catch(()=>{});
})();
