'use strict';
const $=i=>document.getElementById(i), nf=n=>Number(n).toLocaleString('ar-EG'), yr=n=>nf(n).replace(/٬/g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dg=s=>esc(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const norm=s=>s.replace(/[\u064b-\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064a0-9 ]/g,' ');
const west=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const BOOKS=[['صحيح البخاري','البخاري','#ffb347'],['صحيح مسلم','مسلم','#57c7ff'],['سنن أبي داود','أبو داود','#8be28b'],['جامع الترمذي','الترمذي','#ff6f91'],['سنن النسائي','النسائي','#b79bff'],['سنن ابن ماجه','ابن ماجه','#f2ee9d']];
const NEUT='#f3d9d2';
const TAB=['','الصحابة','كبار التابعين','الوسطى من التابعين','تلي الوسطى من التابعين','صغار التابعين','عاصروا صغار التابعين','كبار أتباع التابعين','الوسطى من أتباع التابعين','صغار أتباع التابعين','كبار الآخذين عن تبع الأتباع','أوساط الآخذين عن تبع الأتباع','صغار الآخذين عن تبع الأتباع'];
const FL=[[8,'راوٍ في السلسلة لم نجد اسمه في نص الحديث'],[16,'راوٍ مكرر في السلسلة'],[32,'التواريخ المسجلة تُبعد لقاء راويين فيها'],[64,'ترتيب طبقات الرواة غير معتاد'],[128,'السلسلة لا تبدأ بمؤلف الكتاب']];
const NT=[[1,'معلّق'],[2,'لا تنتهي السلسلة إلى صحابي مسمّى (إرسال أو نحوه)'],[4,'فيه راوٍ مبهم أو موضع انقطاع']];
let R,L,C,H,SC,S,ORD=[[],[],[],[],[],[]],POS=[],SEC=[],byH=[],byG=[],adj,on=[1,1,1,1,1,1],tabF=0,sel=-1,route=null,cur=-1,scope=1,rFilter=-1;
const cache={};
async function get(p,cb){
  if(cache[p])return cache[p];
  return cache[p]=(async()=>{const r=await fetch(p);if(!r.ok)throw Error(p);
    if(!cb||!r.body)return r.json();
    const rd=r.body.getReader(),ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);cb(value.length)}
    return JSON.parse(await new Blob(ch).text())})().catch(e=>{delete cache[p];throw e});
}
const isPH=i=>R[i][1]<0, nm=i=>R[i][0], bc=(i)=>R[i].slice(6,12), tot=i=>{let s=0;for(let b=0;b<6;b++)if(on[b])s+=R[i][6+b];return s};
const hname=h=>{const x=H[h];return x[2]?BOOKS[x[0]][0]+' '+x[2].map(yr).join('–'):BOOKS[x[0]][0]+'، ترتيبه في القاعدة '+yr(x[1])};

/* ───── الشبكة ثلاثية الأبعاد ───── */
// الارتفاع = الطبقة: الصحابة في الأعلى، ثم ينزل الإسناد حتى الكتب على القاعدة
const gc=$('gl'),oc=$('ov'),o=oc.getContext('2d');let G3=null,W=0,HH=0,D=1,vis=[],raf=0,P3,q3=1,slow=0;
const HOME={yaw:3.45,pitch:.42,z:1,tx:0,ty:.52,tz:0},V={...HOME,g:0};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);const BC=BOOKS.map(b=>rgb(b[2])),NC=rgb(NEUT);
const LEA=[0xC06A10,0x15699F,0x2C7F3E,0xB52C50,0x5B3DB5,0xB5A637],APEX=[0,1.47,0];
const OR=[0,.17,.29,.37,.445,.51,.575,.645,.705,.76,.82,.88,.92],NR=[0,.235,.37,.45,.52,.58,.64,.70,.75,.80,.85,.89,.925];
const TIER=[['الصحابة',1.28,.33],['التابعون',.94,.60],['أتباع التابعين',.605,.81],['الآخذون عن أتباع التابعين',.32,.93]];
function place(){P3=R.map((r,i)=>{if(i<6){const a=(-90+60*i)*Math.PI/180;return[1.13*Math.cos(a),.15,1.13*Math.sin(a)]}const t=r[1];if(t<0)return[0,0,0];const k=NR[t]/OR[t];let j=Math.sin(i*12.9898)*43758.5453;j-=Math.floor(j);return[r[4]*k,1.28-(t-1)*.0964+(j-.5)*.05,r[5]*k]})}
const tabOf=i=>i<6?12.6:R[i][1], rad=t=>.0042+.0021*Math.pow(t,.33);
function domBook(a,off){let m=0,k=-1,t=0,n=0;for(let b=0;b<6;b++)if(on[b]){const v=a[off+b];t+=v;if(v)n++;if(v>m){m=v;k=b}}return{t,k,mix:m<t*.55&&n>2}}
function initGL(scene){place();try{G3=World(gc,scene)}catch(e){G3=null;gc.hidden=true;$('zoom').hidden=true;$('play').hidden=$('hint').hidden=true;$('still').hidden=false}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();G3=null;gc.hidden=true;$('still').hidden=false;o.clearRect(0,0,W,HH)})}
function rebuild(){
  const la=[],pa=[];vis=[];
  for(const e of L){const d=domBook(e,2);if(!d.t)continue;const a=R[e[0]],b=R[e[1]];if(tabF&&a[1]!==tabF&&b[1]!==tabF)continue;
    const c=d.mix?NC:BC[d.k],al=Math.min(.55,.07+.04*Math.sqrt(d.t)),g=tabOf(e[1]);la.push(...P3[e[0]],...c,al,d.t,g,...P3[e[1]],...c,al,d.t,g)}
  for(let i=6;i<R.length;i++){if(isPH(i))continue;const d=domBook(R[i],6);if(!d.t||tabF&&R[i][1]!==tabF)continue;vis.push([i,d.t,d.mix?NC:BC[d.k]])}
  vis.sort((a,b)=>b[1]-a[1]);for(const[i,t,c]of vis)pa.push(...P3[i],rad(t),...c,R[i][1]);
  if(G3){G3.lines(la);G3.nodes(pa)}hotUp();draw()}
let hotL=new Map(),hk='';
function hotUp(){ // الراوي المختار، أو طرق الحديث، أنابيب ومجسمات مضيئة
  hotL=new Map();const tu=[],tube=(a,b,r,c,g)=>tu.push(...a,r,...b,g,...c);
  if(route){for(const[k,e]of route.edges){const[a,b]=k.split(',').map(Number);tube(a<0?APEX:P3[a],P3[b],.0035+.0012*Math.log2(e.n+1),rgb(e.col),tabOf(b))}for(const i of route.nodes)hotL.set(i,9)}
  if(sel>=0){for(const[p,n]of adj[sel].t.slice(0,160)){tube(P3[p],P3[sel],.0015+.0007*Math.log2(n+1),rgb('#ff8f70'),0);hotL.set(p,3)}for(const[p,n]of adj[sel].s.slice(0,240)){tube(P3[sel],P3[p],.0015+.0007*Math.log2(n+1),rgb('#ffe0d4'),0);hotL.set(p,3)}hotL.set(sel,99)}
  const h=[];for(const i of hotL.keys())if(i>5&&!isPH(i))h.push(...P3[i],i===sel?Math.max(.026,rad(tot(i))*1.25):Math.max(.0105,rad(tot(i))),...rgb(i===sel?'#ff8f70':'#fff0ea'),route?R[i][1]:0);
  if(G3){G3.hot(h);G3.tubes(tu)}}
function size(){const r=$('net').getBoundingClientRect();if(!r.width)return;W=r.width;HH=r.height;D=Math.min(2,devicePixelRatio||1);oc.width=W*D;oc.height=HH*D;if(G3)G3.size(W,HH,loop?D*q3:D);draw()}
function cam(){const m=innerWidth<900,a=W/HH,top=(route?100:104)/HH,bot=(m?route?152:120:20)/HH,fr=1-top-bot,d=Math.max(.55+2.6*1.3/(.97*a),.9+2.6*1.08/fr,2.6*1.46/fr);
  const dist=d/V.z;return{yaw:V.yaw,pitch:V.pitch,dist,tgt:[V.tx,V.ty,V.tz],oy:bot-top,g:V.g,dim:sel>=0||route?1:0,size:Math.max(.3,Math.min(1.7,Math.pow(dist/4.4,.8))),th:V.z<1.4?5:V.z<2.6?4:V.z<5?2:1}}
