(()=>{
const {L,I}=Store;let lib;
const pdf=()=>lib||(lib=import(new URL('vendor/pdf/pdf.min.mjs',document.baseURI).href).then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf/pdf.worker.min.mjs',document.baseURI).href;return m}));
const u=p=>new URL('vendor/pdf/'+p,document.baseURI).href;
const doc=async f=>(await pdf()).getDocument({data:new Uint8Array(await f.arrayBuffer()),cMapUrl:u('cmaps/'),cMapPacked:true,standardFontDataUrl:u('standard_fonts/'),wasmUrl:u('wasm/')}).promise;
const nz=s=>s.normalize('NFKC').replace(/[\s·・.．_《》]/g,'');
const known=name=>{const n=nz(name.replace(/\.\w+$/,''));return BOOKS.slice().sort((a,b)=>b.t.length-a.t.length).find(b=>{const t=nz(b.t);return t.length<2?n.startsWith(t)&&!/[\u4e00-\u9fff]/.test(n[t.length]||''):n.includes(t)||(b.id==='alice'&&n.includes('爱丽丝'))||(b.id==='sherlock'&&n.includes('福尔摩斯'))||(b.o&&b.o.length>6&&n.toLowerCase().includes(nz(b.o).toLowerCase()))})};
const CH=/^\s*(第[一二三四五六七八九十百零〇两0-9]{1,5}[章节部卷回篇幕]|(chapter|part|book)\s+[\divxlc]+\b|序[言曲章]?$|楔子|引子|尾声|后记|前言|译后记|译本序|附录)/i;
const COMMON=new Set('的一是了我不在人有他这她来上们到说个你就地出也得那要下看时过去着没好自里后小么心可以会都和还天之然能');
/* 有的 PDF 用偏旁部首的码位冒充汉字，换回来 */
const RAD=Object.fromEntries([...'⺟母⺠民⻁虎⻄西⻅见⻆角⻉贝⻋车⻑長⻒長⻓长⻔门⻘青⻙韦⻚页⻛风⻜飞⻝食⻣骨⻤鬼⻥鱼⻦鸟⻧卤⻨麦⻩黄⻪黾⻬齐⻮齿⻰龙⻳龟⼾户'].reduce((a,c,i,l)=>(i%2||a.push([c,l[i+1]]),a),[]));
const fixr=s=>s.replace(/[\u2e80-\u2fdf]/g,c=>RAD[c]||c.normalize('NFKC')),sq=s=>fixr(s).replace(/([\u3000-\u9fff])\s+(?=[\u3000-\u9fff])/g,(m,a)=>a).trim();
const sleep=()=>new Promise(r=>setTimeout(r));
async function fromPdf(f,tick,name){const own=nz(name||'');const d=await doc(f),N=d.numPages;
 const outline=[];try{const walk=async(a,g)=>{for(const x of a||[]){let p=null;try{const t=typeof x.dest==='string'?await d.getDestination(x.dest):x.dest;if(t)p=typeof t[0]==='number'?t[0]:await d.getPageIndex(t[0])}catch{}if(p!=null)outline.push([sq(x.title.replace(/\s+/g,' ')),p,g]);if(x.items&&x.items.length&&outline.length<900)await walk(x.items,sq(x.title))}};await walk(await d.getOutline())}catch{}
 let sam='';for(let i=0;i<14;i++){const p=Math.min(N,Math.max(1,Math.round((i+.5)*N/14))),t=await(await d.getPage(p)).getTextContent();sam+=t.items.map(x=>x.str).join('')}sam=fixr(sam);
 const cj=(sam.match(/[\u3400-\u9fff]/g)||[]),common=cj.filter(c=>COMMON.has(c)).length/(cj.length||1),bad=(sam.match(/[\ue000-\uf8ff\ufffd\u0f00-\u109f\u1200-\u2fff\ua000-\uabff]/g)||[]).length/(sam.length||1);
 const scan=sam.length/14<60||bad>.04||(cj.length>300&&common<.13)||(cj.length<=300&&!/\b(the|and|of)\b/i.test(sam));
 if(scan){const r={mode:'pages',pages:N,toc:outline.map(x=>[x[0],x[1]])};await d.loadingTask.destroy();return r}
 const zh=cj.length>sam.length*.25,pages=[],hd=new Map();
 for(let i=1;i<=N;i++){const pg=await d.getPage(i),vh=pg.view[3]-pg.view[1],t=await pg.getTextContent(),ls=[];
  for(const x of t.items){if(!x.str)continue;const h=Math.hypot(x.transform[2],x.transform[3])||x.height||10,X=x.transform[4],Y=x.transform[5];let l=ls[ls.length-1];
   if(l&&Math.abs(l.y-Y)<Math.max(3,Math.min(l.h,h)*.55)&&X>=l.x-2){if(!zh&&X-l.r>h*.16&&!/\s$/.test(l.t)&&!/^\s/.test(x.str))l.t+=' ';l.t+=x.str;l.r=Math.max(l.r,X+x.width);if(x.str.trim())l.h=Math.max(l.h,h)}
   else if(x.str.trim())ls.push({x:X,y:Y,r:X+x.width,h,t:x.str})}
  const L2=ls.map(l=>({...l,t:fixr(l.t).replace(/\s+/g,' ').trim(),v:(l.y-pg.view[1])/vh})).filter(l=>l.t);
  L2.forEach(l=>{if(l.v>.9||l.v<.1){const k=l.t.replace(/\d+/g,'');hd.set(k,(hd.get(k)||0)+1)}});pages.push(L2);pg.cleanup();if(i%12===0){tick(i/N*.9);await sleep()}}
 const hs=pages.flat().map(l=>Math.round(l.h*2)/2),mode=a=>{const m=new Map();a.forEach(x=>m.set(x,(m.get(x)||0)+1));return[...m].sort((p,q)=>q[1]-p[1])[0]?.[0]||0},H=mode(hs);
 const starts=new Map();if(outline.length>2)outline.forEach(x=>{starts.has(x[1])||starts.set(x[1],[]);starts.get(x[1]).push(x)});
 const ch=[];let cur=null,pr=null,buf='';const flush=()=>{const s=buf.trim();buf='';if(s&&cur)cur.p.push([0,s])},begin=(t,g)=>{flush();if(cur&&!cur.p.length&&cur.t){g=g||cur.t;ch.pop()}cur={t,p:[]};if(g&&g!==t)cur.g=g;ch.push(cur);pr=null};
 begin('');
 for(let i=0;i<pages.length;i++){let ls=pages[i].filter(l=>!((l.v>.9||l.v<.1)&&(/^[\s\d\-–—·.\/]+$/.test(l.t)||(hd.get(l.t.replace(/\d+/g,''))||0)>Math.max(4,N*.03))));if(!ls.length)continue;
  const want=(starts.get(i)||[]).slice(),x0=mode(ls.map(l=>Math.round(l.x))),x1=Math.max(...ls.map(l=>l.r));let j=0;
  if(want.length){const z=want.map(w=>({w,k:nz(w[0])}));for(;j<ls.length&&z.length;){const k=nz(ls[j].t),two=k+nz(ls[j+1]?.t||''),m=z[0].k;if(k&&(m===k||m.startsWith(k)&&two===m||k===m)){flush();begin(z[0].w[0],z[0].w[2]);j+=(two===m&&k!==m)?2:1;z.shift();continue}if(z.length&&j===0&&!ls.some(l=>{const q=nz(l.t);return q.length>1&&m.startsWith(q)})){begin(z[0].w[0],z[0].w[2]);z.shift();continue}put(ls[j]);j++}z.forEach(q=>begin(q.w[0],q.w[2]))}
  for(;j<ls.length;j++){const l=ls[j];if(outline.length<=2&&l.t.length<34){let t=l.t;if(own&&nz(t).startsWith(own)&&nz(t)!==own)t=t.slice([...t].findIndex((c,i)=>nz(t.slice(0,i+1))===own)+1).trim();if(CH.test(t)){t=sq(t).replace(/[(（]\d+[)）]$/,'');if(cur.t!==t)begin(t);continue}}put(l)}
  function put(l){const big=l.h>H*1.22&&l.t.length<40;if(big){flush();cur.p.push([2,l.t]);pr=null;return}
   const ind=l.x-x0>l.h*.9&&l.x-x0<l.h*6,sh=pr&&pr.r<pr.x1-pr.h*2.2,gap=pr&&pr.i===i&&pr.y-l.y>pr.h*3;if(!pr||ind||gap||(sh&&/[。！？”』」.!?"…：:）)]$/.test(pr.t)))flush();
   if(buf){if(!zh||/[A-Za-z,;]$/.test(buf)&&/^[A-Za-z]/.test(l.t))buf=/[a-z]-$/.test(buf)?buf.slice(0,-1):buf+' '}buf+=zh?l.t.replace(/([\u3000-\u9fff\uff00-\uffef])\s+(?=[\u3000-\u9fff\uff00-\uffef])/g,'$1'):l.t;pr={...l,x1,i}}}
 flush();await d.loadingTask.destroy();return{ch:tidy(ch),lang:zh?'zh':'en'}}
function tidy(ch){let a=ch.filter(c=>c.p.length&&(c.t||c.p.reduce((s,p)=>s+p[1].length,0)>60));if(a.length===1&&!a[0].t)a[0].t='正文';const o=[];for(const c of a){if(!c.t)c.t='卷首';let n=0,cur=null,k=0;const L=c.p.reduce((s,p)=>s+p[1].length,0),mx=30000;if(L<mx*1.3){o.push(c);continue}for(const p of c.p){if(!cur||n>mx){cur={...c,t:c.t+(++k>1?` · ${k}`:''),p:[]};o.push(cur);n=0}cur.p.push(p);n+=p[1].length}}return o}
/* EPUB：自带解压 */
async function unzip(buf){const v=new DataView(buf),n=buf.byteLength,o={};let e=n-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');let p=v.getUint32(e+16,true);const c=v.getUint16(e+10,true);
 for(let i=0;i<c;i++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),h=v.getUint32(p+42,true),name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl));o[name]=async()=>{const s=h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),d=new Uint8Array(buf,s,cs);return m?new TextDecoder().decode(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):new TextDecoder().decode(d)};p+=46+nl+xl+cl}return o}
async function fromEpub(f,tick){const z=await unzip(await f.arrayBuffer()),X=(s,t='application/xml')=>new DOMParser().parseFromString(s,t);if(z['META-INF/encryption.xml']&&/EncryptedData[\s\S]*xhtml/.test(await z['META-INF/encryption.xml']()))throw Error('加了锁的 EPUB 打不开');
 const op=X(await z['META-INF/container.xml']()).querySelector('rootfile').getAttribute('full-path'),dir=op.includes('/')?op.replace(/[^/]+$/,''):'',opf=X(await z[op]()),q=t=>[...opf.getElementsByTagNameNS('*',t)],R=(b,h)=>decodeURIComponent(new URL(h,'http://x/'+b).pathname.slice(1)),it={};q('item').forEach(i=>it[i.id||i.getAttribute('id')]=i);
 const names={};const nav=q('item').find(i=>/nav/.test(i.getAttribute('properties')||'')),ncx=q('item').find(i=>/ncx/.test(i.getAttribute('media-type')));
 if(ncx){const p=R(dir,ncx.getAttribute('href'));if(z[p])[...X(await z[p]()).getElementsByTagNameNS('*','navPoint')].forEach(n=>{const h=R(p,n.getElementsByTagNameNS('*','content')[0].getAttribute('src'));names[h]=names[h]||n.getElementsByTagNameNS('*','text')[0].textContent.trim()})}
 else if(nav){const p=R(dir,nav.getAttribute('href'));X(await z[p](),'text/html').querySelectorAll('nav a[href]').forEach(a=>{const h=R(p,a.getAttribute('href'));names[h]=names[h]||a.textContent.trim()})}
 const ch=[],sp=q('itemref');for(let i=0;i<sp.length;i++){const e=it[sp[i].getAttribute('idref')];if(!e)continue;const h=R(dir,e.getAttribute('href'));if(!z[h])continue;const d=X((await z[h]()).replace(/<(script|style|title)\b[^>]*\/>/g,''),'text/html'),p=[];
  const W=(n,qd)=>{for(const c of n.children){const t=c.tagName;if(/^H[1-6]$/.test(t)){const s=c.textContent.replace(/\s+/g,' ').trim();if(s)p.push([2,s])}else if(t==='P'||(/^(DIV|LI|SECTION|DD|DT|TD)$/.test(t)&&!c.querySelector('p,div,h1,h2,h3,h4,li,section'))){const s=inl(c).replace(/[ \t\r]*\n[ \t]*/g,'\n').trim();if(s.replace(/[\x01\x02]/g,'').trim())p.push([qd?3:s.includes('\n')?1:0,s])}else if(t==='HR')p.push([4,'·　·　·']);else if(!/^(SCRIPT|STYLE|IMG|SVG|NAV)$/i.test(t))W(c,qd||t==='BLOCKQUOTE')}},
  inl=n=>[...n.childNodes].map(c=>c.nodeType===3?c.data.replace(/\s+/g,' '):c.nodeType!==1?'':c.tagName==='BR'?'\n':/^(I|EM)$/.test(c.tagName)?'\x01'+inl(c)+'\x02':/^(SCRIPT|STYLE|RT)$/.test(c.tagName)?'':inl(c)).join('');W(d.body);
  if(!p.length)continue;let t=names[h];if(p[0][0]===2){t=t||p[0][1];if(t===p[0][1])p.shift()}if(!t&&ch.length)ch[ch.length-1].p.push(...p);else ch.push({t:t||'',p});tick((i+1)/sp.length*.95);if(i%8===0)await sleep()}
 const T=ch.map(c=>c.p.map(x=>x[1]).join('')).join('').slice(0,9000);return{ch:tidy(ch),t:q('title')[0]?.textContent.trim(),a:q('creator')[0]?.textContent.trim(),lang:(T.match(/[\u4e00-\u9fff]/g)||[]).length>T.length*.25?'zh':'en'}}
async function fromTxt(f){const b=await f.arrayBuffer();let s;try{s=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{s=new TextDecoder('gb18030').decode(b)}const zh=(s.slice(0,9000).match(/[\u4e00-\u9fff]/g)||[]).length>1500||/[\u4e00-\u9fff]{8}/.test(s.slice(0,3000));
 let ls=s.replace(/\r\n?/g,'\n');ls=!zh&&/\n\s*\n/.test(ls)?ls.split(/\n\s*\n/).map(x=>x.replace(/\s*\n\s*/g,' ')):ls.split('\n');const ch=[{t:'',p:[]}];for(let l of ls){l=l.replace(/^[\s\u3000]+|[\s\u3000]+$/g,'');if(!l)continue;if(l.length<40&&CH.test(l))ch.push({t:l,p:[]});else ch[ch.length-1].p.push([0,l])}return{ch:tidy(ch),lang:zh?'zh':'en'}}
async function files(fs,want){const w=document.createElement('div');w.className='load';w.innerHTML='<b></b><i></i>';document.body.append(w);const B=w.firstChild,bar=w.lastChild,ok=[],no=[];navigator.storage?.persist?.();
 for(const f of fs){const x=f.name.split('.').pop().toLowerCase(),k=want&&fs.length===1?BOOKS.find(b=>b.id===want):known(f.name);B.textContent=k?k.t:clean(f.name);bar.style.transform='scaleX(0)';await sleep();
  try{if(!/^(pdf|epub|txt)$/.test(x))throw Error('只认 PDF、EPUB、TXT');const tick=v=>bar.style.transform=`scaleX(${v})`,r=await(x==='pdf'?fromPdf:x==='epub'?fromEpub:fromTxt)(f,tick,k?k.t:clean(f.name));if(r.ch&&!r.ch.length)throw Error('里面没有文字');
   const id=k?k.id:'own-'+hash(f.name+f.size),m={mode:r.mode||'text',lang:r.lang||'zh'};if(!k){m.t=r.t&&r.t.length<60?r.t:clean(f.name);m.a=r.a||'';m.c='';m.e='jing'}
   if(r.mode){m.pages=r.pages;m.n=1;await I.put('blob',id,f);await I.put('book',id,{toc:r.toc})}else{const toc=r.ch.map((c,i)=>[c.t,0,i,c.p.reduce((s,p)=>s+p[1].replace(/\x03\d+\x04|[\x01\x02\n]/g,'').length,0),...(c.g?[c.g]:[])]);m.n=toc.reduce((s,t)=>s+t[3],0);await I.put('book',id,{toc,ch:r.ch});await I.del('blob',id)}
   const own=L.get('own',{});own[id]=m;L.set('own',own);const og=L.get('orig',{});delete og[id];L.set('orig',og);const ps=L.get('pos',{});delete ps[id];L.set('pos',ps);bar.style.transform='scaleX(1)';ok.push([id,k])}catch(e){console.warn(f.name,e);no.push([f.name,e.message==='zip'||!/[\u4e00-\u9fff]/.test(e.message)?'读不出来':e.message])}}
 w.remove();if(no.length)toast(no.length===1?`《${clean(no[0][0])}》${no[0][1]}`:`${no.length} 本没放进去`);else if(ok.length>1)toast(`${ok.length} 本放好了`);
 if(ok.length){const[id,k]=ok[ok.length-1];if(location.hash==='#/b/'+id)route();else location.hash='#/b/'+id;if(ok.length===1&&!k)setTimeout(()=>UI.mood(Store.book(id)),500)}return{ok,no}}
const clean=n=>n.replace(/\.\w+$/,'').replace(/\s*[（(〔\[【].*$/,'').trim()||n;
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
/* 只存不压的 zip，给 Word 用 */
const CT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=CT[(c^x)&255]^c>>>8;return~c>>>0};
function zip(o,name,type){const E=new TextEncoder(),P=[],C=[];let off=0;for(const k in o){const n=E.encode(k),d=E.encode(o[k]),c=crc(d),h=(s,x)=>{const b=new Uint8Array(s),v=new DataView(b.buffer);x(v);return b},l=h(30,v=>{v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,c,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true)});P.push(l,n,d);C.push(h(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint16(14,33,true);v.setUint32(16,c,true);v.setUint32(20,d.length,true);v.setUint32(24,d.length,true);v.setUint16(28,n.length,true);v.setUint32(42,off,true)}),n);off+=30+n.length+d.length}
 const cs=C.reduce((a,b)=>a+b.length,0),e=new Uint8Array(22),v=new DataView(e.buffer),n=C.length/2;v.setUint32(0,0x06054b50,true);v.setUint16(8,n,true);v.setUint16(10,n,true);v.setUint32(12,cs,true);v.setUint32(16,off,true);const b=new Blob([...P,...C,e],{type}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);return b}
window.Import={files,doc,zip,known,_pdf:fromPdf};
})();
