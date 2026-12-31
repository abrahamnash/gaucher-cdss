/* The opening picture: a thigh bone drawn by formula, lit like glass, with light rays traced through it.
   m: how much light the marrow holds (its fat). d: size of the dead area. It illustrates; it measures nothing. */
(function(root){
const VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
const FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float T,Y,M,D,G,S;uniform vec3 C;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float el(vec3 p,vec3 c,vec3 r){vec3 q=(p-c)/r;return(length(q)-1.)*min(r.x,min(r.y,r.z));}
float cp(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,e=b-a;float t=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*t)-mix(r,s,t);}
float sm(float a,float b,float k){float g=max(k-abs(a-b),0.)/k;return min(a,b)-g*g*k*.25;}
float bone(vec3 p){float hd=el(p,vec3(0),vec3(24.5,24,24.5)),nk=cp(p,vec3(7,5,0),vec3(37,31,-2),13.2,17.),gt=el(p,vec3(48,24,-5),vec3(14.5,21,17)),lt=el(p,vec3(25,62,-10),vec3(9,12,9)),sh=cp(p,vec3(38,40,-2),vec3(28,330,3),17.6,13.);
 return sm(sm(sm(sm(hd,nk,11.),gt,15.),sh,20.),lt,11.)+.55*(n3(p*.085)-.5);}
vec3 nr(vec3 p){vec2 e=vec2(.6,0);return normalize(vec3(bone(p+e.xyy)-bone(p-e.xyy),bone(p+e.yxy)-bone(p-e.yxy),bone(p+e.yyx)-bone(p-e.yyx)));}
float les(vec3 p){vec3 q=p-vec3(-1.5,-8.5,3.);float r=4.+16.5*D;return length(q*vec3(.92,1.18,1.))-r+5.*(n3(p*.12+3.)-.5)+2.2*(n3(p*.31)-.5);}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/min(R.x*.72,R.y);float cy=cos(Y),sy=sin(Y),ct=cos(.17),st=sin(.17);
 mat3 ry=mat3(cy,0,-sy,0,1,0,sy,0,cy),rz=mat3(ct,st,0,-st,ct,0,0,0,1);
 vec3 ro=vec3((u.x-C.x)*C.z,-(u.y-C.y)*C.z,-420.),rd=normalize(vec3(u.x*.05,-u.y*.05,1.));vec3 pv=vec3(20,46,0);ro=ry*(rz*ro)+pv;rd=ry*(rz*rd);
 vec3 bg=mix(vec3(.004,.007,.010),vec3(.018,.040,.050),exp(-dot(u-C.xy*.8,u-C.xy*.8)*1.9));vec3 col=bg;
 vec3 lc=transpose(rz)*(transpose(ry)*(vec3(-1.5,-8.5,3.)-pv));vec2 ls=vec2(lc.x/C.z+C.x,-lc.y/C.z+C.y);
 float t=300.,d=0.,md=99.;bool hit=false;for(int i=0;i<76;i++){d=bone(ro+rd*t);md=min(md,d);if(d<.1){hit=true;break;}t+=d*.92;if(t>560.)break;}
 if(hit){vec3 p=ro+rd*t,n=nr(p),v=-rd;float f=pow(1.-max(dot(n,v),0.),2.6);
  vec3 L=normalize(rz*vec3(0));L=ry*(rz*normalize(vec3(-.55,-.8,-.55)));vec3 K=ry*(rz*normalize(vec3(.9,.1,.5)));
  float df=max(dot(n,L),0.),sp=pow(max(dot(reflect(-L,n),v),0.),46.),sb=pow(max(dot(reflect(-L,n),v),0.),7.),bk=pow(max(dot(n,K),0.),2.);
  /* light inside the bone */
  vec3 q=p+rd*1.,acc=vec3(0);float tr=1.,z=2.3;for(int i=0;i<34;i++){float b=bone(q);if(b>.0&&i>1)break;float in_=smoothstep(.5,-6.5,b),dk=smoothstep(.02,.12,D);vec3 w=q*vec3(.40,.17,.40)+n3(q*.07)*3.;float r1=1.-abs(2.*n3(w)-1.),r2=1.-abs(2.*n3(w*2.1+5.)-1.),tb=pow(r1*.6+r2*.4,3.2);float md2=n3(q*.045+2.);
   float g=les(q),rim=exp(-g*g*.16),core=smoothstep(1.,-4.,g);
   vec3 warm=mix(vec3(.13,.21,.27),mix(vec3(1.,.66,.36),vec3(1.,.86,.66),tb),M),e=warm*(.20+.95*tb+.25*md2)*in_*mix(.13,1.,M)*.088;
   e=mix(e,vec3(.80,.16,.02)*(.012+.050*pow(n3(q*.30+vec3(0,T*.05,0)),2.)),core*dk);e+=mix(vec3(1.,.30,.05),vec3(1.,.72,.32),rim)*rim*in_*.098*dk*G;
   acc+=tr*e*z*.60;tr*=exp(-(.022+.055*tb*in_+.07*core*dk));q+=rd*z;}
  vec3 sf=vec3(.055,.075,.085)*df+vec3(.36,.70,.80)*f*.62+vec3(.75,.88,.95)*sb*.10+vec3(1.)*sp*.30+vec3(.10,.42,.52)*bk*.32;
  col=acc*(1.-f*.45)+sf;col=mix(bg,col,1.-smoothstep(112.,215.,p.y));}
 else{float e=(1.-smoothstep(0.,C.z/min(R.x*.72,R.y)*1.7,md));vec3 p=ro+rd*min(t,560.);col=mix(col,vec3(.20,.40,.47),e*.75*(1.-smoothstep(60.,170.,(ro+rd*420.).y)));}
 if(hit||true){float a=exp(-max(md,0.)*.10)*(hit?0.:1.);col+=mix(vec3(.05,.10,.12),vec3(.16,.11,.06),M)*a*.20;}
 float gl=exp(-dot(u-ls,u-ls)*C.z*C.z/2600.);col+=vec3(1.,.34,.06)*gl*.15*sqrt(D)*G;
 col*=S;col=col/(1.+col*.42)*1.22;col=pow(max(col,0.),vec3(.86));col+=(h(vec3(gl_FragCoord.xy,T))-.5)*.012;o=vec4(col,1);}`;
function start(cv){const g=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!root.__shot});if(!g)return null;const mk=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},p=g.createProgram();
 try{g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error('link')}catch(e){root.console&&console.warn(e.message);return null}
 g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);const U=Object.fromEntries('R T Y M D G S C'.split(' ').map(k=>[k,g.getUniformLocation(p,k)]));let q=1;
 return{draw(s){const w0=cv.clientWidth,h0=cv.clientHeight;if(!w0)return;const cap=Math.min(1.5,root.devicePixelRatio||1,Math.sqrt(1.9e6/(w0*h0)))*q,w=Math.round(w0*cap),h=Math.round(h0*cap);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.viewport(0,0,w,h);g.uniform2f(U.R,w,h);for(const k of['T','Y','M','D','G','S'])g.uniform1f(U[k],s[k]);g.uniform3f(U.C,...s.C);g.drawArrays(g.TRIANGLES,0,3)},slower(){q=Math.max(.42,q*.8)}}}
root.Hero={start};
})(typeof module!=='undefined'?module.exports:self);
