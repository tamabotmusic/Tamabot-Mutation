from pathlib import Path
import hashlib
base=Path('Tamabot_Mutation_v2.1_Beta2.html').read_bytes()
assert hashlib.sha1(b'blob '+str(len(base)).encode()+b'\0'+base).hexdigest()=='32e82dfa062296ab8ee419563ae658b0950d288f'
s=base.decode()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
sub('v2.1 Beta 2</title>','v2.1 Beta 3</title>')
sub('2.1 BETA 2','2.1 BETA 3')
sub('const m211Layers=()=>','''const m212Spec={
 wavetable:[['wavePos',0,100,50,['Cycle position %','Posición ciclo %','Position cycle %']],['warp',0,100,0,['Warp %','Deformación %','Déformation %']],['unison',1,3,1,['Unison voices','Voces unísono','Voix unisson']],['detune',0,30,8,['Detune cents','Desafinación cents','Désaccord cents']]],
 additive:[['harmonics',1,64,40,['Harmonics','Armónicos','Harmoniques']],['tilt',-100,100,0,['Harmonic tilt','Balance armónico','Balance harmonique']],['odd',0,100,50,['Even / odd balance','Balance pares / impares','Balance pairs / impairs']]],
 spectral:[['resolution',4,64,40,['Partial limit','Límite parciales','Limite partiels']],['smooth',0,100,0,['Spectral smoothing','Suavizado espectral','Lissage spectral']],['shift',-12,12,0,['Spectral shift (semitones)','Desplazamiento espectral','Décalage spectral']]],
 physical:[['material',0,100,30,['Material hardness','Dureza material','Dureté matériau']],['damping',0,100,50,['Damping','Amortiguación','Amortissement']],['excitation',0,100,50,['Excitation brightness','Brillo excitación','Brillance excitation']]],
 cross:[['crossMix',0,100,50,['Spectrum mix','Mezcla espectral','Mélange spectral']],['crossTilt',-100,100,0,['Spectral balance','Balance espectral','Balance spectral']]],
 stretch:[['stretchWindow',12,120,60,['Window (ms)','Ventana (ms)','Fenêtre (ms)']],['stretchOverlap',2,6,3,['Overlap','Solapamiento','Chevauchement']],['stretchAmount',25,200,100,['Time ratio %','Factor tiempo %','Facteur temps %']]],
 original:[['rawStart',0,99,0,['Start %','Inicio %','Début %']],['rawEnd',1,100,100,['End %','Fin %','Fin %']]],
 common:[['roomSize',30,180,100,['Room size %','Tamaño sala %','Taille pièce %']],['roomTone',0,100,60,['Room brightness','Brillo sala','Brillance pièce']],['ampCurve',-100,100,0,['Amp curve','Curva amplitud','Courbe amplitude']],['filterCurve',-100,100,0,['Filter curve','Curva filtro','Courbe filtre']]]
};
const m212Defaults=()=>Object.fromEntries(Object.values(m212Spec).flat().map(([k,a,b,v])=>[k,v]));
const m211Layers=()=>''')
sub('mode:i%2?"spectral":"wavetable"','mode:i%2?"spectral":"wavetable",pan:0')
sub('rawPitch:true,rawFilter:false,rawFX:false,layers','rawPitch:true,rawFilter:false,rawFX:false,rawAmp:false,rawLoop:false,rawReverse:false,params:m212Defaults(),layers')
sub('t.rawPitch=a.rawPitch!==false;', '''for(const [k,min,max,v] of Object.values(m212Spec).flat())t.params[k]=m2Clamp(a.params?.[k]??v,min,max);for(const k of ['rawAmp','rawLoop','rawReverse'])t[k]=!!a[k];t.rawPitch=a.rawPitch!==false;''')
sub("mode:['wavetable','spectral','additive'].includes(v.mode)?v.mode:'wavetable'","mode:['wavetable','spectral','additive'].includes(v.mode)?v.mode:'wavetable',pan:m2Clamp(v.pan??0,-100,100)")
# Actual partial shaping; shifts the spectral envelope, not the played fundamental.
sub('function m2Partials(desc,mode,hz,maxH,identity,other=null,formants=false){','function m2Partials(desc,mode,hz,maxH,identity,other=null,formants=false,opts=null){')
sub('const count=Math.max(1,Math.min(64,maxH|0)),out=[]','const count=Math.max(1,Math.min(64,maxH|0,opts?(mode===\'additive\'?opts.harmonics:mode===\'spectral\'?opts.resolution:64):64)),out=[]')
sub('const bin=base*h/desc.binHz;let k=',"const bin=base*h/desc.binHz*(mode==='spectral'&&opts?2**(-opts.shift/12):1);let k=")
sub('amp=Math.sqrt(Math.max(0,amp)*Math.max(.00001,other.mag[k]));','amp=opts?(1-opts.crossMix/100)*amp+opts.crossMix/100*other.mag[k]*Math.pow(h,opts.crossTilt/100):Math.sqrt(Math.max(0,amp)*Math.max(.00001,other.mag[k]));')
sub('if(out.every(x=>x.amp<1e-6))return null;', '''if(opts){const copy=out.map(x=>x.amp);for(let i=0;i<out.length;i++){const p=out[i];if(mode==='additive')p.amp*=Math.pow(p.h,opts.tilt/65)*(p.h===1?1:p.h%2?opts.odd/50:(100-opts.odd)/50);if(mode==='spectral'){const w=opts.smooth/100;p.amp=(1-w)*p.amp+w*((copy[i-1]??copy[i])+copy[i]+(copy[i+1]??copy[i]))/3}if(mode==='physical')p.amp*=Math.pow(p.h,(opts.excitation-50)/65+(opts.material-30)/100);if(mode==='wavetable'&&opts.warp)p.phase+=opts.warp/100*Math.sin(p.h*1.7)*Math.PI;}}
 if(out.every(x=>x.amp<1e-6))return null;''')
