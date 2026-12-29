 // Native oscillators. Each source is scheduled independently; a shared voice envelope/filter/FX follows.
 const u300Track=t=>track(t).u300;
 const u300Native=t=>!u300Track(t).legacy;
 const u300Sr=()=> Math.min(ac.sampleRate,$('quality34').value==='eco'?16000:$('quality34').value==='normal'?24000:44100);
 function u300Source(t,o,p){let x=o.source>=0?bank27[o.source]:null;
  if(o.source>=0&&!x)return null;if(!x)x={buf,slices,slicePitch,fragmentFeatures};
  if(!x.buf||!x.slices?.length)return null;let b=x.buf,reg=o.source>=0&&window.region106?window.region106.get(o.source,t):{a:0,b:1},a=b.duration*(reg.a+(reg.b-reg.a)*o.start/100),z=b.duration*(reg.a+(reg.b-reg.a)*o.end/100);
  if(z-a<2/b.sampleRate)return null;let indices=x.slices.map(([a1,l],i)=>({i,a:Math.max(a,a1),z:Math.min(z,a1+l)})).filter(s=>s.z-s.a>=Math.min(.008,z-a));let at=a+(z-a)*o.position/100,i=indices.find(q=>q.i===p.s%x.slices.length)||indices[0];
  if(o.mode!=='classic'&&o.mode!=='original'&&o.mode!=='region')i=indices.reduce((b,c)=>!b||Math.abs(c.a+(c.z-c.a)*.5-at)<Math.abs(b.a+(b.z-b.a)*.5-at)?c:b,null);
  if(!i)i={i:0,a,z};return {b,a,z,o:i.a,l:i.z-i.a,note:x.slicePitch?.[i.i],feature:x.fragmentFeatures?.[i.i]||{},at}}
 function u300Buffer(arrays,sr){let b=ac.createBuffer(arrays.length,arrays[0].length,sr);arrays.forEach((v,c)=>b.getChannelData(c).set(v));return b}
 function u300Render(t,o,p,target,dur,time){const src=u300Source(t,o,p);if(!src)return null;let {b,a,z,l,note,feature,at}=src,offset=src.o,q=o.params,mode=o.mode==='auto'?u300Auto(t,feature,Math.floor((p.r||0)*13)+window.sonic164?.seed(t)||0):o.mode,strict=strict162(t),base=Number.isFinite(note)?note:val('sourceRoot');
  let midi=target+o.semi+(strict?0:o.cents/100);if(strict&&[1,2,4].includes(t))midi=scaleTarget162(midi,val('root'),scaleNotes());let hz=440*2**((m2Clamp(midi,12,120)-69)/12),ratio=2**((midi-base)/12),sr=u300Sr(),cap=$('quality34').value==='eco'?24:$('quality34').value==='normal'?64:128;
  if((mode==='classic'||mode==='original'||mode==='region')&&mode==='classic'&&strict&&[1,2,4].includes(t)&&!Number.isFinite(note))mode='spectral';
  if(['classic','original','region'].includes(mode)){let start=mode==='region'?a:offset,len=mode==='region'?z-a:l;
   let from=Math.min(q.rawStart,q.rawEnd-1)/100,to=Math.max(q.rawStart+1,q.rawEnd)/100,start2=start+len*from,length=Math.max(1/b.sampleRate,len*(to-from));let speed=mode==='classic'?ratio:2**((val('pitch'+t)+o.semi+(strict?0:o.cents/100))/12);
   if(mode==='classic'&&[0,5].includes(t))speed=2**((val('pitch'+t)+o.semi+o.cents/100)/12);
   if(!q.rawReverse&&!q.pingpong&&!q.loop)return {buffer:b,rate:speed,offset:start2,length,loop:false,mode};
   return cached(['raw300',id(b),start2,length,q.rawReverse,q.pingpong,q.loop,q.crossfade].join(':'),()=>{let start=Math.floor(start2*b.sampleRate),n=Math.max(2,Math.min(b.length-start,Math.floor(Math.min(30,length)*b.sampleRate))),arr=Array.from({length:Math.min(2,b.numberOfChannels)},(_,c)=>{let data=b.getChannelData(c),d=Float32Array.from({length:q.pingpong?Math.max(2,2*n-2):n},(_,i)=>data[start+(q.rawReverse?n-1-(i<n?i:2*n-2-i):(i<n?i:2*n-2-i))]||0);if(q.loop&&!q.pingpong){let k=Math.min(Math.floor(q.crossfade*b.sampleRate/1000),Math.floor(d.length/4));for(let j=0;j<k;j++){const w=(j+1)/k;d[d.length-k+j]=d[d.length-k+j]*(1-w)+d[j]*w}}return d});return {buffer:u300Buffer(arr,b.sampleRate)}})&&(()=>{let r=cached(['raw300',id(b),start2,length,q.rawReverse,q.pingpong,q.loop,q.crossfade].join(':'),()=>null);return {...r,rate:speed,offset:0,length:r.buffer.duration,loop:!!q.loop,mode}})()}
  const seconds=Math.round(m2Clamp(dur*(mode==='stretch'?q.stretchAmount/100:1),.05,$('quality34').value==='eco'?1.5:3)*10)/10;
  const cross=mode==='cross'?(q.crossSource>=0?bank27[q.crossSource]:bank27.find(s=>s?.buf!==b)):null;
  const periodic=['wavetable','additive','spectral','cross','fm','fold'].includes(mode),identity=(track(t).identity??config.macros.identity)/100;const key=['u300',id(b),a,z,offset,l,note,Math.round(at*1000),mode,Math.round(midi*100),JSON.stringify(q),strict,sr,periodic?0:seconds,identity,mode==='granular'?Math.floor((p.r||.5)*1e3):0,cross?id(cross.buf):0].join(':');
  return cached(key,()=>{let arrays,loop=false,rate=1,renderSr=sr,max=Math.max(1,Math.min(cap,Math.floor(sr*.43/hz))),channels=Array.from({length:Math.min(2,b.numberOfChannels)},(_,c)=>b.getChannelData(c));
   if(mode==='granular'){arrays=u300Granular(channels,b.sampleRate,sr,a,z-a,ratio,seconds,q,Math.floor((p.r||.5)*1e3),strict)}
   else if(mode==='stretch'){let window=q.stretchWindow*(1-q.transients/200),opt={...q,stretchWindow:Math.max(8,window)};arrays=m2Stretch(channels,b.sampleRate,sr,offset,l,ratio,seconds,q.stretchType===2?null:note,opt)}
   else{
    const span=Math.min(z-a,Math.max(.025,Number.isFinite(note)?4/(440*2**((note-69)/12)):.065)),descAt=pos=>getDesc(b,m2Clamp(a+(z-a-span)*pos,a,z-span),span,note);
    const fcount=Math.max(2,Math.round(q.frames)),pos=(mode==='wavetable'?m2Clamp((o.position+q.wavePos-50)/100,0,1):mode==='spectral'&&q.freeze?((1-q.freeze/100)*o.position/100+q.freeze/200):o.position/100),frame=pos*(fcount-1),lo=Math.floor(frame),hi=Math.min(fcount-1,lo+1);
    let ds=mode==='wavetable'?descAt(lo/(fcount-1)):descAt(pos),ds2=mode==='wavetable'?descAt(hi/(fcount-1)):ds,other=cross?getDesc(cross.buf,...cross.slices[0],cross.slicePitch?.[0]):null;
    let peak=Math.max(1e-8,...ds.map(d=>d.rms));
    arrays=ds.map((d,c)=>{if(d.rms<1e-8)return new Float32Array(mode==='physical'||mode==='resonator'?Math.round(sr*seconds):1024);
     let alg=['fm','fold'].includes(mode)?'wavetable':mode==='resonator'?'physical':mode;
     let opt={...q,shift:q.shift+q.formant,warp:q.warpMode===0?q.warp:0,crossTilt:q.crossTilt+q.crossBand/2};
     let parts=m2Partials(d,alg,hz,max,identity,other?.[Math.min(c,other.length-1)],true,opt)||[];
     if(mode==='additive')for(let h of parts){h.phase+=q.phase/100*Math.sin(h.h*2.7)*Math.PI;h.amp*=1+q.partialMotion/100*.65*Math.sin(h.h*.55+o.position*.06)}
     if(mode==='spectral')for(const h of parts)h.phase+=q.diffuse/100*Math.sin(h.h*4.123)*Math.PI;
     if(mode==='physical'||mode==='resonator'){const body=q.body,hard=[15,30,45,20,78,95][body]??30,modal={...q,material:(q.material+hard)/2,damping:mode==='resonator'?100-q.resDecay:q.damping};for(const h of parts){let shape=mode==='resonator'?Math.pow(h.h,-q.resSpread/50):Math.abs(Math.sin(Math.PI*h.h*(.05+q.excitePos/111)))*(body===1&&h.h%2===0?.12:1)*(body===2?Math.pow(h.h,-.3):1);h.amp*=shape}return m2Modal(mode==='resonator'?parts.slice(0,q.resCount):parts,hz,sr,seconds,strict,modal)}
     let out=m2Table(parts,1024);if(mode==='wavetable'){const p2=m2Partials(ds2[c],alg,hz,max,identity,null,true,opt)||[];out=u300WaveMix(out,m2Table(p2,1024),frame-lo);out=u300Warp(out,q.warp,q.warpMode)}
     if(mode==='fm'){let mod=m2Table(parts,1024);out=Float32Array.from(out,(_,i)=>{let m=mod[(i*Math.round(q.ratio))%1024],f=q.feedback/100*mod[(i*Math.round(q.ratio)+Math.round(m*100)+1024)%1024];return m2Read(mod,((i+(m+f)*q.index*4)%1024+1024)%1024)})}
     if(mode==='fold'){let drive=1+q.fold/15;out=Float32Array.from(out,x=>2/Math.PI*Math.asin(Math.sin(x*drive*Math.PI/2)))}
     if(['fm','fold','wavetable'].includes(mode))out=u300AntiAlias(out,max);return out.map(x=>x*d.rms/peak);
    });if(mode!=='physical'&&mode!=='resonator'){loop=true;rate=hz*1024/sr}
   }
   const buffer=u300Buffer(arrays,renderSr);return {buffer,loop,rate,mode,offset:0,length:buffer.duration};
  })
 }
 function u300Target(t,p,override){let sc=scaleNotes();if(!sc.length)sc=[0];let center=[36,43,72,60,60,48][t],h=$('on4').checked&&t===1?harmonyNotes():null,root=val('root'),note=root+(override??(h?h.base:sc[(p.note||0)%sc.length]))+val('pitch'+t);return t===0||t===5?val('sourceRoot')+val('pitch'+t):note+12*Math.round((center-note)/12)}
 function u300Layers(t,p,time,target,dur,velocity=.75){const q=u300Track(t),active=u300Active(q),weights=u300Weights(q,active),rows=[];for(let i=0;i<active.length;i++){let o=u300Mod(q,active[i],time,val('bpm'),velocity,p.r||.5);if(o.level<=0)continue;const r=u300Render(t,o,p,target,dur,time);if(r)rows.push({o,r,weight:weights[i]*o.level/Math.max(1,active[i].level)})}
  if(q.interaction!=='mix'&&q.interAmount&&rows.length>=2){let A=rows.find(x=>x.o.i===0),B=rows.find(x=>x.o.i===1);if(A?.r.loop&&B?.r.loop&&A.r.buffer.length===1024&&B.r.buffer.length===1024){let k=['inter300',id(A.r.buffer),id(B.r.buffer),q.interaction,q.interAmount].join(':');let z=cached(k,()=>({buffer:u300Buffer(Array.from({length:A.r.buffer.numberOfChannels},(_,c)=>u300AntiAlias(u300Inter(A.r.buffer.getChannelData(c),B.r.buffer.getChannelData(Math.min(c,B.r.buffer.numberOfChannels-1)),q.interaction,q.interAmount),Math.max(1,Math.min(511,Math.floor(1024*.43/A.r.rate))))),A.r.buffer.sampleRate)}));A.r={...A.r,buffer:z.buffer}}}
  return rows
 }
 const u300DryBuses=new Map();
 function u300DryBus(t){let x=u300DryBuses.get(t);if(!x||x.context300!==ac){x=ac.createGain();x.gain.value=mixerTarget128(t);x.context300=ac;x.connect(trackBus147(t));u300DryBuses.set(t,x)}return x}
 function u300DryUpdate(){for(const [t,x] of u300DryBuses){if(x.context300===ac)x.gain.setTargetAtTime(mixerTarget128(t),ac.currentTime,.01)}}
 const u300Voices=Array.from({length:6},()=>new Set());
 function u300Schedule(t,rows,time,duration,filter,nodes,midi=false){let q=u300Track(t),sources=[],sum=Math.max(1,rows.reduce((a,x)=>a+x.weight,0)),budget=$('quality34').value==='eco'?12:$('quality34').value==='normal'?24:40;
  for(let {o,r,weight} of rows){let voiceCount=r.mode==='wavetable'&&!strict162(t)&&rows.length<=2?Math.round(o.params.unison):1;for(let j=0;j<voiceCount;j++){if(!midi&&u300Voices[t].size>=budget){let old=u300Voices[t].values().next().value;u300Voices[t].delete(old);try{old.stop(time+.002)}catch{}}
    const s=ac.createBufferSource(),g=ac.createGain(),pan=ac.createStereoPanner(),rate=r.rate*2**((j===0?0:j===1?o.params.detune:-o.params.detune)/1200),amp=weight/sum/voiceCount;
    s.buffer=r.buffer;s.playbackRate.value=rate;s.loop=!!r.loop;s.loopStart=r.offset||0;s.loopEnd=Math.min(r.buffer.duration,(r.offset||0)+r.length);pan.pan.value=m2Clamp(o.pan/100+(o.dry&&['original','region'].includes(r.mode)?val('pan'+t)/100:0)+(j===0?0:j===1?-.3:.3),-1,1);
    let rawOneShot=!midi&&!r.loop&&['original','region'].includes(r.mode),end=time+Math.min(rawOneShot?30:duration,r.loop?duration:r.length/rate),atk=Math.min((end-time)*.4,o.attack/1000),rel=Math.min((end-time)*.45,o.release/1000);
    if(atk>0){g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(amp,time+atk)}else g.gain.setValueAtTime(amp,time);
    // Continuous level/pan/pitch route ramps. Other destinations are evaluated at note onset.
    let routes=q.routes.filter(x=>x.osc===o.i&&['lfo1','lfo2','envelope'].includes(x.source)&&['pan','level','cents'].includes(x.target));
    if(routes.length){let steps=Math.max(2,Math.min(32,Math.ceil(Math.min(4,end-time)*12)));for(let k=1;k<=steps;k++){let dt=(end-time-rel)*k/steps,mod=u300Mod({...q,routes},q.osc[o.i]?{...q.osc[o.i],i:o.i}:o,time+dt,val('bpm'),.75,.5,k/steps);if(routes.some(x=>x.target==='pan'))pan.pan.linearRampToValueAtTime(mod.pan/100,time+dt);if(routes.some(x=>x.target==='level')&&dt>=atk)g.gain.linearRampToValueAtTime(amp*mod.level/Math.max(1,o.level),time+dt);if(routes.some(x=>x.target==='cents')&&!strict162(t))s.playbackRate.linearRampToValueAtTime(rate*2**((mod.cents-o.cents)/1200),time+dt)}}
    if(rel>0){g.gain.setValueAtTime(amp,Math.max(time+atk,end-rel));g.gain.linearRampToValueAtTime(0,end)}
    s.connect(g).connect(pan).connect(!midi&&o.dry&&['original','region'].includes(r.mode)?u300DryBus(t):filter);nodes.push(s,g,pan);voices.add(s);u300Voices[t].add(s);sources.push({src:s,rate,end});s.onended=()=>{voices.delete(s);u300Voices[t].delete(s);s.disconnect();g.disconnect();pan.disconnect()};s.start(time,r.offset||0);s.stop(end+.001)
  }}return sources
 }
 function u300Play(t,p,time,kind,override,poly){if(!u300Native(t))return false;if(t===4&&override===null){let h=harmonyNotes();for(const n of h.notes)u300Play(t,p,time,kind,h.base+n,h.notes.length);return true}
  if(!buf||!slices.length)return true;let dur=gate(t,p),release=Math.min(2,timeValue(val('ar'+t))),rows=u300Layers(t,p,time,u300Target(t,p,override),dur+release);
  if(!rows.length)return true;const g=ac.createGain(),f=ac.createBiquadFilter(),pan=ac.createStereoPanner(),nodes=[g,f,pan],rel=shape(t,time,dur,.52*(p.validatorGain90||1)/Math.sqrt(poly),g,f);pan.pan.value=val('pan'+t)/100;let ag=gainNode126(t,p,rows[0].r.buffer,rows[0].r.offset,rows[0].r.length);nodes.push(ag);f.connect(g).connect(ag).connect(pan).connect(drumFXInput160(t,kind,fxBus23(t)));let sources=u300Schedule(t,rows,time,dur+rel,f,nodes);if(!sources.length){g.disconnect();f.disconnect();pan.disconnect();return true}let remaining=sources.length;for(const {src:s} of sources){const ended=s.onended;s.onended=e=>{ended(e);if(--remaining===0)for(const n of [g,f,pan,ag])try{forgetGain126(n);n.disconnect()}catch{}}};status[t]=rows[0].r.mode;return true
 }
 function u300Midi(t,p,n,time,vel,f,nodes){let dur=60,rows=u300Layers(t,p,time,n+val('pitch'+t),3,vel/127);return u300Schedule(t,rows,time,dur,f,nodes,true)}
 function u300AutoTracks(ts,kind){if(!buf)return;for(const t of ts){if(locked(t,'timbre')||!u300Native(t))continue;let f=fragmentFeatures[fragmentRanks[t]?.[0]?.[0]?.i??0]||{},rng=m2Seed((Date.now()^Math.floor(Math.random()*1e8))+t*99);u300Generate(u300Track(t),t,f,rng,kind)}schedule()}
