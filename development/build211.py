from pathlib import Path
import hashlib
base=Path('Tamabot_Mutation_v2.1_Beta1.html').read_bytes()
assert hashlib.sha1(b'blob '+str(len(base)).encode()+b'\0'+base).hexdigest()=='d4faba7c3bb51857d6033faf8cf2a0e751aafe79'
s=base.decode()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
sub('v2.1 Beta 1</title>','v2.1 Beta 2</title>')
sub('2.1 BETA 1','2.1 BETA 2')
sub("'original','region','dual'];","'original','region','dual','multi'];")
sub("['Dual oscillator','Oscilador doble','Double oscillateur']];","['Dual oscillator','Oscilador doble','Double oscillateur'],['Multi oscillator · 4','Multi oscilador · 4','Multi oscillateur · 4']];")
sub('const m2Defaults=()=>','const m211Layers=()=>[0,33,66,100].map((position,i)=>({position,level:[55,30,15,0][i],octave:[0,0,-1,1][i],mode:i%2?"spectral":"wavetable"}));\nconst m2Defaults=()=>')
sub('length:100,blend:40','length:100,rawPitch:true,rawFilter:false,rawFX:false,layers:m211Layers(),scan:0,scanRate:4,scanTarget:0,blend:40')
sub('t.octave=Math.round(m2Clamp(a.octave??0,-1,1));','''t.octave=Math.round(m2Clamp(a.octave??0,-1,1));t.rawPitch=a.rawPitch!==false;t.rawFilter=!!a.rawFilter;t.rawFX=!!a.rawFX;t.scan=m2Clamp(a.scan??0,0,100);t.scanRate=m2Clamp(a.scanRate??4,1,16);t.scanTarget=Math.round(m2Clamp(a.scanTarget??0,0,4));for(let j=0;j<4;j++){let v=a.layers?.[j];if(v)t.layers[j]={position:m2Clamp(v.position??t.layers[j].position,0,100),level:m2Clamp(v.level??t.layers[j].level,0,100),octave:Math.round(m2Clamp(v.octave??0,-1,1)),mode:['wavetable','spectral','additive'].includes(v.mode)?v.mode:'wavetable'}}''')
sub('function updateDry(){','''function rawRate(t){return 2**(m2Clamp(val('pitch'+t)||0,-36,36)/12)}
 function rawFilterSettings(f,t){f.type=$('fm'+t).value;f.Q.value=.707+val('fq'+t)/100*19;f.gain.value=val('fg'+t);f.frequency.value=Math.min(ac.sampleRate*.49,Math.max(20,cutoffValue(val('fc'+t))))}
 function updateDry(){''')
sub('const g=mixerTarget128(v.t)*v.level,pan=val(\'pan\'+v.t)/100;',"""const g=(v.fx?1:mixerTarget128(v.t))*v.level,pan=val('pan'+v.t)/100;const rate=track(v.t).rawPitch?rawRate(v.t):1;if(rate!==v.rate){s.playbackRate.setTargetAtTime(rate,ac.currentTime,.01);v.rate=rate}if(v.filter)rawFilterSettings(v.filter,v.t);""")
sub("s.buffer=buf;s.playbackRate.value=1;g.gain.value=mixerTarget128(t)*level;pan.pan.value=val('pan'+t)/100;\n  s.connect(g).connect(pan).connect(trackBus147(t));voices.add(s);dry.set(s,{t,key,time,g,p:pan,level,gain:g.gain.value,pan:pan.pan.value});\n  s.onended=()=>{dry.delete(s);voices.delete(s);s.disconnect();g.disconnect();pan.disconnect()};",'''const q=track(t),fx=q.rawFX,rate=q.rawPitch?rawRate(t):1,filter=q.rawFilter?ac.createBiquadFilter():null;
  s.buffer=buf;s.playbackRate.value=rate;g.gain.value=(fx?1:mixerTarget128(t))*level;pan.pan.value=val('pan'+t)/100;
  if(filter){rawFilterSettings(filter,t);s.connect(filter).connect(g)}else s.connect(g);
  g.connect(pan).connect(fx?fxBus23(t):trackBus147(t));voices.add(s);dry.set(s,{t,key,time,g,p:pan,filter,fx,rate,level,gain:g.gain.value,pan:pan.pan.value});
  s.onended=()=>{dry.delete(s);voices.delete(s);s.disconnect();g.disconnect();pan.disconnect();filter?.disconnect()};''')
