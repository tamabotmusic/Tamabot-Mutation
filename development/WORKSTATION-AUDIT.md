# Workstation 4.8.0 — audit checkpoint

Status: development candidate; official 3.3 unchanged. Do not promote until release gates pass.

## Automated verification

- Exact official source prefix preserved (byte-for-byte). Runtime inventory: 1,225 source controls across six tracks and global settings, versus 1,096 entries in the older inventory.
- Run 52759000784: Chromium, Firefox, WebKit all report 1,225/1,225 exposed, no duplicate IDs within one visible workspace, no input type/range mismatches, no horizontal overflow in 1180×820 and 820×1180, vertical scroll available, independent pitch binding, library open/close, no page JS errors. Chromium and WebKit audio starts and produces non-silent peaks.
- Run 52759412214 (HTTP): Chromium passes; Firefox reproduces suspended AudioContext in the candidate, official 3.3, and an isolated user-activated Web Audio test. Thus no evidence of a candidate-specific Firefox regression; physical browser audio still unverified. WebKit hit delayed optional MIDI dialog before audit; earlier WebKit run passed. Updated test waits for this dialog.
- A final contrast CSS adjustment brightens select values/options. This needs the next run to confirm.

## Remaining release gates

- Complete translation of all UI labels/options and embedded documentation in EN/ES/FR, not just common labels and contextual help.
- Audit custom/id-less controls and complete transition of compatibility panel interactions; test each control's actual audio/state behavior (coverage is not a functional proof).
- Test real Safari/iPad touch, file import/export, MIDI devices, long sessions and Firefox audio outside CI. Confirm filter response, envelope drags and sequencer editing on touch hardware.
- Visually review each tab at target sizes and resolve all legibility/ergonomics issues.
- Keep official index unchanged until release explicitly approved. Candidate and tests in workstation-rc-audit.

Runs: https://github.com/tamabotmusic/Tamabot-Mutation/actions/runs/52759000784 and https://github.com/tamabotmusic/Tamabot-Mutation/actions/runs/52759412214.

## Final checkpoint run (52759835087)
After the contrast correction and MIDI dialog wait, all three browsers again expose 1,225/1,225 controls, no duplicates or input mismatches, no viewport overflow, no script errors, and independent pitch binding. HTTP audio passes Chromium and WebKit; Firefox remains suspended in candidate, 3.3 and isolated Web Audio. Release gate intentionally remains failed. https://github.com/tamabotmusic/Tamabot-Mutation/actions/runs/52759835087

## 4.8.1 — audio recovery and separate preview
- Restored the original 3.3 synchronous transport forwarding, removed duplicate resume attempts, added retry notice and existing-context recovery after interruption.
- CI virtual PulseAudio sink resolved Firefox headless audio suspension. Final run 52764636656: Chromium, Firefox and WebKit pass initial playback (non-silent output), simulated AudioContext suspension/recovery, STOP/PLAY restart, 1,225/1,225 source controls, zero duplicate IDs or control mismatches, independent pitch binding, no viewport overflow and no page errors. WebKit initial PLAY tested using touch; recovery and restart tested via click, not physical iPad. Previous synthetic second touch timed out. Physical device validation and remaining broader release gates are pending.
- Published separate preview https://tamabotmusic.github.io/Tamabot-Mutation/workstation-4.8.1.html ; GitHub Pages deployment 52764694062 successful; official 3.3 unchanged.
- Test report: https://github.com/tamabotmusic/Tamabot-Mutation/actions/runs/52764636656

## 4.8.2 — native oscillator editor and real transport controls
- Native 3.3 oscillator panel now appears inside Tone on all six tracks. Original behaviors are retained, including all four oscillator selectors, per-oscillator mode-specific parameters, source region, modulation/interaction controls and locks. Run 52768816464 confirms all four cards and a real Granular/Wavetable mode change and visible engine parameters in every track on Chromium, Firefox, WebKit. Does not verify every mode or custom control.
- Visible transport now uses the actual original PLAY, STOP and DEMO buttons; status exposes context state, playing state and engine messages. All browsers produced non-silent audio on first start, Firefox/Chromium also pass simulated interruption and restart. WebKit failed second button click after simulated AudioContext suspension. Real Safari iPad still unresolved (user reports 4.8.1 silent). The preview is experimental, not official.
- Explicit light color scheme in the new UI; external browser night mode may still override page colors.
- Preview: https://tamabotmusic.github.io/Tamabot-Mutation/workstation-4.8.2.html ; official 3.3 preserved byte-for-byte. Test: https://github.com/tamabotmusic/Tamabot-Mutation/actions/runs/52768816464
