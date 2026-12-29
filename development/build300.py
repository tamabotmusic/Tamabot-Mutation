from pathlib import Path
import hashlib
base=Path('Tamabot_Mutation_v2.1_Beta3.html').read_bytes()
assert hashlib.sha1(b'blob '+str(len(base)).encode()+b'\0'+base).hexdigest()=='cda320dbe017977c75649800ca385ef00478df2c'
s=base.decode()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
sub('v2.1 Beta 3</title>','v3.0 Preview</title>')
sub('2.1 BETA 3','3.0 PREVIEW')
# Insert pure functions after m212Spec and m212Defaults (using function declarations, initialization before config default calls)
sub('const m211Layers=()=>',Path('universal300.js').read_text()+'\nconst m211Layers=()=>')
sub('tracks:Array.from({length:6},(_,t)=>({engine:', 'tracks:Array.from({length:6},(_,t)=>({u300:u300Default(t),engine:')
sub("if(!source||typeof source!=='object'){for(let t of d.tracks){t.engine='classic';t.gate='classic'}return d}","if(!source||typeof source!=='object'){for(let t of d.tracks){t.engine='classic';t.gate='classic';t.u300.legacy=true}return d}")
sub("for(const k of m2Locks)t.locks[k]=!!a.locks?.[k]}","for(const k of m2Locks)t.locks[k]=!!a.locks?.[k];t.u300=u300Normalize(a.u300,i,t)}")
sub('Math.min(64,maxH|0,opts?', 'Math.min(128,maxH|0,opts?')
sub("mode==='spectral'?opts.resolution:64):64", "mode==='spectral'?opts.resolution:128):64")
sub("function soundBase27(t,p,time,kind=0,override=null,poly=1){if(window.mutation200?.original", "function soundBase27(t,p,time,kind=0,override=null,poly=1){if(window.mutation200?.u300Play(t,p,time,kind,override,poly))return;if(window.mutation200?.original")
# Insert runtime before API; uses pre-existing closure
sub('window.mutation200={curve:',Path('universal300_runtime.js').read_text()+'\n window.mutation200={u300Play,u300Native,u300Midi,u300AutoTracks,u300DryUpdate,u300Render,u300Layers,curve:')
sub("function updateDry(){for(const [s,v] of dry)", "function updateDry(){window.mutation200?.u300DryUpdate();for(const [s,v] of dry)")
# MIDI routes through same native oscillator layers and preserves note-off, pitch wheel
sub('let selected=chooseTuned162(t,{s:i,r:.5,note:n%12,kind});','let native300=window.mutation200?.u300Native(t),selected=native300?{s:i,r:.5,note:n%12,kind}:chooseTuned162(t,{s:i,r:.5,note:n%12,kind});')
sub("let custom200=window.mutation200?.midiBuffer(t,p,rate);if(custom200||engine!=='granular')","let custom200=native300?null:window.mutation200?.midiBuffer(t,p,rate);if(native300){v.sources=window.mutation200.u300Midi(t,p,n,now,vel,f,nodes)}else if(custom200||engine!=='granular')")
sub("if(!custom200&&engine!=='sampler'){let before=", "if(!native300&&!custom200&&engine!=='sampler'){let before=")
sub("if(v.src)try{v.src.stop(now+r+.02)}catch{}", "if(v.src)try{v.src.stop(now+r+.02)}catch{}for(const x of v.sources||[])try{x.src.stop(now+r+.02)}catch{}")
sub("if(v.src)v.src.playbackRate.setTargetAtTime(v.rate*ratio,ac.currentTime,.015);","if(v.src)v.src.playbackRate.setTargetAtTime(v.rate*ratio,ac.currentTime,.015);for(const x of v.sources||[])x.src.playbackRate.setTargetAtTime(x.rate*ratio,ac.currentTime,.015);")
# generation integration: wrappers only once, previous smartSound already called by optimization
sub("const oldDesign=soundDesign41;soundDesign41=function(ts){return oldDesign(ts.filter(t=>!locked(t,'timbre')))};", """const oldDesign=soundDesign41;soundDesign41=function(ts){let r=oldDesign(ts.filter(t=>!locked(t,'timbre')));u300AutoTracks(ts,'timbre');return r};
 const oldSmart300=smartSound;smartSound=function(ts,automatic=false,record=true){let r=oldSmart300(ts,automatic,record);u300AutoTracks(ts.filter(t=>!automatic||$('smartSynth'+t).checked),'optimize');return r};
 const oldTransform300=transform;transform=function(mode,only=-1){let r=oldTransform300(mode,only);u300AutoTracks(only<0?[0,1,2,3,4,5]:[only],mode==='random'?'random':mode==='regen'?'optimize':'mutate');return r};
 const oldEvolve300=evolve105;evolve105=function(t,length,div){let r=oldEvolve300(t,length,div);if(u300Native(t)&&!locked(t,'timbre')&&evolutionActive105(t)&&Math.random()<motion105(t)*.5)u300AutoTracks([t],'evolve');return r};""")
