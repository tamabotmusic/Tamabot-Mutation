const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','Tamabot_Mutation_v1.6.4.html'),'utf8');
for(const [i,m] of [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].entries())if(!m[0].includes('type="application/json"'))new vm.Script(m[1],{filename:'script-'+i});
const source=html.match(/<script id="mutation164">([\s\S]*?)<\/script>/)[1];
const kinds=[
 {low:.9,mid:.09,high:.01,flat:.01,tonal:.98,attack:.05,sustain:.8},
 {low:.01,mid:.25,high:.74,flat:.72,tonal:.04,attack:.07,sustain:.65},
 {low:.3,mid:.35,high:.35,flat:.35,tonal:.4,attack:.85,sustain:.15},
 {low:.08,mid:.9,high:.02,flat:.03,tonal:.9,attack:.1,sustain:.93},
 {low:.07,mid:.53,high:.4,flat:.05,tonal:.9,attack:.15,sustain:.55},
 {low:.25,mid:.65,high:.1,flat:.1,tonal:.82,attack:.28,sustain:.53}
].map(x=>({...x,energy:.2}));
const ranks=kinds.map((_,i)=>({i,score:1-i*.05}));
const controls={retro57:{dataset:{}},rwork:{dataset:{page:'OTHER'}},quality34:{value:'normal'}};
for(let i=0;i<6;i++)Object.assign(controls,{['lock'+i]:{checked:false},['smartSynth'+i]:{checked:true},['fragMode'+i]:{value:'smart'}});
const node=()=>({frequency:{value:0},Q:{value:0},gain:{value:0},links:[],connect(n){this.links.push(n);return n}});
const c=vm.createContext({window:{addEventListener(){}},document:{querySelector:()=>null},$:id=>controls[id],MutationObserver:class{observe(){}},queueMicrotask:()=>{},snapshot:()=>({values:{}}),restore:()=>{},connectTonal30:(a,b)=>a.connect(b),ac:{sampleRate:44100,createGain:node,createBiquadFilter:node},fragmentFeatures:kinds,fragmentRanks:Array.from({length:6},()=>[ranks,ranks,ranks]),slices:kinds.map((_,i)=>[i,.5]),slicePitch:[60,NaN,NaN,64,67,72],buf:{},bank27:[],candidates27:()=>[],strict162:t=>[1,2,4].includes(t),reliable162:i=>[0,3,4,5].includes(i),drumSettings156:[{},{},{}]});
vm.runInContext(source+'\nthis.fingerprint=sonicFingerprint164;this.profile=sonicProfile164;this.pick=sonicPick164;this.modes=sonicModes164;',c);
let routes=new Set,profiles=new Set,n=0;
for(let t=0;t<6;t++)for(let seed=0;seed<20;seed++)for(const f of kinds)for(const mode of c.modes){
 const p=c.profile(c.fingerprint([f],[{i:0,score:1}],t),t,seed,mode,65);n++;routes.add(p.route);
 if(t===2&&seed===0&&mode==='auto')profiles.add(p.family);
 for(const [k,v] of Object.entries(p.values))if(typeof v==='number')assert(Number.isFinite(v),k);
 assert(p.values.fc>=0&&p.values.fc<=300);assert(p.values.grainSize>=1&&p.values.grainSize<=500);assert(p.values.grainDensity<=100);assert.equal(p.values.grainPitch,0);
}
assert.equal(routes.size,5);assert(profiles.size>=5);assert.equal(c.profile(kinds[0],1,0,'auto',0),null);
let selected=new Set;for(let i=0;i<100;i++){let p=c.pick(kinds,ranks,0,1,i,j=>j===0||j===3||j===4);assert([0,3,4].includes(p));selected.add(p)}assert(selected.size>=2);
const api=c.window.sonic164;assert.equal(api.config().amount,65);assert(api.punch(1)<.6);
for(const mode of c.modes){
 let state=c.snapshot();state.sonic164.tracks[2].mode=mode;c.restore(state);
 let input=node(),output=node(),nodes=[];c.connectTonal30(input,output,2,{s:0},null,nodes,2);
 assert(input.links.length>0);if(['formant','resonant','spectral'].includes(mode)){assert(nodes.length>=3);assert(nodes.some(n=>n.links.includes(output)));for(const q of nodes){assert(Number.isFinite(q.gain.value));assert(q.frequency.value>=0&&q.frequency.value<=19845)}}
 if(mode==='resonant')assert(nodes.some(n=>Math.abs(n.frequency.value-523.251)<.1));
}
controls.fragMode2.value='manual';assert.equal(api.choose(2,{s:0,r:.9},0).s,0);controls.fragMode2.value='smart';
c.restore({values:{}});assert.equal(api.config().amount,0);assert.equal(api.punch(.8),.8);let input=node(),output=node(),nodes=[];c.connectTonal30(input,output,2,{s:0},null,nodes,1);assert.equal(nodes.length,0);assert(input.links.includes(output));
assert(html.includes('window.sonic164?.apply(t,values)'));assert(html.includes('sonicRoll164'));assert(html.includes('Diversité sonore'));
console.log('PASS',n,'profile combinations, '+profiles.size+' source families, fragment eligibility, all routes, tuned harmonic peaks, zero legacy mode, state, manual and script checks.');
