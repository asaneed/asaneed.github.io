'use strict';
// السلسلة: مجسمات C++ من محرّك صقل، تُنسخ وتُرتّب هنا حسب موضع التمرير
const $=i=>document.getElementById(i),mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
$('f').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();try{sessionStorage.setItem('q',q)}catch(_){}location.href='app/#hadith'};
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
const NAMES=['صحيح البخاري','صحيح مسلم','سنن أبي داود','جامع الترمذي','سنن النسائي','سنن ابن ماجه'],LEA=['C06A10','15699F','2C7F3E','B52C50','5B3DB5','B5A637'],DOT=['ffb347','57c7ff','8be28b','ff6f91','b79bff','f2ee9d','f3d9d2'];
const hex=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('bk').innerHTML=NAMES.map((n,i)=>`<a href="app/#b-${i}">${n}</a>`).join('');
const DAY=[242/255,228/255,230/255],NIGHT=[27/255,11/255,19/255];
const secs=[...document.querySelectorAll('section')],MY=[8.4,6.8,5.2,3.6];
// الكاميرا لكل محطة: ارتفاع الهدف، البعد، الدوران، الميل
const KEY=[[9.35,3.7,-.55,.02],[9.25,3.0,-.9,.0],[8.4,2.35,-.32,.03],[6.8,2.35,.34,.03],[5.2,2.35,-.3,.03],[3.62,2.5,.28,.05],[2.0,5.3,2.9,.16],[.78,4.9,3.45,.46],[.6,4.5,4.15,.36],[.55,4.7,4.9,.32]];
let gl,A={},J,S,P,U,W=1,Hh=1,t=0,dyn={},D=1,sway=0,swv=0,last=0,raf=0,px=0,ppx=0,lastY=scrollY,born=0;
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;layout(location=1) in vec3 normal;layout(location=2) in vec4 a;layout(location=3) in vec4 b;layout(location=4) in vec4 c;
uniform vec4 cam;uniform vec4 scr;uniform vec3 tgt;uniform float grow,bead;uniform int useTint;uniform vec3 tint;out vec3 N,V,C;
vec3 orb(vec3 v){float q=cos(cam.x),s=sin(cam.x);v=vec3(v.x*q+v.z*s,v.y,v.z*q-v.x*s);q=cos(cam.y);s=sin(cam.y);return vec3(v.x,v.y*q-v.z*s,v.y*s+v.z*q);}
void main(){vec3 Y=normalize(b.xyz),X=normalize(cross(Y,vec3(1e-4,0.,1.))),Z=cross(X,Y);float q=cos(b.w),s=sin(b.w);
 float g=bead>.5?smoothstep(b.w-1.,b.w,grow):1.;if(bead>.5){q=1.;s=0.;}
 vec3 X2=X*q+Z*s,Z2=Z*q-X*s;mat3 M=mat3(X2,Y,Z2);vec3 sc=vec3(a.w,c.w,a.w)*g;
 vec3 p=orb(M*(position*sc)+a.xyz+vec3(0.,bead*(1.-g)*.25,0.)-tgt);N=orb(M*(normal/max(vec3(a.w,c.w,a.w),1e-4)));V=vec3(0.,0.,cam.z)-p;C=useTint==1?tint:c.rgb;
 float w=cam.z-p.z;gl_Position=g<.01||a.w<=0.?vec4(2.,2.,2.,1.):vec4(2.6*p.x/scr.x+scr.y*w,2.6*p.y+scr.z*w,1.004*w-.2004,w);}`;
const FS=`#version 300 es
precision highp float;in vec3 N,V,C;out vec4 o;uniform float rough,metal,night;uniform vec3 bg;uniform vec4 cam;
void main(){vec3 n=normalize(gl_FrontFacing?N:-N),v=normalize(V),r=reflect(-v,n),al=pow(C,vec3(2.2));
 float key=max(0.,dot(n,normalize(vec3(-.7,1.,.6)))),fill=.34+.16*n.y+.14*n.x+.08*n.z;
 float band=pow(max(0.,dot(r,normalize(vec3(-.7,.85,.45)))),mix(110.,3.,rough)),rim=pow(max(0.,dot(r,normalize(vec3(.86,.3,-.4)))),mix(44.,2.,rough));
 vec3 sky=mix(vec3(.10,.03,.05),mix(vec3(1.05,.86,.88),vec3(.62,.42,.46),night),smoothstep(-.75,.55,r.y+.25*r.x));
 sky+=vec3(1.,.93,.82)*smoothstep(.10,.0,abs(r.y-.18-.25*r.x))*.55;
 vec3 f0=mix(vec3(.045),al,metal),F=f0+(1.-f0)*pow(1.-clamp(dot(n,v),0.,1.),5.);
 vec3 c=al*(1.-metal)*(fill+.85*key)+F*(sky*mix(.35,1.25,metal)+(4.*band+1.6*rim)*(1.-.78*rough));
 c=pow(max(c,vec3(0.))/(1.+.28*max(c,vec3(0.))),vec3(1./2.2));
 o=vec4(mix(c,bg,smoothstep(cam.z*1.05,cam.z+2.6,length(V))*.75),1.);}`;
const inst=(a,p,s,d,tw,col,sy=s)=>a.push(p[0],p[1],p[2],s,d[0],d[1],d[2],tw,col[0],col[1],col[2],sy);
const UP=[0,1,0],WH=[1,1,1];
function init(){
  gl=$('gl').getContext('webgl2',{alpha:false,antialias:true});if(!gl)throw 0;
  P=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(P,x)}gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');
  U={};for(const k of['cam','scr','tgt','grow','bead','rough','metal','night','bg'])U[k]=gl.getUniformLocation(P,k);
  const buf=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);if(d)gl.bufferData(t,d,gl.STATIC_DRAW);return b};
  const groups={};
  for(const p of S.parts){const g=p.id.startsWith('book_')?'book':p.id.startsWith('med_')?'med':p.id,G=groups[g]||=buf(gl.ARRAY_BUFFER);
    const v=gl.createVertexArray();gl.bindVertexArray(v);buf(gl.ARRAY_BUFFER,new Float32Array(p.vertices));for(let k=0;k<2;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12)}
    buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(p.indices));gl.bindBuffer(gl.ARRAY_BUFFER,G);for(let k=0;k<3;k++){gl.enableVertexAttribArray(2+k);gl.vertexAttribPointer(2+k,4,gl.FLOAT,false,48,k*16);gl.vertexAttribDivisor(2+k,1)}
    A[p.id]={v,n:p.indices.length,p,g,G,own:/book_(cover|back|spine)/.test(p.id)||/^(bead|beadlo|link)$/.test(p.id)}}
  gl.bindVertexArray(null);
  put('bead',J.beads.slice(0,700).flatMap(b=>[b[0],b[1],b[2],b[3],0,1,0,b[5],...hex(DOT[b[4]]),b[3]]));put('beadlo',J.beads.slice(700).flatMap(b=>[b[0],b[1],b[2],b[3],0,1,0,b[5],...hex(DOT[b[4]]),b[3]]));
  gl.enable(gl.DEPTH_TEST);
}
const cnt={};function put(g,d){const id=g==='book'?'book_cover':g==='med'?'med_rim':g;gl.bindBuffer(gl.ARRAY_BUFFER,A[id].G);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);cnt[g]=d.length/12}
function prog(){const m=scrollY+innerHeight/2;let i=0;const c=secs.map((s,k)=>{const r=s.offsetTop,h=s.offsetHeight;return k===9?r+Math.min(h,innerHeight*1.1)/2:r+h/2});if(m<=c[0])return 0;while(i<9&&m>c[i+1])i++;if(i>=9)return 9;const f=(m-c[i])/(c[i+1]-c[i]);return i+cl((f-.14)/.72)**1*1}
const V3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
function build(){
  const fold=ss(7.15,7.95,t),open=ss(5.15,6.1,t),reach=ss(5.7,6.9,t),lk=[],md=[],tb=[];
  const sw=y=>[Math.sin(y*.9+1.1)*sway*.16*(1-fold),0,Math.cos(y*.7)*sway*.05*(1-fold)];
  const core=J.core.map((p,k)=>{const y=MY[k],s=sw(y);return V3([s[0],y,s[2]],p,fold)}),ms=mix(1,.11,fold);
  core.forEach((p,k)=>{const tilt=sway*.10*Math.cos(MY[k]*.9);inst(md,p,ms,[Math.sin(tilt),Math.cos(tilt),0],(k%2?-.12:.12)+sway*.35+ppx*.25,WH)});
  const run=(a,b,sc,ra,rb,ph=0)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d),u=d.map(x=>x/L),l=L-ra-rb;if(l<=0)return;const n=Math.max(1,Math.round(l/(.160*sc))),st=l/n,k=st/.160;for(let i=0;i<n;i++){const q=ra+st*(i+.5);inst(lk,[a[0]+u[0]*q,a[1]+u[1]*q,a[2]+u[2]*q],k,[-u[0],-u[1],-u[2]],((i+ph)%2?Math.PI/2:0)+.35,WH,k)}};
  const top=V3([sw(12.4)[0],12.4,0],[core[0][0]*.4,1.47,core[0][2]*.4],fold);if(fold<.6)run(top,core[0],mix(1,.12,fold),.02,.372*ms,1);
  for(let k=0;k<3;k++)run(core[k],core[k+1],mix(1,.16,fold),.372*ms,.372*ms,0);
  // الفروع بعد المدار
  const pos={};for(const[i,x,y,z,l]of J.nodes){const far=[x*1.12,mix(3.6,.3,Math.min(1,.40*l)),z*1.12],full=i===J.yahya?core[3]:V3(core[3],far,open);pos[i]=V3(full,[x,y,z],fold)}pos[J.yahya]=core[3];
  const bk=i=>{const a=(-90+60*i)*Math.PI/180;return[1.13*Math.cos(a),.155,1.13*Math.sin(a)]};
  if(open>.02){for(const[a,b,n,c]of J.edges){const p=pos[a],q0=b<6?bk(b):pos[b],k=b<6?reach:open;if(k<.02)continue;const q=V3(p,q0,b<6?reach:1),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=Math.hypot(...d);if(L<.01)continue;inst(tb,p,(.0055+.002*n)*mix(1,.55,fold),d,0,c<6?hex(DOT[c]):[.98,.80,.52],L)}
}
  const gs=ss(5.95,6.5,t);for(const q of['base','plinth','inlay'])put(q,[0,(gs-1)*.4,0,Math.max(gs,0),0,1,0,0,1,1,1,Math.max(gs,.001)]);
  put('link',tb);put('clink',lk);put('med',md);
  const bs=ss(6.05,6.85,t),B=[];for(let i=0;i<6;i++){const p=bk(i),a=(-90+60*i)*Math.PI/180,k=1.05*ss(i*.08,.55+i*.08,bs);inst(B,[p[0]*(1+(1-bs)*.5),.069+(1-bs)*.6,p[2]*(1+(1-bs)*.5)],Math.max(0,k),UP,-(Math.PI/2-a)-(1-bs)*1.4,hex(LEA[i]))}put('book',B);
  const nb=[];if(open>.05)for(const[i,,,,l]of J.nodes)if(i!==J.yahya)nb.push(...pos[i],mix(.034,.016,fold)*open,0,1,0,0,...hex('ffe3b8'),mix(.034,.016,fold)*open);cnt.nb=nb.length/12;dyn.nb=nb;return{fold,bs}}
function paint(now){raf=0;const dt=Math.min(50,now-(last||now));last=now;const want=prog();t=calm?want:t+(want-t)*(1-Math.exp(-dt/130));
  const vy=(scrollY-lastY);lastY=scrollY;if(!calm){swv+=(-sway*42-swv*3.2)*dt/1000+cl(vy,-60,60)*.010;sway=cl(sway+swv*dt/1000,-1.4,1.4)}ppx+=(px-ppx)*(1-Math.exp(-dt/200));
  const i=Math.min(8,Math.floor(t)),f=t-i,e=f*f*(3-2*f),k=KEY[i].map((x,j)=>mix(x,KEY[i+1][j],e)),as=W/Hh,mob=as<.8;
  const n=ss(5.35,5.7,t),bg=DAY.map((x,j)=>mix(x,NIGHT[j],n));document.body.style.backgroundColor=`rgb(${bg.map(x=>Math.round(x*255))})`;document.body.classList.toggle('dark',n>.5);document.body.classList.toggle('end',want>8.7);
  const{bs}=build(),wide=ss(5.4,6.2,t);
  // عموديًّا: السلسلة يسار النص، ثم يتوسط المشهد عند التفرع
  let dist=k[1];dist=mix(dist*(mob?mix(1.5,1.98,ss(1,2,t)):1),mob?Math.max(dist,2.6*1.42/(.98*as)+.5):as<1.25?dist*1.2:dist,wide);
  const ox=mix(mob?mix(-.68,-.74,ss(1,2,t)):-.46,mob?0:-.47,wide),oy=mix(0,mob?.30:.06,wide)*(1),yaw=k[2]+ppx*.12,pit=k[3],tg=[0,k[0],0];
  gl.viewport(0,0,$('gl').width,$('gl').height);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P);
  gl.uniform4f(U.cam,yaw,pit,dist,0);gl.uniform4f(U.scr,as,ox,oy,0);gl.uniform3f(U.tgt,...tg);gl.uniform1f(U.night,n);gl.uniform3f(U.bg,...bg);const grow=ss(7.35,8.0,t)*13;gl.uniform1f(U.grow,grow);
  const one=(m,c,b)=>{gl.bindVertexArray(m.v);gl.uniform1f(U.rough,m.p.rough);gl.uniform1f(U.metal,m.p.metal);gl.uniform1f(U.bead,b);
    gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,c)};
  for(const id in A){const m=A[id],bead=/^bead/.test(id);let c=cnt[m.g]||0;if(!c||bead&&grow<=0)continue;
    if(!m.own){gl.bindVertexArray(m.v);gl.uniform1i(COL,1);gl.uniform3f(TINT,(m.p.color>>16&255)/255,(m.p.color>>8&255)/255,(m.p.color&255)/255)}else gl.uniform1i(COL,0);one(m,c,bead?1:0)}
  if(cnt.nb){const m=A.bead;gl.bindBuffer(gl.ARRAY_BUFFER,m.G);const keep=cnt.bead;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dyn.nb),gl.DYNAMIC_DRAW);gl.uniform1i(COL,0);one(m,cnt.nb,0);gl.bufferData(gl.ARRAY_BUFFER,dyn.beads,gl.DYNAMIC_DRAW);cnt.bead=keep}
  // أسماء الكتب
  const on=t>6.55&&t<7.5&&bs>.9;$('bk').classList.toggle('on',on);if(on){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);[...$('bk').children].forEach((el,q)=>{const a=(-90+60*q)*Math.PI/180,x=1.13*Math.cos(a),z=1.13*Math.sin(a),y=-.02-tg[1],X=x*cy+z*sy,Z=z*cy-x*sy,Yy=y*cp-Z*sp,w=dist-(y*sp+Z*cp);el.style.left=cl((2.6*X/as/w+ox+1)*W/2,52,W-52)+'px';el.style.top=(1-2.6*Yy/w-oy)*Hh/2+16+'px'})}
  born++;$('gl').dataset.frames=born;
  if(!document.hidden&&(Math.abs(want-t)>.0006||Math.abs(swv)>.004||Math.abs(sway)>.004||Math.abs(px-ppx)>.003))ask()}
let COL,TINT;const ask=()=>{if(!raf&&gl)raf=requestAnimationFrame(paint)};
function size(){W=innerWidth;Hh=$('gl').clientHeight;D=Math.min(W<700?2:1.75,devicePixelRatio||1);$('gl').width=W*D;$('gl').height=Hh*D;last=0;ask()}
(async()=>{try{[S,J]=await Promise.all(['scene.json','journey.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()})));init();COL=gl.getUniformLocation(P,'useTint');TINT=gl.getUniformLocation(P,'tint');dyn.beads=new Float32Array(J.beads.slice(0,700).flatMap(b=>[b[0],b[1],b[2],b[3],0,1,0,b[5],...hex(DOT[b[4]]),b[3]]));S=null;t=prog();if(!calm&&t<.5)sway=.9;size();$('gl').classList.add('on')}
  catch(e){gl=null;document.documentElement.classList.add('nogl');console.warn(e);const nx=()=>{const n=prog()>5.5;document.body.classList.toggle('dark',n);document.body.style.backgroundColor=n?'#1b0b13':'';$('still').style.opacity=n?0:''};addEventListener('scroll',nx,{passive:true});nx();return}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',size);document.addEventListener('visibilitychange',ask);
  if(!calm)addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX/W*2-1;ask()}},{passive:true});
  $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;document.documentElement.classList.add('nogl');$('gl').classList.remove('on')})})();