let moving=0;function draw(){if(!raf)raf=requestAnimationFrame(paint)}
const wid=new Map();
function paint(now){raf=0;if(!R||!W||!P3)return;const act=sel>=0||route;
  o.setTransform(D,0,0,D,0,0);o.clearRect(0,0,W,HH);if(!G3)return;
  const s=cam();G3.set(s);G3.draw(BOOKS.map((b,i)=>{const e=calm?1:Math.max(0,Math.min(1,V.in*1.9-i*.14)),k=1-(1-e)**3,a=(-90+60*i)*Math.PI/180;return{x:1.13*Math.cos(a)*(1+(1-k)*.5),y:.069+(1-k)*.5,z:1.13*Math.sin(a)*(1+(1-k)*.5),turn:Math.PI/2-a+(1-k)*1.6,k:1.05*Math.max(.001,k),color:LEA[i],fade:on[i]?0:.72}}));
  o.direction='rtl';o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';
  const boxes=[],pj=p=>G3.project(...p),lab=(t,x,y,f,c,force)=>{const k=f+t;let w=wid.get(k);o.font=f;if(!w){w=o.measureText(t).width+8;if(document.fonts?.status==='loaded')wid.set(k,w)}const b=[x-w/2,y-10,x+w/2,y+10];if(!force&&(b[0]<2||b[2]>W-2||b[1]<104||b[3]>HH||boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])))return false;boxes.push(b);o.lineWidth=5;o.strokeStyle='#1b0b13e6';o.strokeText(t,x,y);o.fillStyle=c;o.fillText(t,x,y);return true};
  const U='"Readex Pro",sans-serif',ap=pj(APEX);if(ap&&ap[1]>60&&ap[1]<HH&&ap[0]>40&&ap[0]<W-40)lab('رسول الله ﷺ',ap[0],Math.max(118,ap[1]-8),'700 '+(W<600?20:25)+'px Amiri,serif','#fff',true);
  for(let b=0;b<6;b++){const p=pj([P3[b][0]*1.0,V.pitch>1.2?.15:.0,P3[b][2]*1.0]);if(p&&V.in>.6&&p[1]>90&&p[0]>-20&&p[0]<W+20){o.globalAlpha=p[2]<-.25&&V.pitch<1?.5:1;lab(BOOKS[b][1],Math.max(36,Math.min(W-36,p[0])),p[1]+(V.pitch>1.2?0:Math.min(60,30*V.z*Math.min(1,W/700)+16)),'600 15px '+U,on[b]?BOOKS[b][2]:'#a58b92',true);o.globalAlpha=1}}
  if(!act&&V.pitch<1.05&&V.z<1.9)for(const[t,y,r]of TIER){let bx=null;for(let k=0;k<12;k++){const a=k*Math.PI/6,p=pj([r*Math.cos(a),y,r*Math.sin(a)]);if(p&&(!bx||p[0]>bx[0]))bx=p}if(bx&&V.g>1&&W>=600)lab(t,bx[0]+o.measureText(t).width/2+26,bx[1],'500 13px '+U,'#e9b7a6')}
  if(act){const l=[...hotL.keys()].filter(i=>i>5&&!isPH(i)&&(!route||V.g>=R[i][1]-.2)).sort((a,b)=>hotL.get(b)-hotL.get(a)||tot(b)-tot(a));let n=0;for(const i of l){const p=pj(P3[i]);if(p&&lab(nm(i),p[0],p[1]-(i===sel?20:14),(i===sel?'600 15px ':'400 12.5px ')+U,'#fff',i===sel)&&++n>(route?60:12*Math.max(1,V.z)))break}}
  else if(V.g>12.5){const max=Math.min(70,Math.round((W<600?7:15)*Math.pow(V.z,1.2)));let n=0,c=0;for(const[i,t]of vis){if(++c>(V.z<1.5?400:4000))break;const p=pj(P3[i]);if(!p||p[2]<-.12*1||p[0]<0||p[0]>W||p[1]>HH)continue;if(lab(nm(i),p[0],p[1]-13,(W<600?12:13)+'px '+U,'#fbeae4')&&++n>=max)break}}
  if(playing){const t=Math.max(1,Math.min(12,Math.ceil(V.g)));$('cap').textContent=V.g>12.3?'أصحاب الكتب الستة':TAB[t]}}
function clampV(){V.z=Math.max(.7,Math.min(9,V.z));V.pitch=Math.max(.04,Math.min(1.52,V.pitch));for(const k of['tx','tz'])V[k]=Math.max(-1.3,Math.min(1.3,V[k]));V.ty=Math.max(0,Math.min(1.5,V.ty))}
// حلقة واحدة للحركة: القصور الذاتي، والدوران الهادئ، والانتقالات. تتوقف عند السكون.
let fly=null,vy=0,vp=0,spin=0,loop=0,last=0,playing=0,intro=0;V.in=0;
function wake(){if(!loop&&G3&&view==='net'){last=0;loop=requestAnimationFrame(tick)}}
function tick(t){loop=0;const dt=last?Math.min(120,t-last):16;if(!last&&q3<1)G3.size(W,HH,D*q3);if(last&&pts.size+Math.abs(vy)+intro>0){slow=slow*.92+(t-last)*.08;if(slow>42&&q3>.7){q3-=.2;slow=16;G3.size(W,HH,D*q3)}}last=t;let go=false;
  if(intro){intro+=dt;V.in=Math.min(1,intro/1500);V.g=Math.max(0,Math.min(13,(intro-700)/2100*13));if(intro>2900){intro=0;V.in=1;V.g=13}go=true}
  if(playing){playing+=dt;V.g=Math.min(13,playing/(route?3600:9000)*13);if(V.g>=13)stopPlay();go=true}
  if(fly){const k=Math.min(1,(fly.e+=dt)/fly.d),e=k<.5?4*k**3:1-(-2*k+2)**3/2;for(const x in fly.b)V[x]=fly.a[x]+(fly.b[x]-fly.a[x])*e;if(k>=1)fly=null;go=true}
  if(!pts.size&&(Math.abs(vy)>2e-5||Math.abs(vp)>2e-5)){V.yaw+=vy*dt;V.pitch+=vp*dt;const f=Math.exp(-dt/260);vy*=f;vp*=f;clampV();go=true}
  if(spin>0&&!pts.size&&!fly){spin-=dt;V.yaw+=dt*.00011*Math.min(1,spin/1500);go=true}
  draw();if(go&&view==='net'&&!document.hidden)loop=requestAnimationFrame(tick);else if(q3<1&&G3)G3.size(W,HH,D)}
function flyTo(b){vy=vp=0;spin=0;if(b.yaw!=null){b={...b};b.yaw=V.yaw+Math.atan2(Math.sin(b.yaw-V.yaw),Math.cos(b.yaw-V.yaw))}if(calm){Object.assign(V,b);clampV();draw();return}fly={a:{...V},b,e:0,d:900};wake()}
function near(i){const p=P3[i];flyTo({z:Math.max(3.2,V.z),tx:p[0],ty:p[1],tz:p[2],yaw:Math.atan2(-p[0],p[2]),pitch:.35})}
function stopPlay(){playing=0;V.g=13;$('cap').hidden=true;$('play').textContent='▶ الطبقات';$('play').setAttribute('aria-label','اعرض انتقال الحديث عبر الطبقات')}
function play(){if(playing)return stopPlay(),draw();intro=0;V.in=1;playing=1;V.g=0;$('cap').hidden=false;$('play').textContent='■ إيقاف';$('play').setAttribute('aria-label','إيقاف العرض');wake()}
const touch=()=>{spin=0;fly=null;if(intro){intro=0;V.in=1;V.g=13}$('hint').hidden=true};
const pts=new Map();let moved=0,pd=null;
oc.addEventListener('contextmenu',e=>e.preventDefault());
const pan=(dx,dy)=>{const k=cam().dist/(1.3*HH),c=Math.cos(V.yaw),s=Math.sin(V.yaw),sp=Math.sin(V.pitch);V.tx-=(c*dx)*k;V.tz-=(s*dx)*k;V.ty+=dy*k*Math.cos(V.pitch);V.tx+=s*dy*k*sp;V.tz-=c*dy*k*sp;clampV()};
oc.addEventListener('pointerdown',e=>{oc.setPointerCapture(e.pointerId);touch();vy=vp=0;pts.set(e.pointerId,[e.offsetX,e.offsetY,performance.now()]);if(pts.size===1)moved=0;else moved=99;pd=null;$('sn').hidden=true});
oc.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const x=e.offsetX,y=e.offsetY,t=performance.now(),dx=x-p[0],dy=y-p[1];pts.set(e.pointerId,[x,y,t]);
  if(pts.size===1){moved+=Math.hypot(dx,dy);if(moved<=6)return;if(e.buttons===2||e.shiftKey)pan(dx,dy);else{const a=-dx*.0062,b=dy*.0055,d=Math.max(8,t-p[2]);V.yaw-=a;V.pitch+=b;vy=vy*.6-a/d*.4;vp=vp*.6+b/d*.4;clampV()}draw()}
  else if(pts.size===2){const[a,b]=[...pts.values()],n=[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2];if(pd){V.z*=n[0]/pd[0];pan(n[1]-pd[1],n[2]-pd[2]);draw()}pd=n}});
