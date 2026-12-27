(()=>{
const {L,I}=Store,$=(s,r=document)=>r.querySelector(s),V=$('#view'),TOP=$('#top'),LY=$('#layer');
const num=n=>n>=10000?Math.round(n/10000)+' 万字':n+' 字';
// 书脊：[底, 字]
const SP={pride:['#F7B9C4','#8E1230'],janeeyre:['#8E1230','#F7B9C4'],chahua:['#E3202F','#FFF1EE'],huoluan:['#5A0A20','#FFD23F'],gatsby:['#0B4A3A','#C9F24D'],dorian:['#C9F24D','#0B4A3A'],karenina:['#3A2E1B','#E4C878'],baofali:['#F0B5A8','#0B4A3A'],honghei:['#13705A','#F0B5A8'],frankenstein:['#0A103A','#FFB938'],lighthouse:['#F4EBCF','#1B2F8F'],panghuang:['#2A43B8','#DDE3F7'],laixin:['#C3CEFF','#0A103A'],dubliners:['#4C4D74','#F4F3F8'],yecao:['#B9B7CC','#2E2F45'],dalloway:['#F3EFE6','#2E2F45'],nuowei:['#7C7D9E','#E9E34F'],nahan:['#17100E','#F2441D'],wuthering:['#F2441D','#17100E'],gushi:['#FFC2A1','#17100E'],mobydick:['#F6F3EC','#F2441D'],piao:['#F4B60A','#1A1A1A'],crime:['#CDD02B','#3B1447'],sherlock:['#3B1447','#CDD02B'],bianxing:['#1E33A0','#FFB938'],zhaohua:['#E9B58C','#7D3420'],hulan:['#2F6F73','#F0BE97'],xiaowangzi:['#7D3420','#E9B58C'],walden:['#A9C4C6','#1C3E34'],meditations:['#234C40','#C6D6C4'],xidaduo:['#EDE7D6','#234C40'],alice:['#F48DB6','#1C6B42'],aerjinong:['#D9D7E6','#2E2F45'],zhaimen:['#6E5B9A','#F6D3DB'],cantan:['#F0C9D2','#36345E']};
const near=(a,b)=>[1,3,5].reduce((s,i)=>s+Math.abs(parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16)),0)<70;
// 书脊跟桌面底色撞了就换成反色，不然会隐身
const spine=(b,f)=>{const p=SP[b.id]||(m=>[m.b,m.f])(MOOD[b.e]);return f&&near(p[0],f)?[p[1],p[0]]:p};
const ready=b=>b.n>0||b.own;
const sorted=()=>{const o=Object.fromEntries(MOODS.map((m,i)=>[m.k,i]));return Store.books().sort((a,b)=>o[a.e]-o[b.e])};
window.setMood=k=>{const m=MOOD[k],s=document.documentElement.style;for(const x of 'fbstd')s.setProperty('--'+x,m[x]);$('meta[name=theme-color]').content=m.f};
const link=(h,t,on)=>`<a href="#/${h}"${on?' aria-current="page"':''}>${t}</a>`;
const head=k=>{TOP.innerHTML=`<a class="logo" href="#/" aria-label="Gus的书桌">${DeskSwitch.svg(DeskSwitch.BOOK)}<b>Gus的书桌</b></a><nav>${link('','书桌',k==='desk')}${link('moods','情绪',k==='mood')}${link('notes','摘抄',k==='notes')}</nav><div class="acts"><button data-a="find" aria-label="搜索" title="搜索"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button><button data-a="add" aria-label="放入书" title="放入书"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button><button class="to" data-a="thesis" aria-label="去论文工作台" title="论文工作台">${DeskSwitch.svg(DeskSwitch.ROMB)}</button></div>`};
const THESIS='../masters-thesis-workbench/';
const TO=()=>$('.to svg');
TOP.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='find')find();if(a==='add')$('#file').click();if(a==='thesis')DeskSwitch.go(THESIS,e.target.closest('button'),false)});
TOP.addEventListener('mouseover',e=>{const b=e.target.closest('.to');if(b&&!b._h){b._h=1;DeskSwitch.morph(b,DeskSwitch.ROMB,DeskSwitch.BOOK,260);b.addEventListener('mouseleave',()=>{b._h=0;DeskSwitch.morph(b,DeskSwitch.BOOK,DeskSwitch.ROMB,260)},{once:true})}});