sub('function m2Modal(partials,hz,sr,seconds,strict=true){','function m2Modal(partials,hz,sr,seconds,strict=true,opts=null){')
sub('strict?1:Math.sqrt(1+.00018*p.h*p.h)','strict?1:Math.sqrt(1+(opts?opts.material*.000006:.00018)*p.h*p.h)')
sub('(.24+seconds*.4)/(1+.09*p.h)','(.24+seconds*.4)*(opts?2**((50-opts.damping)/22):1)/(1+.09*p.h)')
sub('function m2Stretch(channels,sr,outSr,o,len,rate,seconds,note){','function m2Stretch(channels,sr,outSr,o,len,rate,seconds,note,opts=null){')
sub('Math.round(outSr*.06),n)),hop=Math.max(16,Math.floor(grain/3))','Math.round(outSr*(opts?opts.stretchWindow/1000:.06)),n)),hop=Math.max(16,Math.floor(grain/(opts?opts.stretchOverlap:3)))')
sub('const i=p.s%slices.length,[o,l]=slices[i],n=slicePitch[i],pitch=target??','const i=p.s%slices.length,[o,l]=slices[i],n=slicePitch[i],opts=track(t).params,pitch=target??')
sub('m2Clamp(seconds,.035,quality','m2Clamp(seconds*(mode===\'stretch\'?opts.stretchAmount/100:1),.035,quality')
sub('strict162(t),track(t).formants].join', 'strict162(t),track(t).formants,JSON.stringify(opts)].join')
sub('const channels=Math.min(2,buf.numberOfChannels),sum=', 'const channels=layerPlan.some(l=>l.pan)?2:Math.min(2,buf.numberOfChannels),sum=')
sub('const d=descs[c];if(d.rms<1e-8)continue;','const d=descs[Math.min(c,descs.length-1)];if(d.rms<1e-8)continue;')
sub('identity,null,track(t).formants),table=m2Table(parts||[],1024),gain=layer.level/sum*d.rms/peak;', 'identity,null,track(t).formants,opts),table=m2Table(parts||[],1024),gain=layer.level/sum*d.rms/peak*(channels===2?Math.min(1,1+(c===0?-1:1)*layer.pan/100):1);')
sub('renderSr,o,l,rate,dur,n);','renderSr,o,l,rate,dur,n,opts);')
sub('const desc=getDesc(buf,o,l,n),cross=',"const span=mode==='wavetable'&&opts.wavePos!==50?Math.min(l,.045):l,at=o+(l-span)*opts.wavePos/100,desc=getDesc(buf,at,span,n),cross=")
sub('track(t).formants):null);if(!partials.some(Boolean))','track(t).formants,opts):null);if(!partials.some(Boolean))')
sub('Math.min(dur,2.4),strict162(t))','Math.min(dur,2.4),strict162(t),opts)')
# unison uses actual additional detuned sources in sequencer, reuses same table. Strict forbids detune.
sub('s.start(time);s.stop(time+Math.min(available,actualGate+rel)+.003);status[t]=render.mode;return true;', '''const end=time+Math.min(available,actualGate+rel)+.003;
  if(mode==='wavetable'&&track(t).params.unison>1&&!strict162(t)&&poly===1){const q=track(t).params,level=ac.createGain();level.gain.value=1/q.unison;s.disconnect();s.connect(level).connect(filter);nodes.push(level);
   for(let j=1;j<q.unison;j++){const v=ac.createBufferSource();v.buffer=render.buffer;v.loop=true;v.playbackRate.value=render.rate*2**((j%2?1:-1)*q.detune/1200);v.connect(level);voices.add(v);v.onended=()=>{voices.delete(v);v.disconnect()};v.start(time);v.stop(end)}
  }
  s.start(time);s.stop(end);status[t]=render.mode;return true;''')