const up=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.delete(e.pointerId);pd=null;if(e.type==='pointerup'&&moved<=6&&!pts.size)return tap(e.offsetX,e.offsetY);if(moved>90&&pts.size||performance.now()-p[2]>70||calm)vy=vp=0;wake()};
oc.addEventListener('pointerup',up);oc.addEventListener('pointercancel',up);
oc.addEventListener('wheel',e=>{e.preventDefault();touch();V.z*=Math.exp(-e.deltaY*.0014);clampV();draw()},{passive:false});
oc.addEventListener('keydown',e=>{const k=e.key,m={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[k];if(m){V.yaw+=m[0];V.pitch+=m[1]}else if(k==='+'||k==='=')V.z*=1.25;else if(k==='-')V.z/=1.25;else if(k==='r'||k==='R'||k==='0'||k==='Home')return flyTo(HOME);else if(k===' ')play();else return;e.preventDefault();touch();clampV();draw()});
function tap(x,y){if(!G3)return;G3.set(cam());let best=-1,bs=1e9;for(let b=0;b<6;b++){const p=G3.project(...P3[b]);if(p&&Math.hypot(p[0]-x,p[1]-y)<30*Math.min(2,Math.max(.8,V.z)))best=b}if(best>=0)return go('r-'+best);
  const pool=route?[...route.nodes].filter(i=>i>5).map(i=>[i,tot(i)]):vis;for(const[i,t]of pool){if(isPH(i))continue;const p=G3.project(...P3[i]);if(!p)continue;const d=Math.hypot(p[0]-x,p[1]-y);if(d<22){const s=d-Math.min(10,Math.pow(t,.3))-p[2]*6;if(s<bs){bs=s;best=i}}}
  if(best>=0)go('r-'+best);else if(sel>=0)go('net')}

/* ───── البطاقة الجانبية ───── */
const bar=(v,m)=>`<span class="bar">${v.map((x,b)=>on[b]&&x?`<i style="--c:${BOOKS[b][2]};width:${x/m*100}%"></i>`:'').join('')}</span>`;
function openSheet(v){$('sh').classList.toggle('open',v);$('tg').textContent=v?'▼':'▲'}
function topList(){
  $('st').textContent='أكثر الرواة رواية';$('cx').hidden=true;$('tg').hidden=false;const l=vis.slice(0,60),m=l[0]?.[1]||1;
  $('sb').innerHTML=`<p class="mut" style="margin:0 0 6px">${nf(vis.length)} راويًا في ${nf(C.reduce((s,c)=>s+on[H[c[0]][0]],0))} إسناد. الرقم عدد الأسانيد التي يمر بها الراوي.</p><div class="tl">`+l.map(([i,t])=>`<button data-r="${i}"><span>${esc(nm(i))}</span><span class="mut">${nf(t)}</span>${bar(bc(i),m)}</button>`).join('')+'</div>'}
async function card(i){
  sel=i;$('st').textContent=i<6?BOOKS[i][0]:nm(i);$('cx').hidden=false;$('tg').hidden=true;$('sh').hidden=false;openSheet(true);$('sb').scrollTop=0;hotUp();draw();
  const r=R[i],b=bc(i),mx=Math.max(...b),s=b.reduce((a,c)=>a+c,0);
  const ppl=(l,t)=>`<h3>${t} <span class="mut">${nf(l.length)}</span></h3><div class="tl">${l.slice(0,12).map(x=>`<button data-r="${x[0]}"><span>${esc(nm(x[0]))}</span><span class="mut">${nf(x[1])}</span></button>`).join('')||'<p class="mut">لا يوجد في الكتب الستة</p>'}</div>${l.length>12?`<button class="lk" data-more>عرض الكل</button>`:''}`;
  const html=x=>`${i<6?`<img class="bi" data-saql-view="book-${i+1}" src="img/book-${i+1}.png" width="360" height="270" alt="مجلّد ${BOOKS[i][0]}">`:''}<div class="act">${i<6?`<button data-bk="${i}">تصفّح الكتاب</button>`:`<button data-hr="${i}">أحاديثه</button>`}${view==='net'?`<button data-fly="${i}">قرّب إليه</button>`:`<button data-net="${i}">أظهره في الشبكة</button>`}</div>
  <dl>${x?.[0]?`<dt>اسمه</dt><dd>${esc(x[0])}</dd>`:''}<dt>طبقته</dt><dd>${TAB[r[1]]||'غير محددة'}</dd>${x?.[2]?`<dt>مولده</dt><dd>${dg(x[2])} هـ</dd>`:''}${x?.[3]?`<dt>وفاته</dt><dd>${dg(x[3])} هـ${x[5]?'، '+esc(x[5]):''}</dd>`:''}${x?.[4]?`<dt>إقامته</dt><dd>${esc(x[4])}</dd>`:''}${x?.[1]?`<dt>الخلاصة</dt><dd>${esc(x[1])}${x[7]?'، وُصف بالتدليس':''}${x[8]?'، وُصف بالاختلاط':''} <span class="mut">(كما في القاعدة، بلا مصدر مذكور)</span></dd>`:''}${r[12].length?`<dt>يرد باسم</dt><dd>${r[12].map(esc).join('، ')}</dd>`:''}</dl>
  <div class="bk">${b.map((v,k)=>`<div><span>${BOOKS[k][1]}</span><span class="bar"><i style="--c:${BOOKS[k][2]};width:${v/mx*100}%"></i></span><span class="mut">${nf(v)}</span></div>`).join('')}<span class="mut">${nf(s)} إسنادًا في الكتب الستة</span></div>
  ${ppl(adj[i].t,'شيوخه')}${ppl(adj[i].s,'تلاميذه')}
  <h3>أقوال النقاد ${x?`<span class="mut">${nf(x[9].length)}</span>`:''}</h3>${x?(x[9].length?`<ul class="aq">${x[9].map(a=>`<li><b>${esc(a[0])}</b>${esc(a[1])}</li>`).join('')}</ul>`:'<p class="mut">لا أقوال مسجلة</p>'):'<p class="mut">تحميل…</p>'}`;
  $('sb').innerHTML=html();
  try{const x=(await get(`r/${i/700|0}.json`))[i%700];if(sel===i){const p=$('sb').scrollTop;$('sb').innerHTML=html(x);$('sb').scrollTop=p}}catch(e){if(sel===i)$('sb').insertAdjacentHTML('beforeend','<p>تعذّر تحميل الترجمة. أغلق البطاقة وافتحها من جديد.</p>')}
}
$('sb').onclick=e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.r)go('r-'+d.r);else if(d.bk){$('qh').value='';rFilter=-1;go('b-'+d.bk)}else if(d.hr){rFilter=+d.hr;$('qh').value='';go('hadith');search()}else if(d.fly){near(+d.fly);if(innerWidth<900)openSheet(false),$('tg').hidden=false}
  else if(d.net){view='net';go('r-'+d.net,true)}else if('more'in d){const st=t.previousElementSibling,h=st.previousElementSibling.textContent.startsWith('شيوخه');st.innerHTML=adj[sel][h?'t':'s'].map(x=>`<button data-r="${x[0]}"><span>${esc(nm(x[0]))}</span><span class="mut">${nf(x[1])}</span></button>`).join('');t.remove()}};
