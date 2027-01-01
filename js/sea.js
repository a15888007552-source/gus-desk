// 输密码时的那片海：艾瓦佐夫斯基《海上月夜》（1885，公版），碳粉颗粒；敲一个字，海面亮一分
(()=>{
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),Y=c=>c[0]*.3+c[1]*.59+c[2]*.11,mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),css=c=>`rgb(${c.map(x=>Math.round(x*255)).join()})`;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;uniform sampler2D s;uniform vec2 R;uniform float p,t,k,f,o,g;uniform vec3 n,u,l;
float h(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 v){vec2 i=floor(v),e=fract(v);e=e*e*(3.-2.*e);return mix(mix(h(i),h(i+vec2(1,0)),e.x),mix(h(i+vec2(0,1)),h(i+1.),e.x),e.y);}
void main(){vec2 z=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float ar=R.x/R.y,ia=1920./1162.;vec2 v=z/R;v=ar>ia?vec2(v.x,(v.y-.62)*ia/ar+.62):vec2((v.x-.46)*ar/ia+.46,v.y);v=mix(vec2(.006),vec2(.994),v);
 v.x+=texture2D(s,v).g*(vn(vec2(v.x*26.,v.y*150.-t*.9))-.5)*.0032;
 vec3 m=texture2D(s,v).rgb;float T=m.r,W=m.g,D=m.b;
 // 光从浪上往外铺：离得越远、画得越暗，越晚亮
 float near=1.-D,lo=mix(.80,.06,p)+D*mix(.60,.12,p),hi=lo+mix(.55,.90,p);float d=pow(clamp((T-lo)/(hi-lo),0.,1.),1.3)*mix(.9,1.22,p);
 d+=pow(T,4.)*.10*near*near*(1.-p);
 // 浪尖自己会闪
 float tw=vn(vec2(v.x*210.,v.y*420.)+vec2(t*.35,-t*.8));d+=W*smoothstep(.5,1.,T+.12)*(tw-.45)*(.25+.75*p)*.6;
 // 敲一下，一道光从近岸推到天边
 float y=mix(1.05,.55,k);d+=W*exp(-pow((v.y-y)/.035,2.))*(1.-k)*T*.95;
 // 没敲字时，天边一点光在呼吸
 d+=(1.-smoothstep(0.,.13,p))*exp(-pow((v.x-.46)/.055,2.)-pow((v.y-.653)/.0045,2.))*(.34+.3*sin(t*1.7));
 // 云过来把光收走
 float cl=smoothstep(-.18,.18,(v.x-1.25+f*1.7)+(vn(v*vec2(3.,5.))-.5)*.42);d*=1.-cl*step(.001,f);
 float G=h(floor(z/g)+floor(t*7.)*17.*W*step(.3,T)),G2=h(floor(z/g)+91.);G=mix(G,G2,.35);
 float a=smoothstep(-.09,.09,d-G*.98-.012);
 // 没被照到的地方也有画：夜里只是隐约
 float q=pow(T,1.15)*mix(.26,1.12,p)*(1.-.55*D*(1.-p))*(1.-.7*cl*step(.001,f));vec3 b=mix(n,u,clamp(q*1.75+p*p*.14+(h(floor(z/g)+7.)-.5)*.16,0.,1.35));
 vec3 C=mix(b,l,a*clamp(.42+d*.9,0.,1.));C=mix(C,l,smoothstep(-.06,.06,o*2.1-G-D*.9-.07));gl_FragColor=vec4(C,1.);}`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,smooth=x=>x*x*(3-2*x),out=x=>1-(1-x)**3;
const SRC=new URL('../poem/sea.webp?v=1',document.currentScript.src).href;let img;const load=()=>img||(img=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{img=null;no()};i.src=SRC}));
// 两色里深的做夜，浅的做月光
window.Sea=(host,f,t)=>{let A=rgb(f),B=rgb(t);if(Y(A)>Y(B))[A,B]=[B,A];const night=mix(A,[.02,.016,.04],.74),dusk=mix(A,[.02,.016,.04],Y(A)>.2?.1:0);
 const c=document.createElement('canvas'),S={p:0,k:1,f:0,o:0},tw={};let to=0,n0=0,gl=null,P,U,dead=false,q=1,sum=0,cnt=0,prev=0,raf=0;c.className='sea';host.append(c);host.style.background=css(night);
 // 动画按时间走；页面在后台画面会停，到点照样收尾
 const go=(k,a,b,ms,e=out)=>new Promise(ok=>{if(calm)ms=1;const o=tw[k]={a,b,ms,e,s:performance.now()};setTimeout(()=>{if(tw[k]===o){S[k]=b;delete tw[k]}ok()},ms+30)});
 const fit=()=>{if(!gl)return;const d=Math.min(devicePixelRatio||1,1.5)*q;c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);gl.viewport(0,0,c.width,c.height);gl.uniform2f(U.R,c.width,c.height);gl.uniform1f(U.g,Math.max(1,1.25*d))};
 const frame=n=>{if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(50,n-prev);
  // 画得慢的机器，降一档清晰度
  if(prev&&n-prev<200){sum+=n-prev;if(++cnt===40){if(sum/cnt>24&&q>.5){q*=.75;fit()}sum=cnt=0}}prev=n;
  if(!tw.p)S.p+=(to-S.p)*(calm?1:1-Math.exp(-dt/260));for(const k in tw){const o=tw[k],x=Math.max(0,Math.min(1,(n-o.s)/o.ms));S[k]=o.a+(o.b-o.a)*o.e(x)}
  if(!gl)return;for(const k of'pkfo')gl.uniform1f(U[k],S[k]);gl.uniform1f(U.t,calm?3:n/1000%3600);gl.drawArrays(4,0,3)};
 const ready=load().then(i=>{if(dead)return;gl=c.getContext('webgl',{antialias:false,alpha:false});if(!gl)return;const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  P=gl.createProgram();gl.attachShader(P,sh(35633,VS));gl.attachShader(P,sh(35632,FS));gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);
  U=Object.fromEntries('R p t k f o g n u l'.split(' ').map(x=>[x,gl.getUniformLocation(P,x)]));gl.uniform3fv(U.n,night);gl.uniform3fv(U.u,dusk);gl.uniform3fv(U.l,B);
  gl.bindTexture(3553,gl.createTexture());gl.texImage2D(3553,0,6407,6407,5121,i);for(const[a,b]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,a,b);fit();addEventListener('resize',fit);c.classList.add('on')}).catch(e=>{console.warn('海',e);gl=null});
 c.addEventListener('webglcontextlost',()=>{gl=null});raf=requestAnimationFrame(frame);
 const sweep=()=>go('k',0,1,1150);
 return{ready,light:css(B),night:css(night),sweep,
  // 字数越多越亮，但越来越慢，看不出一共几个字
  set(n){to=n?(.86-.86*Math.exp(-n/5.2))*.9:0;if(n>n0)sweep();n0=n},
  async cloud(){await go('f',0,1,1500,smooth);to=S.p=0;n0=0;S.f=0},
  async flood(){to=1;await sweep();await go('o',0,1,1500,smooth)},
  end(){dead=true;cancelAnimationFrame(raf);removeEventListener('resize',fit);gl?.getExtension('WEBGL_lose_context')?.loseContext();c.remove()}}};
window.Sea.load=()=>load().catch(()=>{});
})();
