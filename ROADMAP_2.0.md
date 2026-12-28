# TAMABOT MUTATION 2.0 — approved development roadmap

**Official / Oficial / Officielle:** 2.0. **Previous / Anterior / Précédente:** 1.6.4 Sonic Diversity. RC1 is retained as a preview.

| Stage | Objective / Objetivo / Objectif |
|---|---|
| 1.6.5 | Timbre variation, duration, polyphony / Variación tímbrica, duración, polifonía / Variation du timbre, durée, polyphonie |
| 1.7 | Sample-derived synthesis, time-stretch / Síntesis derivada del sample, time-stretch / Synthèse dérivée du sample, étirement temporel |
| 1.8 | Performance macros and A/B / Macros de interpretación y A/B / Macros de performance et A/B |
| 1.9 | Scene chaining and macro automation / Encadenamiento de escenas y automatización / Enchaînement de scènes et automation |
| 2.0 | Regression tests, compatibility, sound quality and final listening validation / Regresión, compatibilidad, calidad y validación auditiva final / Régression, compatibilité, qualité et validation auditive finale |

The intermediate stages were integrated into RC1 rather than separate public releases. Nacho approved RC1 for official release on 28 December 2026. Version 2.0 supersedes 1.6.4 as the official index; the 1.6.4 HTML and RC1 preview are retained unchanged.

## 2.0 RC1 — English

- **Track → SOUND → SAMPLE SYNTHESIS 2.0:** Auto, Classic, Wavetable, Additive, Spectral resynthesis, Modal/physical, Cross synthesis and Time Stretch. Engines use source cycles, harmonic coefficients or spectral envelopes; Cross uses a second source when available. Choose Classic for the 1.6 engine path. Auto intelligently selects among engines based on fragment traits.
- Adaptive, step and sustained gates with adjustable length; improved chord grain allocation; optional STRICT spectral fallback; optional approximate formant preservation for derived harmonic engines. Source analysis adds stereo balance and width; pitch/slicing uses the dominant channel rather than assuming left. Colored source markers indicate tonal, polyphonic, transient and other fragments.
- Independent generation locks; updated non-repeating profile variation; creative sound design no longer calls a second corrective optimization which overwrote variation.
- **Global → MASTER → PERFORMANCE / SONG:** seven macros plus A/B Morph, A/B audition with optional approximate RMS level matching, general Undo/Redo, Random FX, saved-scene chain and recorded macro automation.
- New controls and integrated contextual help/manual in English, Spanish and French. Old project snapshots default to the Classic path; existing official 1.6.4 remains available.

## 2.0 RC1 — Español

- **Pista → SOUND → SÍNTESIS DEL SAMPLE 2.0:** Auto, Clásico, Wavetable, Aditivo, Resíntesis espectral, Modal/físico, Síntesis cruzada y Time Stretch. Los motores usan ciclos, armónicos o envolventes espectrales del sample; Cruzado utiliza una segunda fuente cuando existe. Clásico conserva la ruta de motor 1.6. Auto elige según el fragmento.
- Duraciones adaptativas, por paso y sostenidas; mejor asignación granular de acordes; resíntesis STRICT opcional, y conservación aproximada de formantes para motores armónicos derivados. El análisis incorpora balance y anchura estéreo; el corte y detección tonal eligen el canal dominante. Marcadores de colores para fragmentos tonales, polifónicos, transitorios y otros.
- Bloqueos independientes de generación, variación tímbrica con un ciclo mucho más largo y separación de la variación creativa de la segunda optimización correctiva.
- **GLOBAL → MASTER → INTERPRETACIÓN / CANCIÓN:** siete macros y Morph A/B, escucha A/B con igualación RMS opcional aproximada, Deshacer/Rehacer general, FX aleatorios, encadenamiento de escenas guardadas y grabación de automatización de macros.
- Ayuda contextual y manual integrado trilingües. Los proyectos anteriores conservan la ruta Clásica de reproducción; 1.6.4 oficial sigue disponible.

## 2.0 RC1 — Français

