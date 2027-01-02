// 输的字一个个排在月亮上沿；密码格看不见，字就是它
window.Arc=(f,{ghost='',label='密码',auto='current-password',edit}={})=>{
 f.innerHTML=`<input type="password" autocomplete="${auto}" autocapitalize="off" spellcheck="false" aria-label="${label}" enterkeyhint="go"><div aria-hidden="true"></div><i></i><p role="status"></p>`;
 const inp=f.querySelector('input'),box=f.querySelector('div'),bar=f.querySelector('i'),live=f.querySelector('p'),cv=document.createElement('canvas').getContext('2d'),FF='"EB Garamond","Gus Fang","Noto Serif SC",serif';
 let bad=false,r=200,els=[],last='';const K=[9,-14,22,-7,16,-20,11,-9,13,18,-16,8,-12],D=[0,-6,9,-3,12,4,-8,10,-4,-5,8,-2,6];
 const lay=(t,fs,gap)=>{const m=s=>{cv.font=`${s}px ${FF}`;return[...t].map(c=>cv.measureText(c).width+s*(/[\u2e80-\uffef]/.test(c)?.2:gap))},sum=a=>a.reduce((x,y)=>x+y,0);let w=m(fs),S=sum(w);const max=(r*1.24)*5.1;if(S>max){fs*=max/S;w=m(fs);S=sum(w)}return{fs,w,S}};
 const put=(e,a,d=0,k=0)=>{e.style.transform=`translate(-50%,-50%) rotate(${a.toFixed(4)}rad) translateY(${(-R()-d).toFixed(1)}px) rotate(${k}deg)`},R=()=>r*1.237;
 const draw=()=>{const v=inp.value,g=!v,t=g?ghost:v,q=r/211,{fs,w,S}=lay(t,(g?38:50)*q,.07);f.classList.toggle('ghost',g);f.classList.toggle('bad',bad);if(g!==(last==='')||!els.length){els.forEach(e=>e.remove());els=[]}last=v;
  const cs=[...t],a=inp.selectionStart??v.length,b=inp.selectionEnd??a,at=[...v.slice(0,a)].length;let x=-S/2,cx=x;
  cs.forEach((c,i)=>{let e=els[i];const ang=(x+w[i]/2)/R();x+=w[i];if(i<at)cx=x;const k=bad?K[i%13]:0,d=bad?D[i%13]*q:0;if(!e){e=els[i]=document.createElement('span');put(e,ang,d,k);box.append(e)}e.textContent=c;e.style.fontSize=fs+'px';put(e,ang,d,k)});
  els.splice(cs.length).forEach(e=>e.remove());bar.hidden=a!==b||inp.readOnly;bar.style.height=fs*.92+'px';put(bar,(g?-S/2-fs*.28:cx)/R()+(g?0:.006));bar.style.animation='none';bar.offsetWidth;bar.style.animation=''};
 const sel=()=>{if(document.activeElement===inp)draw()};document.addEventListener('selectionchange',sel);
 inp.addEventListener('input',()=>{bad=false;live.textContent='';draw();edit?.([...inp.value].length)});for(const e of['keyup','select','focus'])inp.addEventListener(e,draw);
 f.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a')){e.preventDefault();inp.focus({preventScroll:true})}});
 document.fonts.load('40px "EB Garamond"','a1').then(()=>document.fonts.load('40px "Gus Fang"',ghost)).then(draw).catch(()=>{});
 return{inp,draw,size:x=>{r=x;draw()},focus:()=>inp.focus({preventScroll:true}),
  // 输错的字歪着留在原处，直接敲就是重来
  wrong:(s,all=true)=>{bad=all;live.textContent=s;inp.focus({preventScroll:true});if(all)inp.select();draw()},
  // 输对了，字朝外散开，让出位置给诗名
  burst:()=>{f.classList.add('gone');els.forEach(e=>{e.style.transform=e.style.transform.replace(/translateY\((-?[\d.]+)px\)/,(m,a)=>`translateY(${a*1.35}px)`)})},
  end:()=>document.removeEventListener('selectionchange',sel)}};
