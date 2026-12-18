import { L } from './layout.js';
// Shared timing for the two signalled crossings. Index 0 = west, 1 = east.
export function signalState(t, idx) {
  const tau = ((t + L.SIGNAL_OFFSET[idx]) % L.CYCLE + L.CYCLE) % L.CYCLE;
  const state = tau < L.GREEN ? 'green' : tau < L.GREEN + L.YELLOW ? 'yellow' : 'red';
  const walk = tau >= L.WALK_START && tau <= L.WALK_END;
  return { tau, state, walk, remaining: L.CYCLE - tau };
}
// Convert the signal time at which a pedestrian may start into an absolute time inside the 48 s loop.
export function walkWindowStart(idx, cycleOffset = 0) {
  // L.WALK_START is measured in the local cycle (t + offset) mod 24.
  return ((L.WALK_START - L.SIGNAL_OFFSET[idx] + cycleOffset) % L.CYCLE + L.CYCLE) % L.CYCLE;
}
export { L };