# original source crop/reverse with caching, envelopes stay optional. 
sub('const [offset,length]=mode===\'region\'?[0,buf.duration]:slices[p.s%slices.length]||slices[0];','''const [origOffset,origLength]=mode==='region'?[0,buf.duration]:slices[p.s%slices.length]||slices[0];
  const q=track(t),opts=q.params,from=Math.min(opts.rawStart,opts.rawEnd-1)/100,to=Math.max(opts.rawEnd,opts.rawStart+1)/100,offset=origOffset+origLength*from,length=origLength*(to-from);''')
sub('const q=track(t),fx=q.rawFX,rate=q.rawPitch?rawRate(t):1,filter=q.rawFilter?ac.createBiquadFilter():null;', 'const fx=q.rawFX,rate=q.rawPitch?rawRate(t):1,filter=q.rawFilter?ac.createBiquadFilter():null,amp=q.rawAmp?ac.createGain():null;')
sub('s.buffer=buf;s.playbackRate.value=rate;g.gain.value=(fx?1:mixerTarget128(t))*level;', '''let playOffset=offset;if(q.rawReverse){const r=cached(['reverse212',id(buf),offset,length].join(':'),()=>{const n=Math.max(1,Math.min(buf.length-Math.floor(offset*buf.sampleRate),Math.floor(length*buf.sampleRate))),b=ac.createBuffer(buf.numberOfChannels,n,buf.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const a=buf.getChannelData(c),d=b.getChannelData(c),start=Math.floor(offset*buf.sampleRate);for(let j=0;j<n;j++)d[j]=a[start+n-1-j]||0}return {buffer:b}});s.buffer=r.buffer;playOffset=0}else s.buffer=buf;
  s.playbackRate.value=rate;g.gain.value=(fx?1:mixerTarget128(t))*level;''')
sub('if(filter){rawFilterSettings(filter,t);s.connect(filter).connect(g)}else s.connect(g);','''let input=s;if(filter){rawFilterSettings(filter,t);input=input.connect(filter)}if(amp)input=input.connect(amp);input.connect(g);
  const dur=Math.min(q.rawLoop?Math.max(.01,gate(t,p)):length/rate,30),release=q.rawAmp?Math.min(dur*.5,Math.max(.001,timeValue(val('ar'+t)))):0,hold=Math.max(.001,dur-release);
  if(amp)envelope(amp.gain,time,hold,timeValue(val('aa'+t)),timeValue(val('ad'+t)),val('as'+t)/100,release,0,1,opts.ampCurve);
  if(filter&&val('fe'+t)&&filter.frequency.setValueAtTime){const base=filter.frequency.value,peak=m2Clamp(base*2**(val('fe'+t)/100*8),20,ac.sampleRate*.49);envelope(filter.frequency,time,hold,timeValue(val('fa'+t)),timeValue(val('fd'+t)),base+(peak-base)*val('fs'+t)/100,timeValue(val('fr'+t)),base,peak,opts.filterCurve)}''')