$('tg').onclick=()=>openSheet(!$('sh').classList.contains('open'));
$('cx').onclick=()=>{sel=-1;if(view==='net')go('net');else if(cur>=0)go('h-'+cur);else{$('sh').hidden=true}};

/* ───── بحث الرواة ───── */
let keys;const strip2=s=>norm(s).replace(/ +/g,' ').trim();
function findR(q){q=strip2(q);if(!q)return[];keys||=R.map((r,i)=>isPH(i)?null:[strip2(r[0]),...r[12].map(strip2)]);const q2=q.replace(/^ابو /,'ابي ');const out=[];
  keys.forEach((k,i)=>{if(!k)return;let s=0;k.forEach((x,j)=>{if(x===q||x===q2)s=Math.max(s,j<2?4:3);else if(x.startsWith(q))s=Math.max(s,2);else if(x.includes(q)||x.includes(q2))s=Math.max(s,1)});if(!s&&q.includes(' ')&&q.split(' ').every(w=>k[0].includes(w)))s=1;if(s)out.push([i,s*1.5+Math.log10(tot(i)+1)*2])});
  return out.sort((a,b)=>b[1]-a[1]).slice(0,12)}
$('qn').oninput=()=>{const l=findR($('qn').value);$('sn').hidden=!$('qn').value.trim();$('sn').innerHTML=l.map(([i])=>`<button data-r="${i}"><span>${esc(nm(i))}</span><small>${R[i][2]?'ت '+yr(R[i][2])+' هـ':TAB[R[i][1]]}</small></button>`).join('')||'<p class="mut">لم نجد راويًا بهذا الاسم. جرّب جزءًا منه.</p>'};
$('sn').onclick=e=>{const b=e.target.closest('button');if(b){$('sn').hidden=true;$('qn').value='';$('qn').blur();stopPlay();route=null;$('route').hidden=true;go('r-'+b.dataset.r)}};
$('qn').onkeydown=e=>{if(e.key==='Enter')$('sn').querySelector('button')?.click()};

/* ───── بحث الأحاديث ───── */
let M=[],lim=20;const both=new Set(),bookIn=new Set();
async function matnBook(b,cb){if(bookIn.has(b))return;const f=await get(`matn-${b+1}.json`,cb);if(bookIn.has(b))return;let k=0;if(b===6){for(let h=0;h<H.length;h++)if(H[h][3]===9)M[h]=[f[k++],null]}else for(let h=0;h<H.length;h++)if(H[h][0]===b&&H[h][3]!==9)M[h]=[f[k++],null];bookIn.add(b);delete cache[`matn-${b+1}.json`]}
async function matn(){if(bookIn.size===7)return;let got=0;const all=6.95e6;$('hs').textContent='تحميل نصوص الأحاديث…';
  await Promise.all([0,1,2,3,4,5,6].map(b=>matnBook(b,n=>{got+=n;$('hs').textContent=`تحميل نصوص الأحاديث ${nf(Math.min(99,Math.round(got/all*100)))}٪`})));$('hs').textContent=''}
const mn=h=>M[h][1]??=norm(M[h][0]);
function byNumber(q){const m=west(q).match(/^\s*(\D+?)\s*(\d+)\s*$/);if(!m)return;const k=strip2(m[1]).replace(/^(صحيح|سنن|جامع) /,'').replace('ابي داود','ابو داود');const b=BOOKS.findIndex(x=>strip2(x[1])===k);if(b<0)return;const n=+m[2];return H.flatMap((h,i)=>h[0]===b&&h[2]&&(n>=h[2][0]&&n<=(h[2][1]||h[2][0])||h[5]?.includes(n))?[i]:[])}
let stk=0;async function search(){
  const q=$('qh').value.trim(),my=++stk;lim=20;
  if(!q&&rFilter<0){apply();return}
  try{await matn()}catch(e){$('hs').textContent='تعذّر تحميل النصوص. تأكد من الاتصال ثم أعد البحث.';return}if(my!==stk)return;
  let hits=[],re=null;const num=q&&byNumber(q);
  if(num)hits=num;else{const ok=rFilter>=0?new Set(C.filter(c=>c.indexOf(rFilter,2)>0).map(c=>c[0])):null;const w=strip2(q).split(' ').filter(Boolean);
    if(w.length)re=new RegExp(w.join(' +'));const a=[],b=[];for(let h=0;h<H.length;h++){if(ok&&!ok.has(h))continue;if(!w.length){a.push(h);continue}const t=mn(h);if(re.test(t))a.push(h);else if(w.length>1&&w.every(x=>t.includes(x)))b.push(h)}hits=a.concat(b)}
  const g=new Map();for(const h of hits){const k=H[h][4]<0||num?'x'+h:H[h][4];g.has(k)?g.get(k).push(h):g.set(k,[h])}
  const rows=[...g.values()];
  $('hs').innerHTML=(rFilter>=0?`<b>أحاديث ${esc(nm(rFilter))}</b> <button class="lk" id="cf">إلغاء التصفية</button><br>`:'')+(hits.length?`الأحاديث: ${nf(rows.length)}، المواضع المطابقة: ${nf(hits.length)}`:num?'لا يوجد حديث بهذا الرقم في القاعدة.':rFilter>=0?'لا توجد هذه الكلمات في أحاديثه. ألغِ التصفية للبحث في الكتب الستة كلها.':'لم نجد هذه الكلمات. جرّب كلمات أقل من متن الحديث.');
  if($('cf'))$('cf').onclick=()=>{rFilter=-1;$('qh').value.trim()?search():go('hadith')};
  const show=()=>{$('res').innerHTML=rows.slice(0,lim).map(r=>{const h=r[0],t=M[h][0];let s=esc(t.slice(0,170))+(t.length>170?'…':'');const m=re&&re.exec(mn(h));if(m){const a=Math.max(0,m.index-60),e=m.index+m[0].length;s=(a?'…':'')+esc(t.slice(a,m.index))+'<mark>'+esc(t.slice(m.index,e))+'</mark>'+esc(t.slice(e,e+110))+(t.length>e+110?'…':'')}
    const bs=[0,0,0,0,0,0];r.forEach(x=>bs[H[x][0]]++);return`<button data-h="${h}"><q>${s}</q><span class="bd">${bs.map((n,b)=>n?`<span style="--c:${BOOKS[b][2]}">${BOOKS[b][1]} ${n>1?nf(n):''}</span>`:'').join('')}</span></button>`}).join('')+(rows.length>lim?'<button id="mr" style="text-align:center">عرض المزيد</button>':'');if($('mr'))$('mr').onclick=()=>{lim+=30;show()}};
  $('hd').hidden=$('br').hidden=true;show()}
let deb;$('qh').oninput=()=>{clearTimeout(deb);if(!$('qh').value.trim()&&rFilter<0){stk++;apply();return}deb=setTimeout(search,300)};
$('res').onclick=e=>{const b=e.target.closest('[data-h]');if(b)go('h-'+b.dataset.h)};

