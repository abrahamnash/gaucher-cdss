/* Known shapes, known volumes: is the measuring right before any AI is involved?   node tool/test_shapes.js
   Each shape is placed at 40 random positions, because where a shape falls between slices changes the count.
   The project's stop rule: no average error above 5%. The worst single position is printed too. */
const {Engine:E}=require('./engine.js'),{Phantom:P}=require('./phantom.js');let worst=0,single=0,k=0;const r=P.rng(1),pi=Math.PI,rows=[];
function ask(name,[dim,vox],inside,ml){const[nx,ny,nz]=dim,err=[];for(let t=0;t<40;t++){const o=[0,1,2].map(i=>(r()-.5)*2*vox[i]),lab=new Uint8Array(nx*ny*nz);for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)lab[z*nx*ny+y*nx+x]=inside((x+.5-nx/2)*vox[0]-o[0],(y+.5-ny/2)*vox[1]-o[1],(z+.5-nz/2)*vox[2]-o[2])?2:1;err.push(100*(E.measure({dim,vox,t1:lab},lab).deadMl-ml)/ml)}
  const m=err.reduce((a,b)=>a+b)/40,w=Math.max(...err.map(Math.abs));worst=Math.max(worst,Math.abs(m));single=Math.max(single,w);k++;rows.push({shape:name,voxel_mm:vox.join(' x '),ml:+ml.toFixed(2),average_error_pct:+m.toFixed(1),worst_position_pct:+w.toFixed(1)});console.log(name.padEnd(28),vox.join('x').padEnd(11),'true',ml.toFixed(1).padStart(5)+' mL','average error',m.toFixed(1).padStart(5)+'%','worst position',w.toFixed(1)+'%')}
for(const g of[[[40,76,14],[2.4,2.4,6]],[[72,152,20],[1.2,1.2,4]],[[80,120,34],[1,1,2]]]){for(const R of[12,18,26])ask('ball, '+R+' mm radius',g,(x,y,z)=>x*x+y*y+z*z<R*R,4/3*pi*R**3/1000);
  ask('egg, 14 x 30 x 12 mm',g,(x,y,z)=>(x/14)**2+(y/30)**2+(z/12)**2<1,4/3*pi*14*30*12/1000);ask('rod, 9 mm radius, 80 mm',g,(x,y,z)=>x*x+z*z<81&&Math.abs(y)<40,pi*81*80/1000);
  const a=.5;ask('tilted egg, 16 x 34 x 13 mm',g,(x,y,z)=>{const u=x*Math.cos(a)+y*Math.sin(a),w=-x*Math.sin(a)+y*Math.cos(a);return(u/16)**2+(w/34)**2+(z/13)**2<1},4/3*pi*16*34*13/1000)}
console.log(`${k} shapes. Largest average error ${worst.toFixed(1)}% (${worst<=5?'PASS':'FAIL'}, limit 5%). Largest error at any one position ${single.toFixed(1)}%.`);
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify({worst:+worst.toFixed(1),single:+single.toFixed(1),rows},null,1));process.exit(worst<=5?0:1);
