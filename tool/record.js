/* Reads a patient record in FHIR, the standard format hospital systems use to share data, and returns the facts this page needs.
   It fills only what the record states. Silence is never read as "no", and a unit it doesn't know is never guessed.
   Works in a browser and in node. No real record is connected: demo() builds made-up ones. */
(function(root){
const DAY=864e5,txt=c=>c?[c.text,...(c.coding||[]).map(q=>q.display)].filter(Boolean).join(' '):'',code=(c,s)=>!!(c&&(c.coding||[]).some(q=>q.code===s)),day=r=>r.effectiveDateTime||r.performedDateTime||r.onsetDateTime||r.recordedDate||r.authoredOn||r.issued||'';
/* k: fact. is: how to recognize it. to: units we can turn into the page's own unit. */
const U={hb:{'g/dl':1,'g/l':.1},plt:{'10*3/ul':1,'10*9/l':1,'k/ul':1,'thousand/ul':1,'/ul':.001},glc:{'ng/ml':1},z:{'':1,'{z-score}':1}};
const IS={hb:r=>code(r.code,'718-7')||/^h(a)?emoglobin\b(?!.*a1c)/i.test(txt(r.code)),plt:r=>code(r.code,'777-3')||/^platelet(s| count)/i.test(txt(r.code)),glc:r=>/glucosylsphingosine|lyso-?gb1|glcsph/i.test(txt(r.code)),z:r=>/z-?score/i.test(txt(r.code))&&/spine/i.test(txt(r.code)),vfx:r=>/vertebral fracture|spine fracture/i.test(txt(r.code)),gene:r=>/gba1?\b/i.test(txt(r.code)),past:r=>/osteonecrosis|avascular necrosis/i.test(txt(r.code)),spleen:r=>/splenectomy/i.test(txt(r.code))};
const ORDER={hb:/blood count|cbc/i,plt:/blood count|cbc/i,glc:/glucosylsphingosine|lyso-?gb1|glcsph/i,z:/dxa|bone density/i,vfx:/vertebral fracture|spine (x-?ray|mri)/i,gene:/gba1?\b/i};
function read(bundle,today){const T=today||Date.now(),all=(bundle&&bundle.entry||[]).map(e=>e.resource).filter(Boolean),out={facts:{},wait:{},unit:{},glcOld:null},P=all.find(r=>r.resourceType==='Patient'),months=d=>Math.max(0,Math.round((T-Date.parse(d))/DAY/30.44));
 const put=(k,v,r,where)=>{const d=day(r);out.facts[k]={v:String(v),where,date:d,months:d?months(d):null}};
 if(P){if(P.birthDate)out.facts.age={v:String(Math.floor((T-Date.parse(P.birthDate))/DAY/365.25)),where:'registration'};if(/^(male|female)$/.test(P.gender))out.facts.sex={v:P.gender==='male'?'M':'F',where:'registration'}}
 const good=r=>/^(final|amended|corrected|completed)$/.test(r.status||''),newest=l=>l.sort((a,b)=>Date.parse(day(b))-Date.parse(day(a)));
 const obs=k=>newest(all.filter(r=>r.resourceType==='Observation'&&IS[k](r)&&good(r)&&day(r)));
 for(const k of['hb','plt','glc','z']){const l=obs(k);let got=null;for(const r of l){const q=r.valueQuantity,f=q&&U[k][String(q.code||q.unit||'').toLowerCase().replace('µ','u')];if(!q||typeof q.value!=='number')continue;if(f==null){if(!got&&!out.unit[k])out.unit[k]=q.unit||q.code||'no unit';continue}const v=+(q.value*f).toFixed(2);if(!got){got=r;put(k,v,r,'laboratory');if(k==='z')out.facts.z.where='bone density report';delete out.unit[k]}else if(k==='glc'&&out.glcOld==null&&txt({text:got.performer&&got.performer[0].display})&&got.performer[0].display===(r.performer&&r.performer[0].display))out.glcOld={v:String(v),date:day(r)}}}
 /* yes or no facts need the record to say so */
 const says=k=>{const c=newest(all.filter(r=>/^(Condition|Procedure|Observation)$/.test(r.resourceType)&&IS[k](r)));for(const r of c){if(r.resourceType==='Observation'&&good(r)&&typeof r.valueBoolean==='boolean')return[r.valueBoolean?'yes':'no',r];if(r.resourceType==='Procedure'){if(r.status==='completed')return['yes',r];if(r.status==='not-done')return['no',r]}if(r.resourceType==='Condition'){if(code(r.verificationStatus,'refuted'))return['no',r];if(code(r.verificationStatus,'confirmed'))return['yes',r]}}return null};
 for(const[k,w]of[['vfx','imaging report'],['past','problem list'],['spleen','surgical history']]){const a=says(k);if(a)put(k,a[0],a[1],w)}
 const g=obs('gene')[0];if(g){const s=txt(g.valueCodeableConcept)||g.valueString||'',n=(s.match(/n370s|n409s/gi)||[]).length;put('gene',n>=2?'two':n===1?'one':'other',g,'genetics report')}
 /* tests ordered but not back yet */
 for(const k in ORDER)if(!out.facts[k]){const o=newest(all.filter(r=>r.resourceType==='ServiceRequest'&&r.status==='active'&&ORDER[k].test(txt(r.code))))[0];if(o)out.wait[k]=day(o)}
 return out}
/* a made-up record: c holds the facts, ago says how many months old each is, wait lists tests ordered but not back */
function demo(c,ago,wait,today){const T=today||Date.now(),d=m=>new Date(T-m*30.44*DAY).toISOString().slice(0,10),e=[],add=r=>e.push({resource:r}),q=(k,t,v,u,cd,lab)=>add({resourceType:'Observation',status:'final',code:{text:t,...(cd?{coding:[{system:'http://loinc.org',code:cd}]}:{})},effectiveDateTime:d(ago[k]??2),performer:[{display:lab||'Hospital laboratory'}],valueQuantity:{value:v,unit:u}});
 add({resourceType:'Patient',birthDate:new Date(T-(c.age+.5)*365.25*DAY).toISOString().slice(0,10),gender:c.sex==='F'?'female':'male'});
 if(c.hb!=null)q('hb','Hemoglobin',Math.round(c.hb*10),'g/L','718-7');if(c.plt!=null)q('plt','Platelets',c.plt,'10*9/L','777-3');if(c.glc!=null)q('glc','Glucosylsphingosine (lyso-Gb1)',c.glc,'ng/mL',0,'Specialist laboratory');if(c.glcOld!=null)q('glcOld','Glucosylsphingosine (lyso-Gb1)',c.glcOld,'ng/mL',0,'Specialist laboratory');if(c.z!=null)q('z','Lumbar spine bone density Z-score',c.z,'');
 if(c.vfx)add({resourceType:'Observation',status:'final',code:{text:'Vertebral fracture assessment'},effectiveDateTime:d(ago.vfx??5),valueBoolean:c.vfx==='yes'});if(c.past)add({resourceType:'Condition',code:{text:'Osteonecrosis before treatment'},recordedDate:d(ago.past??60),verificationStatus:{coding:[{code:c.past==='yes'?'confirmed':'refuted'}]}});if(c.spleen)add({resourceType:'Procedure',status:c.spleen==='yes'?'completed':'not-done',code:{text:'Splenectomy'},performedDateTime:d(ago.spleen??150)});
 if(c.gene)add({resourceType:'Observation',status:'final',code:{text:'GBA1 gene test'},effectiveDateTime:d(ago.gene??90),valueString:{two:'N370S/N370S',one:'N370S/L444P',other:'L444P/L444P'}[c.gene]});
 for(const t of wait||[])add({resourceType:'ServiceRequest',status:'active',code:{text:t},authoredOn:d(.3)});return{resourceType:'Bundle',type:'collection',entry:e}}
root.Record={read,demo};
})(typeof module!=='undefined'?module.exports:self);
