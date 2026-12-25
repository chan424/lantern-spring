# Lantern Spring

Interactive classroom laboratory for exploring simple harmonic motion with a spring-mass system.

Open `index.html` in any modern browser. No server, no accounts, no API keys.

## What it does

- Adjust mass (kg) and spring constant (N/m).
- Watch a live animation of the oscillating mass.
- See the theoretical period \( T = 2\pi\sqrt{m/k} \).
- Measure a period by timing successive zero crossings after you click Measure.
- Every measurement is stored locally in the browser (localStorage) so students can keep a short experiment log.

## Controls

- **Start** — begins the oscillation from the chosen amplitude.
- **Stop** — freezes the motion.
- **Measure period** — times one full cycle from the next zero crossing.
- **Clear log** — removes the local experiment history.

## Notes

The simulation uses exact simple harmonic motion \( x = A \cos(\omega t) \) with \( \omega = \sqrt{k/m} \). A light visual damping is optional and does not affect the period calculation shown.

All data stays on the device. Nothing is sent over the network.

Part of the Lantern Bench series.