- **Piste → SOUND → SYNTHÈSE DU SAMPLE 2.0 :** Auto, Classique, Table d’ondes, Additif, Resynthèse spectrale, Modal/physique, Synthèse croisée et Étirement temporel. Les moteurs utilisent les cycles, harmoniques ou enveloppes spectrales du sample ; Croisé utilise une deuxième source si disponible. Classique conserve le moteur 1.6. Auto choisit selon le fragment.
- Durées adaptatives, par pas et soutenues ; meilleure allocation granulaire des accords ; resynthèse STRICT facultative ; préservation approximative des formants pour les moteurs harmoniques dérivés. Analyse avec balance et largeur stéréo ; découpage/détection à partir du canal dominant. Couleurs des fragments tonals, polyphoniques, transitoires et autres.
- Verrous indépendants de génération, variation de timbre moins répétitive et séparation de la variation créative de la seconde optimisation corrective.
- **GLOBAL → MASTER → PERFORMANCE / MORCEAU :** sept macros plus Morph A/B, écoute A/B avec égalisation RMS approximative facultative, Annuler/Rétablir général, FX aléatoires, enchaînement de scènes enregistrées et automation des macros.
- Aide contextuelle et manuel intégré trilingues. Les anciens projets conservent le moteur Classique ; la 1.6.4 officielle reste disponible.

## Verification / Verificación / Vérification

The following local Node tests passed on the candidate. Pure DSP tests use isolated synthetic signals (no external music). Runtime node tests use a mocked Web Audio graph, not an actual browser.

```sh
python development/build200.py
node test/mutation162.test.cjs Tamabot_Mutation_v2.0.html
node test/harmony163.test.cjs Tamabot_Mutation_v2.0.html
node test/sonic164.test.cjs Tamabot_Mutation_v2.0.html
node test/mutation200.test.cjs Tamabot_Mutation_v2.0.html
```

- Scripts parse; previous tuning, playhead, 9,000 harmony plans and 4,320 Sonic Diversity profile scenarios pass.
- 200 different timbre profiles on a fixed synthetic feature set; waveform harmonic differences, stretch pitch ratios (0.5/1/1.5/2), modal and spectral outputs, project migration, locks, song steps and interpolation pass.
- Mock integration exercises all six added engines for sequenced and held-MIDI source generation, optional sequenced Strict fallback, five-note granular allocation under Eco budget, legacy bypass and restore.

- Live GitHub Pages preview: Chrome smoke test completed with built-in demo and second factory source (Triangle Bells). Startup, source analysis, transport and all six new engine selections were exercised in the browser; the active voice confirmed cross synthesis. A/B stores, Random FX and general Undo/Redo were exercised; no application errors or warnings were observed in the console during the final checks. Adaptive scheduling pressure occasionally reached 3/3 in the cloud browser; that indicator is not CPU utilization.
- Preview: https://tamabotmusic.github.io/Tamabot-Mutation/Tamabot_Mutation_v2.0_RC1.html — only the candidate page was added to the main branch; the official index remained unchanged.

## 2.0 official — final refinements / Ajustes finales / Réglages finaux

- EN: Cached FFT twiddles and cycle harmonic coefficients replace repeated direct Fourier calculations; equivalent coefficient values verified against direct DFT. Precomputed overlap-add windows reduce repeated calculations. Derived engines preserve source stereo RMS balance and silence of an empty channel. The sample synthesis engine label is distinguished from the legacy engine control.
- ES: FFT y coeficientes armónicos reutilizados, con equivalencia comprobada frente a la DFT directa; ventanas de time stretch precalculadas. Se conserva el balance estéreo de la fuente y el silencio de un canal vacío. Etiqueta del motor de síntesis diferenciada del motor clásico.
- FR : FFT et coefficients harmoniques réutilisés, équivalence vérifiée face à la DFT directe ; fenêtres d’étirement précalculées. Préservation de la balance stéréo et du silence d’un canal vide. Libellé du moteur de synthèse différencié du moteur classique.
- Final HTML passed the complete four-script regression suite, including direct DFT equivalence and mocked silent-channel/4:1 stereo-balance tests. Prior RC1 browser smoke tests and Nacho’s approval support promotion; no new CPU benchmark or independent listening test was performed.
- Official: https://tamabotmusic.github.io/Tamabot-Mutation/

**Limitations / En attente / Pendientes:** Dedicated Safari/iPad and Firefox tests, real MIDI hardware, CPU and latency measurements are still unverified in this environment. The formant option is an approximate spectral-envelope correction on derived harmonic modes, not a phase-vocoder formant correction for the Classic sampler. Time stretch is windowed overlap-add (not a commercial-quality offline stretcher), with render-length and cache budgets. Modal synthesis uses damped modes rather than a full physical simulation. Level matching is short-window RMS with a bounded trim, not calibrated loudness. Existing FX and sequencer features retain their own behavior; group locks protect generation operations, not every direct manual control. Strict fallback is implemented for sequenced voices; held MIDI keeps existing rejection behavior. No public intermediate versions are promoted.