sub("function makeBuffer(mode,t,p,rate,seconds,target=null){","""function layers211(t,time){const q=track(t),phase=(Number.isFinite(time)?time:ac.currentTime||0)*val('bpm')/60/4/Math.max(1,q.scanRate),move=q.scan*Math.sin(phase*Math.PI*2);return q.layers.map((l,i)=>({...l,position:q.scan&&(q.scanTarget===0||q.scanTarget===i+1)?Math.round(m2Clamp(l.position+move,0,100)/5)*5:l.position}))}
 function makeBuffer(mode,t,p,rate,seconds,target=null,time=null){""")
sub("const otherI=other?(other.fragmentRanks", "const layerPlan=mode==='multi'?layers211(t,time):null;const otherI=other?(other.fragmentRanks")
sub("mode==='dual'?[track(t).blend,track(t).position,track(t).octave].join('/'):0","mode==='dual'?[track(t).blend,track(t).position,track(t).octave].join('/'):mode==='multi'?JSON.stringify(layerPlan):0")
sub("   if(mode==='dual'){","""   if(mode==='multi'){
    const channels=Math.min(2,buf.numberOfChannels),sum=Math.max(100,layerPlan.reduce((a,b)=>a+b.level,0));
    arrays=Array.from({length:channels},()=>new Float32Array(2048));
    for(const layer of layerPlan){if(!layer.level)continue;
     const at=layer.position/100*buf.duration,idx=slices.reduce((best,[o,l],i)=>Math.abs(o+l*.5-at)<Math.abs(slices[best][0]+slices[best][1]*.5-at)?i:best,0),[a,b]=slices[idx],span=Math.min(b,.16),start=m2Clamp(at-span/2,a,a+b-span),pitch=slicePitch[idx],descs=getDesc(buf,start,span,pitch),ratio=2**layer.octave,f=hz*ratio;
     const max=Math.min(quality==='eco'?18:quality==='normal'?40:64,Math.floor(sr*.43/f)),peak=Math.max(1e-8,...descs.map(d=>d.rms));if(max<1)continue;
     for(let c=0;c<channels;c++){const d=descs[c];if(d.rms<1e-8)continue;const parts=m2Partials(d,layer.mode,f,max,identity,null,track(t).formants),table=m2Table(parts||[],1024),gain=layer.level/sum*d.rms/peak;
      for(let j=0;j<2048;j++){const pos=j*ratio,k=Math.floor(pos)%1024;arrays[c][j]+=(table[k]+(pos%1)*(table[(k+1)%1024]-table[k]))*gain}
     }
    }
    loop=true;playRate=hz*1024/sr;
   }else if(mode==='dual'){""")
