// 站里公开的诗集：点进去直接是诗，不走翻页书
window.POEMS={ezhihua:{e:'mi',t:'恶之花·巴黎的忧郁',a:'波德莱尔'},ershishou:{e:'ai',t:'二十首情诗和一支绝望的歌',a:'聂鲁达'},lingyige:{e:'mi',t:'另一个，同一个',a:'博尔赫斯'},shashibiya:{e:'ai',t:'莎士比亚十四行诗',a:'莎士比亚'},feiniaoji:{e:'jing',t:'飞鸟集',a:'泰戈尔'},caoyeji:{e:'hao',t:'草叶集',a:'惠特曼'}};
// 打开一集诗最先要用的东西：诗名小字体、月亮、分行表、正文；首页提前取，读诗页一进来就并行取
window.POEMV=1; // 换了诗集的正文或分行表就加一
window.PRE=(id,at,base='')=>{let g=at;try{if(g==null)g=(JSON.parse(localStorage.getItem('gusdesk:pos')||'{}')[id]||{}).g}catch(e){}if(g==null)g=id==='ezhihua'?1:0;
 return[[`${base}poem/fang/b/${id}-${g}.woff2`,'font'],[`${base}poem/fang/r/${id}-${g}.woff2`,'font'],[`${base}poem/moon.webp`,'image'],[`${base}poem/cut/${id}.json?v=${POEMV}`,'fetch'],[`${base}folio/books/${id}.epub?v=${POEMV}`,'fetch']]};
window.PREGET=(rel,list)=>list.forEach(([u,as])=>{const l=document.createElement('link');l.rel=rel;l.as=as;l.crossOrigin='anonymous';l.href=u;document.head.append(l)});
