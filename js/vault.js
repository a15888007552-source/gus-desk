// 加密的诗集：网站上只有密文，输一次密码，解开后存进这台浏览器
(()=>{
const {L,I}=Store,U='poem/vault/',b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));let head=null;
const aad=h=>new TextEncoder().encode(h.id);
async function unseal(h,pass,blob){const S=crypto.subtle,k0=await S.importKey('raw',new TextEncoder().encode(pass.normalize('NFKC')),'PBKDF2',false,['deriveKey']),
 kek=await S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(h.salt),iterations:h.it},k0,{name:'AES-GCM',length:256},false,['decrypt']);
 const raw=await S.decrypt({name:'AES-GCM',iv:b64(h.kiv),additionalData:aad(h)},kek,b64(h.key)),dek=await S.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 return async()=>{const z=await S.decrypt({name:'AES-GCM',iv:b64(h.iv),additionalData:aad(h)},dek,await blob());return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}}
async function put(list){const own=L.get('own',{});for(const x of list){await I.put('book',x.id,x.r);await I.del('blob',x.id);own[x.id]=x.m}L.set('own',own)}
/* 点了哪本，那本的月亮就涨到诗集里的大小，书名散开，密码排在它上沿；输对了，同一个月亮接着打开书 */
let up=null;const at=x=>document.querySelector(x),wait=x=>new Promise(r=>setTimeout(r,x));
async function ask(id){if(up)return;const f=up=document.createElement('form');
 for(let i=0;i<25&&!at('.see.on .vs');i++)await wait(40);const o=at('.o'),bk=Store.book(id);if(!at('.see.on .vs')||!bk){up=null;return}
 const rest=[at('#top'),at('#view')],wide=()=>innerWidth>760&&innerWidth>innerHeight*.9,rad=()=>wide()?Math.min(innerHeight*.235,innerWidth*.17):Math.min(innerWidth*.27,innerHeight*.2);let busy=false,txt='';
 f.id='pw';f.style.color=MOOD[bk.e].t;const A=Arc(f,{ghost:'有一句话能点得着火',edit:n=>{say('');turn(n)}}),inp=A.inp;
 f.insertAdjacentHTML('beforeend','<button type="button" aria-label="返回"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17.5"/></svg></button>');const home=f.querySelector('button');
 const turn=n=>o.style.setProperty('--rot',-150+Math.min(50,n*4)+'deg'),say=s=>{txt=s;const b=at('.see .vs b');if(b&&b.textContent!==(s||bk.t)){b.textContent=s||bk.t}};
 // 圆先放大，停下来再换成真尺寸，字才不糊
 const fit=()=>{const e=at('.see');if(!e||up!==f)return;e.style.transition='none';e.style.transform='';e.style.setProperty('--D',rad()*2+'px');A.size(rad());say(txt)};
 const re=()=>{fit();setTimeout(fit,240)};
 const shut=()=>{if(up!==f)return;up=null;A.end();o.classList.remove('ask');o.style.removeProperty('--rot');const e=at('.see');if(e){const k=e.offsetWidth;e.style.removeProperty('--D');e.style.transition='';e.style.transform='';at('.see .ecl')?.remove();const b=e.querySelector('.vs b');if(b)b.textContent=bk.t;e.animate([{transform:`scale(${k/e.offsetWidth})`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.5,0,.15,1)'})}rest.forEach(x=>x&&(x.inert=false));f.remove();removeEventListener('hashchange',shut);removeEventListener('resize',re);removeEventListener('pageshow',hop)};
 const hop=x=>{if(x.persisted)shut()};
 document.body.style.setProperty('--v',MOOD[bk.e].f);o.classList.add('ask');turn(0);rest.forEach(x=>x&&(x.inert=true));document.body.append(f);A.size(rad());A.focus();
 const e0=at('.see');e0.style.transition='transform .64s cubic-bezier(.5,0,.15,1),opacity .35s';e0.style.transform=`scale(${rad()*2/e0.offsetWidth})`;setTimeout(fit,680);
 addEventListener('hashchange',shut);addEventListener('resize',re);addEventListener('pageshow',hop);home.onclick=()=>{if(!busy)shut()};
 f.onkeyup=x=>x.stopPropagation();f.onkeydown=x=>{x.stopPropagation();if(x.key==='Escape'){x.preventDefault();if(!busy)shut()}else if(x.key==='Tab'){x.preventDefault();(document.activeElement===inp?home:inp).focus()}};
 f.onsubmit=async x=>{x.preventDefault();if(busy||!inp.value)return;busy=true;inp.readOnly=true;A.draw();say('');at('.see').insertAdjacentHTML('beforeend',`<i class="ecl" style="background:${MOOD[bk.e].f}"></i>`);const ecl=at('.see .ecl');
  let open=null,a=null,net=false;const t0=performance.now();
  try{open=await unseal(head,inp.value,async()=>{const r=await fetch(U+head.id+'.bin');if(!r.ok)throw Error(r.status);return r.arrayBuffer()})}catch{}
  if(open)try{a=await open();await put(a)}catch(y){console.warn(y);net=true;a=null}
  await wait(Math.max(0,500-(performance.now()-t0)));
  if(!a){ecl?.animate([{},{opacity:0}],{duration:260,fill:'forwards'}).finished.then(()=>ecl.remove());inp.readOnly=false;busy=false;say(net?'没取下来，再试一次':'不是这一句');A.wrong(txt,!net);return}
  L.set('vault',head.id);navigator.storage?.persist?.().catch(()=>{});
  const to=a.some(y=>y.id===id)?id:a[0].id;if(to!==id||!wide()){inp.value='';shut();if(to!==id){location.hash='#/b/'+to;await wait(60)}UI.enter(to);return}
  A.burst();o.classList.add('v','dive');try{sessionStorage.setItem('gusdesk:via',id)}catch{}setTimeout(()=>{inp.value='';location.href='poem/?b='+id},560)}}
window.Vault={unseal,ask,load(){}};
// 还没解开的诗集：书名照样坐在各自的情绪里，点进去先说那一句
const can=window.crypto?.subtle&&window.DecompressionStream,shutd=h=>can&&h?.books&&L.get('vault')!==h.id,books=Store.books;
Store.books=function(){const a=books.call(this);if(!shutd(head))return a;const mood=L.get('mood',{}),bare=s=>s.replace(/[\s，,、·.]/g,'');for(const b of head.books)if(!a.some(x=>x.id===b.id||x.v&&bare(x.t)===bare(b.t)))a.push({...b,e:mood[b.id]||b.e,c:'',n:1,v:1,own:1,lock:1});return a};
head=L.get('vaulth',null);
fetch(U+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(h=>{if(!h)return;const was=head?.id;head=h;L.set('vaulth',h.books?h:null);
 if(was!==h.id&&(shutd(h)||was)&&document.querySelector('.o')&&!up)UI.again();}).catch(()=>{});
})();