sub("makeBuffer(mode,t,p,rate,duration+release,target)","makeBuffer(mode,t,p,rate,duration+release,target,time)")
# Keep room enabled in original if FX routing enabled.
sub("||['original','region'].includes(track(t).engine)\n", "||(['original','region'].includes(track(t).engine)&&!track(t).rawFX)\n") if "||['original','region'].includes(track(t).engine)\n" in s else None
sub("||['original','region'].includes(track(t).engine);room.querySelector('small').textContent=['original','region'].includes(track(t).engine)?","||(['original','region'].includes(track(t).engine)&&!track(t).rawFX);room.querySelector('small').textContent=['original','region'].includes(track(t).engine)&&!track(t).rawFX?")
sub("panel.querySelector('[data-original]').hidden=!raw;", """panel.querySelector('[data-original]').hidden=!raw;const orig=panel.querySelector('[data-raw211]');orig.hidden=!raw;
   for(const e of orig.querySelectorAll('input[data-rawflag]')){e.checked=track(t)[e.dataset.rawflag];e.disabled=locked(t,'timbre')}
   const pe=orig.querySelector('[data-rawpitch]');pe.disabled=!track(t).rawPitch||locked(t,'melody')||controlLocked(t,'pitch'+t);if(document.activeElement!==pe){pe.value=val('pitch'+t);pe.parentElement.querySelector('output').textContent=pe.value}
   for(const node of orig.querySelectorAll('[data-rawfc]')){node.disabled=!track(t).rawFilter||locked(t,'timbre')||controlLocked(t,node.dataset.rawfc+t);node.value=$(node.dataset.rawfc+t).value;if(node.parentElement.querySelector('output'))node.parentElement.querySelector('output').textContent=node.value}
   const multi=panel.querySelector('[data-multi211]');multi.hidden=mode!=='multi';if(!multi.hidden){for(const e of multi.querySelectorAll('[data-layer]')){const [i,k]=e.dataset.layer.split(':');e.disabled=locked(t,'timbre');if(document.activeElement!==e){e.value=track(t).layers[i][k];if(e.parentElement.querySelector('output'))e.parentElement.querySelector('output').textContent=e.value}}for(const e of multi.querySelectorAll('[data-scan]')){e.disabled=locked(t,'timbre');if(document.activeElement!==e){e.value=track(t)[e.dataset.scan];if(e.parentElement.querySelector('output'))e.parentElement.querySelector('output').textContent=e.value}}wave211(multi,t)}""")
