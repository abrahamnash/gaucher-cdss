/* Draws made-up patients and saves T1 slices with their true outlines for training.
   node train/make_slices.js <first seed> <how many patients> <output file> */
const {Phantom:P}=require('../tool/phantom.js'),fs=require('fs');
const [s0,n,out]=[+process.argv[2],+process.argv[3],process.argv[4]],N=P.NX*P.NY,fd=fs.openSync(out,'w');let kept=0;
for(let s=s0;s<s0+n;s++){const r=P.rng(s+3e6),p=P.person({seed:s,lesions:r()<.12?0:1+Math.floor(r()*4)}),v=P.scan(p,{seed:s});
  const a=Float32Array.from(v.t1).sort(),top=a[Math.floor(a.length*.99)];
  const img=k=>{k=Math.max(0,Math.min(P.NZ-1,k));const o=new Uint8Array(N);for(let i=0;i<N;i++)o[i]=Math.min(255,v.t1[k*N+i]/top*170);return o};
  for(let k=0;k<P.NZ;k++){const l=v.truth.subarray(k*N,(k+1)*N);let m=0,d=0;for(const x of l){m+=x>0;d+=x>1}if(d<12&&r()>(m>60?.45:.12))continue;for(const q of[img(k-1),img(k),img(k+1),l])fs.writeSync(fd,Buffer.from(q.buffer,q.byteOffset,N));kept++}}
fs.closeSync(fd);console.log(kept,'slices');
