# TAMABOT MUTATION — Workstation 4.8.1 (audit candidate)

**Not an official release.** The 3.3 reference remains unchanged. This guide describes the candidate interface; verification results are tracked separately.

## English
1. Load a sample or use Demo, then press Play. Stop pauses the sequence. BPM controls global tempo.
2. Select a channel in the sticky mixer. Level and Pan are its volume and stereo position; M toggles the track's enabled state (mute/unmute), S solos it.
3. Use **Length** and **Division** above the sequencer; use the arrows to navigate 64-step pages. Tap a step to toggle it; Shift-click restores automatic probability on a keyboard. **Library / Regions** opens the live sample editor for source selection, region start/end, zoom, snap, preview and locks.
4. **Tone:** pitch and amplitude envelope. **Filter:** frequency, mode, resonance, gain and filter envelope. **Granular:** grain position, size, density and spread. **Pattern:** rhythmic structure, steps, density and mutation. **Effects:** separate colored processors. **Modulation:** two LFOs and independent destinations. **Harmony:** musical adaptation and transformations.
5. Open **All track parameters** for additional controls of the selected track. Search by label. The main tab and the additional list avoid repeating the same control on one page.
6. Press **Global / Master** for global output, compressor, musical performance, MIDI and other engine settings. The track mixer remains available throughout.
7. Use **Manual** for the original reference documentation and **Help** to inspect controls. Use the language selector for documentation. The interface itself is not yet fully translated.
8. Save a project before closing the page. The 3.3 reference panel is kept as a temporary compatibility fallback, not as the intended final workflow.

## Español
1. Carga una muestra o pulsa Demo y después Play. Stop detiene la secuencia. BPM controla el tempo general.
2. Selecciona una pista en el mezclador fijo. Level ajusta su volumen, Pan su posición estéreo, M activa o silencia la pista y S la deja en solo.
3. Usa **Length** y **Division** encima del secuenciador; las flechas recorren bloques de 64 pasos. Toca un paso para activarlo o desactivarlo; Mayús + clic recupera la probabilidad automática con teclado. **Library / Regions** abre el editor real de muestras, selección de fuente, inicio/fin, zoom, ajuste, escucha previa y bloqueo.
4. **Tone:** afinación y envolvente de amplitud. **Filter:** frecuencia, tipo, resonancia, ganancia y envolvente. **Granular:** posición, tamaño, densidad y dispersión del grano. **Pattern:** ritmo, pasos, densidad y mutación. **Effects:** efectos por bloques. **Modulation:** dos LFO y destinos independientes. **Harmony:** adaptación y transformación musical.
5. Abre **All track parameters** para los controles adicionales de la pista seleccionada. Usa el buscador. Se evita repetir controles de la pestaña en la lista adicional.
6. Pulsa **Global / Master** para salida, compresión, rendimiento musical, MIDI y demás ajustes generales. El mezclador sigue disponible.
7. **Manual** abre la documentación de referencia. **Help** muestra ayuda. El selector de idioma se aplica a la documentación; la traducción integral de la interfaz sigue pendiente.
8. Guarda el proyecto antes de cerrar. La interfaz 3.3 accesoria es una vía de compatibilidad provisional.

## Français
1. Chargez un échantillon ou utilisez Demo, puis Play. Stop arrête la séquence. BPM règle le tempo global.
2. Sélectionnez une piste dans le mixeur fixe. Level règle son volume, Pan sa position stéréo, M active ou coupe la piste et S l'isole.
3. Utilisez **Length** et **Division** au-dessus du séquenceur ; les flèches permettent de parcourir les groupes de 64 pas. Touchez un pas pour le modifier ; Maj + clic rétablit la probabilité automatique avec un clavier. **Library / Regions** ouvre l’éditeur réel des échantillons : source, début/fin, zoom, accrochage, écoute et verrouillage.
4. **Tone :** hauteur et enveloppe d'amplitude. **Filter :** fréquence, type, résonance, gain et enveloppe. **Granular :** position, taille, densité et dispersion des grains. **Pattern :** rythme, pas, densité et mutation. **Effects :** blocs d'effets. **Modulation :** deux LFO et destinations indépendantes. **Harmony :** adaptation et transformations musicales.
5. Ouvrez **All track parameters** pour accéder aux autres paramètres de la piste ; utilisez la recherche. Les commandes de l'onglet ne sont pas répétées volontairement dans la liste.
6. **Global / Master** donne accès aux réglages de sortie, compression, performance musicale, MIDI et autres réglages globaux. Le mixeur reste accessible.
7. **Manual** ouvre la documentation de référence ; **Help** apporte une aide contextuelle. Le sélecteur de langue s'applique à la documentation. La traduction complète de l'interface reste à réaliser.
8. Enregistrez le projet avant de fermer. L'interface 3.3 reste une solution de compatibilité temporaire.

## 4.8.1 — audio recovery / recuperación de audio / reprise audio

- **EN:** If Safari or another browser pauses the audio after switching apps, return to the instrument and tap PLAY. The transport resumes the existing audio context; it does not reload your sample. If a new start is still blocked, the status message asks you to tap PLAY again. STOP cancels pending start requests.
- **ES:** Si Safari u otro navegador suspende el audio al cambiar de aplicación, vuelve al instrumento y toca PLAY. El transporte reanuda el contexto de audio existente sin recargar la muestra. Si el arranque sigue bloqueado, el aviso indica que vuelvas a tocar PLAY. STOP cancela las solicitudes de arranque pendientes.
- **FR:** Si Safari ou un autre navigateur suspend le son après un changement d’application, revenez à l’instrument et touchez PLAY. Le transport reprend le contexte audio existant sans recharger l’échantillon. Si le démarrage reste bloqué, le message invite à toucher PLAY à nouveau. STOP annule les demandes de démarrage en attente.
