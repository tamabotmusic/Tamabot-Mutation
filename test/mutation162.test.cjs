const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','Tamabot_Mutation_v1.6.2.html'),'utf8');
for(const [i,m] of [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].entries()) new vm.Script(m[1],{filename:'script-'+i});
const helpers=html.slice(html.indexOf('const tuning162Tracks='),html.indexOf('function soundBase27('));
const controls={'fragMode1':{value:'smart'},'lock1':{checked:false},'root':{value:60}};
const context=vm.createContext({
 pc:n=>((n%12)+12)%12, val:id=>+controls[id]?.value,
 scaleNotes:()=>[0,2,3,5,7,8,10], $:id=>controls[id],
 window:{},document:{querySelector:()=>null},slices:[[0,.5],[.5,.5],[1,.5]],
 fragmentFeatures:[{type:'mono',confidence:.95,energy:.1,notes:[60.22]},{type:'poly',confidence:.98,energy:.1,notes:[60,64]},{type:'uncertain',confidence:.4,energy:.1,notes:[60]}],
 slicePitch:[60.22,60,null],fragmentRanks:[[],[[{i:1},{i:0}]]]
});
vm.runInContext(helpers,context);
const ev=s=>vm.runInContext(s,context);
assert.equal(ev('tuning162(1)'), 'strict');
assert.equal(ev('tuning162(2)'), 'strict');
assert.equal(ev('tuning162(3)'), 'off');
assert.equal(ev('tuning162(4)'), 'strict');
assert.equal(ev('tuning162(0)'), 'off');
assert.equal(ev('scaleTarget162(61.1,60,[0,2,3,5,7,8,10])'),62);
assert.ok(Math.abs(ev('60.22+12*Math.log2(rateTuned162(1,{s:0},1))')-60)<1e-10);
assert.equal(ev('rateTuned162(1,{s:1},1)'),null);
assert.equal(ev('rateTuned162(1,{s:2},1)'),null);
assert.equal(ev('chooseTuned162(1,{s:1,kind:0}).s'),0);
controls.fragMode1.value='manual';
assert.equal(ev('chooseTuned162(1,{s:1,kind:0})'),null);
controls.fragMode1.value='smart';
assert.equal(ev('tuning162Modes[1]="off"; rateTuned162(1,{s:1},1.234)'),1.234);
assert.equal(ev('tuning162Modes[1]="scale"; rateTuned162(1,{s:2},1.234)'),1.234);
assert.ok(Math.abs(ev('60.22+12*Math.log2(rateTuned162(1,{s:0},1))')-60)<1e-10);
ev('queueStep162(0,0,1.1);queueStep162(1,64,1.2);queueStep162(0,1,1.3)');
assert.equal(ev('readPlayhead162(0,1.05)'),-1);
assert.equal(ev('readPlayhead162(0,1.1)'),0);
assert.equal(ev('readPlayhead162(1,1.2)'),64);
assert.equal(ev('readPlayhead162(0,1.29)'),0);
assert.equal(ev('readPlayhead162(0,1.3)'),1);
ev('clearPlayhead162()');
assert.equal(ev('readPlayhead162(0,10)'),-1);
assert.equal(ev('readPlayhead162(1,10)'),-1);
assert.match(html,/queueStep162\(t,i,next\);if\(i===0/);
assert.match(html,/if\(d\[0\]===242\)\{clearPlayhead162/);
assert.match(html,/modes\.hidden=!modules\.some\(m=>secondary\(page,key\(m\)\)\)/);
assert.match(html,/labelText\|\|controlLabels\[key\]/);
console.log('PASS: all scripts parse; tuning/defaults/scale/strict/rejection/manual; audio-clock position, independent tracks, high pages, stop; UI wiring checks.');
