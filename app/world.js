'use strict';
// عارض WebGL 2 مبني على إضاءة محرّك «صقل»: الشبكات من C++، والنسخ المتكررة تُرسم دفعة واحدة.
window.World=function(canvas,scene){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2');
  const F=2.6,BG=[.106,.043,.075];
  const COM=`#version 300 es
precision highp float;
uniform float yaw,pitch,dist,aspect,oy,g,dim;uniform vec3 tgt;
vec3 orbit(vec3 v){float c=cos(yaw),s=sin(yaw);v=vec3(v.x*c+v.z*s,v.y,v.z*c-v.x*s);c=cos(pitch);s=sin(pitch);return vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);}
vec4 clip(vec3 p){float w=dist-p.z;return vec4(${F}*p.x/aspect,${F}*p.y+oy*w,1.002*w-.1002,w);}
float show(float t){return smoothstep(t-1.,t,g);}
`;
  const LIT=`#version 300 es
precision highp float;
in vec3 N,V,C;in float K;out vec4 frag;uniform float rough,metal,dist,glow;
void main(){vec3 n=normalize(gl_FrontFacing?N:-N),v=normalize(V),r=reflect(-v,n),al=pow(C,vec3(2.2));
 float key=max(0.,dot(n,normalize(vec3(-.7,1.,.6)))),fill=.30+.16*n.y+.16*n.x;
 float band=pow(max(0.,dot(r,normalize(vec3(-.7,.85,.45)))),mix(95.,3.,rough)),rim=pow(max(0.,dot(r,normalize(vec3(.86,.3,-.4)))),mix(44.,2.,rough));
 vec3 f0=mix(vec3(.042),al,metal),Fr=f0+(1.-f0)*pow(1.-clamp(dot(n,v),0.,1.),5.);
 vec3 c=al*(1.-metal)*(fill+.85*key+glow)+Fr*(.25+.18*r.y+(5.*band+2.*rim)*(1.-.78*rough));
 c=pow(max(c,vec3(0.))/(1.+.32*max(c,vec3(0.))),vec3(1./2.2));
 float fog=smoothstep(dist*.86,dist+1.7,length(V))*.55;
 frag=vec4(mix(c,vec3(${BG}),max(fog,K)),1.);}`;
  function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}}
  const HD=COM+'layout(location=0) in vec3 position;layout(location=1) in vec3 normal;\nout vec3 N,V,C;out float K;\n';
  const Pm=prog(HD+`uniform vec4 at;uniform float turn,k,fade;uniform vec3 base;
void main(){float c=cos(turn),s=sin(turn);vec3 q=position*k,n=normal;q=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
 vec3 p=orbit(q+at.xyz-tgt);N=orbit(n);V=vec3(0,0,dist)-p;C=base;K=fade;gl_Position=clip(p);}`,LIT);
  const Pb=prog(HD+`layout(location=2) in vec4 I;layout(location=3) in vec4 J;uniform float size;
void main(){float s=show(J.w);vec3 p=orbit(I.xyz+vec3(0,(1.-s)*.3,0)+position*I.w*size*s*mix(1.,.55,dim)-tgt);
 N=orbit(normal);V=vec3(0,0,dist)-p;C=J.rgb;K=dim*.8;gl_Position=s<.01?vec4(2,2,2,1):clip(p);}`,LIT);
  const Pt=prog(HD+`layout(location=2) in vec4 A;layout(location=3) in vec4 B;layout(location=4) in vec3 Q;uniform float size;
void main(){float s=show(B.w);vec3 d=B.xyz-A.xyz,q=normalize(d+vec3(1e-6)),h=normalize(cross(abs(q.y)<.9?vec3(0,1,0):vec3(1,0,0),q)),w=cross(q,h);
 vec3 o=h*position.x+w*position.z,p=orbit(A.xyz+d*position.y*s+o*A.w*size-tgt);N=orbit(h*normal.x+w*normal.z);V=vec3(0,0,dist)-p;C=Q;K=0.;gl_Position=s<.01?vec4(2,2,2,1):clip(p);}`,LIT);
  const Pl=prog(COM+`layout(location=0) in vec3 a;layout(location=1) in vec4 c;layout(location=2) in vec2 w;uniform float th;out vec4 k;
void main(){vec3 p=orbit(a-tgt);float f=1.-.6*smoothstep(dist*.9,dist+1.6,dist-p.z);k=vec4(c.rgb,c.a*f*clamp(dist/3.,.35,1.)*mix(1.,.1,dim)*show(w.y)*smoothstep(th-1.,th,w.x));gl_Position=clip(p);}`,`#version 300 es
precision mediump float;in vec4 k;out vec4 o;void main(){o=k;}`);
  const Pg=prog(`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,1.,1.);}`,`#version 300 es
precision mediump float;in vec2 q;out vec4 o;uniform float aspect,oy;void main(){vec2 d=(q-vec2(0.,oy))*vec2(min(aspect,1.3),1.);o=vec4(vec3(${BG})+vec3(.13,.05,.08)*exp(-1.9*dot(d,d)),1.);}`);
  const buf=(t,d,m)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,m||gl.STATIC_DRAW);return b};
  const M={};for(const p of scene.parts){const v=buf(gl.ARRAY_BUFFER,new Float32Array(p.vertices)),i=buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(p.indices));M[p.id]={v,i,n:p.indices.length,p}}
  function vao(m,inst){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,m.v);for(let k=0;k<2;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12)}
    if(inst){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const st=inst.reduce((s,x)=>s+x,0)*4;let o=0;inst.forEach((s,k)=>{gl.enableVertexAttribArray(2+k);gl.vertexAttribPointer(2+k,s,gl.FLOAT,false,st,o);gl.vertexAttribDivisor(2+k,1);o+=s*4});a.b=b;a.f=st/4}
    a.n=0;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bindVertexArray(null);return a}
  const stat=scene.parts.filter(p=>!/^(bead|beadlo|link)$/.test(p.id)).map(p=>({p,a:vao(M[p.id]),n:M[p.id].n}));
  const hi=vao(M.bead,[4,4]),lo=vao(M.beadlo,[4,4]),hot=vao(M.bead,[4,4]),tb=vao(M.link,[4,4,3]);
  const la=gl.createVertexArray(),lb=gl.createBuffer();let ln=0;gl.bindVertexArray(la);gl.bindBuffer(gl.ARRAY_BUFFER,lb);[[3,0],[4,12],[2,28]].forEach(([s,o],k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,s,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
  const put=(a,d)=>{gl.bindBuffer(gl.ARRAY_BUFFER,a.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);a.n=d.length/a.f};
  let W=1,H=1,st;
  const api={
    nodes(d){const k=8*900;put(hi,d.slice(0,k));put(lo,d.slice(k))},hot(d){put(hot,d)},tubes(d){put(tb,d)},
    lines(d){gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);ln=d.length/9},
    size(w,h,d){W=w;H=h;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)},
    project(x,y,z){const s=st;x-=s.tgt[0];y-=s.tgt[1];z-=s.tgt[2];const X=x*s.cy+z*s.sy,Z=z*s.cy-x*s.sy,Y=y*s.cp-Z*s.sp,D=y*s.sp+Z*s.cp,w=s.dist-D;return w<.12?null:[(F*X/s.aspect/w+1)*W/2,(1-F*Y/w-s.oy)*H/2,D]},
    set(s){st={...s,cy:Math.cos(s.yaw),sy:Math.sin(s.yaw),cp:Math.cos(s.pitch),sp:Math.sin(s.pitch),aspect:W/H}},
    draw(books){const s=st,use=P=>{gl.useProgram(P.p);const u=P.u;for(const k of['yaw','pitch','dist','aspect','oy','g','dim'])if(u[k])gl.uniform1f(u[k],s[k]);if(u.tgt)gl.uniform3fv(u.tgt,s.tgt);if(u.glow)gl.uniform1f(u.glow,.12);return u};
      gl.viewport(0,0,canvas.width,canvas.height);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(la);use(Pg);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
      let u=use(Pm);const rgb=c=>gl.uniform3f(u.base,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255);
      for(const{p,a,n}of stat){gl.bindVertexArray(a);gl.uniform1f(u.rough,p.rough);gl.uniform1f(u.metal,p.metal);
        if(p.id.startsWith('book_')){const lea=/cover|back|spine/.test(p.id);for(const b of books){rgb(lea?b.color:p.color);gl.uniform4f(u.at,b.x,b.y,b.z,0);gl.uniform1f(u.turn,b.turn);gl.uniform1f(u.k,b.k);gl.uniform1f(u.fade,b.fade);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,0)}}
        else{rgb(p.color);gl.uniform4f(u.at,0,0,0,0);gl.uniform1f(u.turn,0);gl.uniform1f(u.k,1);gl.uniform1f(u.fade,p.id.startsWith('ring')?.35:0);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,0)}}
      u=use(Pb);gl.uniform1f(u.rough,.35);gl.uniform1f(u.metal,0);gl.uniform1f(u.size,s.size);
      for(const[a,m]of[[hi,M.bead],[lo,M.beadlo]])if(a.n){gl.bindVertexArray(a);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,a.n)}
      if(hot.n){gl.uniform1f(u.dim,0);gl.uniform1f(u.glow,.3);gl.bindVertexArray(hot);gl.drawElementsInstanced(gl.TRIANGLES,M.bead.n,gl.UNSIGNED_INT,0,hot.n)}
      if(tb.n){u=use(Pt);gl.uniform1f(u.rough,.4);gl.uniform1f(u.metal,0);gl.uniform1f(u.glow,.4);gl.uniform1f(u.size,s.size);gl.bindVertexArray(tb);gl.drawElementsInstanced(gl.TRIANGLES,M.link.n,gl.UNSIGNED_INT,0,tb.n)}
      if(ln){u=use(Pl);gl.uniform1f(u.th,s.th);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(la);gl.drawArrays(gl.LINES,0,ln);gl.depthMask(true)}
      gl.bindVertexArray(null);canvas.dataset.saqlBuild=scene.build;canvas.dataset.frames=1+ +(canvas.dataset.frames||0)}
  };
  if(gl.getError())throw Error('GL');return api};