sub("const note=mk('small',tr(['Original · sequencer → mixer → master','Original · secuenciador → mezclador → máster','Original · séquenceur → mixeur → master']));","const note=mk('small',tr(['Original · sequencer · optional processing','Original · secuenciador · procesamiento opcional','Original · séquenceur · traitement facultatif']));")
sub("c.append(note);\n    let lb=", """c.append(note);
    const raw=mk('div');raw.dataset.raw211='1';raw.className='raw211';c.append(raw);for(const [k,l] of [['rawPitch',['Manual pitch','Pitch manual','Hauteur manuelle']],['rawFilter',['Filter','Filtro','Filtre']],['rawFX',['Track FX','FX de pista','Effets de piste']]]){const label=mk('label',tr(l)),e=mk('input');e.type='checkbox';e.dataset.rawflag=k;e.dataset.help106='m2Original';e.onchange=()=>{remember();track(t)[k]=e.checked;sync()};label.prepend(e);raw.append(label)}
    sliderControl(raw,'m2Original',tr(['Pitch (semitones)','Pitch (semitonos)','Hauteur (demi-tons)']),val('pitch'+t),+ $('pitch'+t).min,+ $('pitch'+t).max,x=>setControl(t,'pitch'+t,x)).dataset.rawpitch='1';
    const f=$('fm'+t);optionControl(raw,'m2Original',tr(['Filter type','Tipo de filtro','Type de filtre']),[...f.options].map(o=>[o.textContent,o.textContent,o.textContent]),[...f.options].map(o=>o.value),f.value,x=>setControl(t,'fm'+t,x)).dataset.rawfc='fm';
    for(const [k,l] of [['fc',['Cutoff','Corte','Coupure']],['fq',['Resonance','Resonancia','Résonance']],['fg',['Filter gain','Ganancia filtro','Gain filtre']]]){const e=$(k+t);sliderControl(raw,'m2Original',tr(l),+e.value,+e.min,+e.max,x=>setControl(t,k+t,x)).dataset.rawfc=k}
    const multi=mk('div');multi.dataset.multi211='1';multi.className='multi211';c.append(multi);let canvas=mk('canvas');canvas.width=800;canvas.height=100;canvas.dataset.help106='m211Multi';canvas.setAttribute('aria-label',tr(['Sample region with four oscillator markers','Región con cuatro marcadores de oscilador','Région avec quatre marqueurs']));multi.append(canvas);const desc=mk('small');desc.dataset.wavecaption='1';multi.append(desc);
    const cards=mk('div');cards.className='layer211';multi.append(cards);for(let i=0;i<4;i++){const card=mk('div');card.className='layerCard211';card.style.setProperty('--osc',['#79d9cc','#e8bf72','#b9a2ff','#ef9b83'][i]);card.append(mk('h4','OSC '+(i+1)));cards.append(card);
      optionControl(card,'m211Multi',tr(['Engine','Motor','Moteur']),[['Wavetable','Wavetable','Table d’ondes'],['Spectral','Espectral','Spectral'],['Additive','Aditivo','Additif']],['wavetable','spectral','additive'],track(t).layers[i].mode,x=>track(t).layers[i].mode=x).dataset.layer=i+':mode';
      for(const [k,l,min,max] of [['position',['Position %','Posición %','Position %'],0,100],['level',['Level %','Nivel %','Niveau %'],0,100],['octave',['Octave','Octava','Octave'],-1,1]])sliderControl(card,'m211Multi',tr(l),track(t).layers[i][k],min,max,x=>track(t).layers[i][k]=x).dataset.layer=i+':'+k;
    }
    const scan=mk('div');scan.className='scan211';multi.append(scan);scan.append(mk('h4',tr(['POSITION LFO','LFO DE POSICIÓN','LFO DE POSITION'])));optionControl(scan,'m211Scan',tr(['Destination','Destino','Destination']),[['All','Todos','Tous'],...Array.from({length:4},(_,i)=>Array(3).fill('OSC '+(i+1)))],[0,1,2,3,4],track(t).scanTarget,x=>track(t).scanTarget=+x).dataset.scan='scanTarget';
    sliderControl(scan,'m211Scan',tr(['Depth %','Profundidad %','Profondeur %']),track(t).scan,0,100,x=>track(t).scan=x).dataset.scan='scan';
    sliderControl(scan,'m211Scan',tr(['Period (bars)','Período (compases)','Période (mesures)']),track(t).scanRate,1,16,x=>track(t).scanRate=x).dataset.scan='scanRate';
    let lb=""")
sub("mode==='dual'?'m2Dual':'m2Engine'","mode==='dual'?'m2Dual':mode==='multi'?'m211Multi':'m2Engine'")
sub(" function sync(){\n  const global=ui.dataset.global107==='true',t=Number(ui.dataset.track77)||0,page=work.dataset.page", """ const waveMemo211=new WeakMap();
 function wave211(panel,t){const c=panel.querySelector('canvas'),ctx=c.getContext('2d');const candidates=candidates27(t).filter(i=>bank27[i]),slot=candidates[0]??0,x=bank27[slot];if(!x)return;const r=region106.get(slot,t),a=x.buf.getChannelData(0),start=Math.floor(r.a*a.length),end=Math.ceil(r.b*a.length),q=track(t),key=[r.a,r.b,...q.layers.map(v=>v.position),...q.layers.map(v=>v.level)].join(':');let old=waveMemo211.get(c);if(old?.b===x.buf&&old.key===key)return;waveMemo211.set(c,{b:x.buf,key});ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#161c21';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#7d9a9c';ctx.beginPath();for(let i=0;i<c.width;i++){const j=start+Math.floor(i/c.width*(end-start)),k=start+Math.floor((i+1)/c.width*(end-start)),stride=Math.max(1,Math.floor((k-j)/24));let lo=0,hi=0;for(let p=j;p<k;p+=stride){lo=Math.min(lo,a[p]||0);hi=Math.max(hi,a[p]||0)}ctx.moveTo(i,50-lo*42);ctx.lineTo(i,50-hi*42)}ctx.stroke();q.layers.forEach((v,i)=>{const xx=8+v.position/100*(c.width-16);ctx.globalAlpha=v.level?1:.4;ctx.fillStyle=['#79d9cc','#e8bf72','#b9a2ff','#ef9b83'][i];ctx.fillRect(xx-1,0,3,100);ctx.font='bold 14px sans-serif';ctx.fillText(String(i+1),Math.min(c.width-13,xx+4),15+i%2*17)});ctx.globalAlpha=1;panel.querySelector('[data-wavecaption]').textContent=x.name+(candidates.length>1?tr([' · first eligible source shown',' · primera fuente disponible',' · première source disponible']):'')+' · '+tr(['Base positions','Posiciones base','Positions de base'])}
 function sync(){
  const global=ui.dataset.global107==='true',t=Number(ui.dataset.track77)||0,page=work.dataset.page""")
