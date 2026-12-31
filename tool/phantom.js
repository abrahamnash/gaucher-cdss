/* Made-up hip and thigh MRI, drawn from scratch by formula. No patient data.
   One call gives three pictures on the same grid (T1, fluid-sensitive, fat map) and the truth behind them. */
(function(root){
const NX=160,NY=160,NZ=20,VX=2.4,VY=2.4,VZ=6;           // coronal slices, millimetres a voxel
function rng(seed){let a=(seed*2654435761)>>>0||1;const u=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  u.n=()=>Math.sqrt(-2*Math.log(1-u()))*Math.cos(6.283185*u());u.r=(a,b)=>a+(b-a)*u();return u}
/* smooth random field in millimetres, about -1 to 1 */
function noise3(r,scale){const N=9,g=new Float32Array(N*N*N);for(let i=0;i<g.length;i++)g[i]=r()*2-1;const ox=r()*N,oy=r()*N,oz=r()*N,s=t=>t*t*(3-2*t);
  return(x,y,z)=>{x=x/scale+ox+900;y=y/scale+oy+900;z=z/scale+oz+900;const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=s(x-i),v=s(y-j),w=s(z-k),G=(a,b,c)=>g[(a%N)+N*((b%N)+N*(c%N))];
    const L=(a,b,t)=>a+(b-a)*t;return L(L(L(G(i,j,k),G(i+1,j,k),u),L(G(i,j+1,k),G(i+1,j+1,k),u),v),L(L(G(i,j,k+1),G(i+1,j,k+1),u),L(G(i,j+1,k+1),G(i+1,j+1,k+1),u),v),w)}}
const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=Math.sqrt(a*a+b*b+d*d);return(k-1)*Math.min(r[0],r[1],r[2])};
const cap=(x,y,z,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
/* the person: anatomy and disease, separate from how a scan is taken */
function person(o){const r=rng(o.seed),d=(k,v)=>o[k]===undefined?v:o[k];
  const p={seed:o.seed,fat:d('fat',r.r(.35,.85)),patch:d('patch',r.r(.05,.35)),size:r.r(.88,1.1),half:r.r(88,104),ante:r.r(-6,10),shaft:r.r(4,12),bodyW:r.r(180,194),subq:r.r(7,22),muscle:r.r(.28,.4),
    field:rng(o.seed+11)()*1e6|0,lesions:[],spots:[]};
  const area=d('dead',null),n=o.lesions!==undefined?o.lesions:(r()<.18?0:1+Math.floor(r()*3)),lr=rng(o.seed+77);
  for(let i=0;i<n;i++){const side=lr()<.5?-1:1,head=lr()<.55,s=head?[lr.r(9,19),lr.r(7,15),lr.r(8,17)]:[lr.r(5,10),lr.r(14,48),lr.r(5,10)];
    p.lesions.push({side,head,at:head?[lr.r(-7,7),lr.r(-15,-4),lr.r(-7,7)]:[lr.r(-3,3),lr.r(95,215),lr.r(-3,3)],s:s.map(v=>v*(o.scale||1)),rough:lr.r(.12,.34),rim:lr.r(1.6,3.4),core:lr.r(.35,1),seed:lr()*1e6|0,old:lr()<.7})}
  if(o.addLesion)p.lesions.push(o.addLesion);
  const ns=o.spots!==undefined?o.spots:(r()<.6?0:1+Math.floor(r()*2)),sr=rng(o.seed+99);
  for(let i=0;i<ns;i++){const head=sr()<.5;p.spots.push({side:sr()<.5?-1:1,head,at:head?[sr.r(-6,10),sr.r(-6,16),sr.r(-6,6)]:[sr.r(-3,3),sr.r(80,200),0],s:[sr.r(9,16),sr.r(9,18),sr.r(9,14)],amp:sr.r(.6,1)})}
  return p}
/* one scan of that person: o.seed changes position, coil and noise only */
function scan(p,o){o=o||{};const r=rng((o.seed||1)+5e5),q=(k,v)=>o[k]===undefined?v:o[k],n=NX*NY*NZ,noiseAmt=q('noise',r.r(.015,.05));
  const T1=new Float32Array(n),ST=new Float32Array(n),FF=new Float32Array(n),lab=new Uint8Array(n),spot=new Uint8Array(n);
  const wide=q('move',1),dx=r.n()*4*wide,dy=r.n()*6*wide,dz=r.n()*1.8*wide,rot=r.n()*.022*wide,cr=Math.cos(rot),sr=Math.sin(rot);
  const f1=noise3(rng(p.field),26),f2=noise3(rng(p.field+1),9),f3=noise3(rng(p.field+2),55),bias=noise3(r,190),tex=noise3(rng(p.field+3),13);
  const rand=q('look',1),gam=1+rand*r.r(-.22,.3),mus=p.muscle+rand*r.r(-.05,.05),biasA=.16+rand*r.r(0,.16),cs=p.size,fibre=rand*r.r(.02,.09);
  const LF=p.lesions.map(l=>noise3(rng(l.seed),l.head?8:9)),LF2=p.lesions.map(l=>noise3(rng(l.seed+5),5));
  const sub=[[-.25,-.25],[.25,.25]];
  let i=0;for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let a=0;a<NX;a++,i++){let t=0,s=0,f=0,m=0,e=0,sp=0;
    for(const[u,v]of sub){let X=(a+.5+u-NX/2)*VX-dx,Y=(j+.5+v-NY/2)*VY-dy,z=(k+.5-NZ/2)*VZ-dz;const x=X*cr+Y*sr,y=-X*sr+Y*cr;      // y grows downwards, hip centres near y=-92
      const side=x<0?-1:1,h=[side*p.half,-92,0],lx=x*side-p.half,ly=(y+92),lz=z;                                                      // local: outwards, down, front
      let T,S,F,M=0,D=0,P=0;const body=Math.max(ell(x,y,z,[0,-60,4],[p.bodyW,330,96]),-1e9),legs=y>30?ell(x,y,z,[side*(p.half+20),150,2],[88-Math.max(0,(y-90)*.12),400,80]):-1e9,edge=Math.max(body,legs);
      // bone surface: head, neck, trochanters, shaft
      const c=cs,head=ell(lx,ly,lz,[0,0,p.ante*.3],[23.5*c,23.5*c,23.5*c]),neck=cap(lx,ly,lz,[6*c,5*c,p.ante*.25],[38*c,34*c,-2],14*c,16.5*c),gt=ell(lx,ly,lz,[47*c,27*c,-6],[15*c,21*c,17*c]),lt=ell(lx,ly,lz,[25*c,62*c,-9],[9*c,11*c,9*c]),sh=cap(lx,ly,lz,[37*c,38*c,-2],[(37-p.shaft)*c,330,3],17.5*c,13.5*c);
      let bone=smin(smin(smin(smin(head,neck,9),gt,9),sh,14),lt,6);const headish=ly<16*c&&lx<20*c,cort=headish?1.5:ly<48*c?2.4:Math.min(6.5,2.4+(ly-48*c)*.055);
      // pelvis: socket, wing and the bone below
      const wing=Math.max(ell(lx,ly,lz,[2,-74,-6],[34,66,11+4*Math.sin(ly*.04)]),ly+22),sock=Math.max(ell(lx,ly,lz,[-6,-4,0],[37*c,39*c,34*c]),-(head-3.2),lx*.55+ly*.8-5),isch=ell(lx,ly,lz,[-22,42,-12],[13,28,12]);const pel=Math.min(wing,sock,isch),sac=ell(x,y,z,[0,-150,-24],[44,46,20]);
      const mix=.6*f1(x,y,z)+.4*f2(x,y,z),red=ly<75?.12*(1-Math.max(0,Math.min(1,(head+6)/-14))):0;
      if(edge>0){T=.02;S=.02;F=0}
      else if(bone<0){if(bone>-cort){T=.07;S=.05;F=.25}
        else{M=1;let ff=Math.max(.08,Math.min(.93,p.fat-red*.6+p.patch*mix+.05*f3(x,y,z)));let w=0,nec=0;
          for(let q=0;q<p.lesions.length;q++){const L=p.lesions[q];if(L.side!==side)continue;const g=ell(lx,ly,lz,[L.at[0]+(L.head?0:(37-p.shaft*(L.at[1]/300))*c),L.at[1],L.at[2]],L.s)+L.rough*Math.min(...L.s)*(LF[q](x,y,z)+.5*LF2[q](x,y,z));
            if(g<0){D=1;if(g>-L.rim)w=1;else nec=1;ff=g>-L.rim?.18:ff*(1-L.core*.62)+(L.old?.05:0)*LF2[q](x,y,z);if(g<-L.rim&&LF2[q](x,y,z)>.52)ff*=.55}}
          for(const Q of p.spots){if(Q.side!==side)continue;const g=ell(lx,ly,lz,[Q.at[0]+(Q.head?8:(37-p.shaft*(Q.at[1]/300))*c),Q.at[1],Q.at[2]],Q.s);if(g<3)P=Math.max(P,Q.amp*Math.min(1,(3-g)/7))}
          ff*=1-.45*P;F=ff;T=.16+.80*ff-(w?.06:0);S=.10+.30*(1-ff)+(w?.16:0)+.75*P}}
      else if(pel<0||sac<0){const g=Math.min(pel,sac);if(g>-1.8){T=.09;S=.06;F=.25}else{F=Math.max(.1,Math.min(.9,p.fat-.12+p.patch*mix));T=.16+.78*F;S=.12+.3*(1-F)}}
      else if(head<4.2&&head>=0){T=.34;S=.62;F=.04}                                                                                      // joint fluid and cartilage
      else if(ell(x,y,z,[0,-96,14],[38,30,30])<0){T=.2;S=.95;F=.01}                                                                       // bladder
      else if(edge>-p.subq||Math.abs(x)<4&&ly>70){T=.98;S=.06;F=.93}
      else{const g=tex(x*1.6,y*.35,z);const seam=Math.abs(g)<.03;T=seam?.62:mus+fibre*f2(x,y,z);S=seam?.1:.26+.05*f1(x,y,z);F=seam?.5:.06}
      t+=T;s+=S;f+=F;m+=M;e+=D;sp+=P}
    t/=2;s/=2;f/=2;const X=(a-NX/2)*VX,Y=(j-NY/2)*VY,z=(k-NZ/2)*VZ,b=1+biasA*bias(X,Y,z);
    const N=v=>Math.hypot(v+r.n()*noiseAmt,r.n()*noiseAmt);T1[i]=N(Math.pow(t,gam)*b);ST[i]=N(s*(1+biasA*.7*bias(X,Y,z)));FF[i]=t<.045?0:Math.max(0,Math.min(1,f+r.n()*noiseAmt*(t<.12?2.2:.9)));
    lab[i]=e>=1?2:m>=1?1:0;spot[i]=sp>.6?1:0}
  return{t1:T1,stir:ST,ff:FF,truth:lab,spot,dim:[NX,NY,NZ],vox:[VX,VY,VZ]}}
root.Phantom={person,scan,rng,NX,NY,NZ,VX,VY,VZ};
})(typeof module!=='undefined'?module.exports:self);
