// 站里公开的诗集：点进去直接是诗，不走翻页书
window.POEMS={ezhihua:{e:'mi',t:'恶之花·巴黎的忧郁',a:'波德莱尔'},ershishou:{e:'ai',t:'二十首情诗和一支绝望的歌',a:'聂鲁达'},lingyige:{e:'mi',t:'另一个，同一个',a:'博尔赫斯'},shashibiya:{e:'ai',t:'莎士比亚十四行诗',a:'莎士比亚'},feiniaoji:{e:'jing',t:'飞鸟集',a:'泰戈尔'},caoyeji:{e:'hao',t:'草叶集',a:'惠特曼'},duyinuo:{e:'chou',t:'杜伊诺哀歌',a:'里尔克'},sige:{e:'nian',t:'四个四重奏：艾略特诗选',a:'T.S. 艾略特'},tianzhen:{e:'mi',t:'天真与经验之歌',a:'威廉·布莱克'},jitangjiali:{e:'jing',t:'吉檀迦利',a:'泰戈尔'},lubaiji:{e:'nian',t:'鲁拜集',a:'奥马尔·海亚姆'},lafengdan:{e:'xue',t:'拉封丹寓言诗选',a:'拉封丹'}};
// 打开一集诗最先要用的东西：诗名小字体、月亮、分行表、正文；首页提前取，读诗页一进来就并行取
window.POEMV=2; // 换了诗集的正文或分行表就加一
window.PRE=(id,at,base='')=>{let g=at;try{if(g==null)g=(JSON.parse(localStorage.getItem('gusdesk:pos')||'{}')[id]||{}).g}catch(e){}if(g==null)g=id==='ezhihua'?1:0;
 return[[`${base}poem/fang/b/${id}-${g}.woff2`,'font'],[`${base}poem/fang/r/${id}-${g}.woff2`,'font'],[`${base}poem/moon.webp`,'image'],[`${base}poem/cut/${id}.json?v=${POEMV}`,'fetch'],[`${base}folio/books/${id}.epub?v=${POEMV}`,'fetch']]};
window.PREGET=(rel,list)=>list.forEach(([u,as])=>{const l=document.createElement('link');l.rel=rel;l.as=as;l.crossOrigin='anonymous';l.href=u;document.head.append(l)});
// 随手翻一首：各集每辑有几首（换了分行表要重数）。先挑一集，再在这一集里挑一首
window.POEMN={"caoyeji":[26,16,50,8,11,29,43,6,44,20,22,17,58,31,12,31],"duyinuo":[15,8,19,14,26,29,56],"ershishou":[21],"ezhihua":[1,88,18,5,12,3,6,25,51],"feiniaoji":[82,82,82,79],"jitangjiali":[52,51],"lingyige":[73],"lubaiji":[76,76,76,76,72],"shashibiya":[77,77],"sige":[11,7,5,6,13,4,19],"tianzhen":[19,27],"lafengdan":[30,30,30,29]};
window.RANDPOEM=(base='',not)=>{const ids=Object.keys(POEMN);for(let i=0;i<9;i++){const id=ids[Math.random()*ids.length|0],N=POEMN[id];let k=Math.random()*N.reduce((a,b)=>a+b,0)|0,g=0;while(k>=N[g])k-=N[g++];const at=`${id}/${g}/${k}`;if(at===not)continue;try{sessionStorage.setItem('gusdesk:rand',at)}catch(e){}return`${base}poem/?b=${id}#/${g}/${k}`}};