/* ---- 书桌 ---- */
const today=()=>{const a=BOOKS.filter(b=>b.n),d=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);return a[(d*11)%a.length].id};
const last=()=>{const p=L.get('pos',{});return Object.keys(p).filter(k=>Store.book(k)).sort((a,b)=>p[b].at-p[a].at)[0]};
const frac=(toc,p)=>{let a=0,t=0;toc.forEach((x,i)=>{if(i<p.c)a+=x[3];t+=x[3]});return t?Math.min(1,(a+(p.o||0))/t):0};
async function desk(id,mv){
 const b=Store.book(id)||Store.book(today());head('desk');setMood(b.e);const p=Store.pos(b.id),m=MOOD[b.e];
 const n=[...b.c||b.t].length,q=p&&p.x?p.x:(b.z||b.q||'');
 const main=ready(b)?`<button class="go" data-a="read">${p?'继续读':'开始读'}<small></small></button><button data-a="toc">目录</button>`:`<button class="go" data-a="put">放入这本书</button>`;
 const who=`<a class="mood" href="#/m/${b.e}">${m.z}</a><h1 style="--n:${Math.max(n,3)}">${esc(b.c||b.t)}</h1><p class="q">${q?esc(q):''}</p><p class="bk"><b>${esc(b.t)}</b><span>${esc([b.a,b.y].filter(Boolean).join('　'))}</span></p><div class="do">${main}<button data-a="mood">换情绪</button>${b.two?`<button data-a="orig">${b.own?'原文':'译本'}</button>`:''}${b.own?'<button data-a="off">移走</button>':''}</div>`;
 let s=$('.desk');
 if(!s){V.innerHTML=`<section class="desk"><i class="plank"></i><div class="stand"></div><div class="who"></div><div class="shelf" role="list"></div></section>`;s=$('.desk')}
 s.dataset.id=b.id;const st=$('.stand',s);st.innerHTML=cover(b,'',1);plates(st);$('.who',s).innerHTML=who;
 if(mv!==0){anim(st.firstChild,[{clipPath:'inset(100% 0 0 0)',transform:'translateY(5%)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});[...$('.who',s).children].forEach((x,i)=>anim(x,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:380,delay:60+i*45,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}))}
 const all=sorted();$('.shelf',s).innerHTML=all.map((x,i)=>{const[c,t]=spine(x,m.f),h=70+((x.id.length*37+x.id.charCodeAt(0)*13+x.id.charCodeAt(1)*7)%31);return `<button role="listitem" class="sp${ready(x)?'':' void'}${x.id===b.id?' on':''}${i&&all[i-1].e!==x.e?' gap':''}" data-id="${x.id}" style="--c:${c};--i:${t};--h:${h}%" aria-label="${esc(x.t)}"><span>${esc(x.t)}</span></button>`}).join('');
 const on=$('.sp.on',s);if(on&&innerWidth<820)on.scrollIntoView({inline:'center',block:'nearest'});
 if(p&&ready(b)){const sm=$('.go small',s);if(b.mode==='pages')sm.textContent=`${p.p+1} / ${b.pages}`;else Store.toc(b).then(t=>{sm.textContent=Math.round(frac(t,p)*100)+'%'}).catch(()=>{})}
}
V.addEventListener('click',e=>{const s=e.target.closest('.sp');if(s){location.hash='#/b/'+s.dataset.id;return}
 const d=$('.desk');if(!d)return;const b=Store.book(d.dataset.id),a=e.target.closest('[data-a]')?.dataset.a;
 if(e.target.closest('.stand')){if(ready(b))location.hash='#/read/'+b.id;else put(b.id);return}
 if(a==='read')location.hash='#/read/'+b.id;if(a==='put')put(b.id);if(a==='toc')toc(b);if(a==='mood')mood(b);
 if(a==='orig'){const o=L.get('orig',{}),ps=L.get('pos',{}),k=b.id+'~',t=ps[b.id];if(o[b.id])delete o[b.id];else o[b.id]=1;if(ps[k])ps[b.id]=ps[k];else delete ps[b.id];if(t)ps[k]=t;else delete ps[k];L.set('orig',o);L.set('pos',ps);route()}
 if(a==='off')ask(`把《${b.t}》从这台浏览器移走？`,'移走',async()=>{const o=L.get('own',{});delete o[b.id];L.set('own',o);await I.del('book',b.id);await I.del('blob',b.id);location.hash='#/';route()})});
let want=null;const put=id=>{want=id;$('#file').click()};
$('#file').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)Import.files(f,want);want=null});

/* ---- 情绪 ---- */
const shapes=m=>m.shape.map(([c,x,y,w,h])=>`<i style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;background:${m[c]}"></i>`).join('');
function moods(){head('mood');const g={};sorted().forEach(b=>(g[b.e]=g[b.e]||[]).push(b));const c=MOOD[MOODS[0].k];
 V.innerHTML=`<section class="bands">${MOODS.map(m=>`<a href="#/m/${m.k}" style="--f:${m.f};--t:${m.t};--d:${m.d}"><div class="sh">${shapes(m)}</div><b>${m.z}</b><ul>${(g[m.k]||[]).slice(0,8).map(b=>`<li>${esc(b.c||b.t)}<small>${esc(b.t)}</small></li>`).join('')}</ul></a>`).join('')}</section>`;
 document.body.classList.add('on-bands');
 $('.bands').addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();a.classList.add('full');setTimeout(()=>location.hash=a.getAttribute('href'),matchMedia('(prefers-reduced-motion:reduce)').matches?0:430)})}
