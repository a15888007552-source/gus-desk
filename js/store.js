// 全部存在这台浏览器里；键一律 gusdesk: 开头，不碰论文工作台的任何数据
(()=>{
const P='gusdesk:';
const L={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){toast('浏览器存不下了')}}};
let dbp;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('gusdesk',1);r.onupgradeneeded=()=>{r.result.createObjectStore('book');r.result.createObjectStore('blob')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(s,m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
const I={get:(s,k)=>tx(s,'readonly',o=>o.get(k)),put:(s,k,v)=>tx(s,'readwrite',o=>o.put(v,k)),del:(s,k)=>tx(s,'readwrite',o=>o.delete(k))};
// 繁→简：一字对一字，长度不变，划线位置才不会乱
let sm;
const simp=s=>{if(!sm){sm=new Map();const[a,b]=T2S,x=[...a],y=[...b];x.forEach((c,i)=>sm.set(c,y[i]))}
 return s.replace(/[\u3400-\u9fff]|[\ud840-\ud888][\udc00-\udfff]/g,c=>sm.get(c)||c)
 .replace(/著/g,(c,i,t)=>/[名显昭卓土编专原论所撰译巨遗拙]/.test(t[i-1]||'')||/[作者述书名称录论]/.test(t[i+1]||'')?c:'着')
 .replace(/干(?=[坤隆象元卦符清])/g,'乾').replace(/彷(?=佛|彿)/g,'仿').replace(/沈(?=[吟思重默沦醉沉痛溺没香静着闷])/g,'沉').replace(/甦/g,'苏')};
const jsonCache=new Map(),siteMem=new Map();
const json=u=>{if(!jsonCache.has(u))jsonCache.set(u,fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()}).catch(e=>{jsonCache.delete(u);throw e}));return jsonCache.get(u)};
const siteRev=id=>(globalThis.BOOKREV?.[id]||0)+':f2';
async function siteBook(b,tick){
 const k='site:'+b.id,rev=siteRev(b.id);
 if(siteMem.has(k)){const m=siteMem.get(k);if(m.rev===rev)return m}
 const hit=await I.get('book',k).catch(()=>null);
 if(hit&&hit.rev===rev&&hit.toc?.length&&hit.ch?.length){siteMem.set(k,hit);return hit}
 const ed=5+(globalThis.BOOKREV?.[b.id]||0)/100;
 const res=await fetch(`folio/books/${b.id}.epub?v=${ed}`);
 if(!res.ok)throw Error('epub '+res.status);
 let blob;
 const len=+res.headers.get('content-length')||0;
 if(res.body&&len&&tick){
  const rd=res.body.getReader(),parts=[];let got=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;tick(Math.min(.68,got/len*.68))}
  blob=new Blob(parts,{type:'application/epub+zip'});
 }else{blob=await res.blob();tick&&tick(.68)}
 const r=await Import._epub(blob,v=>tick&&tick(.68+v*.32),b.t);
 const toc=r.ch.map((c,i)=>[c.t,0,i,c.p.reduce((s,p)=>s+p[1].replace(/\x03\d+\x04|[\x01\x02\n]/g,'').length,0),...(c.g?[c.g]:[])]);
 const data={rev,toc,ch:r.ch};
 siteMem.set(k,data);
 I.put('book',k,data).catch(()=>{});
 return data;
}
window.Store={L,I,json,simp,
 t2s:()=>window.T2S?Promise.resolve():(Store._t||(Store._t=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/t2s.js?2';s.onload=ok;s.onerror=no;document.head.append(s)}))),
 // 书目 = 站内的书 + 自己放进来的书；自己的译本优先
 books(){const own=L.get('own',{}),orig=L.get('orig',{}),mood=L.get('mood',{});const a=BOOKS.map(b=>own[b.id]?(b.n&&orig[b.id]?{...b,two:1}:{...b,...own[b.id],id:b.id,own:1,two:b.n>0}):b);
  // 诗集点进去是诗；解开过加密诗集的，同一本只留自己那本，坐在原来的位置上
  const bare=s=>s.replace(/[\s，,、·.]/g,''),tw={};let ch=0;for(const k in own){const o=own[k];if(!o.v||BOOKS.some(b=>b.id===k))continue;const p=Object.keys(POEMS).find(i=>!own[i]&&bare(POEMS[i].t).includes(bare(o.t||'?')));if(p){tw[p]=k;if(!o.pe){o.e=POEMS[p].e;o.pe=1;ch=1}}}if(ch)L.set('own',own);
  const z=a.filter(b=>!tw[b.id]).map(b=>POEMS[b.id]&&!b.own?{...b,v:1}:b);for(const k in own)if(!BOOKS.some(b=>b.id===k))z.push({...own[k],id:k,own:1,was:Object.keys(tw).find(i=>tw[i]===k)});
  return z.map(b=>({...b,e:mood[b.id]||mood[b.was]||b.e}))},
 book(id){const a=this.books();return a.find(b=>b.id===id)||a.find(b=>b.was&&b.was===id)},
 async toc(b,tick){if(b.lang==='zh'&&!b.own)await Store.t2s();if(b.own)return(await I.get('book',b.id)).toc;return(await siteBook(b,tick)).toc},
 async chapter(b,toc,i){if(b.own){const x=await I.get('book',b.id);return x.ch[i]}return(await siteBook(b)).ch[i]},
 show(b,t){return b.lang==='zh'&&!b.own&&!L.get('read',{}).trad&&window.T2S?simp(t):t},
 pos:id=>L.get('pos',{})[id],
 setPos(id,p){const a=L.get('pos',{});a[id]={...p,at:Date.now()};L.set('pos',a)},
 notes:()=>L.get('notes',[]),setNotes:n=>L.set('notes',n)};
// 页面在后台时动画会停住；到点一律收尾，别卡在半路
window.anim=(el,k,o)=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)o={...o,duration:1,delay:0};const a=el.animate(k,o);const e=()=>{try{a.finish()}catch{}};setTimeout(e,(o.duration||0)+(o.delay||0)+160);return a.finished.catch(()=>{})};
window.toast=(s)=>{let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=s;t.classList.add('on');clearTimeout(t._);t._=setTimeout(()=>t.classList.remove('on'),2600)};
})();