/* ───── صفحة الحديث ───── */
const TYP=['قدسي','مرفوع','موقوف','مقطوع'];
/* ───── تصفح الكتب ───── */
const kt=k=>S[k]?(S[k][1]==='المقدمة'?'المقدمة':'كتاب '+S[k][1]):'';
const numL=h=>H[h][2]?H[h][2].map(yr).join('–'):'—';
const FLT=[['الكل',()=>1],['مرفوع وقدسي',h=>H[h][3]<=1],['موقوف ومقطوع',h=>H[h][3]===2||H[h][3]===3],['له أكثر من طريق',h=>H[h][4]>=0&&(byG[H[h][4]]||[]).length>1],['في الصحيحين',h=>both.has(h)]];
let flt=0,secLim=40;const back={};
function browse(h){$('hd').hidden=true;$('br').hidden=false;$('res').innerHTML='';$('hs').textContent='';const m=h.match(/^([bs])-(\d+)$/);
  if(!m){$('br').innerHTML=`<div class="sv">${BOOKS.map((b,i)=>`<button data-go="b-${i}"><img data-saql-view="book-${i+1}" src="img/book-${i+1}.png" width="360" height="270" alt=""><b style="color:${b[2]}">${b[0]}</b><span class="mut">الأحاديث: ${nf(ORD[i].length)}</span></button>`).join('')}</div>`;$('ex').hidden=false;$('br').insertAdjacentHTML('beforeend','<p class="mut" style="margin:16px 0 0">نسخة تجريبية لم يراجعها طالب علم بعد. لا تحكم بها على حديث ولا على راوٍ.</p>')}
  else if(m[1]==='b'){const b=+m[2],ks=S.map((_,k)=>k).filter(k=>S[k][0]===b),mx=ORD[b].reduce((a,h)=>Math.max(a,H[h][2]?H[h][2].at(-1):0),0);
    $('br').innerHTML=`<div class="cr"><button data-go="hadith">الكتب الستة</button></div><div class="bh"><img src="img/book-${b+1}.png" width="360" height="270" alt=""><div><h2>${BOOKS[b][0]}</h2><p class="mut">الأبواب الكبرى: ${nf(ks.length)}، النصوص: ${nf(ORD[b].length)}</p></div></div>
    <form id="jf"><input class="in" id="jn" inputmode="numeric" autocomplete="off" placeholder="انتقل إلى رقم، من ١ إلى ${yr(mx)}" aria-label="رقم الحديث"><button class="chip">انتقال</button></form><p id="je" class="wr" role="status"></p>
    <div class="ks">${ks.map(k=>`<button data-go="s-${k}" style="--c:${BOOKS[b][2]}"><b>${esc(kt(k))}</b><span class="mut">الأحاديث: ${nf(S[k].length-2)}</span></button>`).join('')}</div>`;
    $('jf').onsubmit=e=>{e.preventDefault();const n=parseInt(west($('jn').value),10),hit=n>0&&byNumber(BOOKS[b][1]+' '+n);if(hit&&hit.length>1){$('qh').value=BOOKS[b][1]+' '+n;search()}else if(hit&&hit.length)go('h-'+hit[0]);else $('je').textContent=`لا يوجد حديث بهذا الرقم. الأرقام من ١ إلى ${yr(mx)}.`}}
  else{const k=+m[2],b=S[k][0],prev=S[k-1]?.[0]===b,next=S[k+1]?.[0]===b;secLim=back[h]?.lim||40;
    $('br').innerHTML=`<div class="cr"><button data-go="hadith">الكتب الستة</button> › <button data-go="b-${b}">${BOOKS[b][0]}</button></div><h2 class="st">${esc(kt(k))}</h2><div class="ex" id="fl">${FLT.map((f,i)=>{const n=S[k].slice(2).filter(f[1]).length;return`<button class="chip" data-f="${i}" aria-pressed="${i===flt}" ${n?'':'disabled'} style="--c:${BOOKS[b][2]}">${f[0]} ${nf(n)}</button>`}).join('')}</div><div class="res" id="sl"></div>
    <div class="nv"><button class="chip" ${prev?`data-go="s-${k-1}"`:'disabled'}>→ ${prev?esc(kt(k-1)):'السابق'}</button><button class="chip" ${next?`data-go="s-${k+1}"`:'disabled'}>${next?esc(kt(k+1)):'التالي'} ←</button></div>`;list(k)}
  $('ex').hidden=!!m;$('had').scrollTop=back[h]?.y||0}
async function list(k){const b=S[k][0],key=location.hash,all=S[k].slice(2);let hs=all.filter(FLT[flt][1]);if(!hs.length){flt=0;hs=all;$('fl')?.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f==='0'))}
  if(!bookIn.has(b)||!bookIn.has(6)){$('sl').innerHTML='<p class="mut">تحميل الأحاديث…</p>';try{await Promise.all([matnBook(b),matnBook(6)])}catch(e){if($('sl')){$('sl').innerHTML='<p>تعذّر تحميل الأحاديث.</p><button class="lk" id="rt">أعد المحاولة</button>';$('rt').onclick=()=>list(k)}return}if(location.hash!==key||!$('sl'))return}
  const cnt={},seen={};all.forEach(h=>{const n=H[h][2]?.[0];if(n)cnt[n]=(cnt[n]||0)+1});const ord={};all.forEach(h=>{const n=H[h][2]?.[0];if(n){seen[n]=(seen[n]||0)+1;ord[h]=seen[n]}});
  $('sl').innerHTML=hs.slice(0,secLim).map(h=>{const t=M[h][0],n=(byH[h]||[]).length,c=H[h][2]?.[0];return`<button data-h="${h}" class="hr"><span class="hn" style="--c:${BOOKS[b][2]}">${numL(h)}${c&&cnt[c]>1?`<small>${nf(ord[h])} من ${nf(cnt[c])}</small>`:''}${H[h][6]?'<small>تقديري</small>':''}</span><span><q>${esc(t.slice(0,150))}${t.length>150?'…':''}</q><span class="mut">${[TYP[H[h][3]],n?'الأسانيد: '+nf(n):'بلا سلسلة مسجلة',both.has(h)?'في الصحيحين':''].filter(Boolean).join('، ')}</span></span></button>`}).join('')+(hs.length>secLim?`<button id="sm" style="text-align:center">عرض المزيد (${nf(hs.length-secLim)})</button>`:'');
  if($('sm'))$('sm').onclick=()=>{secLim+=60;list(k)};if(back[key.slice(1)]?.y){$('had').scrollTop=back[key.slice(1)].y}}
$('br').onclick=e=>{const t=e.target.closest('[data-go],[data-h],[data-f]');if(!t||t.disabled)return;const c=location.hash.slice(1);if(t.dataset.f){flt=+t.dataset.f;secLim=40;delete back[c];$('fl').querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===t));return list(+c.slice(2))}
  if(t.dataset.h){back[c]={y:$('had').scrollTop,lim:secLim};go('h-'+t.dataset.h)}else{const g=t.dataset.go;if(c[0]==='s'||g[0]==='s')delete back[g];go(g)}};