function moodPage(k){const m=MOOD[k];if(!m)return location.replace('#/moods');head('mood');setMood(k);const a=sorted().filter(b=>b.e===k),i=MOODS.indexOf(m),nx=MOODS[(i+1)%12],pv=MOODS[(i+11)%12];
 V.innerHTML=`<section class="one"><div class="sh">${shapes(m)}</div><b class="zi">${m.z}</b><div class="row n${Math.min(a.length,8)}">${a.map(b=>`<a href="#/b/${b.id}">${cover(b)}<strong>${esc(b.c||b.t)}</strong><span>${esc(b.t)}</span></a>`).join('')}</div><a class="nx" href="#/m/${nx.k}" style="background:${nx.f};color:${nx.d}" aria-label="下一种：${nx.z}">${nx.z}</a></section>`;
 plates(V);V.querySelectorAll('.row a').forEach((x,j)=>anim(x,[{opacity:0,transform:'translateY(60px)'},{opacity:1,transform:'none'}],{duration:520,delay:60+j*55,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));moodPage.keys={ArrowRight:nx.k,ArrowLeft:pv.k}}

/* ---- 摘抄 ---- */
function notes(){head('notes');const all=Store.notes().slice().sort((a,b)=>b.at-a.at),f=notes.f,use=new Set(all.map(n=>Store.book(n.b)?.e||n.e));setMood(f||'jing');
 const a=all.filter(n=>!f||(Store.book(n.b)?.e||n.e)===f);
 V.innerHTML=`<section class="notes">${all.length?`<div class="fl">${MOODS.filter(m=>use.has(m.k)).map(m=>`<button data-k="${m.k}" aria-pressed="${f===m.k}" style="background:${m.f};color:${m.d}">${m.z}</button>`).join('')}<button class="ex" data-a="word">存成 Word</button></div>`:''}<div class="wall">${a.map(n=>{const b=Store.book(n.b)||{t:n.bt||'',c:'',e:n.e},m=MOOD[b.e]||MOODS[0],l=[...n.x].length;return `<a href="#/read/${n.b}/${n.c}/${n.s}" class="${l<30?'l':l<90?'m':''}" style="background:${m.f};color:${m.t}"><q>${esc(n.x)}</q>${n.n?`<p>${esc(n.n)}</p>`:''}<span>${esc(b.t)}</span></a>`}).join('')||'<b class="none">空</b>'}</div></section>`;
 $('.notes').addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k){notes.f=notes.f===k?null:k;notes()}if(e.target.closest('[data-a=word]'))word(a)})}