sub('if(v.filter)rawFilterSettings(v.filter,v.t);','if(v.filter&&!val(\'fe\'+v.t))rawFilterSettings(v.filter,v.t);')
sub('filter?.disconnect()};s.start(time,offset,length);status[t]=mode;', '''filter?.disconnect();amp?.disconnect()};if(q.rawLoop){s.loop=true;s.loopStart=playOffset;s.loopEnd=Math.min(s.buffer.duration,playOffset+length);s.start(time,playOffset);s.stop(time+dur)}else s.start(time,playOffset,Math.min(length,s.buffer.duration-playOffset));status[t]=mode;''')
# Curved canonical audio envelope, same linear default. 
sub('function envelope(param,time,gate,attack,decay,sustain,release,base,peak){','''function envelope(param,time,gate,attack,decay,sustain,release,base,peak,curve=0){
 if(curve){const pow=2**(curve/50),a=Math.max(.00001,attack),d=Math.max(.00001,decay),r=Math.max(.001,release),at=x=>x<a?base+(peak-base)*(x/a)**pow:x<a+d?peak+(sustain-peak)*((x-a)/d)**pow:sustain;param.setValueAtTime(base,time);
 const ends=[Math.min(gate,a),Math.min(gate,a+d),gate];let last=0;for(let end of ends){if(end<=last)continue;for(let j=1;j<=6;j++){let x=last+(end-last)*j/6;param.linearRampToValueAtTime(at(x),time+x)}last=end}let level=at(gate);for(let j=1;j<=8;j++)param.linearRampToValueAtTime(level+(base-level)*(j/8)**pow,time+gate+r*j/8);return}
 ''')
sub("release,0,level);filter.type=", "release,0,level,window.mutation200?.curve(t,'ampCurve')||0);filter.type=")
sub("tv('fr'),base,peak);return release;", "tv('fr'),base,peak,window.mutation200?.curve(t,'filterCurve')||0);return release;")
sub('window.mutation200={gate,','window.mutation200={curve:(t,k)=>track(t).params[k],setCurve:(t,k,v)=>{if(!locked(t,\'timbre\'))track(t).params[k]=m2Clamp(v,-100,100)},gate,')
# Room quality controls (actual tap spacing and lowpass).
sub("window.mutation200?.early(t)||0,$", "window.mutation200?.early(t)||0,window.mutation200?.curve(t,'roomSize')||100,window.mutation200?.curve(t,'roomTone')??60,$")
sub("const air=filter('lowpass',7200);", "const air=filter('lowpass',1200+100*(window.mutation200?.curve(t,'roomTone')??60));")
sub("air.connect(del(dt)).connect(side)", "air.connect(del(dt*(window.mutation200?.curve(t,'roomSize')||100)/100)).connect(side)")
sub("work.append(room)}", "for(const k of ['roomSize','roomTone']){const [key,min,max,v,labels]=m212Spec.common.find(x=>x[0]===k);sliderControl(room,'m2Early',tr(labels),track(t).params[k],min,max,x=>{if(!locked(t,'fx')){track(t).params[k]=x;scheduleFX23(t)}}).dataset.room212=k}work.append(room)}")
sub("room.querySelector('small').textContent=", "for(const field of room.querySelectorAll('[data-room212]')){field.disabled=e.disabled;if(document.activeElement!==field)field.value=track(t).params[field.dataset.room212];field.parentElement.querySelector('output').textContent=field.value}room.querySelector('small').textContent=")
# Explain bypass status globally on track pages.
sub("let room=$('room210');if", """let rawNotice=$('rawNotice212');const rawTrack=!global&&['original','region'].includes(track(t).engine);
  if(rawTrack&&['SOUND','FILTER','FX','GRANULAR','PERFORM','SEQUENCER'].includes(page)){if(!rawNotice){rawNotice=mk('small');rawNotice.id='rawNotice212';work.querySelector('h2')?.after(rawNotice)}const q=track(t);rawNotice.textContent=tr(['Original playback · amp / filter / FX enabled only by their SOUND switches. Granular synthesis and automatic tuning are bypassed.','Reproducción Original · activa envolvente, filtro y FX mediante sus interruptores en SOUND. Síntesis granular y afinación automática en bypass.','Lecture Original · enveloppe, filtre et FX activés par leurs interrupteurs dans SOUND. Synthèse granulaire et accordage automatique ignorés.'])}else rawNotice?.remove();
  let room=$('room210');if""")
