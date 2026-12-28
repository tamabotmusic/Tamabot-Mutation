// TAMABOT MUTATION 2.0 — sample-derived voice algorithms and performance.
// BEGIN MUTATION200 PURE
const m2Clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
const m2Modes=['auto','classic','wavetable','additive','spectral','physical','cross','stretch'];
const m2Gates=['adaptive','classic','step','sustain'];
const m2Locks=['rhythm','melody','timbre','fx'];
const m2MacroNames=['identity','density','movement','brightness','chaos','space','energy'];
const m2Defaults=()=>({tracks:Array.from({length:6},(_,t)=>({engine:t===0||t===5?'classic':'auto',gate:t===0||t===5?'classic':'adaptive',length:100,identity:null,formants:true,fallback:false,locks:Object.fromEntries(m2Locks.map(k=>[k,false]))})),macros:{identity:80,density:50,movement:50,brightness:50,chaos:50,space:50,energy:50},morph:0,a:null,b:null,song:[],songLoop:true,levelMatch:false,automation:{},automationBars:4,automationPlay:false});
function m2Normalize(source){
 const d=m2Defaults();if(!source||typeof source!=='object'){for(let t of d.tracks){t.engine='classic';t.gate='classic'}return d}
 for(let i=0;i<6;i++){const a=source.tracks?.[i];if(!a)continue;const t=d.tracks[i];t.engine=m2Modes.includes(a.engine)?a.engine:t.engine;t.gate=m2Gates.includes(a.gate)?a.gate:t.gate;t.length=m2Clamp(a.length??100,25,400);t.identity=a.identity==null?null:m2Clamp(a.identity,0,100);t.formants=a.formants!==false;t.fallback=!!a.fallback;for(const k of m2Locks)t.locks[k]=!!a.locks?.[k]}
 for(const k of m2MacroNames)d.macros[k]=m2Clamp(source.macros?.[k]??d.macros[k],0,100);
 d.morph=m2Clamp(source.morph??0,0,100);
 for(const k of ['a','b']){const v=source[k];if(v&&typeof v==='object'&&v.values&&Array.isArray(v.engines)){const values={};for(const [id,n] of Object.entries(v.values).slice(0,512))if(/^[a-zA-Z0-9_]+$/.test(id)&&(typeof n==='string'&&n.length<100||Number.isFinite(n)))values[id]=n;d[k]={values,engines:v.engines.slice(0,6).map(x=>m2Modes.includes(x)?x:'classic')}}}
 d.song=Array.isArray(source.song)?source.song.slice(0,64).filter(x=>Number.isInteger(x?.scene)&&x.scene>=0&&x.scene<16).map(x=>({scene:x.scene,bars:Math.round(m2Clamp(x.bars,1,64))})):[];
 d.songLoop=source.songLoop!==false;d.levelMatch=!!source.levelMatch;d.automationBars=Math.round(m2Clamp(source.automationBars??4,1,64));d.automationPlay=!!source.automationPlay;for(const k of m2MacroNames)if(Array.isArray(source.automation?.[k]))d.automation[k]=source.automation[k].slice(0,512).filter(p=>Number.isFinite(p?.step)&&Number.isFinite(p?.value)).map(p=>({step:Math.round(m2Clamp(p.step,0,2047)),value:m2Clamp(p.value,0,100)})).sort((a,b)=>a.step-b.step);return d;
}
function m2Seed(n){n=(n|0)^0x9e3779b9;return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296}}
function m2Gate(t,mode,length,bpm,division,feature={},classic=.2,chordRatio=1,phrase=1){
 if(mode==='classic')return classic;
 const step=60/m2Clamp(bpm,20,400)*4/m2Clamp(division,1,32),len=m2Clamp(length,25,400)/100;
 let factor=mode==='step'?1:mode==='sustain'?2.8:t===3?2.4:feature.sustain>.65?1.5:feature.attack>.4?.55:.95;
 if(t===4&&mode==='adaptive')factor=Math.max(feature.sustain>.65?1.5:.35,chordRatio);
 if(t===2&&phrase!==1)factor*=m2Clamp(phrase,.25,4);
 return m2Clamp(step*factor*len,.018,8);
}
const m2Twiddles=new Map();
function m2FFT(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}for(let l=2;l<=n;l<<=1){let tw=m2Twiddles.get(l);if(!tw){const a=-2*Math.PI/l;tw=[Float64Array.from({length:l/2},(_,k)=>Math.cos(a*k)),Float64Array.from({length:l/2},(_,k)=>Math.sin(a*k))];m2Twiddles.set(l,tw)}for(let i=0;i<n;i+=l)for(let k=0;k<l/2;k++){const wr=tw[0][k],wi=tw[1][k],u=i+k,v=u+l/2,x=wr*re[v]-wi*im[v],y=wr*im[v]+wi*re[v];re[v]=re[u]-x;im[v]=im[u]-y;re[u]+=x;im[u]+=y}}}
const m2Read=(a,x)=>{const i=Math.floor(x),f=x-i;return (a[i]||0)*(1-f)+(a[i+1]||0)*f};
function m2NormalizeWave(a,peak=.75){let mean=0,max=0;for(let x of a)mean+=x;mean/=Math.max(1,a.length);for(let i=0;i<a.length;i++){a[i]-=mean;max=Math.max(max,Math.abs(a[i]))}if(max>1e-8){const k=peak/max;for(let i=0;i<a.length;i++)a[i]*=k}return a}
function m2AnalyzePart(a,sr,offset,len,note){
 const n=2048,period=Number.isFinite(note)?sr/(440*2**((note-69)/12)):0,start=Math.max(0,Math.floor(offset*sr)),span=Math.max(1,Math.min(a.length-start,Math.floor(len*sr))),cycle=new Float32Array(512);
 // Average up to four adjacent periods. A spectral fallback is used if no pitch is known.
 if(period>=8&&period*1.1<span){const count=Math.max(1,Math.min(4,Math.floor(span/period))),at=start+Math.max(0,Math.floor((span-count*period)*.35));for(let i=0;i<cycle.length;i++){for(let j=0;j<count;j++)cycle[i]+=m2Read(a,at+(j+i/cycle.length)*period)/count}m2NormalizeWave(cycle,1)}
 const r=new Float64Array(n),im=new Float64Array(n),stride=Math.max(1,Math.floor(sr/24000)),at=start+Math.max(0,Math.floor((span-n*stride)*.45));
 for(let k=0;k<n;k++){let j=at+k*stride;r[k]=j<start+span?(a[j]||0)*(.5-.5*Math.cos(2*Math.PI*k/(n-1))):0}m2FFT(r,im);
 const mag=Float32Array.from({length:n/2+1},(_,k)=>Math.hypot(r[k],im[k])),ph=Float32Array.from({length:n/2+1},(_,k)=>Math.atan2(im[k],r[k]));let max=1e-8;for(let k=1;k<mag.length;k++)max=Math.max(max,mag[k]);for(let k=0;k<mag.length;k++)mag[k]/=max;
 const hasCycle=cycle.some(x=>Math.abs(x)>1e-6),harmonics=hasCycle?Float64Array.from(cycle):null,harmonicIm=hasCycle?new Float64Array(cycle.length):null;if(hasCycle)m2FFT(harmonics,harmonicIm);
 let energy=0,samples=0;for(let j=start;j<start+span;j++){energy+=(a[j]||0)**2;samples++}
 return {cycle,hasCycle,harmonics,harmonicIm,rms:Math.sqrt(energy/Math.max(1,samples)),mag,ph,binHz:sr/stride/n,period,note};
}
function m2Partials(desc,mode,hz,maxH,identity,other=null,formants=false){
 const count=Math.max(1,Math.min(64,maxH|0)),out=[],mix=m2Clamp(identity,0,1),base=Number.isFinite(desc.note)?440*2**((desc.note-69)/12):hz;
 for(let h=1;h<=count;h++){let re=0,im=0,amp=0,phase=0;
  if(desc.hasCycle&&(mode==='wavetable'||mode==='additive'||mode==='physical'||mode==='cross')){re=desc.harmonics[h];im=desc.harmonicIm[h];amp=2*Math.hypot(re,im)/desc.cycle.length;phase=Math.atan2(im,re)}
  else{const bin=base*h/desc.binHz;let k=Math.max(1,Math.min(desc.mag.length-1,Math.round(bin)));amp=(desc.mag[k]+(desc.mag[k-1]||0)+(desc.mag[k+1]||0))/3;phase=desc.ph[k]||0}
  if(formants&&h>1&&Math.abs(hz/base-1)>.02){const envelope=(d,f)=>{const bin=f/d.binHz,center=Math.round(bin),width=Math.max(2,Math.round(base/d.binHz*.52));if(center>=d.mag.length)return 0;let peak=0;for(let i=Math.max(1,center-width);i<=Math.min(d.mag.length-1,center+width);i++)peak=Math.max(peak,d.mag[i]);return peak};const original=envelope(desc,base*h),fixed=envelope(desc,hz*h);amp=mode==='spectral'?.35*amp+.65*fixed:amp*m2Clamp((fixed+.015)/(original+.015),.15,3);}
  if(mode==='cross'&&other){const otherBase=Number.isFinite(other.note)?440*2**((other.note-69)/12):base;const k=Math.max(1,Math.min(other.mag.length-1,Math.round(otherBase*h/other.binHz)));amp=Math.sqrt(Math.max(0,amp)*Math.max(.00001,other.mag[k]));}
  if(mode==='additive'&&h>1)amp*=1/Math.pow(h,.12+(1-mix)*.4);
  if(mode==='physical')amp*=1/Math.pow(h,.18);
  if(mode==='spectral'&&h>1)amp=Math.pow(amp,.75+mix*.45);
  out.push({h,amp:mix*amp+(1-mix)*(h===1?.9:.12/h),phase});
 }
 if(out.every(x=>x.amp<1e-6))return null;
 return out;
}
function m2Table(partials,size=1024){const a=new Float32Array(size);for(const p of partials){const angle=2*Math.PI*p.h/size;let sn=Math.sin(p.phase),cs=Math.cos(p.phase),s=Math.sin(angle),c=Math.cos(angle);for(let i=0;i<size;i++){a[i]+=p.amp*cs;const z=cs*c-sn*s;sn=sn*c+cs*s;cs=z}}return m2NormalizeWave(a)}
function m2Modal(partials,hz,sr,seconds,strict=true){
 const a=new Float32Array(Math.max(2,Math.round(sr*seconds)));for(const p of partials.slice(0,16)){const frequency=hz*p.h*(strict?1:Math.sqrt(1+.00018*p.h*p.h));if(frequency>sr*.45)continue;const angle=2*Math.PI*frequency/sr,s=Math.sin(angle),c=Math.cos(angle),decay=Math.exp(-1/(sr*(.24+seconds*.4)/(1+.09*p.h))),phase=p.phase;let sn=Math.sin(phase),cs=Math.cos(phase),amp=p.amp;for(let i=0;i<a.length;i++){a[i]+=amp*cs;const z=cs*c-sn*s;sn=sn*c+cs*s;cs=z;amp*=decay}}
 m2NormalizeWave(a,.7);for(let i=0;i<a.length;i++)a[i]*=Math.min(1,i/Math.max(1,sr*.002),(a.length-1-i)/Math.max(1,sr*.02));return a;
}
function m2Stretch(channels,sr,outSr,o,len,rate,seconds,note){
 const n=Math.max(8,Math.round(outSr*seconds)),grain=Math.max(64,Math.min(Math.round(outSr*.06),n)),hop=Math.max(16,Math.floor(grain/3)),data=channels.map(()=>new Float32Array(n)),norm=new Float32Array(n);
 const window=Float64Array.from({length:grain},(_,k)=>Math.sin(Math.PI*(k+.5)/grain)**2);
 const start=Math.max(0,o*sr),span=Math.max(1,len*sr),speed=rate*sr/outSr,readSpan=(grain-1)*speed,maxStart=Math.max(0,span-readSpan-2),period=Number.isFinite(note)?sr/(440*2**((note-69)/12)):0;
 for(let g=-grain+hop;g<n;g+=hop){let u=m2Clamp((g+grain/2)/n,0,1),at=u*maxStart;
  if(period>=4&&period<maxStart/2)at=m2Clamp(Math.round((at-g*speed)/period)*period+g*speed,0,maxStart);
  for(let k=Math.max(0,-g);k<grain&&g+k<n;k++){let w=window[k],idx=g+k,pos=at+k*speed; if(pos>span-2)pos%=Math.max(1,span-2);norm[idx]+=w;for(let c=0;c<channels.length;c++)data[c][idx]+=m2Read(channels[c],start+pos)*w}
 }
 for(let i=0;i<n;i++){const w=norm[i]>1e-6?1/norm[i]:0,fade=Math.min(1,i/Math.max(1,outSr*.003),(n-1-i)/Math.max(1,outSr*.006));for(const a of data)a[i]*=w*fade}
 return data;
}
function m2ScenePlan(song,position,loop){if(!song.length)return null;let n=position;for(let i=0;i<song.length;i++){const s=song[i];if(n<s.bars)return {index:i,scene:s.scene,bar:n+1};n-=s.bars}if(!loop)return null;const total=song.reduce((a,x)=>a+x.bars,0);return total>0?m2ScenePlan(song,position%total,false):null}
function m2AutomationValue(points,at){if(!points?.length)return null;let a=points[0],b=points[points.length-1];if(at<=a.step)return a.value;if(at>=b.step)return b.value;for(let i=1;i<points.length;i++)if(points[i].step>=at){a=points[i-1];b=points[i];return a.value+(b.value-a.value)*(at-a.step)/Math.max(1,b.step-a.step)}return b.value}
function m2MergeLocked(previous,next,locks){if(!previous?.length||!next?.length||!Object.values(locks).some(Boolean))return next;const rhythm=['p','manual75','drum151','drum155','kind','gate104','phrase104','anchor104'],melody=['note','mel37','octave','target104'],timbre=['s','r','sound41'];return next.map((p,i)=>{const a=previous[i%previous.length];if(!a)return p;const q={...p};for(const [flag,keys] of [['rhythm',rhythm],['melody',melody],['timbre',timbre]])if(locks[flag])for(const k of keys){if(k in a)q[k]=a[k];else delete q[k]}return q})}
// END MUTATION200 PURE
(()=>{
 const ui=$('retro57'),work=$('rwork'),tr=a=>a[Number(window.mutationLanguage)||0]||a[0],mk=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e};
 let config=m2Defaults(),future=[],songStart=null,songLast=-1,songBar=-1,songApplying=false,sceneApplying=false,restoring=false,recording=false;const residual=new Map();
 const status=Array(6).fill('classic'),dominant=new WeakMap(),descriptors=new WeakMap(),ids=new WeakMap(),audioCache=new Map();let serial=0,bytes=0,compareSerial=0;const active200=Array.from({length:6},()=>new Set());
 const track=t=>config.tracks[t],locked=(t,k)=>$('lock'+t)?.checked||track(t)?.locks[k],controlLocked=(t,id)=>!!document.querySelector('#locks'+t+' input[data-target="'+id+'"]:checked');
 function analysisChannel(b){if(!dominant.has(b)){let best=0,max=-1;for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);let e=0;for(let i=0;i<a.length;i+=64)e+=a[i]*a[i];if(e>max){best=c;max=e}}dominant.set(b,best)}return b.getChannelData(dominant.get(b))}
 function getDesc(b,o,l,note){let m=descriptors.get(b);if(!m){m=new Map();descriptors.set(b,m)}const key=[o,l,Number.isFinite(note)?note.toFixed(3):'x'].join(':');if(m.has(key))return m.get(key);
  const a=Array.from({length:Math.min(2,b.numberOfChannels)},(_,c)=>m2AnalyzePart(b.getChannelData(c),b.sampleRate,o,l,note));if(m.size>=96)m.delete(m.keys().next().value);m.set(key,a);return a}
 function id(b){if(!ids.has(b))ids.set(b,++serial);return ids.get(b)}
 function cached(key,make){if(audioCache.has(key)){const q=audioCache.get(key);audioCache.delete(key);audioCache.set(key,q);return q}const q=make();if(!q)return null;const sz=q.buffer.length*q.buffer.numberOfChannels*4;while(audioCache.size&&(audioCache.size>=64||bytes+sz>32*1024*1024)){const [k,v]=audioCache.entries().next().value;bytes-=v.buffer.length*v.buffer.numberOfChannels*4;audioCache.delete(k)}audioCache.set(key,q);bytes+=sz;return q}
 function choice(t,p){const mode=track(t).engine;if(mode!=='auto')return mode;const f=fragmentFeatures[p.s%slices.length]||{},seed=window.sonic164?.seed?.(t)||0;
  if(t===0||t===5)return 'classic';if(t!==3&&(f.attack||0)>.45&&(f.sustain||0)<.5)return 'classic';
  const options=t===3?((f.tonal||0)>.45?['stretch','spectral','wavetable','physical']:['stretch','spectral','classic','stretch']):t===1?((f.low||0)>.4?['wavetable','additive','classic','spectral']:['classic','spectral','wavetable','additive']):((f.sustain||0)>.6?['spectral','wavetable','stretch','additive']:['classic','additive','physical','wavetable']);
  return options[(seed+t*3)%options.length]}
 function classicGate(t){return t===4?chordGate19():[.18,.32,.5,1.8,1.2,.15][t]}
 function gate(t,p,legacy=classicGate(t)){const f=fragmentFeatures[p.s%slices.length]||{};return m2Gate(t,track(t).gate,track(t).length,val('bpm'),val('division'+t),f,legacy,t===4?val('chordGate4')/100:1,t===2&&p.phrase104?p.gate104||1:1)}
 function secondary(){return bank27.find(q=>q?.buf&&q.buf!==buf&&q.slices?.length)||null}
 function makeBuffer(mode,t,p,rate,seconds,target=null){
  const i=p.s%slices.length,[o,l]=slices[i],n=slicePitch[i],pitch=target??((Number.isFinite(n)?n:val('sourceRoot'))+12*Math.log2(rate));
  if(!Number.isFinite(pitch)||!Number.isFinite(rate)||rate<=0)return null;
  const hz=440*2**((m2Clamp(pitch,12,120)-69)/12),quality=$('quality34').value,identity=(track(t).identity??config.macros.identity)/100,other=mode==='cross'?secondary():null;
  if(mode==='cross'&&!other)mode='spectral';
  const sr=ac.sampleRate,renderSr=quality==='eco'?16000:quality==='normal'?24000:Math.min(sr,44100),dur=Math.round(m2Clamp(seconds,.035,quality==='eco'?2:quality==='normal'?4:6)*20)/20||.05;
  const otherI=other?(other.fragmentRanks?.[t]?.[0]?.[0]?.i??0):0,key=[id(buf),i,mode,quality,identity.toFixed(2),mode==='stretch'?rate.toFixed(5):pitch.toFixed(3),mode==='physical'||mode==='stretch'?dur:0,other?id(other.buf):0,otherI,strict162(t),track(t).formants].join(':');
  return cached(key,()=>{
   let arrays,loop=false,playRate=1,sampleRate=sr;
   if(mode==='stretch'){
    sampleRate=renderSr;arrays=m2Stretch(Array.from({length:Math.min(2,buf.numberOfChannels)},(_,c)=>buf.getChannelData(c)),buf.sampleRate,renderSr,o,l,rate,dur,n);
   }else{
    const desc=getDesc(buf,o,l,n),cross=other?getDesc(other.buf,...other.slices[otherI],other.slicePitch?.[otherI]):null,maxH=Math.max(1,Math.min(quality==='eco'?18:quality==='normal'?40:64,Math.floor(sr*.43/hz)));
    if(desc.every(d=>!d.hasCycle&&d.mag.every(x=>x<1e-6)))return null;
    const peakRms=Math.max(...desc.map(d=>d.rms)),partials=desc.map((d,c)=>d.rms>1e-8?m2Partials(d,mode,hz,maxH,identity,cross?.[Math.min(c,cross.length-1)],track(t).formants):null);if(!partials.some(Boolean))return null;
    if(mode==='physical'){sampleRate=renderSr;arrays=partials.map(a=>m2Modal(a||[],hz,renderSr,Math.min(dur,2.4),strict162(t)))}
    else {arrays=partials.map(a=>m2Table(a||[],1024));loop=true;playRate=hz*1024/sr;}
    for(let c=0;c<arrays.length;c++){const balance=peakRms>1e-8?desc[c].rms/peakRms:0;for(let k=0;k<arrays[c].length;k++)arrays[c][k]*=balance;}
   }
   const b=ac.createBuffer(arrays.length,arrays[0].length,sampleRate);for(let c=0;c<arrays.length;c++)b.getChannelData(c).set(arrays[c]);return {buffer:b,loop,rate:playRate,mode,dur};
  })
 }
 function useCustom(t,p){return choice(t,p)!=='classic'}
 function voice(t,p,time,rate,poly,override,kind,target=null,forced=null){
  let mode=forced||choice(t,p);const i=p.s%slices.length,[o,l]=slices[i],duration=gate(t,p);
  // A sustain/step gate can extend a short sample without raising or lowering its pitch.
  if(mode==='classic'&&track(t).gate!=='classic'&&t!==0&&t!==5&&duration>l/rate*1.12&&((fragmentFeatures[i]?.sustain||0)>.4||track(t).gate==='sustain'))mode='stretch';
  if(mode==='classic'){status[t]='classic';return false}
  const release=Math.min(2,timeValue(val('ar'+t))),render=makeBuffer(mode,t,p,rate,duration+release,target);if(!render){status[t]='classic';return false}
  const budget=$('quality34').value==='eco'?8:$('quality34').value==='normal'?14:24;let active=active200[t];while(active.size>=Math.max(budget,poly)){const old=[...active].find(v=>v.time<time-.005);if(!old)break;active.delete(old);try{const at=Math.max(ac.currentTime,time-.008);old.g.gain.cancelScheduledValues(at);old.g.gain.setTargetAtTime(0,at,.004);old.s.stop(at+.025)}catch(e){}}
  const s=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter(),pan=ac.createStereoPanner(),nodes=[g,filter];s.buffer=render.buffer;s.playbackRate.value=render.rate;s.loop=render.loop;
  // Limit modal & stretched one-shots to their generated length, with a release inside the buffer.
  const available=render.loop?duration+release:render.buffer.duration,actualGate=Math.max(.005,Math.min(duration,available-Math.min(release,available*.25)));
  const rel=shape(t,time,actualGate,.48*(p.validatorGain90||1)/Math.sqrt(poly),g,filter);
  pan.pan.value=val('pan'+t)/100;let ag=gainNode126(t,p,render.buffer,0,render.buffer.duration);nodes.push(ag);s.connect(filter).connect(g).connect(ag).connect(pan);route(pan,t,s,nodes,kind);const entry={s,g,time};active.add(entry);const ended=s.onended;s.onended=e=>{active.delete(entry);ended?.call(s,e)};
  s.start(time);s.stop(time+Math.min(available,actualGate+rel)+.003);status[t]=render.mode;return true;
 }
 function fallback(t,p,time,kind,override,poly){
  if(!track(t).fallback||!strict162(t)||!buf||!slices.length||![1,2,3,4].includes(t))return false;
  const i=p.s%slices.length,f=fragmentFeatures[i];if(!f||f.energy<.0001)return false;
  let sc=scaleNotes();if(!sc.length)sc=[0];const h=t===1&&$('on4').checked?harmonyNotes():null,center=t===1?43:t===2?72:t===4?60:60,pc=val('root')+(override??(h?h.base:sc[p.note%sc.length]))+val('pitch'+t);
  const target=scaleTarget162(pc+12*Math.round((center-pc)/12),val('root'),sc);
  return voice(t,p,time,1,poly,override,kind,target,'spectral')
 }
 function midiBuffer(t,p,rate){const mode=choice(t,p);if(mode==='classic')return null;return makeBuffer(mode,t,p,rate,Math.min(3,gate(t,p)+.2))}
 function warm(){if(!buf||!slices.length)return;const b=buf;setTimeout(()=>{if(buf!==b)return;for(let t of [1,2,3,4]){const i=fragmentRanks[t]?.[0]?.[0]?.i;if(Number.isInteger(i)&&slices[i])getDesc(b,...slices[i],slicePitch[i])}sync()},80)}
 function allocateGrains(t,time,poly,limits){if(t!==4||poly<=1){return [...grainJobs35].filter(j=>j.t===t&&j.end>time).length<limits[1]}
  // Reclaim scheduling from older chord groups instead of dropping upper chord notes.
  const same=[...grainJobs35].filter(j=>j.t===t&&Math.abs((j.start200??-100)-time)<.005&&j.end>time);
  if(same.length>=Math.min(12,poly))return false;
  for(const j of grainJobs35)if(j.t===t&&(j.start200??-100)<time-.005)j.end=Math.min(j.end,time+.015);
  return true;
 }
 function stereoFeatures(){if(!buf||buf.numberOfChannels<2)return;const a=buf.getChannelData(0),b=buf.getChannelData(1),sr=buf.sampleRate;for(let i=0;i<slices.length;i++){const f=fragmentFeatures[i];if(!f)continue;const [o,l]=slices[i],start=Math.floor(o*sr),end=Math.min(a.length,Math.floor((o+l)*sr));let mid=0,side=0,L=0,R=0;for(let j=start;j<end;j+=4){L+=a[j]**2;R+=b[j]**2;mid+=(a[j]+b[j])**2;side+=(a[j]-b[j])**2}f.width200=side/(mid+side+1e-12);f.stereoBalance200=(R-L)/(L+R+1e-12);if(L+R>1e-10){const pos=Math.max(start,Math.min(end-1024,start+Math.floor((end-start)*.35))),z=spectrum(b,pos,sr),x=spectrum(a,pos,sr),w=R/(L+R+1e-12);for(const k of ['low','mid','high','flat'])f[k]=x[k]*(1-w)+z[k]*w}}}
 function paramGroup(id){if(/^fx23|^delay\d|^reverb\d|^send27|^df/.test(id))return 'fx';if(/^density|^groove|^rh37|^chaos|^division|^cycle/.test(id))return 'rhythm';if(/^pitch\d|^ton37|^range37|^cx37|^adaptAmount|^adapter/.test(id))return 'melody';return 'timbre'}
 const originalSet=setSmart;setSmart=function(id,v,t,a){if(locked(t,paramGroup(id)))return;return originalSet(id,v,t,a)};
 function lockMerge(fn){return function(...args){const prior=patterns.map((p,t)=>p&&m2Locks.some(k=>track(t).locks[k])?p.map(e=>({...e})):p);const r=fn.apply(this,args);for(let t=0;t<6;t++)if(prior[t]&&patterns[t]&&m2Locks.some(k=>track(t).locks[k]))patterns[t]=m2MergeLocked(prior[t],patterns[t],track(t).locks);return r}}
 mutate=lockMerge(mutate);melodyPhrase104=lockMerge(melodyPhrase104);melodic37=lockMerge(melodic37);rhythmic37=lockMerge(rhythmic37);evolve105=lockMerge(evolve105);transform=lockMerge(transform);
 const oldDesign=soundDesign41;soundDesign41=function(ts){return oldDesign(ts.filter(t=>!locked(t,'timbre')))};
 const oldSnap=snapshot,oldRestore=restore,oldRemember=remember,oldUndo=$('undo').onclick;
 snapshot=function(){return {...oldSnap(),mutation200:JSON.parse(JSON.stringify(config))}};
 restore=function(s){const keepSong=sceneApplying?{song:config.song,songLoop:config.songLoop,automation:config.automation,automationBars:config.automationBars,automationPlay:config.automationPlay}:null;if(loadingProject&&!sceneApplying){future=[];songStart=null;recording=false}residual.clear();config=m2Normalize(s.mutation200);resetCompare();if(keepSong)Object.assign(config,keepSong);oldRestore(s);sync()};
 const oldScene=applyScene;applyScene=function(j){sceneApplying=true;try{return oldScene(j)}finally{sceneApplying=false}};
 remember=function(){if(!restoring&&!songApplying)future=[];if(!songApplying)oldRemember();schedule()};
 $('undo').onclick=function(){if(!history.length)return;const s=snapshot();s.activeScene127=activeScene;future.push(s);if(future.length>30)future.shift();restoring=true;try{oldUndo()}finally{restoring=false}sync()};
 function redo(){if(!future.length)return;const s=future.pop(),now=snapshot();now.activeScene127=activeScene;history.push(now);if(history.length>30)history.shift();restoring=true;try{restoreMusical143(s);pendingScene=null;activeScene=Number.isInteger(s.activeScene127)&&scenes[s.activeScene127]?s.activeScene127:-1;sceneDraftSlot127=-1;refresh()}finally{restoring=false}sync()}
 function setControl(t,id,n){const e=$(id);if(!e||locked(t,paramGroup(id))||controlLocked(t,id))return;if(e.type==='range'){const v=Math.round(m2Clamp(n,+e.min,+e.max));if(+e.value===v)return;e.value=v;if($(id+'o'))$(id+'o').value=showValue(e)}else if(e.tagName==='SELECT'&&[...e.options].some(o=>o.value===n))e.value=n;else return;e.dispatchEvent(new Event('input',{bubbles:true}));}
 const mappings={density:[['density',.8]],movement:[['evolution',.65],['timbreEvolution105_',.5]],brightness:[['fc',1.25]],chaos:[['chaos',.7]],space:[['reverb',.65],['delay',.35]],energy:[['gain',.28]]};
 function macro(k,v,fromAutomation=false){const old=config.macros[k],next=Math.round(m2Clamp(v,0,100));if(next===old)return;if(k==='identity')for(let t=0;t<6;t++)if(locked(t,'timbre')&&track(t).identity==null)track(t).identity=old;config.macros[k]=next;const delta=next-old;if(recording&&!fromAutomation&&(timer||midiRunning27)){const at=Math.floor(pulse/2)*2%(config.automationBars*32),points=config.automation[k]||(config.automation[k]=[]),prev=points.find(p=>p.step===at);if(prev)prev.value=next;else if(points.length<512){points.push({step:at,value:next});points.sort((a,b)=>a.step-b.step)}}if(k==='identity')return;
  for(let t=0;t<6;t++)for(const [prefix,f] of mappings[k]||[]){const e=$(prefix+t);if(e&&!locked(t,paramGroup(e.id))&&!controlLocked(t,e.id)){const d=delta*f+(residual.get(e.id)||0),r=Math.round(d);residual.set(e.id,d-r);if(r)setControl(t,e.id,+e.value+r)}}
  if(k==='energy'){mix();updateFaders128()}if(k==='space')for(let t=0;t<6;t++)scheduleFX23(t)
 }
 const morphIds=['aa','ad','as','ar','fc','fq','fg','fe','fa','fd','fs','fr','fm','engine','grainSize','grainDensity','grainPosition','grainSpread','grainStereo','grainReverse','grainWindow','delay','reverb','fx23spectral','fx23chorus','fx23drive','fx23satMix','fx23comb','fx23ring','fx23resMix','fx23shimmer'];
 function timbreState(){let values={};for(let t=0;t<6;t++)for(const k of morphIds){const e=$(k+t);if(e)values[e.id]=e.value}return {values,engines:config.tracks.map(t=>t.engine)}}
 function morph(v){config.morph=m2Clamp(v,0,100);if(!config.a||!config.b)return;const x=config.morph/100;for(let t=0;t<6;t++){if(!locked(t,'timbre'))track(t).engine=x<.5?config.a.engines[t]||track(t).engine:config.b.engines[t]||track(t).engine;for(const k of morphIds){const id=k+t,a=config.a.values[id],b=config.b.values[id],e=$(id);if(a==null||b==null||!e)continue;setControl(t,id,e.type==='range'?+a+(+b-+a)*x:x<.5?a:b)}scheduleFX23(t)}}
 function resetCompare(){compareSerial++;if(typeof master27!=='undefined'&&master27?.compare200&&ac)master27.compare200.gain.setTargetAtTime(1,ac.currentTime,.03)}
 async function sampleRms(){if(typeof master27==='undefined'||!master27?.meters?.length||!ac)return 0;let power=0,count=0;for(let k=0;k<8;k++){for(const m of master27.meters){const a=new Float32Array(m.fftSize);m.getFloatTimeDomainData(a);for(const v of a){power+=v*v;count++}}await new Promise(r=>setTimeout(r,90))}return Math.sqrt(power/Math.max(1,count))}
 async function audition(v){if(!config.a||!config.b)return;remember();const match=config.levelMatch&&(timer||midiRunning27)&&typeof master27!=='undefined'&&master27?.compare200;if(!match){resetCompare();morph(v);sync();return}const token=++compareSerial,base=await sampleRms();if(token!==compareSerial)return;master27.compare200.gain.setTargetAtTime(1,ac.currentTime,.035);morph(v);sync();await new Promise(r=>setTimeout(r,350));if(token!==compareSerial)return;const after=await sampleRms();if(token!==compareSerial)return;if(base>.001&&after>.001){const trim=m2Clamp(base/after,.5,2);master27.compare200.gain.setTargetAtTime(trim,ac.currentTime,.08);notice(tr(['A/B level trim ','Ajuste de nivel A/B ','Ajustement de niveau A/B '])+(20*Math.log10(trim)).toFixed(1)+' dB')}}
 function randomFX(){if(!buf)return;remember();const keys=['chorus','satMix','drive','comb','ring','phaser','flanger','resMix','shimmer','spectral','crush'];for(let t=0;t<6;t++){if(locked(t,'fx'))continue;const rng=m2Seed((Date.now()^Math.floor(Math.random()*1e8))+t*99);for(const k of keys){const e=$('fx23'+k+t);if(!e)continue;const cap=t===1?18:t===3?55:32;setControl(t,e.id,rng()>.45?Math.round(rng()*cap):0)}scheduleFX23(t)}sync()}
 function songTick(){if(songStart===null||songApplying||pulse%32!==0)return;const position=Math.floor((pulse-songStart)/32);if(position<0||position===songBar)return;songBar=position;const plan=m2ScenePlan(config.song,position,config.songLoop);if(!plan){songStart=null;songLast=-1;sync();return}if(plan.index!==songLast&&scenes[plan.scene]){songLast=plan.index;songApplying=true;try{applyScene(plan.scene)}finally{songApplying=false}}sync()}
 function startSong(){if(!config.song.length||config.song.some(q=>!scenes[q.scene])){notice(tr(['Save all referenced scenes first','Guarda primero todas las escenas de la lista','Enregistrez d’abord toutes les scènes de la liste']));return}songStart=Math.ceil(pulse/32)*32;songLast=-1;songBar=-1;if(!timer&&!midiRunning27){songStart=0;$('play').click()}sync()}
 function stopSong(){recording=false;songStart=null;songLast=-1;songBar=-1;sync()}
 function automationTick(){if(!config.automationPlay||recording||pulse%4!==0)return;const at=pulse%(config.automationBars*32);for(const k of m2MacroNames){const v=m2AutomationValue(config.automation[k],at);if(v!==null)macro(k,v,true)}}
 const oldTick=tickOne27;tickOne27=function(){songTick();automationTick();return oldTick()};
 const beforeStop=stop;stop=function(){stopSong();resetCompare();return beforeStop()};$('stop').onclick=stop;
 const beforeAnalysis=analyzeFragments;analyzeFragments=function(){const r=beforeAnalysis();stereoFeatures();return r};
 const beforePaint=paint15;paint15=function(){const r=beforePaint();if(buf&&slices.length&&typeof wave15!=='undefined'){const c=wave15,g=c.getContext('2d');for(let i=0;i<slices.length;i++){const [o,l]=slices[i],f=fragmentFeatures[i];if(!f)continue;g.fillStyle=f.type==='poly'?'#d8b46b':f.attack>.4?'#ef825d':f.type==='mono'?'#6dc7b4':'#9e91cd';g.fillRect(o/buf.duration*c.width,Math.max(0,c.height-4),Math.max(1,l/buf.duration*c.width),4)}}return r};
 window.mutation200={gate,classicGate:t=>track(t).gate==='classic',analysisChannel,paramGroup,voice,fallback,useCustom,midiBuffer,allocateGrains,warm,locked,controlLocked,getConfig:()=>JSON.parse(JSON.stringify(config)),status:()=>status.slice(),sync:()=>schedule()};
 const engineLabels=[['Auto','Auto','Auto'],['Classic (1.6)','Clásico (1.6)','Classique (1.6)'],['Wavetable','Wavetable','Table d’ondes'],['Additive','Aditivo','Additif'],['Spectral resynthesis','Resíntesis espectral','Resynthèse spectrale'],['Modal / physical','Modal / físico','Modal / physique'],['Cross synthesis','Síntesis cruzada','Synthèse croisée'],['Time stretch','Time stretch','Étirement temporel']];
 const gateLabels=[['Adaptive','Adaptativa','Adaptative'],['Classic','Clásica','Classique'],['Step','Paso','Pas'],['Sustain','Sostenida','Soutenue']];
 const lockLabels={rhythm:['Rhythm','Ritmo','Rythme'],melody:['Melody','Melodía','Mélodie'],timbre:['Timbre','Timbre','Timbre'],fx:['Effects','Efectos','Effets']};
 const macroLabels={identity:['Identity','Identidad','Identité'],density:['Density','Densidad','Densité'],movement:['Movement','Movimiento','Mouvement'],brightness:['Brightness','Brillo','Brillance'],chaos:['Chaos','Caos','Chaos'],space:['Space','Espacio','Espace'],energy:['Energy','Energía','Énergie']};
 function optionControl(parent,help,label,options,values,value,change){const l=mk('label',label),e=mk('select');e.dataset.help106=help;for(let i=0;i<options.length;i++)e.add(new Option(tr(options[i]),values[i]));e.value=value;e.onchange=()=>{remember();change(e.value);sync()};l.append(e);parent.append(l);return e}
 function sliderControl(parent,help,label,value,min,max,change){const l=mk('label'),name=mk('span',label),e=mk('input'),o=mk('output',String(value));e.type='range';e.min=min;e.max=max;e.step='1';e.value=value;e.dataset.help106=help;e.setAttribute('aria-label',label);let recorded=false,last=0;
  e.oninput=()=>{if(!recorded){remember();recorded=true}o.textContent=e.value;const now=performance.now();if(now-last>=25){change(+e.value);last=now}};e.onchange=()=>{if(!recorded)remember();change(+e.value);recorded=false;sync()};l.append(name,e,o);parent.append(l);return e}
 function btn(parent,help,label,fn){const b=mk('button',label);b.dataset.help106=help;b.onclick=fn;parent.append(b);return b}
 function sync(){
  const global=ui.dataset.global107==='true',t=Number(ui.dataset.track77)||0,page=work.dataset.page,show=global&&page==='MASTER'||!global&&page==='SOUND';
  let panel=$('mutationPanel200');if(!show){panel?.remove();return}if(!panel){panel=mk('section');panel.id='mutationPanel200';panel.className='rmodule m2panel';work.append(panel)}
  const key=[global,t,window.mutationLanguage].join(':');
  if(panel.dataset.key!==key){panel.dataset.key=key;panel.replaceChildren();let h=mk('h3',global?tr(['PERFORMANCE / SONG','INTERPRETACIÓN / CANCIÓN','PERFORMANCE / MORCEAU']):tr(['SAMPLE SYNTHESIS 2.0','SÍNTESIS DEL SAMPLE 2.0','SYNTHÈSE DU SAMPLE 2.0'])),c=mk('div');c.className='m2controls';panel.append(h,c);
   if(!global){
    optionControl(c,'m2Engine',tr(['Sample synthesis engine','Motor de síntesis del sample','Moteur de synthèse du sample']),engineLabels,m2Modes,track(t).engine,x=>{if(!locked(t,'timbre'))track(t).engine=x}).dataset.m2field='engine';
    optionControl(c,'m2Gate',tr(['Gate','Duración','Durée']),gateLabels,m2Gates,track(t).gate,x=>{if(!locked(t,'timbre'))track(t).gate=x}).dataset.m2field='gate';
    sliderControl(c,'m2Gate',tr(['Gate length %','Duración %','Durée %']),track(t).length,25,400,x=>{if(!locked(t,'timbre'))track(t).length=x}).dataset.m2field='length';
    let lb=mk('label',tr(['Tonal fallback','Resíntesis de afinación','Resynthèse accordée'])),checkbox=mk('input');checkbox.type='checkbox';checkbox.dataset.help106='m2Fallback';checkbox.dataset.m2field='fallback';checkbox.onchange=()=>{remember();if(!locked(t,'timbre'))track(t).fallback=checkbox.checked;sync()};lb.prepend(checkbox);c.append(lb);let fl=mk('label',tr(['Preserve formants','Conservar formantes','Préserver formants'])),fe=mk('input');fe.type='checkbox';fe.dataset.help106='m2Formants';fe.dataset.m2field='formants';fe.onchange=()=>{remember();if(!locked(t,'timbre'))track(t).formants=fe.checked;sync()};fl.prepend(fe);c.append(fl);
    let lockRow=mk('div');lockRow.className='m2locks';for(const k of m2Locks){const l=mk('label',tr(lockLabels[k])),e=mk('input');e.type='checkbox';e.dataset.help106='m2Locks';e.dataset.m2lock=k;e.onchange=()=>{remember();track(t).locks[k]=e.checked;if(k==='timbre'&&!e.checked)track(t).identity=null;sync()};l.prepend(e);lockRow.append(l)}panel.append(lockRow);
    let s=mk('small');s.dataset.m2status='1';panel.append(s);
   }else{
    for(const k of m2MacroNames)sliderControl(c,'m2Macro',tr(macroLabels[k]),config.macros[k],0,100,v=>macro(k,v)).dataset.m2macro=k;
    let ab=mk('div');ab.className='m2buttons';btn(ab,'m2Morph','A ⬤',()=>{remember();config.a=timbreState();sync()}).dataset.m2a='1';btn(ab,'m2Morph','B ⬤',()=>{remember();config.b=timbreState();sync()}).dataset.m2b='1';sliderControl(ab,'m2Morph','A ↔ B',config.morph,0,100,v=>{resetCompare();morph(v)}).dataset.m2morph='1';btn(ab,'m2Morph',tr(['Listen A','Escuchar A','Écouter A']),()=>audition(0)).dataset.m2listen='1';btn(ab,'m2Morph',tr(['Listen B','Escuchar B','Écouter B']),()=>audition(100)).dataset.m2listen='1';const ll=mk('label',tr(['Match A/B level','Igualar nivel A/B','Égaliser niveau A/B'])),lc=mk('input');lc.type='checkbox';lc.dataset.help106='m2Level';lc.dataset.m2match='1';lc.onchange=()=>{remember();config.levelMatch=lc.checked;resetCompare();sync()};ll.prepend(lc);ab.append(ll);
    btn(ab,'m2Undo',tr(['Undo','Deshacer','Annuler']),()=>{$('undo').onclick()}).dataset.m2undo='1';btn(ab,'m2Undo',tr(['Redo','Rehacer','Rétablir']),redo).dataset.m2redo='1';btn(ab,'m2FX',tr(['Random FX','FX aleatorios','FX aléatoires']),randomFX);panel.append(ab);let ar=mk('div');ar.className='m2buttons';btn(ar,'m2Automation',tr(['Record macros','Grabar macros','Enregistrer macros']),()=>{remember();recording=!recording;sync()}).dataset.m2rec='1';btn(ar,'m2Automation',tr(['Play automation','Reproducir automatización','Lire automation']),()=>{remember();config.automationPlay=!config.automationPlay;sync()}).dataset.m2autoplay='1';sliderControl(ar,'m2Automation',tr(['Automation bars','Compases automatización','Mesures automation']),config.automationBars,1,64,x=>config.automationBars=x).dataset.m2autobars='1';btn(ar,'m2Automation',tr(['Clear automation','Borrar automatización','Effacer automation']),()=>{remember();config.automation={};recording=false;sync()});panel.append(ar);
    const song=mk('div');song.className='m2song';let l=mk('label',tr(['Scene list (scene × bars)','Lista de escenas (escena × compases)','Liste de scènes (scène × mesures)'])),e=mk('input');e.type='text';e.placeholder='1x4, 2x8, 3x4';e.dataset.help106='m2Song';e.dataset.m2song='1';e.onchange=()=>{let q=e.value.trim();if(q&&!/^\s*\d+x\d+(\s*,\s*\d+x\d+)*\s*$/i.test(q)){notice(tr(['Use e.g. 1x4, 2x8','Ejemplo: 1x4, 2x8','Exemple : 1x4, 2x8']));return}const seq=q?q.split(',').map(p=>{let [scene,bars]=p.toLowerCase().split('x').map(Number);return {scene:scene-1,bars}}):[];if(seq.some(x=>x.scene<0||x.scene>=16||x.bars<1||x.bars>64)||seq.length>64)return;remember();config.song=seq;stopSong();sync()};l.append(e);song.append(l);let loop=mk('label',tr(['Loop song','Repetir canción','Boucler le morceau'])),ck=mk('input');ck.type='checkbox';ck.dataset.m2loop='1';ck.onchange=()=>{remember();config.songLoop=ck.checked};loop.prepend(ck);song.append(loop);
    btn(song,'m2Song',tr(['Play song','Reproducir canción','Lire le morceau']),startSong);btn(song,'m2Song',tr(['Stop song','Detener lista','Arrêter la liste']),stopSong);let s=mk('small');s.dataset.m2songstatus='1';song.append(s);panel.append(song);
   }
  }
  if(!global){for(const k of ['engine','gate','length','fallback','formants']){const el=panel.querySelector('[data-m2field="'+k+'"]');el.disabled=locked(t,'timbre');if(k==='fallback'||k==='formants')el.checked=track(t)[k];else el.value=track(t)[k];if(k==='length')el.parentElement.querySelector('output').textContent=el.value}for(const e of panel.querySelectorAll('[data-m2lock]'))e.checked=track(t).locks[e.dataset.m2lock];panel.querySelector('[data-m2status]').textContent=tr(['Last voice: ','Última voz: ','Dernière voix : '])+tr(engineLabels[Math.max(0,m2Modes.indexOf(status[t]))])+(track(t).engine==='cross'&&!secondary()?tr([' · Load a second source',' · Importa una segunda fuente',' · Importez une deuxième source']):'')}
  else{for(const e of panel.querySelectorAll('[data-m2macro]')){e.value=config.macros[e.dataset.m2macro];e.parentElement.querySelector('output').textContent=e.value}const e=panel.querySelector('[data-m2morph]');e.value=config.morph;e.disabled=!config.a||!config.b;e.parentElement.querySelector('output').textContent=e.value;for(const a of panel.querySelectorAll('[data-m2listen]'))a.disabled=!config.a||!config.b;panel.querySelector('[data-m2match]').checked=config.levelMatch;panel.querySelector('[data-m2a]').textContent=config.a?'A ✓':'A ⬤';panel.querySelector('[data-m2b]').textContent=config.b?'B ✓':'B ⬤';panel.querySelector('[data-m2undo]').disabled=!history.length;panel.querySelector('[data-m2redo]').disabled=!future.length;panel.querySelector('[data-m2rec]').textContent=(recording?'● ':'')+tr(['Record macros','Grabar macros','Enregistrer macros']);panel.querySelector('[data-m2autoplay]').textContent=(config.automationPlay?'▶ ':'')+tr(['Play automation','Reproducir automatización','Lire automation']);const ar=panel.querySelector('[data-m2autobars]');ar.value=config.automationBars;ar.parentElement.querySelector('output').textContent=ar.value;const q=panel.querySelector('[data-m2song]');if(document.activeElement!==q)q.value=config.song.map(x=>(x.scene+1)+'x'+x.bars).join(', ');panel.querySelector('[data-m2loop]').checked=config.songLoop;const p=songStart===null?null:m2ScenePlan(config.song,Math.max(0,songBar),config.songLoop);panel.querySelector('[data-m2songstatus]').textContent=p?tr(['Scene ','Escena ','Scène '])+(p.scene+1)+' · '+p.bar:tr(['16 scene slots · save scenes before chaining','16 escenas · guarda antes de encadenar','16 scènes · enregistrez avant d’enchaîner'])}
 }
 let queued=false;function schedule(){if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync()})}}
 new MutationObserver(rs=>{if(rs.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&n.id!=='mutationPanel200'&&!n.closest?.('#mutationPanel200'))))schedule()}).observe(work,{childList:true,attributes:true,attributeFilter:['data-page']});
 new MutationObserver(schedule).observe(ui,{attributes:true,attributeFilter:['data-track77','data-global107']});
 window.addEventListener('mutationlanguage',schedule);setInterval(()=>{if($('mutationPanel200')&&!document.hidden&&!$('mutationPanel200').contains(document.activeElement))sync()},750);sync();
})();