function word(a){const x=s=>esc(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''),P=(t,o='')=>`<w:p><w:pPr>${o.includes('h')?'<w:keepNext/><w:spacing w:before="360" w:after="120"/>':'<w:spacing w:after="120" w:line="360" w:lineRule="auto"/>'}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="${o.includes('k')?'楷体':'宋体'}"/>${o.includes('h')?'<w:b/>':''}<w:sz w:val="${o.includes('h')?28:24}"/></w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
 const g=new Map();a.forEach(n=>{g.has(n.b)||g.set(n.b,[]);g.get(n.b).push(n)});let d='';
 for(const[id,l]of g){const b=Store.book(id)||{t:l[0].bt||''};d+=P(`《${b.t}》${b.a||''}`,'h');l.sort((p,q)=>p.c-q.c||p.s-q.s).forEach(n=>{d+=P(n.x+(n.ct?`（${n.ct}）`:''));if(n.n)d+=P(n.n,'k')})}
 const T='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 Import.zip({'[Content_Types].xml':T+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':T+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':T+`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${d}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1701" w:bottom="1440" w:left="1701" w:header="850" w:footer="850" w:gutter="0"/></w:sectPr></w:body></w:document>`},'摘抄.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document')}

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
function mood(b){open('pick',`<div class="grid">${MOODS.map(m=>`<button data-k="${m.k}" class="${m.k===b.e?'on':''}" style="background:${m.f};color:${m.d}"><i style="background:${m.b}"></i><i style="background:${m.s}"></i><b>${m.z}</b></button>`).join('')}</div>`);
 $('.grid',LY).onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;const a=L.get('mood',{});a[b.id]=k;L.set('mood',a);close();route()}}
window.UI.mood=mood;
function find(){open('find',`<input type="search" placeholder="书名、作者、人物" aria-label="搜索"><div class="res"></div>`);const i=$('input',LY),r=$('.res',LY);
 const go=()=>{const q=i.value.trim().toLowerCase(),a=sorted().filter(b=>!q||[b.t,b.a,b.c,b.o,MOOD[b.e].z].join(' ').toLowerCase().includes(q));r.innerHTML=a.map(b=>`<a href="#/b/${b.id}" style="--c:${MOOD[b.e].f};--i:${MOOD[b.e].t}"><b>${esc(b.t)}</b><span>${esc(b.a||'')}</span><em>${esc(b.c||'')}</em></a>`).join('')||'<p>没有</p>'};
 i.oninput=go;go();r.onclick=e=>{if(e.target.closest('a'))close()};i.onkeydown=e=>{if(e.key==='Enter'){const a=$('a',r);if(a){close();location.hash=a.getAttribute('href')}}}}

/* ---- 路由 ---- */
let first=1;
async function route(){const[,k,id,c,o]=location.hash.split('/');close();document.body.classList.remove('on-bands');if(k!=='read')Reader.quit();
 const s=k==='b'&&$('.desk');if(!s&&k!=='read')V.innerHTML='';
 if(k==='moods')moods();else if(k==='m')moodPage(id);else if(k==='notes')notes();
 else if(k==='read'){const b=Store.book(id);if(!b||!ready(b))return location.replace('#/b/'+(id||''));TOP.innerHTML='';V.innerHTML='';setMood(b.e);await Reader.open(b,c==null?null:+c,+o||0)}
 else await desk(k==='b'?id:last()||today());first=0}
window.route=route;
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!Reader.on){e.preventDefault();find();return}
 if(e.key==='Escape'&&LY.className){close();return}if(LY.className||Reader.on||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 const d=$('.desk');if(d&&/^Arrow(Left|Right)$/.test(e.key)){const a=sorted(),i=a.findIndex(b=>b.id===d.dataset.id);location.hash='#/b/'+a[(i+(e.key==='ArrowRight'?1:-1)+a.length)%a.length].id}
 if($('.one')&&moodPage.keys[e.key])location.hash='#/m/'+moodPage.keys[e.key]});
let dg=0;addEventListener('dragenter',e=>{if([...e.dataTransfer?.types||[]].includes('Files')){dg++;document.body.classList.add('drop')}});addEventListener('dragleave',()=>{if(--dg<=0){dg=0;document.body.classList.remove('drop')}});addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dg=0;document.body.classList.remove('drop');const f=[...e.dataTransfer.files];if(f.length)Import.files(f)});
addEventListener('DOMContentLoaded',route);
})();