# mock documents may not implement h2 but rawNotice never on OTHER, fine.
# Keep original controls visible, mark bypass with banner. Remove duplicate pitch/filter controls from dedicated raw panel, canonical modules retain controls.
sub("for(const module of work.querySelectorAll('[data-block128=amp],[data-block128=smart],[data-block128=gain],[data-block128=stereo],#sonicPanel164,#smartTuning162'))module.classList.toggle('off210',raw);", "for(const module of work.querySelectorAll('[data-block128=amp],[data-block128=smart],[data-block128=gain],[data-block128=stereo],#sonicPanel164,#smartTuning162'))module.classList.remove('off210');")
sub("for(const f of work.querySelectorAll('[data-block128=source] .rfield'))if(raw&&t!==0)f.classList.add('off210');","")
sub("if(legacy)legacy.classList.toggle('off210',raw&&t!==0);","if(legacy)legacy.classList.remove('off210');")
sub("['rawFX',['Track FX','FX de pista','Effets de piste']]", "['rawFX',['Track FX','FX de pista','Effets de piste']],['rawAmp',['Amp envelope','Envolvente amp','Enveloppe amp']],['rawLoop',['Loop (gate)','Bucle (gate)','Boucle (gate)']],['rawReverse',['Reverse','Invertir','Inverser']]")
# dedicated engine section
sub("const multi=mk('div');multi.dataset.multi211",'''const edits=mk('div');edits.className='engine212';edits.dataset.eng212='1';c.append(edits);
    for(const [mode,fields] of Object.entries(m212Spec)){if(mode==='common')continue;const box=mk('div');box.dataset.mode212=mode;box.className='engineGrid212';edits.append(box);for(const [k,min,max,v,labels] of fields)sliderControl(box,'m212_'+k,tr(labels),track(t).params[k],min,max,x=>{if(!locked(t,'timbre'))track(t).params[k]=x}).dataset.param212=k}
    const multi=mk('div');multi.dataset.multi211''')
sub("['octave',['Octave','Octava','Octave'],-1,1]])sliderControl(card", "['octave',['Octave','Octava','Octave'],-1,1],['pan',['Pan','Pan','Pan'],-100,100]])sliderControl(card")
sub("const multi=panel.querySelector('[data-multi211]');multi.hidden",'''for(const box of panel.querySelectorAll('[data-mode212]')){box.hidden=box.dataset.mode212!==(raw?'original':mode);for(const e of box.querySelectorAll('[data-param212]')){e.disabled=locked(t,'timbre')||(['unison','detune'].includes(e.dataset.param212)&&strict162(t));if(document.activeElement!==e){e.value=track(t).params[e.dataset.param212];e.parentElement.querySelector('output').textContent=e.value}}}
   const multi=panel.querySelector('[data-multi211]');multi.hidden''')
# make explicit engine list also as immediate accessible buttons; native select remains only visible via choice grid? keep select plus direct multiosc button link.
sub("optionControl(c,'m2Engine',tr(['Sample synthesis engine','Motor de síntesis del sample','Moteur de synthèse du sample']),engineLabels,m2Modes,track(t).engine,x=>{if(!locked(t,'timbre'))track(t).engine=x}).dataset.m2field='engine';","""const engineSelect=optionControl(c,'m2Engine',tr(['Sample synthesis engine','Motor de síntesis del sample','Moteur de synthèse du sample']),engineLabels,m2Modes,track(t).engine,x=>{if(!locked(t,'timbre'))track(t).engine=x});engineSelect.dataset.m2field='engine';
    const quick=btn(c,'m211Multi',tr(['4 OSC · Multi oscillator','4 OSC · Multi oscilador','4 OSC · Multi oscillateur']),()=>{if(!locked(t,'timbre')){remember();track(t).engine='multi';sync()}});quick.dataset.quick212='1';
    const hint=mk('small',tr(['Engine controls affect the next note; 4 OSC is also in the list.','Los controles del motor afectan a la siguiente nota; 4 OSC también está en la lista.','Les réglages agissent à la note suivante ; 4 OSC figure aussi dans la liste.']));hint.className='full212';c.append(hint);""")
