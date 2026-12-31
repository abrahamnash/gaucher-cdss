/* Joins the parts into one page that opens with a double-click and needs no internet.
   node tool/build.js                 writes tool/index.html, made-up patients only
   node tool/build.js real.json out   also adds one openly licensed real scan (made by train/, never stored in this repo) */
const fs=require('fs'),p=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),r=JSON.parse(p('results.json')),real=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):null;
const how=p('how.html').replace(/\{\{([\w.]+)\}\}/g,(_,k)=>{const v=k.split('.').reduce((o,q)=>o&&o[q],r);if(v===undefined)throw Error('missing '+k);return v});
const put=(s,k,v)=>{if(!s.includes(k))throw Error(k);return s.split(k).join(v)};let h=p('page.html');
h=put(h,'/*HOW*/',how);h=put(h,'/*SRC*/',real?JSON.parse(real).credit:'');h=put(h,'/*NET*/',p('net.json').trim());h=put(h,'/*ERR*/',JSON.stringify(r.limits));h=put(h,'/*REAL*/',real?real.trim():'null');
for(const[k,f]of[['/*PHANTOM*/','phantom.js'],['/*ENGINE*/','engine.js'],['/*CLIN*/','clinical.js'],['/*APP*/','app.js']])h=put(h,k,p(f));
const out=process.argv[3]||__dirname+'/index.html';fs.writeFileSync(out,h);console.log(out,(h.length/1024).toFixed(0)+' KB');
