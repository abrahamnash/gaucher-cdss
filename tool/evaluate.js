/* Fresh made-up people the AI never saw, each scanned twice with nothing changed in between.
   node tool/evaluate.js <first seed> <people> <output.jsonl> */
const {Phantom:P}=require('./phantom.js'),{Engine:E}=require('./engine.js'),fs=require('fs');E.load(JSON.parse(fs.readFileSync(__dirname+'/net.json')));
const[s0,n,out]=[+process.argv[2],+process.argv[3],process.argv[4]],fd=fs.openSync(out,'w');
function one(p,seed){const v=P.scan(p,{seed}),q=E.prepare(v),lab=new Uint8Array(v.t1.length);for(let z=0;z<v.dim[2];z++)E.outlineSlice(v,q,z,lab);E.tidy(v,lab);const c={};for(const k of[1,2]){let a=0,b=0,i=0;for(let j=0;j<lab.length;j++){const x=k===1?lab[j]>0:lab[j]===2,y=k===1?v.truth[j]>0:v.truth[j]===2;a+=x;b+=y;i+=x&&y}c['overlap'+k]=a+b?2*i/(a+b):null}
  const m=E.measure(v,lab),t=E.measure(v,v.truth);return{...c,fat:m.fat,fatT:t.fat,dead:m.deadMl,deadT:t.deadMl,bone:m.boneMl,boneT:t.boneMl,spots:m.spots.length,spotsT:t.spots.length}}
for(let s=s0;s<s0+n;s++){const p=P.person({seed:s});fs.writeSync(fd,JSON.stringify({seed:s,lesions:p.lesions.length,a:one(p,s*2+1),b:one(p,s*2+2)})+'\n')}