sub("el.disabled=locked(t,'timbre');if(k==='fallback'", "el.disabled=locked(t,'timbre');if(k==='engine'){panel.querySelector('[data-quick212]').disabled=el.disabled;panel.querySelector('[data-quick212]').setAttribute('aria-pressed',String(mode==='multi'))}if(k==='fallback'")
sub("k!=='engine'&&(raw||k==='length'", "k!=='engine'&&((raw&&!(['gate','length'].includes(k)&&track(t).rawLoop))||k==='length'")
# graph enlarge, four handles with sustain separate, curve controls. Existing UI graph CSS pointer handling.
sub("points=Array.from({length:3}", "points=Array.from({length:4}")
sub("p.setAttribute('r','5')","p.setAttribute('r','7')")
sub("p.style.cursor='grab';svg.append(p);", "p.style.cursor='grab';p.setAttribute('tabindex','0');p.setAttribute('role','slider');p.setAttribute('aria-label',['Attack','Decay','Sustain','Release'][i]);svg.append(p);")
sub("if(!Number.isInteger(i)||$('lock'+t).checked)return;", "if(!Number.isInteger(i)||$('lock'+t).checked||window.mutation200?.locked(t,'timbre'))return;")
sub("k=i===0?'a':i===1?'d':'r',el=E(kind+k+t);apply(k,drag[k]+(i===2?-dx:dx)*(+el.max-+el.min)/72);if(i===1)apply('s',drag.s-dy/0.7)", "k=['a','d','s','r'][i],el=E(kind+k+t);apply(k,i===2?drag.s-dy/.7:drag[k]+(i===3?-dx:dx)*(+el.max-+el.min)/120);if(i===1)apply('s',drag.s-dy/.7)")
sub("svg.onpointerup=end;svg.onpointercancel=end;", """svg.onpointerup=end;svg.onpointercancel=end;svg.onlostpointercapture=end;
 const cap=mk('small');cap.className='envHint212';g.append(cap);const curve=mk('input');curve.type='range';curve.min=-100;curve.max=100;curve.value=0;curve.setAttribute('aria-label','Envelope curvature');curve.dataset.help106='m212Curve';let rec=false;curve.oninput=()=>{if(!rec){remember();rec=true}window.mutation200?.setCurve(t,kind==='a'?'ampCurve':'filterCurve',+curve.value)};curve.onchange=()=>{rec=false};g.append(curve);
 updates.push(()=>{cap.textContent=[['Drag A / D / S / R • Curve','Arrastra A / D / S / R • Curva','Glisser A / D / S / R • Courbe'][Number(window.mutationLanguage)||0],curve.value].join('  ');curve.disabled=!!window.mutation200?.locked(t,'timbre');if(document.activeElement!==curve)curve.value=window.mutation200?.curve(t,kind==='a'?'ampCurve':'filterCurve')||0});""")
