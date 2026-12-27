const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','Tamabot_Mutation_v1.6.3.html'),'utf8');
for(const [i,m] of [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].entries())if(!m[0].includes('type="application/json"'))new vm.Script(m[1],{filename:'script-'+i});
const scales=JSON.parse(html.match(/scales=(\{[^}]+\})/)[1]);
const chords=JSON.parse(html.match(/chords=(\{[^}]+\})/)[1]);
const helpers=html.slice(html.indexOf('function randomHarmony163('),html.indexOf('const legacy=harmonyNotes;'));
const context=vm.createContext({});vm.runInContext(helpers+'\nthis.plan=randomHarmony163;this.history=harmonyHistory163;',context);
let seed=12345678;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
let prior={root:'0',scale:'0,2,3,5,7,8,10',chord:'Menor',chordCount:'4',tension20:'10'};
const stats={};
for(const level of ['soft','medium','wild']){
 const keys=new Set,types=new Set,lengths=new Set,progressions=new Set;
 for(const style of ['Jazz House','Ambient','Reggae','Trap','Hard Techno','Original']){
  for(let n=0;n<500;n++){
   const h=context.plan(prior,level,style,scales,chords,rnd),sc=h.scale.split(',').map(Number),prog=h.progression.split(',').map(Number);
   assert.notEqual(h.root,prior.root);
   assert.ok(+h.root>=0&&+h.root<12);
   assert.ok(Object.values(scales).some(a=>a.join(',')===h.scale));
   assert.ok(h.chord==='diatonic'||chords[h.chord]);
   assert.equal(prog.length,+h.chordCount);
   assert.ok(prog.length>=2&&prog.length<=8);
   assert.ok(new Set(prog).size>=2);
   assert.ok(prog.every(d=>d>=1&&d<=Math.min(7,sc.length)));
   for(let i=1;i<prog.length;i++)assert.notEqual(prog[i],prog[i-1]);
   if(h.chord!=='diatonic')for(const d of prog)for(const nn of chords[h.chord])assert.ok(sc.includes((sc[d-1]+nn)%12),JSON.stringify({h,nn,d}));
   assert.ok(Number(h.inversion)>=0&&Number(h.inversion)<Math.min(4,h.chord==='diatonic'?3:chords[h.chord].length));
   assert.ok(+h.tension20>=0&&+h.tension20<=100);
   keys.add(h.root);types.add(h.chord);lengths.add(h.chordCount);progressions.add(h.progression);
   prior=h;
  }
 }
 assert.ok(types.size>3&&progressions.size>10&&keys.size===12);
 stats[level]={keys:keys.size,types:types.size,lengths:[...lengths].sort(),progressions:progressions.size};
}
const hist=context.history(50);
for(let i=0;i<55;i++)hist.record(i);
assert.equal(hist.undoCount,50);
assert.equal(hist.undo(55),54);assert.equal(hist.undo(54),53);
assert.equal(hist.redo(53),54);assert.equal(hist.redo(54),55);
assert.equal(hist.redo(55),null);
assert.equal(hist.undo(55),54);hist.record(54);assert.equal(hist.redoCount,0);
while(hist.undoCount)hist.undo(0);assert.equal(hist.undo(0),null);
hist.clear();assert.equal(hist.undoCount,0);assert.equal(hist.redoCount,0);
assert.match(html,/mode:'off'/);assert.match(html,/harmonyUndo163\.clearRedo\(\)/);
assert.match(html,/harmonyUndo163\.clear\(\);drawHarmony163\(\)/);
assert.match(html,/harmonyUndo163=harmonyHistory163\(50\)/);
assert.match(html,/randomLevel163:harmonyLevel163/);
for(const id of ['randomHarmony163','harmonyIntensity163','harmonyUndo163','harmonyRedo163'])assert.match(html,new RegExp(id+':\\['));
console.log('PASS 9000 harmony plans, 50-level undo/redo, script parsing, scope, help/persistence:',JSON.stringify(stats));
