// 认出诗集，拆成一辑一辑、一首一首。只在导入时用，结果留在这台浏览器里
(()=>{
// 常见诗集的正名、作者、情绪；认不出的照文件里写的来
const KNOW=[[/恶之花/,'恶之花','波德莱尔','yu'],[/二十首情诗/,'二十首情诗和一支绝望的歌','聂鲁达','ai'],[/另一个.{0,2}同一个/,'另一个，同一个','博尔赫斯','mi'],[/飞鸟集/,'飞鸟集','泰戈尔','jing'],[/草叶集/,'草叶集','惠特曼','hao'],[/十四行诗/,'十四行诗','莎士比亚','nian'],[/杜伊诺/,'杜伊诺哀歌','里尔克','gu'],[/哈菲兹/,'哈菲兹抒情诗','哈菲兹','ai'],[/新月集/,'新月集','泰戈尔','jing'],[/吉檀迦利/,'吉檀迦利','泰戈尔','jing']];
const EPIC=/神曲|失乐园|复乐园|奥德赛|奥德修|伊利亚特|埃涅阿斯|奥涅金|浮士德|罗摩衍那|摩诃婆罗多|史诗/;
const SKIP=/^(目录|目次|contents|tableofcontents|版权|copyright|封面|扉页|书名页|出版说明|编者|编辑|译者|译后|译本|译序|前言|序$|序[言一二三]|总序|代序|后记|跋|附录|年表|年谱|注释|作者简介|关于|导读|导言|题解|参考|索引|图版|插图|致谢|作者献辞|献辞|z-?lib)/i;
const MARK=/^[\[［【(（〔]?\s*(\*+|\d{1,3}|[①-⑳]|[ⅰ-ⅹ]|注)\s*[\]］】)）〕]?$/;
const NUM=/^[\s第]*([〇零一二三四五六七八九十百]+|\d{1,3}|[IVXLCⅠ-Ⅻ]+)[\s首章节.．、]*$/;
const bare=s=>s.replace(/\ue000.*?\ue001/g,''),zhn=s=>(s.match(/[\u3400-\u9fff]/g)||[]).length,SK2=/(前言|年表|年谱|书目|后记|译序|序言)[（(\d）)\s]*$|^序[：:]|演讲|颁奖|致辞|speech|^[一二三四五六七八九十\d]*\s*(z-?lib)/i,skip=t=>{t=t.replace(/\s/g,'');return SKIP.test(t)||SK2.test(t)},
 // 拉丁字母窄，两三个才抵一个汉字
 len=s=>{s=bare(s);const w=(s.match(/[\x20-\x7e\u00c0-\u024f]/g)||[]).length;return[...s].length-w+w/2.4};
const tidy=s=>s.replace(/[ \t\r\u00a0\u2002\u2003]+/g,' ').replace(/ *\n */g,'\n').replace(/^[\s\u3000]+|[\s\u3000]+$/g,'');
const BL='p,div,h1,h2,h3,h4,h5,h6,li,section,blockquote,article,table,ul,ol,hr';
/* 一章网页 → 一串块；注的记号换成 \ue000键\ue001 */
function blocks(h,d){const ids={},out=[],dir=u=>{try{const x=new URL(u,'http://x/'+h);return decodeURIComponent(x.pathname.slice(1)+x.hash)}catch{return ''}};
 const text=n=>[...n.childNodes].map(c=>{if(c.nodeType===3)return c.data.replace(/\s+/g,' ');if(c.nodeType!==1||/^(SCRIPT|STYLE|RT|IMG|SVG)$/i.test(c.tagName))return'';if(c.tagName==='BR')return'\n';
  const a=c.tagName==='A'?c:/^(SUP|SPAN)$/.test(c.tagName)&&c.childElementCount===1&&c.firstElementChild.tagName==='A'&&c.textContent.trim()===c.firstElementChild.textContent.trim()?c.firstElementChild:null;
  if(a&&a.hash!==undefined&&/#/.test(a.getAttribute('href')||'')&&MARK.test(a.textContent.trim()))return'\ue000'+dir(a.getAttribute('href'))+'\ue001';
  return text(c)}).join('');
 const W=n=>{for(const c of n.children){const t=c.tagName;if(/^(SCRIPT|STYLE|NAV|IMG|SVG|HR)$/i.test(t))continue;const H=/^H[1-6]$/.test(t);
  if(H||t==='P'||!c.querySelector(BL)){if(/(^|\W)(img|image|caption|tupian|tu)(\W|$)/i.test(c.className||''))continue;const s=tidy(text(c)),b={h:H?+t[1]:0,c:(c.className||'')+'',t:s,k:[c.id,...[...c.querySelectorAll('[id]')].map(e=>e.id)].filter(Boolean).map(i=>h+'#'+i)};
   // 注文：一段话由记号开头，记号指回正文
   const m=!H&&s.match(/^\ue000.*?\ue001\s*([\s\S]+)/);if(m&&(/note|foot|zhu|注/i.test(b.c)||len(m[1])>1&&!/^[，。；]/.test(m[1])))b.def=bare(m[1]).trim();out.push(b)}
  else W(c)}};W(d.body);return out}
const lineOK=s=>len(s)<=64;
function from(docs,name){
 if(EPIC.test(name))return null;
 const all=docs.map(([h,d])=>blocks(h,d));
 // 诗集还是小说：按字数看，一半以上的字落在多长的段里
 const ls=all.flat().filter(b=>!b.h&&!b.def).flatMap(b=>b.t.split('\n')).map(len).filter(Boolean).sort((a,b)=>a-b),tot=ls.reduce((a,b)=>a+b,0);let s=0,mid=0;for(const l of ls){s+=l;if(s*2>=tot){mid=l;break}}
 if(ls.length<60||mid>48)return null;
 // 有的书不用 h 标签，用类名当标题
 const nh=all.flat().filter(b=>b.h).length;if(nh<6)all.flat().forEach(b=>{if(!b.h&&b.t&&len(b.t)<40&&/title|head|biaoti/i.test(b.c)&&!/copyright/i.test(b.c))b.h=/title2|head2/i.test(b.c)?2:3});
 // 诗名在哪一级：标题下面直接就是诗行，次数最多的那级
 const cnt={};for(const a of all)a.forEach((b,i)=>{if(!b.h||!b.t)return;const n=a.slice(i+1).find(x=>x.t);if(n&&!n.h&&!n.def)cnt[b.h]=(cnt[b.h]||0)+1});
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(!top||top[1]<5)return null;const lv=+top[0];
 const notes={},g=[];let G=null,heads={},cur=null,ld=null;
 const group=t=>{if(!G||G.t!==t)g.push(G={t,p:[]})};
 for(const a of all){let first=true,open=0;ld=null;for(let i=0;i<a.length;i++){const b=a[i];
  if(b.def){ld={k:b.k,c:b.c};b.k.forEach(k=>notes[k]=b.def);continue}
  if(ld&&!b.h&&b.t&&b.c&&b.c===ld.c){ld.k.forEach(k=>notes[k]+='\n'+bare(b.t));continue}
  if(b.h&&b.t){const t=bare(b.t).replace(/\n/g,' ').trim(),rest=a.slice(i+1),nh=rest.findIndex(x=>x.h&&x.t),n=rest.find(x=>x.t),lone=!n||n.h&&n.h>b.h||nh>0&&rest[nh].h>b.h&&rest.slice(0,nh).map(x=>x.t).join('').length<40;first=false;
   if(b.h>lv&&cur&&open){cur.s.push({h:t,l:[]});continue}
   if(b.h<lv){for(const k in heads)if(k>=b.h)delete heads[k];heads[b.h]=t;if(lone){cur=null;continue}}
   const up=Object.keys(heads).sort().pop();if(b.h<lv)group(t);else group(up?heads[up]:'');
   cur={t:t.replace(/^\d{1,3}[\s\u3000.．、]+(?=\S)/,''),s:[{l:[]}],r:b.t.match(/\ue000(.*?)\ue001/)?.[1]};open=1;G.p.push(cur);continue}
  if(!cur)continue;const S=cur.s[cur.s.length-1],raw=b.t;
  // 没有标题的新文件：接在上一首后面
  if(!raw){if(S.l.length)cur.s.push({l:[]});continue}
  const lines=raw.split('\n').map(x=>x.trim()).filter(Boolean),empty=!cur.s.some(x=>x.l.length||x.h);
  if(lines.length===1&&NUM.test(bare(raw))&&!/^h/i.test(b.c)){cur.s.push({h:bare(raw).trim(),l:[]});continue}
  if(/center|right|block(?!2)|juzhong|yinyong/i.test(b.c)&&empty&&!cur.s[0].h&&raw.length<400){cur.d=((cur.d||'')+'\n'+lines.map(bare).join('\n')).trim();continue}
  // 一段就是一节（段里用换行分行），或段里空一行分节：节间留白
  const ck=raw.split(/\n\s*\n/).map(x=>x.split('\n').map(y=>y.trim()).filter(Boolean)).filter(x=>x.length),st=ck.length>1&&ck.some(x=>x.length>1)?ck:[lines];
  if(lines.length>2||lines.length===2&&lines.every(zhn)){if(S.l.length)cur.s.push({l:[]});for(const x of st)cur.s[cur.s.length-1].l.push(...x),cur.s.push({l:[]})}
  else S.l.push(...lines)}}
 let L=0,N=0;const out=[];
 for(const G of g){if(skip(G.t))continue;const ps=[];
  for(const q of G.p){q.s=q.s.filter((x,i)=>x.l.length);const li=q.s.flatMap(x=>x.l);if(!li.length||skip(q.t))continue;
   const big=li.filter(l=>!lineOK(l)).length,ch=li.reduce((n,l)=>n+len(l),0);
   // 散文诗：成段的话。太长的是序和附录，不收
   if(big>li.length*.34&&ch/li.length>58){if(ch>7000)continue;q.pr=1}
   ps.push(q);L+=li.length;N++}
  if(ps.length)out.push({t:G.t,p:ps})}
 if(N<8||L/N>110)return null;
 pairs(out);for(let i=out.length;i--;)if(!out[i].p.length)out.splice(i,1);
 // 只有编号的诗：拿第一行当花瓣
 for(const G of out)for(const q of G.p){const no=q.t.match(/^(?:sonnet\s*)?([〇零一二三四五六七八九十百]+|\d{1,3})$/i);if(no){const f=bare(q.s[0].l[0]).replace(/^[“”‘’"'「『—…\s]+/,''),c=f.split(/[，。；：！？,.;:!?—…]/)[0].trim();q.f=c.length>1&&c.length<=16?c:[...f].slice(0,14).join('')}
  const n={};let k=0;const put=s=>s.replace(/\ue000(.*?)\ue001/g,(m,r)=>{if(!notes[r])return'';n[++k]=notes[r];return`\ue000${k}\ue001`});if(q.r&&notes[q.r])n['*']=notes[q.r];delete q.r;q.s.forEach(x=>x.l=x.l.map(put));if(q.o)q.o.forEach(x=>x.l=x.l.map(l=>bare(l).replace(/\s*([，；：！？])\s*/g,(m,c)=>',;:!?'['，；：！？'.indexOf(c)]+' ').replace(/([a-z])'([A-Z]?[a-z])/g,'$1’$2').trim()));if(k||n['*'])q.n=n}
 // 一圈放不下的辑，匀成几圈
 const fin=[];for(const G of out){const n=G.p.length;if(n<=100){fin.push(G);continue}const m=Math.ceil(n/90),z=Math.ceil(n/m);for(let i=0;i<m;i++){const p=G.p.slice(i*z,i*z+z);if(p.length)fin.push({t:G.t,p,r:[i*z+1,i*z+p.length]})}}
 // 只有一首的辑挨着就并起来
 return{g:fin}}
/* 中外对照：外文归到同一首里，平时只给中文 */
function pairs(g){const all=g.flatMap(G=>G.p),zh=all.filter(q=>zhn(q.s.map(x=>x.l.join('')).join(''))>8).length;if(zh<all.length*.3||!all.some(q=>q))return;const mix=all.filter(q=>{const li=q.s.flatMap(x=>x.l);return li.filter(l=>!zhn(l)&&/[a-z]{2}/i.test(l)).length>=Math.max(1,li.filter(l=>zhn(l)).length*.4)}).length;if(mix<all.length*.25)return;
 const isZh=l=>zhn(l)>0,lat=l=>!isZh(l)&&/[a-z]{2}/i.test(l);
 for(const G of g){const o=[];let wait=null;for(const q of G.p){const li=q.s.flatMap(x=>x.l),z=li.filter(isZh).length,e=li.filter(lat).length;
   if(!z&&e){const p=o[o.length-1];if(p&&!p.o&&!wait)p.o=q.s;else wait=q;continue}
   if(z&&e>=1&&e>=z*.4){q.o=q.s.map(x=>({l:x.l.filter(lat)})).filter(x=>x.l.length);q.s=q.s.map(x=>({...x,l:x.l.filter(l=>!lat(l))})).filter(x=>x.l.length)}
   if(wait&&!q.o){q.o=wait.s}wait=null;o.push(q)}G.p=o}}
window.Verse={from,know:n=>KNOW.find(k=>k[0].test(n))};
})();