sub("[[x,8],[y,80-s*.7],[z,80-s*.7]].entries()", "[[x,8],[y,80-s*.7],[(y+z)/2,80-s*.7],[z,80-s*.7]].entries()")
sub("setPath96(path,`M4 80 L${x} 8 L${y} ${80-s*.7} L${Math.max(y,z)} ${80-s*.7} L236 80`)", """let start=4,sy=80,segments=[[x,8],[y,80-s*.7],[Math.max(y,z),80-s*.7],[236,80]],pow=2**((window.mutation200?.curve(t,kind==='a'?'ampCurve':'filterCurve')||0)/50),line='M4 80';for(const [ex,ey] of segments){for(let j=1;j<=12;j++){let u=j/12;line+=' L'+(start+(ex-start)*u)+' '+(sy+(ey-sy)*u**pow)}start=ex;sy=ey}setPath96(path,line)""")
# Replace graph point spread with stable minimum spacing matching path. 
sub("scale=178/Math.max(1,a+d+r+54),x=5+(a+18)*scale,y=x+(d+18)*scale,z=Math.max(y,236-(r+18)*scale)","scale=125/Math.max(1,a+d+r),x=23+a*scale,y=x+20+d*scale,z=216-r*scale")
sub("scale128=178/Math.max(1,a+d+r+54),x=5+(a+18)*scale128,y=x+(d+18)*scale128,z=236-(r+18)*scale128","scale128=125/Math.max(1,a+d+r),x=23+a*scale128,y=x+20+d*scale128,z=216-r*scale128")
# Filter page originally had only generated fields, so Beta2 graph was removed from SOUND.
sub("else if(page===3)groups(ps[2]);", "else if(page===3){module('FILTER ENV',ids('fa','fd','fs','fr','fe'),'',graph('f',t));groups(ps[2]);}")
# Increase graph height with specificity of old page layouts.
sub("#retro57#retro57 #rbody #rwork[data-page] .rgraph:has([data-env211]){height:auto!important", "#retro57#retro57 #rbody #rwork[data-page] .rgraph:has([data-env211]){height:auto!important") if False else None
# Material modifies high partial decay even under strict, which still forbids inharmonicity.
sub("1+.09*p.h))),phase", "1+(opts?.03+opts.material*.0018:.09)*p.h))),phase") if False else None
# Actual visible alternate graph may get moved; make clear high-contrast and version marker.
s+='''
<style>
#rawNotice212{grid-column:1/-1;color:#e3c181;padding:8px 12px;border:1px solid #78694a;border-radius:4px}\n#mutationPanel200 .engine212,#mutationPanel200 .full212{grid-column:1/-1}
.engineGrid212{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:12px;padding:12px;border:1px solid #746a58;border-radius:6px}
.engineGrid212[hidden]{display:none!important}
#mutationPanel200 [data-quick212]{border:1px solid #d5aa62;color:#f5d399;font-weight:bold}
#retro57#retro57 #rbody #rwork[data-page] .rgraph:has([data-env211]){height:auto!important;min-height:145px;overflow:visible!important}
#retro57 .rgraph svg:has([data-env211]){height:110px!important;display:block;touch-action:none!important;pointer-events:auto!important;overflow:visible!important}
#retro57 .rgraph svg circle[data-env211]{pointer-events:all!important;touch-action:none;stroke:#f2e7cb;stroke-width:1.6px}
#retro57 .rgraph .envHint212{display:block;color:#e5c27e;font-size:12px;padding:4px 2px}
#retro57 .rgraph input[type=range]{width:100%;min-height:32px;touch-action:pan-y}
</style>
'''
# document new engine controls in help dictionary in same lexical scope as manual.
sub(" m211Multi:['Four oscillators", """ m212Curve:['Drag the four envelope nodes; curvature changes the actual audio ramp on following notes.','Arrastra los cuatro nodos; la curvatura cambia la rampa de audio de las próximas notas.','Glisser les quatre points ; la courbure change la rampe audio des prochaines notes.'],
 m212_wavePos:['Selects the analysis window inside the current slice.','Elige la ventana de análisis dentro del fragmento.','Choisit la fenêtre d’analyse dans le fragment.'],
 m212_warp:['Changes harmonic phase, altering waveform shape.','Cambia la fase armónica y deforma la onda.','Modifie la phase harmonique et la forme d’onde.'],
 m212_unison:['Adds detuned voices for sequencer single notes; Strict tuning bypasses unison.','Añade voces desafinadas en notas monofónicas del secuenciador; Strict lo omite.','Ajoute des voix désaccordées aux notes monophoniques du séquenceur ; Strict les ignore.'],
 m212_detune:['Detune interval in cents for unison voices; inactive in Strict.','Intervalo en cents de las voces unísono; inactivo en Strict.','Intervalle en cents des voix unisson ; inactif en Strict.'],
 m212_harmonics:['Limits the number of additive harmonics (quality caps apply).','Limita los armónicos aditivos (según calidad).','Limite les harmoniques additives (selon qualité).'],
 m212_tilt:['Negative darkens, positive emphasizes higher harmonics.','Negativo oscurece; positivo realza armónicos altos.','Négatif assombrit ; positif accentue les harmoniques élevées.'],
 m212_odd:['Balances even and odd harmonics, excluding the fundamental.','Equilibra armónicos pares e impares sin cambiar la fundamental.','Équilibre harmoniques paires et impaires sans changer la fondamentale.'],
 m212_resolution:['Limits spectral partials, subject to quality.','Limita parciales espectrales según calidad.','Limite les partiels spectraux selon la qualité.'],
 m212_smooth:['Averages adjacent spectral amplitudes.','Promedia amplitudes espectrales vecinas.','Moyenne les amplitudes spectrales voisines.'],
 m212_shift:['Moves spectral envelope without transposing the fundamental.','Desplaza la envolvente espectral sin transportar la fundamental.','Déplace l’enveloppe spectrale sans transposer la fondamentale.'],
 m212_material:['Changes modal brightness; outside Strict also changes inharmonicity.','Cambia el brillo modal; fuera de Strict también la inarmonicidad.','Change la brillance modale ; hors Strict aussi l’inharmonicité.'],
 m212_damping:['Shortens or lengthens modal decay.','Acorta o alarga el decaimiento modal.','Raccourcit ou allonge la décroissance modale.'],
 m212_excitation:['Changes the brightness of modal excitation.','Cambia el brillo de la excitación modal.','Change la brillance de l’excitation modale.'],
 m212_crossMix:['Blends the current and second source spectrum; needs a second source.','Mezcla los espectros de la fuente actual y otra; necesita segunda fuente.','Mélange les spectres de la source actuelle et secondaire ; nécessite deux sources.'],
 m212_crossTilt:['Emphasizes low or high partials of the second source.','Realza parciales bajos o altos de la segunda fuente.','Accentue les partiels graves ou aigus de la seconde source.'],
 m212_stretchWindow:['Grain window length; larger is smoother, smaller more textured.','Longitud de ventana granular; grande suaviza, pequeña texturiza.','Taille de fenêtre granulaire ; grande lisse, petite texture.'],
 m212_stretchOverlap:['Number of overlapping grains; increases CPU at high values.','Cantidad de granos superpuestos; aumenta CPU en valores altos.','Nombre de grains superposés ; augmente le CPU à valeurs hautes.'],
 m212_stretchAmount:['Changes generated audio duration, bounded by the gate and quality.','Cambia la duración generada, limitada por gate y calidad.','Change la durée générée, limitée par gate et qualité.'],
 m212_rawStart:['Start relative to the selected slice or region.','Inicio relativo al fragmento o región elegidos.','Début relatif au fragment ou à la région.'],
 m212_rawEnd:['End relative to the selected slice or region.','Fin relativo al fragmento o región elegidos.','Fin relative au fragment ou à la région.'],
 m211Multi:['Four oscillators""")
sub("D.m211Scan[i],D.m2Early[i]","D.m211Scan[i],D.m2Early[i],D.m212Curve[i],...Object.keys(D).filter(k=>k.startsWith('m212_')).map(k=>D[k][i])")
# original documentation correct
s=s.replace('No automatic tuning or envelope.','Amp envelope, loop and reverse are optional. No automatic tuning.').replace('Sin afinación automática ni envolvente.','Envolvente amp, bucle e inversión opcionales. Sin afinación automática.').replace('Sans accordage automatique ni enveloppe.','Enveloppe amp, boucle et inversion facultatives. Sans accordage automatique.')
s=s.replace('Zero removes the room.','Zero removes the room; size changes reflection spacing and brightness controls damping.').replace('A cero desaparece.','A cero desaparece; tamaño modifica el espacio entre reflejos y brillo su amortiguación.').replace('Zéro coupe la pièce.','Zéro coupe la pièce ; taille et brillance règlent les réflexions.')
Path('Tamabot_Mutation_v2.1_Beta3.html').write_text(s)
