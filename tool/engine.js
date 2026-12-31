/* The measuring part: runs the small outlining network, tidies its outlines, and turns them into numbers.
   Works in a browser and in node. A volume is stored slice by slice: index = z*nx*ny + y*nx + x. */
(function(root){
/* ---------- the network (about 74,000 learned numbers) ---------- */
let W=null;
function load(json){W={};const raw=typeof atob==='function'?Uint8Array.from(atob(json.data),c=>c.charCodeAt(0)):new Uint8Array(Buffer.from(json.data,'base64'));const v=new Int16Array(raw.buffer,raw.byteOffset,raw.length>>1);let p=0;
  for(const[n,i,o,sw,sb]of json.layers){const w=new Float32Array(9*i*o),b=new Float32Array(o);for(let k=0;k<w.length;k++)w[k]=v[p++]*sw;for(let k=0;k<o;k++)b[k]=v[p++]*sb;W[n]={i,o,w,b}}}   // w order: out, in, row, column
/* planes carry a one-pixel zero border */
function conv(name,x,w,h,last){const L=W[name],s=w+2,n=s*(h+2),out=[];
  for(let o=0;o<L.o;o++){const q=new Float32Array(n);
    for(let i=0;i<L.i;i++){const a=x[i],k=(o*L.i+i)*9,w0=L.w[k],w1=L.w[k+1],w2=L.w[k+2],w3=L.w[k+3],w4=L.w[k+4],w5=L.w[k+5],w6=L.w[k+6],w7=L.w[k+7],w8=L.w[k+8];
      for(let y=1;y<=h;y++){let c=y*s+1;const e=c+w;for(;c<e;c++)q[c]+=w0*a[c-s-1]+w1*a[c-s]+w2*a[c-s+1]+w3*a[c-1]+w4*a[c]+w5*a[c+1]+w6*a[c+s-1]+w7*a[c+s]+w8*a[c+s+1]}}
    const b=L.b[o];for(let y=1;y<=h;y++)for(let c=y*s+1,e=c+w;c<e;c++){const v=q[c]+b;q[c]=last||v>0?v:.1*v}out.push(q)}return out}
const pool=(x,w,h)=>x.map(a=>{const W2=w>>1,H2=h>>1,s=w+2,t=W2+2,q=new Float32Array(t*(H2+2));for(let y=0;y<H2;y++)for(let u=0;u<W2;u++){const c=(2*y+1)*s+2*u+1;q[(y+1)*t+u+1]=Math.max(a[c],a[c+1],a[c+s],a[c+s+1])}return q});
const up=(x,w,h)=>x.map(a=>{const s=w+2,t=w*2+2,q=new Float32Array(t*(h*2+2));for(let y=0;y<h*2;y++)for(let u=0;u<w*2;u++)q[(y+1)*t+u+1]=a[((y>>1)+1)*s+(u>>1)+1];return q});
function net(x,w,h){const c2=(m,n,x,w,h)=>conv(n,conv(m,x,w,h),w,h);
  const a=c2('a1','a2',x,w,h),b=c2('b1','b2',pool(a,w,h),w/2,h/2),c=c2('c1','c2',pool(b,w/2,h/2),w/4,h/4),d=c2('d1','d2',pool(c,w/4,h/4),w/8,h/8);
  const e=conv('e1',up(d,w/8,h/8).concat(c),w/4,h/4),f=conv('f1',up(e,w/4,h/4).concat(b),w/2,h/2),g=conv('g1',up(f,w/2,h/2).concat(a),w,h);return conv('o',g,w,h,true)}
/* ---------- outline one whole scan, slice by slice ---------- */
const PX=2.4;                                                    // the pixel size the network learned on, mm
function prepare(v){const[nx,ny,nz]=v.dim,s=Float32Array.from(v.t1).sort(),top=s[Math.floor(s.length*.99)]||1,W2=Math.max(16,Math.ceil(nx*v.vox[0]/PX/8)*8),H2=Math.max(16,Math.ceil(ny*v.vox[1]/PX/8)*8);return{top,w:W2,h:H2,same:W2===nx&&H2===ny&&Math.abs(v.vox[0]-PX)<.01&&Math.abs(v.vox[1]-PX)<.01}}
function plane(v,p,z){const[nx,ny,nz]=v.dim,s=p.w+2,q=new Float32Array(s*(p.h+2)),o=Math.max(0,Math.min(nz-1,z))*nx*ny,g=1/p.top;
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){let t;if(p.same)t=v.t1[o+y*nx+x];else{const u=(x+.5)*PX/v.vox[0]-.5,r=(y+.5)*PX/v.vox[1]-.5,i=Math.floor(u),j=Math.floor(r),a=u-i,b=r-j,G=(i,j)=>i<0||j<0||i>=nx||j>=ny?0:v.t1[o+j*nx+i];t=(G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b}
    q[(y+1)*s+x+1]=Math.floor(Math.min(255,t*g*170))/170-.5}return q}
/* sure, dead: optional; how sure the network is of its choice, and how strongly it sees dead bone, each 0 to 255 */
function outlineSlice(v,p,z,out,sure,dead){const[nx,ny]=v.dim,r=net([plane(v,p,z-1),plane(v,p,z),plane(v,p,z+1)],p.w,p.h),s=p.w+2;
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let c;if(p.same){c=(y+1)*s+x+1;const a=r[0][c],b=r[1][c],d=r[2][c];put(z*nx*ny+y*nx+x,a,b,d);continue}
    const u=Math.max(0,Math.min(p.w-1.001,(x+.5)*v.vox[0]/PX-.5)),t=Math.max(0,Math.min(p.h-1.001,(y+.5)*v.vox[1]/PX-.5)),i=Math.floor(u),j=Math.floor(t),a=u-i,b=t-j;c=(j+1)*s+i+1;const m=q=>(q[c]*(1-a)+q[c+1]*a)*(1-b)+(q[c+s]*(1-a)+q[c+s+1]*a)*b,A=m(r[0]),B=m(r[1]),D=m(r[2]);put(z*nx*ny+y*nx+x,A,B,D)}
  function put(i,a,b,d){out[i]=d>a&&d>b?2:b>a?1:0;if(sure){const m=Math.max(a,b,d),A=Math.exp(a-m),B=Math.exp(b-m),D=Math.exp(d-m),s=A+B+D;sure[i]=255*Math.max(A,B,D)/s;dead[i]=255*D/s}}}
/* ---------- joined-up pieces ---------- */
function pieces(test,dim){const[nx,ny,nz]=dim,n=nx*ny*nz,id=new Int32Array(n),st=new Int32Array(n),size=[0];let k=0;
  for(let i=0;i<n;i++)if(!id[i]&&test(i)){k++;let p=0,c=0;st[p++]=i;id[i]=k;while(p){const q=st[--p];c++;const x=q%nx,y=((q/nx)|0)%ny,z=(q/(nx*ny))|0,go=j=>{if(!id[j]&&test(j)){id[j]=k;st[p++]=j}};
      if(x)go(q-1);if(x<nx-1)go(q+1);if(y)go(q-nx);if(y<ny-1)go(q+nx);if(z)go(q-nx*ny);if(z<nz-1)go(q+nx*ny)}size.push(c)}return{id,size}}
const ml=v=>v.vox[0]*v.vox[1]*v.vox[2]/1000;
/* keep the two thigh bones, drop specks */
function tidy(v,lab){const u=ml(v),P=pieces(i=>lab[i]>0,v.dim),big=P.size.map((s,i)=>[s,i]).slice(1).sort((a,b)=>b[0]-a[0]),keep=new Set(big.filter(([s],r)=>r<2&&s*u>15).map(x=>x[1]));if(!keep.size&&big.length)keep.add(big[0][1]);
  for(let i=0;i<lab.length;i++)if(lab[i]&&!keep.has(P.id[i]))lab[i]=0;const D=pieces(i=>lab[i]===2,v.dim);for(let i=0;i<lab.length;i++)if(lab[i]===2&&D.size[D.id[i]]*u<.4)lab[i]=1;return lab}
/* ---------- the numbers ---------- */
function measure(v,lab){const[nx,ny,nz]=v.dim,n=lab.length,u=ml(v),A=nx*ny,R=[{},{}];let dead=0,all=0,f=0,fn=0;
  const side=i=>i%nx<nx/2?0:1,top=[1e9,1e9];for(let i=0;i<n;i++)if(lab[i]){const s=side(i),y=((i/nx)|0)%ny;if(y<top[s])top[s]=y}
  const reg=i=>(((i/nx)|0)%ny-top[side(i)])*v.vox[1]<80?0:1,name=i=>['right','left'][side(i)]+' '+['hip end','shaft'][reg(i)];       // pictures show the patient's right on the left
  const where={},inner=new Uint8Array(n);
  for(let i=0;i<n;i++)if(lab[i]){all++;if(lab[i]===2){dead++;const k=name(i);where[k]=(where[k]||0)+u}
    else{const x=i%nx,y=((i/nx)|0)%ny;if(x&&y&&x<nx-1&&y<ny-1&&lab[i-1]===1&&lab[i+1]===1&&lab[i-nx]===1&&lab[i+nx]===1){inner[i]=1;if(v.ff){f+=v.ff[i];fn++}}}}
  const out={boneMl:all*u,deadMl:dead*u,deadPct:all?100*dead/all:0,fat:v.ff&&fn?100*f/fn:null,where,spots:null,spot:null};
  if(v.stir){const s=new Float32Array(n),val=[];for(let i=0;i<n;i++)if(inner[i]){s[i]=(v.stir[i]*2+v.stir[i-1]+v.stir[i+1]+v.stir[i-nx]+v.stir[i+nx])/6;val.push(s[i])}
    out.spots=[];out.spot=new Uint8Array(n);if(val.length>50){const q=Float32Array.from(val).sort(),med=q[q.length>>1],dv=q.map(x=>Math.abs(x-med)).sort(),cut=med+Math.max(6*1.4826*dv[dv.length>>1],.75*med);
      const P=pieces(i=>inner[i]&&s[i]>cut,v.dim),cnt={};for(let i=0;i<n;i++)if(P.id[i]&&P.size[P.id[i]]*u>=.7){out.spot[i]=1;(cnt[P.id[i]]=cnt[P.id[i]]||{ml:0,w:{}}).ml+=u;const k=name(i);cnt[P.id[i]].w[k]=(cnt[P.id[i]].w[k]||0)+1}
      out.spots=Object.values(cnt).map(c=>({ml:c.ml,where:Object.entries(c.w).sort((a,b)=>b[1]-a[1])[0][0]})).sort((a,b)=>b.ml-a.ml)}}
  return out}
/* two visits: is each change bigger than the measuring error? err = {fat, deadMl, deadShare} are 95% limits for the difference between two scans of the same person */
function compare(a,b,err){const r={};if(a.fat!=null&&b.fat!=null){const d=b.fat-a.fat;r.fat={d,lim:err.fat,real:Math.abs(d)>err.fat}}
  const d=b.deadMl-a.deadMl,lim=Math.max(err.deadMl,err.deadShare*(a.deadMl+b.deadMl)/2);r.dead={d,lim,real:Math.abs(d)>lim};
  if(a.spots&&b.spots){const was=new Set(a.spots.map(s=>s.where));r.fresh=b.spots.filter(s=>!was.has(s.where))}return r}
/* why did the AI mark this patch as dead bone? Change the picture and ask it again. */
function why(v,p,lab,at){const[nx,ny,nz]=v.dim,A=nx*ny,z=(at/A)|0,o=z*A,seen=new Uint8Array(A),st=[at-o],px=[];seen[at-o]=1;while(st.length){const q=st.pop();px.push(q);const x=q%nx,y=(q/nx)|0;for(const[c,j]of[[x>0,q-1],[x<nx-1,q+1],[y>0,q-nx],[y<ny-1,q+nx]])if(c&&!seen[j]&&lab[o+j]===2){seen[j]=1;st.push(j)}}
  const mar=[];for(let i=0;i<A;i++)if(lab[o+i]===1)mar.push(v.t1[o+i]);if(mar.length<20)for(let i=0;i<lab.length;i+=3)if(lab[i]===1)mar.push(v.t1[i]);mar.sort((a,b)=>a-b);const med=mar[mar.length>>1]||1,rim=px.filter(q=>!(seen[q-1]&&seen[q+1]&&seen[q-nx]&&seen[q+nx])),R=new Set(rim),core=px.filter(q=>!R.has(q)),mean=a=>a.reduce((s,q)=>s+v.t1[o+q],0)/(a.length||1);
  const left=list=>{const t=new Float32Array(3*A);for(let k=0;k<3;k++){const s=Math.max(0,Math.min(nz-1,z-1+k))*A;t.set(v.t1.subarray(s,s+A),k*A);for(const q of list)t[k*A+q]=Math.max(t[k*A+q],med)}const w={t1:t,dim:[nx,ny,3],vox:v.vox},g=new Uint8Array(3*A);outlineSlice(w,p,1,g);let n=0;for(const q of px)n+=g[A+q]===2;return n/px.length};
  return{ml:px.length*ml(v),bright:mean(px)/med,rim:mean(rim)/med,core:core.length>3?mean(core)/med:null,now:left([]),noDark:left(px),noRim:left(rim),noCore:core.length>3?left(core):null}}
/* ---------- opening a NIfTI scan (a common research file format), turned so that we look from the front ---------- */
function nifti(buf){const d=new DataView(buf);let le=d.getInt32(0,true)===348;if(!le&&d.getInt32(0,false)!==348)throw Error('This is not a NIfTI file.');const g=(m,o)=>d['get'+m](o,le),dim=[1,2,3].map(i=>Math.max(1,g('Int16',40+2*i))),px=[1,2,3].map(i=>Math.abs(g('Float32',76+4*i))||1),type=g('Int16',70),off=Math.max(352,g('Float32',108)),sl=g('Float32',112)||1,ic=g('Float32',116)||0;
  const T={2:['Uint8',1],4:['Int16',2],8:['Int32',4],16:['Float32',4],64:['Float64',8],256:['Int8',1],512:['Uint16',2],768:['Uint32',4]}[type];if(!T)throw Error('This kind of NIfTI number format is not supported.');
  const n=dim[0]*dim[1]*dim[2];if(n>6e7)throw Error('This scan is too large to open here.');if(off+n*T[1]>buf.byteLength)throw Error('This file is cut short.');const src=new Float32Array(n);for(let i=0;i<n;i++){const q=d['get'+T[0]](off+i*T[1],le);src[i]=(isFinite(q)?q:0)*sl+ic}
  let M;if(g('Int16',254)>0)M=[0,1,2].map(r=>[0,1,2].map(c=>g('Float32',280+16*r+4*c)));else if(g('Int16',252)>0){const b=g('Float32',256),c=g('Float32',260),e=g('Float32',264),a=Math.sqrt(Math.max(0,1-b*b-c*c-e*e)),qf=g('Float32',76)<0?-1:1;const R=[[a*a+b*b-c*c-e*e,2*(b*c-a*e),2*(b*e+a*c)],[2*(b*c+a*e),a*a+c*c-b*b-e*e,2*(c*e-a*b)],[2*(b*e-a*c),2*(c*e+a*b),a*a+e*e-c*c-b*b]];M=R.map(r=>[r[0]*px[0],r[1]*px[1],r[2]*px[2]*qf])}else M=[[px[0],0,0],[0,px[1],0],[0,0,px[2]]];
  // file axis nearest to left-right, up-down, front-back
  let best=null;for(const p of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){const s=Math.abs(M[0][p[0]])/px[p[0]]+Math.abs(M[2][p[1]])/px[p[1]]+Math.abs(M[1][p[2]])/px[p[2]];if(!best||s>best.s)best={s,p}}
  const[p0,p1,p2]=best.p,fl=[M[0][p0]<0,M[2][p1]>0,M[1][p2]<0],D=[dim[p0],dim[p1],dim[p2]],st=[1,dim[0],dim[0]*dim[1]],out=new Float32Array(n);let i=0;          // x: patient's right to left, y: head to foot, z: back to front
  for(let z=0;z<D[2];z++)for(let y=0;y<D[1];y++)for(let x=0;x<D[0];x++)out[i++]=src[(fl[0]?D[0]-1-x:x)*st[p0]+(fl[1]?D[1]-1-y:y)*st[p1]+(fl[2]?D[2]-1-z:z)*st[p2]];
  return{data:out,dim:D,vox:[px[p0],px[p1],px[p2]]}}
root.Engine={load,prepare,outlineSlice,why,tidy,measure,compare,pieces,nifti,ready:()=>!!W};
})(typeof module!=='undefined'?module.exports:self);