# New timbre old optimize should pick specific kind; no duplicate optimize in reroll: invoke explicit.
sub("optimize(active);sync()}","optimize(active);window.mutation200?.u300AutoTracks(active,'timbre');sync()}")
# Random FX chooses appropriate family by engine, preserving original randomFX path.
sub("const pool=sets[Math.floor(rng()*sets.length)],selected=", "const engines=u300Active(u300Track(t)).map(o=>o.mode),family=engines.some(e=>['granular','spectral','stretch'].includes(e))?3:engines.some(e=>['physical','resonator'].includes(e))?1:engines.some(e=>['fm','fold'].includes(e))?2:0;const pool=sets[rng()<.72?family:Math.floor(rng()*sets.length)],selected=")
# UI; retain legacy gate/locks/status and master; prevent old raw CSS and redundant selector.
sub('const waveMemo211=new WeakMap();',"""const help300={keys:new Set(Object.values(m212Spec).flat().map(x=>'m212_'+x[0]))};help300.keys.delete('m212_ampCurve');help300.keys.delete('m212_filterCurve');
"""+Path('universal300_ui.js').read_text()+'\n const waveMemo211=new WeakMap();')
sub("if(!global){\n    const engineSelect=", "if(!global){\n    const nativeHost=mk('div');nativeHost.className='nativeHost300';panel.insertBefore(nativeHost,c);panel.u300Render=u300UI(t,nativeHost);panel.u300Signature='';\n    const engineSelect=")
sub("if(!global){const mode=track(t).engine,raw=['original','region'].includes(mode);","if(!global){const mode=track(t).engine,raw=['original','region'].includes(mode);const sig=JSON.stringify(u300Track(t))+bank27.map(x=>x.name).join('|')+locked(t,'timbre')+strict162(t);if(panel.u300Signature!==sig&&!panel.querySelector('.u300')?.contains(document.activeElement)){panel.u300Signature=sig;panel.u300Render?.()}")
# Hide legacy selectors, old duplicate raw widgets, preserve rest of original controls/advanced tabs
s += '''
<style>
#retro57#retro57 #rbody #rwork[data-page=SOUND]>#mutationPanel200{grid-column:1/-1!important;order:-102!important}
#retro57#retro57 #rbody #rwork[data-page=SOUND]>#trackSources158{grid-column:1/-1!important;order:-103!important}
#mutationPanel200 .m2controls :is([data-quick212],.full212,[data-original],[data-raw211],[data-eng212],[data-multi211]){display:none!important}
#mutationPanel200 .m2controls label:has([data-m2field=engine]),#mutationPanel200 .m2controls label:has([data-dual]){display:none!important}
#retro57 #rwork[data-page=SOUND] .rfield[data-source^=engine]{display:none!important}
#retro57 #rwork[data-page=SOUND] .rmodule:has(.u300){min-height:0!important;align-self:start!important}
.u300{padding:10px 12px;display:grid;gap:12px;color:#e5e9ef}
.u300 h4{margin:0;color:#e9d8b7;font-size:14px;letter-spacing:.03em}
.u300head,.u300cardhead{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.u300head>small{margin-left:auto}
.u300cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:start}
.u300card{display:grid;gap:9px;padding:10px;min-width:0;background:#171d25;border:1px solid #3b4656;border-top:3px solid var(--oc);border-radius:7px;align-content:start}
.u300card[data-active=true]{border-color:var(--oc);background:#222a35}
.u300cardhead .u300tab{flex:1;font-weight:bold;color:var(--oc)!important}
.u300card button[aria-pressed=true]{background:#4b5464!important;color:white!important}
.u300card select{width:100%;min-width:0}
.u300card small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.u300editor,.u300advanced{display:grid;gap:10px;padding:12px;border:1px solid #414a59;border-radius:7px;background:#1a2029;min-width:0}
.u300editor canvas{width:100%;height:68px;border-radius:4px}
.u300fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));align-items:start;gap:8px 14px}
.u300 label{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(50px,1fr) auto;gap:5px!important;align-items:center;min-width:0}
.u300 label:has(select){grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.u300 label select{width:100%;min-width:0}
.u300 label input[type=range]{width:100%!important;min-width:0}
.u300 label output{min-width:2.5ch;text-align:right;font-variant-numeric:tabular-nums}
.u300notice{border-left:3px solid #e1b976;padding:8px 12px;background:#2c2a23;font-size:12px}
.u300route{display:grid;grid-template-columns:auto minmax(70px,1fr) minmax(50px,.7fr) minmax(70px,1fr) minmax(150px,1.5fr);gap:7px;align-items:center;padding:5px 0}
.u300route label:has(select){display:block!important}
.u300advanced>summary{cursor:pointer;color:#ecd1a0;font-weight:600;min-height:35px}
#retro57#retro57 #rbody #rwork{align-items:start!important;grid-auto-rows:min-content!important}
#retro57#retro57 #rbody #rwork>.rmodule{height:auto!important;align-self:start!important}
@media(max-width:1050px){.u300cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.u300cards{grid-template-columns:repeat(2,minmax(0,1fr))}.u300route{grid-template-columns:1fr 1fr}.u300route>label:last-child{grid-column:1/-1}.u300{padding:7px}.u300card{padding:7px}.u300fields{grid-template-columns:1fr}}
@media(pointer:coarse){.u300 button,.u300 select,.u300 input[type=range]{min-height:44px!important}}
</style>
'''
# Add contextual help; all keys defined and trilingual. integrated manual section.
helps={
'u300Engine':('Each oscillator uses its own engine; off uses no voices.','Cada oscilador utiliza su motor; apagado no consume voces.','Chaque oscillateur utilise son moteur ; arrêt ne consomme aucune voix.'),
'u300Source':('Inherit the track source or select a bank sample; region bounds are relative to its track region. Position selects an analysis area.','Hereda la fuente de pista o elige otra del banco; los límites son relativos a la región de pista. Posición selecciona el área de análisis.','Hérite de la source piste ou sélectionne un sample ; limites relatives à la région de piste. Position sélectionne la zone d’analyse.'),
'u300Level':('Independent oscillator level, pan, pitch and fades. Strict tuning disables fine detune.','Nivel, panorama, pitch y fundidos por oscilador. Strict desactiva la desafinación fina.','Niveau, panoramique, hauteur et fondus indépendants. Strict désactive le désaccord fin.'),
'u300Mod':('Four modulation routes. Pitch, level and pan ramps can move during notes; synthesis targets are evaluated at note onset.','Cuatro rutas de modulación. Pitch, nivel y panorama pueden moverse durante la nota; los destinos de síntesis se calculan al disparo.','Quatre routages. Hauteur, niveau et panoramique évoluent pendant la note ; les destinations de synthèse sont calculées au déclenchement.'),
'u300Interaction':('OSC 2 can ring- or phase-modulate OSC 1 when both render periodic tables. Vector mix weights the four oscillator corners.','OSC 2 modula en anillo o fase a OSC 1 si ambos generan tablas periódicas. Mezcla vectorial pondera las cuatro esquinas.','OSC 2 module OSC 1 en anneau ou phase si les deux produisent des tables périodiques. Le mixage vectoriel pondère les quatre coins.'),
'u300_frames':('Frame count sets the number of analysis positions; adjacent waves are interpolated on demand.','Determina el número de posiciones de análisis; interpola las ondas vecinas según necesidad.','Nombre de positions d’analyse ; interpolation à la demande des ondes voisines.'),
'u300_warpMode':('Select phase change, bend, sync or PWM-like distortion.','Elige deformación de fase, bend, sync o tipo PWM.','Choisit phase, bend, sync ou déformation de type PWM.'),
'u300_phase':('Disperses additive harmonic phases.','Dispersa las fases armónicas aditivas.','Disperse les phases harmoniques additives.'),
'u300_partialMotion':('Changes harmonic weights with oscillator position.','Cambia los pesos armónicos con la posición.','Modifie les poids harmoniques selon la position.'),
'u300_freeze':('Freezes source scanning towards the region midpoint.','Congela el recorrido hacia el centro de la región.','Fige le balayage vers le milieu de la région.'),
'u300_diffuse':('Disperses spectral phases.','Dispersa las fases espectrales.','Disperse les phases spectrales.'),
'u300_formant':('Shifts the spectral envelope without moving the note fundamental.','Desplaza la envolvente espectral sin mover la fundamental.','Décale l’enveloppe spectrale sans déplacer la fondamentale.'),
'u300_body':('Chooses approximate modal body response.','Elige una respuesta modal aproximada del cuerpo.','Choisit une réponse modale approximative du corps.'),
'u300_excitePos':('Changes the excitation node and weighting of resonances.','Cambia el nodo de excitación y los pesos de resonancias.','Change le point d’excitation et les poids des résonances.'),
'u300_grainMs':('Length of each grain, in milliseconds.','Longitud de cada grano en milisegundos.','Longueur de chaque grain en millisecondes.'),
'u300_density':('Overlapping grains; higher values increase CPU.','Granos solapados; más valor aumenta CPU.','Grains superposés ; plus de charge CPU.'),
'u300_spread':('Random source position spread within the region.','Dispersión aleatoria de posición dentro de la región.','Dispersion aléatoire dans la région.'),
'u300_reverse':('Probability of reverse grains.','Probabilidad de invertir granos.','Probabilité de grains inversés.'),
'u300_grainPitch':('Grain pitch scatter; inactive in Strict.','Dispersión de pitch granular; inactiva en Strict.','Dispersion de hauteur ; inactive en Strict.'),
'u300_crossSource':('Second sample bank slot; -1 automatically selects a distinct source.','Segundo sample del banco; -1 selecciona una fuente distinta automáticamente.','Second sample de banque ; -1 sélectionne automatiquement une autre source.'),
'u300_crossBand':('Weights the second spectrum toward high or low partials.','Pondera el segundo espectro hacia parciales altos o bajos.','Pondère le second spectre vers les partiels aigus ou graves.'),
'u300_transients':('Shortens grain window to improve transient definition; not a full formant-preserving algorithm.','Acorta la ventana para definir transitorios; no es un algoritmo completo de preservación de formantes.','Raccourcit la fenêtre pour les transitoires ; pas de préservation complète des formants.'),
'u300_stretchType':('Tonal mode aligns grains by estimated period; rhythmic mode does not.','Tonal alinea por período estimado; rítmico no.','Tonal aligne sur la période estimée ; rythmique non.'),
'u300_ratio':('FM operator frequency ratio.','Ratio de frecuencia del operador FM.','Rapport de fréquence de l’opérateur FM.'),
'u300_index':('Phase modulation depth.','Profundidad de modulación de fase.','Profondeur de modulation de phase.'),
'u300_feedback':('Adds phase feedback in the operator waveform.','Añade realimentación de fase en la onda del operador.','Ajoute de la rétroaction de phase dans l’onde de l’opérateur.'),
'u300_fold':('Increasing fold shapes the waveform and adds harmonics.','Aumenta el plegado y añade armónicos.','Augmente le repliement et les harmoniques.'),
'u300_resDecay':('Changes decay time of resonant modes.','Cambia el tiempo de decaimiento de modos resonantes.','Change la durée de décroissance des modes résonants.'),
'u300_resCount':('Number of resonant modes.','Cantidad de modos resonantes.','Nombre de modes résonants.'),
'u300_resSpread':('Controls balance across resonant partials.','Controla el balance entre parciales resonantes.','Contrôle la balance des partiels résonants.'),
'u300_loop':('Repeats the bounded selection.','Repite la selección delimitada.','Répète la sélection délimitée.'),
'u300_pingpong':('Creates alternating forward/reverse playback. Enable loop to repeat.','Alterna reproducción directa e inversa. Activa bucle para repetir.','Alterne lecture avant et arrière. Activer boucle pour répéter.'),
'u300_rawReverse':('Reverses the selected sample.','Invierte la selección de audio.','Inverse la sélection audio.'),
'u300_crossfade':('Smooths the loop boundary.','Suaviza la unión del bucle.','Lisse la jonction de boucle.'),
}
import json
sub(" m212Curve:[",''.join(' '+k+':'+json.dumps(v,ensure_ascii=False)+',\n' for k,v in helps.items())+" m212Curve:[")
sub("D.m211Scan[i],D.m2Early[i],D.m212Curve[i]","D.m211Scan[i],D.m2Early[i],D.m212Curve[i],...Object.keys(D).filter(k=>k.startsWith('u300')).map(k=>D[k][i])")
# Correct old manual for 3.0
s=s.replace("2.1 · Original, Dual & Room","3.0 · Universal oscillators, engines & room").replace("2.1 · Original, doble y sala","3.0 · Osciladores universales, motores y sala").replace("2.1 · Original, double et pièce","3.0 · Oscillateurs universels, moteurs et pièce")
Path('Tamabot_Mutation_v3.0.html').write_text(s)