# Optional original help and manual
a=s.index(" m2Original:['Sequencer only.")
b=s.index("\n m2Engine:",a)
s=s[:a]+""" m211Multi:['Four oscillators read separate positions inside the track region. Each has a synthesis engine, level and octave; levels are normalized only when their sum exceeds 100%.','Cuatro osciladores leen posiciones independientes dentro de la región de pista. Cada uno tiene motor, nivel y octava; se normalizan si la suma excede 100 %.','Quatre oscillateurs lisent des positions indépendantes de la région. Moteur, niveau et octave individuels ; normalisation si la somme dépasse 100 %.'],
 m211Scan:['A tempo-based sine LFO moves oscillator positions at note starts; it does not change note pitch. Depth zero freezes positions.','Un LFO sinusoidal sincronizado al tempo desplaza posiciones al inicio de cada nota; no cambia su afinación. Profundidad cero fija las posiciones.','Un LFO sinusoïdal synchronisé au tempo déplace les positions au début des notes ; la hauteur reste intacte. Profondeur zéro fixe les positions.'],
 m2Original:['Sequencer only. Slice uses the fixed or scheduled fragment and Region uses the entire selected track range. The main source is inherited unless overridden per track. Each hit restarts the sample. Manual pitch changes playback speed; filter and track FX are optional and take effect on new hits. No automatic tuning or envelope. Mixer and master stay active.','Solo secuenciador. Fragmento usa el corte fijo o programado y Región toda la región de pista. Hereda la fuente principal salvo asignación por pista. Cada disparo reinicia el sample. Pitch manual cambia la velocidad; filtro y FX de pista son opcionales y se activan al siguiente disparo. Sin afinación automática ni envolvente. Mezclador y máster siguen activos.','Séquenceur uniquement. Fragment utilise la tranche fixe ou programmée et Région toute la région de piste. La source principale est héritée sauf affectation par piste. Chaque déclenchement relance le sample. La hauteur manuelle modifie la vitesse ; filtre et effets facultatifs au prochain déclenchement. Sans accordage automatique ni enveloppe. Mixeur et master actifs.'],"""+s[b:]