const comp=c=>c[c.length-1];
function pick(h){const own=byH[h]||[],g=H[h][4],all=g<0?own:byG[g];const cs=new Set(own.map(k=>comp(C[k])));return[own,all.filter(k=>cs.has(comp(C[k]))&&!isPH(comp(C[k]))||own.includes(k)),all]}
async function hadith(h){
  cur=h;const x=H[h],my=h,P=pick(h);scope=P[1].length>P[0].length?1:P[2].length>P[0].length&&P[0].length<2?2:0;$('hd').hidden=false;$('br').hidden=true;$('res').innerHTML='';$('hs').textContent='';
  const ord=ORD[x[0]],at=POS[h],nav=(q)=>`<div class="nv"><button class="chip" ${at?`data-h="${ord[at-1]}"`:'disabled'}>→ السابق</button><button class="chip" data-go="${S[SEC[h]]?'s-'+SEC[h]:'hadith'}">${q}</button><button class="chip" ${at<ord.length-1?`data-h="${ord[at+1]}"`:'disabled'}>التالي ←</button></div>`;
  const cr=`<div class="cr"><button data-go="hadith">الكتب الستة</button> › <button data-go="b-${x[0]}">${BOOKS[x[0]][0]}</button> › <button data-go="s-${SEC[h]}">${esc(kt(SEC[h]))}</button></div>`;
  $('hd').innerHTML=cr+`<div class="page"><h2>${esc(hname(h))}</h2><p class="mut">تحميل النص…</p></div>`;
  let t;try{t=(await get(`t/${h/600|0}.json`))[h%600]}catch(e){if(cur===my)$('hd').innerHTML='<div class="page"><p>تعذّر تحميل نص الحديث.</p><button class="lk" onclick="hadith(cur)">أعد المحاولة</button></div>';return}
  if(cur!==my)return;
  const seg=(a,b)=>{let s='',p=a;for(const[r,u,v]of t[3]){if(u<p||v>b)continue;s+=esc(t[0].slice(p,u))+`<a data-r="${r}" role="button" tabindex="0">${esc(t[0].slice(u,v))}</a>`;p=v}return s+esc(t[0].slice(p,b))};
  const n=t[0].length,txt=t[1]>=0?`<span class="is">${seg(0,t[1])}</span>${seg(t[1],t[2])}<span class="is">${seg(t[2],n)}</span>`:seg(0,n);
  const g=x[4]<0?[h]:H.flatMap((q,i)=>q[4]===x[4]?[i]:[]);
  $('hd').innerHTML=cr+nav('فهرس الباب')+`<div class="page"><h2>${esc(hname(h))} ${TYP[x[3]]?`<span class="mut" style="font-weight:400;font-size:14px">${TYP[x[3]]}</span>`:''}</h2>${x[6]?'<p class="mut" style="margin:0">الرقم تقديري، استنتجناه من موضع الحديث في الكتاب.</p>':''}${x[5]?.length?`<p class="mut" style="margin:0">يشمل أيضًا: ${x[5].map(yr).join('، ')}</p>`:''}<div class="t ${n>900?'clip':''}" id="tx">${txt}</div>${n>900?'<button class="lk" id="fx">عرض النص كاملًا</button>':''}</div>
  ${P[2].length?`<h3>شجرة الإسناد</h3><div class="seg">${[['هذا الموضع',0],['عن الصحابي نفسه',1],['كل الطرق',2]].map(([l,k])=>`<button data-s="${k}" ${P[k].length?'':'disabled'}>${l}<br>${nf(P[k].length)}</button>`).join('')}</div><p id="mad"></p>
  <div class="tw"><div class="zb"><button data-t="1.25" aria-label="تكبير الشجرة">+</button><button data-t=".8" aria-label="تصغير الشجرة">−</button><button data-t="0" aria-label="ملاءمة الشجرة للشاشة">⤢</button><button class="lk" id="tonet" style="width:auto;font-size:15px">شاهدها ثلاثية الأبعاد</button></div><div id="ts"></div></div>
  <h3>الأسانيد</h3><ul class="ch" id="cl"></ul>`:x[3]===9?'<h3>شجرة الإسناد</h3><p>هذا النص غير موجود في القاعدة الأصلية، فأضفناه من نسخة أخرى. لذلك لا توجد له سلسلة مسجلة ولا روابط للرواة، وأغلب هذه النصوص معلّقات.</p>':'<h3>شجرة الإسناد</h3><p>القاعدة لا تسجّل سلسلة لهذا النص، وأغلب ذلك في الموقوفات والمقطوعات. رواته في النص أعلاه قابلون للضغط.</p>'}
  ${g.length>1?`<h3>مواضعه في الكتب الستة <span class="mut">${nf(g.length)}</span></h3><p class="mut">بحسب تجميع القاعدة للأحاديث المتفقة في المعنى.</p><div class="pl">${g.map(i=>`<button data-h="${i}" ${i===h?'aria-current="true"':''}>${esc(hname(i))}</button>`).join('')}</div>`:''}`+`<div style="margin-top:22px">${nav('فهرس الباب')}</div>`;
  if($('fx'))$('fx').onclick=()=>{$('tx').classList.remove('clip');$('fx').remove()};
  if(P[2].length)tree(P);$('had').scrollTop=0}
let T,tz=1;
function build(ks){ // من النبي ﷺ إلى أصحاب الكتب
  const N=new Map([['P',{k:'P',t:'رسول الله ﷺ',i:-1,n:ks.length}]]),E=new Map(),paths=[];
  for(const k of ks){const c=C[k],b=H[c[0]][0],p=[];if(H[c[0]][3]<=1)p.push('P');
    for(let j=c.length-1;j>=3;j--){const i=c[j],key=isPH(i)?`p${i}_${c[j-1]}_${j}`:'n'+i;if(!p.includes(key)){p.push(key);if(!N.has(key))N.set(key,{k:key,t:nm(i),i,n:0,ph:isPH(i)})}}
    if(R[c[2]]&&c[2]!==b){const key='n'+c[2];if(!p.includes(key)){p.push(key);if(!N.has(key))N.set(key,{k:key,t:nm(c[2]),i:c[2],n:0})}}
    const bk='b'+b;if(!N.has(bk))N.set(bk,{k:bk,t:BOOKS[b][0],i:b,b,n:0});p.push(bk);
    p.forEach((y,j)=>{if(y!=='P')N.get(y).n++;if(j){const e=p[j-1]+'>'+y,z=E.get(e)||{a:p[j-1],b:y,n:0,bs:new Set()};z.n++;z.bs.add(b);E.set(e,z)}});paths.push(p)}
  if(!paths.some(p=>p[0]==='P'))N.delete('P');
  return{N,E:[...E.values()],paths}}
function madar(G){const cs=new Set(G.paths.map(p=>p.find(k=>k!=='P')));let best=null;
  const n=G.paths.length;for(const x of G.N.values()){if(x.i<0||x.b!=null||x.ph||cs.has(x.k))continue;const d=G.paths.reduce((s,p)=>{const j=p.indexOf(x.k);return j<0?s:s+j},0)/x.n;if(!best||x.n>best.n||x.n===best.n&&d>best.d)best={...x,d}}
  return{n,best,cs}}
function layout(G){
  const{N,E}=G;for(const x of N.values())x.l=0;const nN=N.size;
  for(let it=0;it<Math.min(nN,16);it++){let ch=0;for(const e of E){const a=N.get(e.a),b=N.get(e.b);if(b.l<a.l+1&&a.l<15){b.l=a.l+1;ch=1}}if(!ch)break}
  let mx=0;for(const x of N.values())if(x.b==null)mx=Math.max(mx,x.l);for(const x of N.values())if(x.b!=null)x.l=mx+1;
  // تقريب كل راوٍ من تلاميذه
  for(let it=0;it<16;it++)for(const x of N.values()){if(x.b!=null||x.k==='P')continue;let m=99;for(const e of E)if(e.a===x.k)m=Math.min(m,N.get(e.b).l);const up=E.some(e=>e.b===x.k&&e.a!=='P');if(m<99&&m-1>x.l&&up)x.l=m-1}
  const Ls=[];const add=(n)=>(Ls[n.l]||=[]).push(n);for(const x of N.values()){x.w=x.b!=null?112:x.k==='P'?130:118;x.up=[];x.dn=[];add(x)}
  for(const e of E){const a=N.get(e.a),b=N.get(e.b);e.p=[a];let pr=a;for(let l=a.l+1;l<b.l;l++){const d={d:1,l,w:14,up:[],dn:[]};add(d);pr.dn.push(d);d.up.push(pr);e.p.push(d);pr=d}pr.dn.push(b);b.up.push(pr);e.p.push(b)}
  for(let l=0;l<Ls.length;l++)Ls[l]||=[];
  Ls.forEach(a=>a.forEach((n,i)=>n.o=i));const avg=(l,f)=>l.length?l.reduce((s,n)=>s+f(n),0)/l.length:null;
  for(let it=0;it<14;it++){const dn=it%2===0,s=dn?Ls:[...Ls].reverse();for(const a of s){a.forEach(n=>{const m=avg(dn?n.up:n.dn,q=>q.o/(Ls[q.l].length||1));n.m=m??n.o/a.length});a.sort((p,q)=>p.m-q.m);a.forEach((n,i)=>n.o=i)}}
  const gap=12,put=a=>{const n=a.length;if(!n)return;const f=[],b=[];for(let i=0;i<n;i++)f[i]=i?Math.max(a[i].g,f[i-1]+(a[i-1].w+a[i].w)/2+gap):a[i].g;for(let i=n-1;i>=0;i--)b[i]=i<n-1?Math.min(a[i].g,b[i+1]-(a[i+1].w+a[i].w)/2-gap):a[i].g;for(let i=0;i<n;i++)a[i].x=(f[i]+b[i])/2};
  for(const a of Ls){let x=0;for(const n of a){n.g=x+n.w/2;x+=n.w+gap}a.forEach(n=>n.g-=x/2);put(a)}
  for(let it=0;it<24;it++){const s=it%2?Ls:[...Ls].reverse();for(const a of s){a.forEach(n=>{const u=avg(n.up,q=>q.x),d=avg(n.dn,q=>q.x);n.g=u==null?d??n.x:d==null?u:(u+d)/2});put(a)}}
  let x0=1e9,x1=-1e9;for(const a of Ls)for(const n of a){x0=Math.min(x0,n.x-n.w/2);x1=Math.max(x1,n.x+n.w/2)}
  G.w=x1-x0+20;G.h=Ls.length*92;for(const a of Ls)for(const n of a){n.x-=x0-10;n.y=n.l*92+34}return G}
