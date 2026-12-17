import { L } from './layout.js';

// Signal cycle (s). Offset so a red→green release lands at t=20 and t=44 inside the 48 s loop,
// keeping vehicle state empty at the loop boundary (seamless traffic).
export const SIGNAL_OFFSET = 8.0;
export const SIGNAL_T = { green: 12.2, amber: 1.6 };
export function signalState(t) {
  const c = (((t + SIGNAL_OFFSET) % L.CYCLE) + L.CYCLE) % L.CYCLE;
  const phase = c < SIGNAL_T.green ? 'green' : c < SIGNAL_T.green + SIGNAL_T.amber ? 'amber' : 'red';
  const ped = c >= 14.3 && c < 23.2;
  const flash = c >= 22.4 && c < 23.8;
  const blink = flash && (Math.floor((c - 22.4) * 4) % 2 === 0);
  const pedOn = ped && !(flash && Math.floor((c - 22.4) * 4) % 2 === 0);
  return { c, phase, pedWalk: ped, pedFlash: flash, blink, pedOn };
}