sub("D.m2Original[i],D.m2Dual[i],D.m2Early[i]","D.m2Original[i],D.m2Dual[i],D.m211Multi[i],D.m211Scan[i],D.m2Early[i]")
# amp and filter envelope editing in actual visible graphs, preserve existing range control values
sub("g.append(svg);updates.push(()=>{if(kind==='filter')", """g.append(svg);if(kind==='a'||kind==='f'){svg.style.touchAction='none';svg.dataset.help106=kind==='a'?'aa'+t:'fa'+t;const ns=svg.namespaceURI,points=Array.from({length:3},(_,i)=>{const p=document.createElementNS(ns,'circle');p.setAttribute('r','5');p.setAttribute('fill',kind==='f'?'#ed9267':'#eac06a');p.setAttribute('stroke','#171614');p.setAttribute('stroke-width','1.5');p.dataset.env211=i;p.style.cursor='grab';svg.append(p);return p});let drag=null;
 const coord=e=>{const r=svg.getBoundingClientRect();return [(e.clientX-r.left)*240/r.width,(e.clientY-r.top)*86/r.height]};
 const apply=(k,v)=>{const el=E(kind+k+t);if(document.querySelector('#locks'+t+' input[data-target="'+el.id+'"]:checked')||window.mutation200?.locked(t,'timbre'))return;el.value=Math.round(Math.max(+el.min,Math.min(+el.max,v)));el.dispatchEvent(new Event('input',{bubbles:true}));};
 svg.onpointerdown=e=>{const i=+e.target.dataset.env211;if(!Number.isInteger(i)||$('lock'+t).checked)return;e.preventDefault();remember();drag={i,xy:coord(e),a:+E(kind+'a'+t).value,d:+E(kind+'d'+t).value,s:+E(kind+'s'+t).value,r:+E(kind+'r'+t).value};svg.setPointerCapture(e.pointerId)};
 svg.onpointermove=e=>{if(!drag)return;const [x,y]=coord(e),dx=x-drag.xy[0],dy=y-drag.xy[1],i=drag.i,k=i===0?'a':i===1?'d':'r',el=E(kind+k+t);apply(k,drag[k]+(i===2?-dx:dx)*(+el.max-+el.min)/72);if(i===1)apply('s',drag.s-dy/0.7)};const end=()=>{if(drag){for(const k of ['a','d','s','r'])E(kind+k+t).dispatchEvent(new Event('change',{bubbles:true}));drag=null}};svg.onpointerup=end;svg.onpointercancel=end;
 updates.push(()=>{const a=+E(kind+'a'+t).value,d=+E(kind+'d'+t).value,r=+E(kind+'r'+t).value,s=+E(kind+'s'+t).value,scale=178/Math.max(1,a+d+r+54),x=5+(a+18)*scale,y=x+(d+18)*scale,z=Math.max(y,236-(r+18)*scale);for(const [i,[px,py]] of [[x,8],[y,80-s*.7],[z,80-s*.7]].entries()){points[i].setAttribute('cx',px);points[i].setAttribute('cy',py)}})}
 updates.push(()=>{if(kind==='filter')""")
s+="""
<style>
#mutationPanel200 .raw211,#mutationPanel200 .multi211{grid-column:1/-1}
#mutationPanel200 .raw211[hidden],#mutationPanel200 .multi211[hidden]{display:none!important}
#mutationPanel200 .raw211{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:8px 14px;border:1px solid #6e6c63;border-radius:6px;padding:10px}
#mutationPanel200 .multi211 canvas{display:block;width:100%;height:100px;border-radius:4px}
#mutationPanel200 .layer211{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:8px;margin:12px 0}
#mutationPanel200 .layerCard211{border:1px solid #777;border-top:3px solid var(--osc);padding:8px;border-radius:5px;display:grid;gap:7px;min-width:0}
#mutationPanel200 .layerCard211 h4{margin:0;color:var(--osc)}
#mutationPanel200 .layerCard211 input[type=range]{width:min(110px,40%)}
#mutationPanel200 .scan211{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
#mutationPanel200 .scan211 h4{margin:0 12px 0 0}
#retro57#retro57 #rbody #rwork[data-page=SOUND]:has(#mutationPanel200 .multi211:not([hidden]))>#mutationPanel200{grid-column:1/-1!important}
#retro57#retro57 #rbody #rwork[data-page=SOUND]:has(#mutationPanel200 .multi211:not([hidden]))>#trackSources158{grid-column:1/-1!important}
#retro57 .rgraph svg circle[data-env211]{pointer-events:all}
</style>"""
Path('Tamabot_Mutation_v2.1_Beta2.html').write_text(s)