function tree(P){
  document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===scope));
  const ks=P[scope];T=layout(build(ks));const m=madar(T),mk=m.best;T.ks=ks;
  const cn=[...m.cs].map(k=>T.N.get(k)).filter(x=>x&&!x.ph&&x.b==null);
  let s='',mark=null;
  if(ks.length===1)s='طريق واحد. وسّع النطاق إن وُجدت طرق أخرى.';
  else if(cn.length>1)s=`${nf(cn.length)} من الصحابة ومن في موضعهم في هذه الطرق. أكثرهم طرقًا: <b>${esc(cn.sort((a,b)=>b.n-a.n)[0].t)}</b>.`;
  else if(mk&&mk.n===m.n){mark=mk.k;s=`<b>مدار الإسناد: ${esc(mk.t)}</b>. تلتقي عنده الطرق كلها (${nf(m.n)})، ثم تتفرق عنه.`}
  else if(mk&&mk.n>1){s=`تتفرق الطرق من الصحابي نفسه، فلا مدار واحد لها. أكثر من تدور عليه: <b>${esc(mk.t)}</b> في ${nf(mk.n)} من ${nf(m.n)}.`;mark=mk.k}
  else s='تتفرق الطرق من الصحابي نفسه، فلا مدار واحد لها.';
  $('mad').innerHTML=s+' <span class="mut">محسوب آليًّا من الكتب الستة وحدها.</span>'+(T.w>5000?'<br><span class="mut">الشجرة واسعة جدًّا في هذا النطاق. عرضها في الشبكة أوضح.</span>':'');
  const wrap=t=>{const w=t.split(' ');if(t.length<17||w.length<2)return[t];let b=[t],d=99;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),c=w.slice(i).join(' ');if(Math.abs(a.length-c.length)<d){d=Math.abs(a.length-c.length);b=[a,c]}}return b};
  const col=e=>e.bs.size>1?NEUT:BOOKS[[...e.bs][0]][2];
  const cv=e=>{let q=`M${e.p[0].x} ${e.p[0].y+(e.p[0].d?0:22)}`;for(let i=1;i<e.p.length;i++){const a=e.p[i-1],b=e.p[i],y0=a.y+(a.d?0:22),y1=b.y-(b.d?0:22),h=(y1-y0)/2;q+=`C${a.x} ${y0+h} ${b.x} ${y1-h} ${b.x} ${y1}`}return q};
  $('ts').innerHTML=`<svg viewBox="0 0 ${T.w} ${T.h}" direction="rtl">${T.E.map(e=>`<path d="${cv(e)}" fill="none" stroke="${col(e)}" stroke-opacity=".75" stroke-width="${1.2+Math.log2(e.n)*1.3}" ${T.N.get(e.a).ph||T.N.get(e.b).ph?'stroke-dasharray="5 5"':''}/>`).join('')}${[...T.N.values()].map(n=>{const l=n.k==='P'?[n.t]:wrap(n.t),mm=n.k===mark,f=n.b!=null?BOOKS[n.b][2]:n.k==='P'?'#fbf4ef':mm?'#ff8f70':n.ph?'none':'#3b1f2d',ink=n.b!=null||n.k==='P'||mm?'#2a1019':'#f8ece7',d=n.i>=6&&!n.ph&&R[n.i][2];
    return`<g class="n" ${n.ph||n.k==='P'?'':`data-r="${n.i}"`}><rect x="${n.x-n.w/2}" y="${n.y-24}" width="${n.w}" height="48" rx="${n.b!=null?24:11}" fill="${f}" ${n.ph?'stroke="#cbabb0" stroke-dasharray="4 4"':''}/>${l.map((t,i)=>`<text x="${n.x}" y="${n.y+(l.length>1?-7+i*15:d?-2:5)+(n.k==='P'?2:0)}" font-size="${n.k==='P'?19:12.5}" style="fill:${ink};${n.k==='P'?'font-family:Amiri,serif;font-weight:700':n.b!=null||mm?'font-weight:600':''}">${esc(t)}</text>`).join('')}${d?`<text x="${n.x}" y="${n.y+(l.length>1?20.5:15)}" font-size="10.5" style="fill:${ink};opacity:.75">ت ${yr(d)}</text>`:''}</g>`}).join('')}</svg>`;
  tz=0;tfit();
  let lim=12;const cl=()=>{$('cl').innerHTML=ks.slice(0,lim).map(k=>{const c=C[k],w=FL.filter(f=>c[1]&f[0]).map(f=>f[1]),n=NT.filter(f=>c[1]&f[0]).map(f=>f[1]);return`<li><span class="bd"><span style="--c:${BOOKS[H[c[0]][0]][2]}">${esc(hname(c[0]))}</span></span><p>${c.slice(2).map(i=>isPH(i)?`<span class="mut">[${esc(nm(i))}]</span>`:`<a data-r="${i}" role="button" tabindex="0">${esc(nm(i))}</a>`).join(' ← ')}</p>${n.length?`<p class="mut">${n.join('، ')}</p>`:''}${w.length?`<p class="wr">يحتاج إلى نظر: ${w.join('، ')}</p>`:''}</li>`}).join('')+(ks.length>lim?`<li><button class="lk" id="cm">عرض بقية الأسانيد (${nf(ks.length-lim)})</button></li>`:'');if($('cm'))$('cm').onclick=()=>{lim=999;cl()}};cl()}
function tfit(k){const c=$('ts'),s=c.firstElementChild,av=c.clientWidth-24,mid=k&&k>0?(c.scrollLeft+c.clientWidth/2)/c.scrollWidth:.5;tz=k>0?Math.max(.15,Math.min(2.5,tz*k)):k===0?Math.min(1.25,av/T.w):Math.max(innerWidth<600?.95:.85,Math.min(1.25,av/T.w));s.setAttribute('width',T.w*tz);s.setAttribute('height',T.h*tz);
  const p=T.N.get('P')||[...T.N.values()][0];c.scrollLeft=k>0?mid*c.scrollWidth-c.clientWidth/2:(p.x*tz+12)-c.clientWidth/2}
function toNet(){const e=new Map(),nodes=new Set();for(const k of T.ks){const c=C[k],b=H[c[0]][0],p=c.slice(2).filter(i=>!isPH(i));p.forEach((i,j)=>{nodes.add(i);const s=j?p[j-1]:null;if(s!=null){const y=i+','+s,z=e.get(y)||{n:0,col:BOOKS[b][2],b};z.n++;if(z.b!==b)z.col=NEUT;e.set(y,z)}});if(p[0]!==b&&p.length){const y=p[0]+','+b;e.set(y,{n:1,col:BOOKS[b][2],b});nodes.add(b)}if(H[c[0]][3]<=1&&p.length){const y='-1,'+p[p.length-1],z=e.get(y)||{n:0,col:NEUT};z.n++;e.set(y,z)}}
  route={edges:e,nodes};sel=-1;$('route').hidden=false;$('route').innerHTML=`طرق ${esc(hname(cur))}: ${nf(T.ks.length)} إسنادًا<div><button id="rb">العودة إلى الشجرة</button><button id="rx">إلغاء الإضاءة</button></div>`;
  $('rb').onclick=()=>go('h-'+cur);$('rx').onclick=()=>{stopPlay();route=null;hotUp();$('route').hidden=true;$('qn').focus({preventScroll:true});$('qn').blur();draw()};go('net');hotUp();flyTo(HOME);if(!calm){playing=1;V.g=0;$('cap').hidden=false;$('play').textContent='■ إيقاف';wake()}}
$('hd').onclick=e=>{const t=e.target.closest('[data-r],[data-h],[data-s],[data-t],[data-go],#tonet');if(!t)return;const d=t.dataset;if(d.go){$('qh').value='';return go(d.go)}if(t.id==='tonet')toNet();else if(d.r!=null)card(+d.r);else if(d.h){$('qh').value='';go('h-'+d.h)}else if(d.s){scope=+d.s;tree(pick(cur))}else if(d.t)tfit(+d.t)};
$('hd').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('a[data-r]')){e.preventDefault();card(+e.target.dataset.r)}};

