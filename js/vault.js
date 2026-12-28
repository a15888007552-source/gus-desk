// 加密的诗集：网站上只有密文，输一次密码，解开后存进这台浏览器
(()=>{
const {L,I}=Store,U='poem/vault/',b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));let head=null,B=null;
const aad=h=>new TextEncoder().encode(h.id);
async function unseal(h,pass,blob){const S=crypto.subtle,k0=await S.importKey('raw',new TextEncoder().encode(pass.normalize('NFKC')),'PBKDF2',false,['deriveKey']),
 kek=await S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(h.salt),iterations:h.it},k0,{name:'AES-GCM',length:256},false,['decrypt']);
 const raw=await S.decrypt({name:'AES-GCM',iv:b64(h.kiv),additionalData:aad(h)},kek,b64(h.key)),dek=await S.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 return async()=>{const z=await S.decrypt({name:'AES-GCM',iv:b64(h.iv),additionalData:aad(h)},dek,await blob());return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}}
async function put(list){const own=L.get('own',{});for(const x of list){await I.put('book',x.id,x.r);await I.del('blob',x.id);own[x.id]=x.m}L.set('own',own)}
/* 角上的小圆飞到中间长成一轮月亮；每个字是一根花丝；输错花丝散落，输对月亮涨满，再收成书的圆 */
const EZ='cubic-bezier(.3,.05,.1,1)',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ms=x=>calm?1:x,wait=x=>new Promise(r=>setTimeout(r,ms(x)));
const move=(el,k,o)=>{const a=el.animate(k,{fill:'both',easing:EZ,...o,duration:ms(o.duration),delay:ms(o.delay||0)});setTimeout(()=>{try{a.finish()}catch{}},ms((o.duration||0)+(o.delay||0))+200);return a.finished.catch(()=>{})};
let up=false;
async function ask(){if(up)return;up=true;const v=document.createElement('div');v.id='vault';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');
 v.innerHTML='<i class="veil"></i><div class="fx"><div class="fy"><div class="st"></div><form><i class="mo"></i><i class="eye"></i><input type="password" autocomplete="current-password" aria-label="密码" enterkeyhint="go"></form></div></div>';document.body.append(v);
 const q=x=>v.querySelector(x),fx=q('.fx'),fy=q('.fy'),st=q('.st'),f=q('form'),inp=q('input'),b=B.getBoundingClientRect(),R=f.offsetWidth/2,dx=b.left+b.width/2-innerWidth/2,dy=b.top+b.height/2-innerHeight/2,k=10/R;let busy=true,done=false;
 B.style.visibility='hidden';document.body.classList.add('sealing');
 // 横竖两个方向快慢不同，走出来是一道弧
 const fly=(back,t)=>Promise.all([move(fx,[{transform:`translateX(${dx}px)`},{transform:'none'}],{duration:t,easing:'cubic-bezier(.5,0,.15,1)',direction:back?'reverse':'normal'}),move(fy,[{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:t,easing:'cubic-bezier(.15,.6,.2,1)',direction:back?'reverse':'normal'}),move(f,[{transform:`scale(${k})`},{transform:'none'}],{duration:t,easing:'cubic-bezier(.6,0,.1,1)',direction:back?'reverse':'normal'}),move(q('.veil'),[{opacity:0},{opacity:1}],{duration:t*.8,direction:back?'reverse':'normal'})]);
 // 花丝从顶上往两边排，字多了就围成一圈
 const set=n=>{while(st.children.length<n){const e=document.createElement('u');e.innerHTML='<b></b>';e.style.rotate=st.lastChild?st.lastChild.style.rotate:'0deg';st.append(e);e.offsetWidth;e.classList.add('on')}
  [...st.children].slice(n).forEach(e=>{e.classList.remove('on');e.classList.add('off');setTimeout(()=>e.remove(),ms(260))});const a=[...st.children].slice(0,n),g=Math.min(13,360/Math.max(n,1));a.forEach((e,i)=>e.style.rotate=(i-(n-1)/2)*g+'deg')};
 const size=()=>[...inp.value].length;inp.oninput=()=>{if(!busy)set(size())};
 const shut=async()=>{if(busy)return;busy=true;inp.blur();set(0);document.body.classList.remove('sealing');await fly(true,620);v.remove();B.style.visibility='';up=false;B.focus({preventScroll:true})};
 v.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();shut()}else if(e.key==='Tab')e.preventDefault()};v.onpointerdown=e=>{if(!e.target.closest('form')){e.preventDefault();shut()}};
 f.onsubmit=async e=>{e.preventDefault();if(busy||!inp.value)return;busy=true;v.classList.add('on');
  const spin=st.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:ms(5200),iterations:1/0,easing:'linear'}),t0=performance.now();let open=null,a=null,net=false;
  try{open=await unseal(head,inp.value,async()=>{const r=await fetch(U+head.id+'.bin');if(!r.ok)throw Error(r.status);return r.arrayBuffer()})}catch{}
  if(open)try{a=await open();await put(a)}catch(x){console.warn(x);net=true;a=null}
  await wait(Math.max(0,900-(performance.now()-t0)));v.classList.remove('on');
  if(!a){// 花丝散落
   await Promise.all([...st.children].map((u,i)=>{const z=u.getBoundingClientRect(),n=u.firstChild,w=(z.left+z.width/2-innerWidth/2)/R,r=(parseFloat(u.style.rotate)||0)+(parseFloat(getComputedStyle(st).rotate)||0),h=-r*Math.PI/180,x=w*46,y=130+(i*37%50);return move(n,[{transform:'none',opacity:1},{transform:`translate(${(x*Math.cos(h)-y*Math.sin(h)).toFixed(1)}px,${(x*Math.sin(h)+y*Math.cos(h)).toFixed(1)}px) rotate(${w*70}deg)`,opacity:0}],{duration:760,delay:i*37%130,easing:'cubic-bezier(.4,0,.8,.6)'})}).concat(move(f,[{transform:'none'},{transform:'scale(.955)',offset:.3},{transform:'none'}],{duration:640,easing:'ease-in-out'})));
   spin.cancel();st.innerHTML='';inp.value='';busy=false;inp.focus({preventScroll:true});if(net)toast('没取下来，再试一次');return}
  inp.blur();L.set('vault',head.id);[...st.children].forEach((u,i)=>move(u.firstChild,[{transform:'none',opacity:1},{transform:'translateY(-34px) scaleY(1.9)',opacity:0}],{duration:700,delay:i*16,easing:'cubic-bezier(.2,.7,.2,1)'}));
  const y=q('.eye'),o=getComputedStyle(y).opacity;y.style.animation='none';move(y,[{opacity:o,transform:'none'},{opacity:0,transform:'scale(.2)'}],{duration:420});
  await move(q('.mo'),[{opacity:1,transform:'none'},{opacity:0,transform:'rotate(70deg)'}],{duration:620});
  const far=Math.hypot(innerWidth,innerHeight)/2/R*1.03;await move(f,[{transform:'none'},{transform:`scale(${far})`}],{duration:760,easing:'cubic-bezier(.6,0,.25,1)'});
  const go='#/b/'+a[0].id;if(location.hash===go)route();else location.hash=go;B.remove();document.body.classList.remove('sealing');await wait(650);q('.veil').remove();
  const c=document.querySelector('.see')?.getBoundingClientRect(),s1=c?c.width/2/R:.8;await move(f,[{transform:`scale(${far})`},{transform:`scale(${s1})`}],{duration:900,easing:'cubic-bezier(.5,0,.1,1)'});await move(v,[{opacity:1},{opacity:0}],{duration:420,easing:'ease'});v.remove();up=false};
 inp.focus({preventScroll:true});await fly(false,880);busy=false;set(size())}
window.Vault={unseal};
fetch(U+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(h=>{if(!h||L.get('vault')===h.id||!window.crypto?.subtle||!window.DecompressionStream)return;head=h;
 B=document.createElement('button');B.id='seal';B.setAttribute('aria-label','打开加密的诗集');B.innerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="3.4"/></svg>';B.onclick=ask;document.body.append(B)}).catch(()=>{});
})();