/* ───── التنقل ───── */
let view='net',START=0;
function setView(v){view=v;$('net').hidden=v!=='net';$('had').hidden=v==='net';$('tnet').setAttribute('aria-selected',v==='net');$('thad').setAttribute('aria-selected',v!=='net');if(v==='net'){$('sh').hidden=false;size()}else if(sel<0)$('sh').hidden=true}
function go(h,f){if(location.hash.slice(1)===h||f&&location.hash==='#'+h)apply();else location.hash=h}
function apply(){const h=location.hash.slice(1),m=h.match(/^([hr])-(\d+)$/);
  if(m&&m[1]==='h'&&+m[2]<H.length){sel=-1;setView('had');if(cur!==+m[2]||!$('hd').innerHTML||$('res').innerHTML||$('hd').hidden)hadith(+m[2]);return}
  if(m&&m[1]==='r'&&+m[2]<R.length&&!isPH(+m[2])){if(view==='net')setView('net');card(+m[2]);return}
  sel=-1;const bm=h.match(/^([bs])-(\d+)$/);if(h==='hadith'||bm&&+bm[2]<(bm[1]==='b'?6:S.length)){cur=-1;setView('had');if(h==='hadith'&&rFilter>=0&&!$('qh').value)return;browse(h);return}
  setView('net');topList();openSheet(false);hotUp();draw();wake()}
$('tnet').onclick=()=>{if(view==='had')lastH=/^([hbs]-\d+|hadith)$/.test(location.hash.slice(1))?location.hash.slice(1):cur>=0?'h-'+cur:'hadith';go('net')};let lastH='hadith';$('thad').onclick=()=>{if(view==='had'){$('qh').value='';rFilter=-1;go('hadith')}else go(lastH)};
addEventListener('hashchange',()=>R&&apply());
$('zoom').onclick=e=>{const z=e.target.dataset.z;if(z==null)return;touch();if(z==='top')flyTo(V.pitch>1.2?HOME:{...HOME,yaw:0,pitch:1.52,ty:.4});else if(+z)flyTo({z:Math.max(.7,Math.min(9,V.z*z))});else flyTo(HOME)};$('play').onclick=()=>{touch();play()};
$('info').onclick=()=>$('dg').showModal();
function chips(){$('chips').innerHTML=BOOKS.map((b,i)=>`<button class="chip" data-b="${i}" aria-pressed="${!!on[i]}" style="--c:${b[2]}"><i></i>${b[1]}</button>`).join('')}
$('tf').innerHTML='<option value="0">كل الطبقات</option>'+TAB.slice(1).map((t,i)=>`<option value="${i+1}">${t}</option>`).join('');$('tf').onchange=e=>{tabF=+e.target.value;upd()};
function upd(){stopPlay();route=null;$('route').hidden=true;rebuild();if(sel<0)topList()}
$('chips').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;const i=+b.dataset.b;if(on.every(x=>x))on=on.map((_,k)=>k===i?1:0);else{on[i]^=1;if(!on.some(x=>x))on=[1,1,1,1,1,1]}const s=$('chips').scrollLeft;chips();$('chips').scrollLeft=s;upd()};
(async()=>{let got=0;const cb=n=>{got+=n;$('load').querySelector('i').style.width=Math.min(100,got/5.2e6*100)+'%'};
  try{[R,L,C,H,SC,S]=await Promise.all(['narrators.json','links.json','chains.json','hadiths.json','scene.json','index.json'].map(p=>get(p,cb)))}catch(e){$('lt').innerHTML='تعذّر تحميل البيانات. <button class="lk" onclick="location.reload()">أعد المحاولة</button>';return}
  C.forEach((c,k)=>{(byH[c[0]]||=[]).push(k);const g=H[c[0]][4];if(g>=0)(byG[g]||=[]).push(k)});
  S.forEach((s,k)=>{for(let j=2;j<s.length;j++){const h=s[j];SEC[h]=k;POS[h]=ORD[s[0]].length;ORD[s[0]].push(h)}});
  {const k0=new Set,k1=new Set;for(const c of C){const g=H[c[0]][4];if(g<0||isPH(c[c.length-1]))continue;const k=g+'|'+c[c.length-1];if(H[c[0]][0]===0)k0.add(k);if(H[c[0]][0]===1)k1.add(k)}for(const c of C){const k=H[c[0]][4]+'|'+c[c.length-1];if(k0.has(k)&&k1.has(k)&&H[c[0]][0]<2)both.add(c[0])}}
  adj=R.map(()=>({t:[],s:[]}));for(const e of L){const n=e[2]+e[3]+e[4]+e[5]+e[6]+e[7];adj[e[1]].t.push([e[0],n]);adj[e[0]].s.push([e[1],n])}adj.forEach(a=>{a.t.sort((x,y)=>y[1]-x[1]);a.s.sort((x,y)=>y[1]-x[1])});
  const F=(b,n)=>H.findIndex(h=>h[0]===b&&h[2]&&h[2][0]===n);START=F(0,1);
  $('ex').innerHTML=[['إنما الأعمال بالنيات',F(0,1)],['بني الإسلام على خمس',F(0,8)],['الدين النصيحة',F(1,55)],['لا يؤمن أحدكم حتى يحب لأخيه',F(0,13)],['من حسن إسلام المرء',F(3,2317)]].filter(x=>x[1]>=0).map(x=>`<button class="chip" data-h="${x[1]}">${x[0]}</button>`).join('');
  $('ex').onclick=e=>{const b=e.target.closest('[data-h]');if(b){$('qh').value='';rFilter=-1;go('h-'+b.dataset.h)}};
  const sus=C.filter(c=>c[1]&248).length,nn=R.filter(r=>r[1]>0).length;
  $('dt').innerHTML=`<p>${nf(H.length)} نصًّا و${nf(C.length)} إسنادًا و${nf(nn)} راويًا من الكتب الستة.</p><p><b>هذه نسخة أولى لم يراجعها طالب علم بعد. لا تعتمد عليها في الحكم على حديث أو راوٍ.</b></p><ul><li>المصدر: قاعدة <a href="https://huggingface.co/datasets/emadjumaah/hadith-kg">الجامع</a> لعماد جمعة، برخصة <a href="https://creativecommons.org/licenses/by/4.0/deed.ar">CC BY 4.0</a>. اقتصرنا على الكتب الستة وأضفنا العلامات والأرقام والرسوم.</li><li>أرقام الأحاديث من <a href="https://github.com/fawazahmed0/hadith-api">hadith-api</a> بمطابقة آلية للنصوص. منها ${nf(H.filter(h=>h[6]).length)} رقمًا تقديريًّا عليها علامة، و${nf(H.filter(h=>!h[2]).length)} نصًّا بلا رقم تظهر بترتيبها في القاعدة.</li><li>${nf(sus)} إسنادًا عليها علامة «يحتاج إلى نظر». العلامة تنبيه آلي وليست حكمًا.</li><li>${nf(H.filter(h=>h[3]===9).length)} نصًّا غابت عن القاعدة فأضفناها من hadith-api بلا سلاسل، وأغلبها معلّقات.</li><li>أسماء الأبواب عرّبناها من فهرس hadith-api. «في الصحيحين» تعني أن المعنى ورد فيهما عن الصحابي نفسه بحسب تجميع القاعدة، وهو حساب آلي.</li><li>حكم القاعدة على الأحاديث غير معروض، لأنه بلا مصدر مذكور.</li><li>في المشهد: الارتفاع هو الطبقة. الصحابة في الأعلى، ثم ينزل الإسناد طبقة بعد طبقة حتى الكتب على القاعدة. موضع الراوي حول المركز للتوزيع فقط ولا معنى له. لون الراوي هو الكتاب الغالب على رواياته، والفاتح لمن توزعت رواياته. عند التصغير تظهر الروابط الأقوى فقط.</li><li>المدار يُحسب من الكتب الستة وحدها، وقد يختلف إذا أضيفت كتب أخرى.</li></ul>`;
  initGL(SC);SC=null;chips();rebuild();$('load').remove();if(calm){V.in=1;V.g=13}else{intro=1;spin=14000}apply();try{const q=sessionStorage.getItem('q');if(q&&location.hash==='#hadith'){sessionStorage.removeItem('q');$('qh').value=q;search()}}catch(e){}if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('../sw.js').catch(()=>{});new ResizeObserver(size).observe($('net'));document.addEventListener('visibilitychange',()=>document.hidden||wake());document.fonts?.ready.then(draw);document.fonts?.load('600 15px "Readex Pro"','ا').then(draw,()=>{});document.fonts?.load('700 20px Amiri','ا').then(draw,()=>{});
})();
