// World layout for Midnight Line. Units are metres.
// +X runs along the street, +Z points toward the viewer, +Y is up.
export const L = {
  T: 48,
  CYCLE: 24,
  X0: -26, X1: 26,
  Z_BACK: -11.5, Z_STREET: 3.2, Z_FRONT: 12.5,
  Y_BOTTOM: -13.5,

  // ---- street ----
  BLD_Z0: -11.5, BLD_Z1: -7.2,
  FAR_WALK_Z0: -7.2, FAR_WALK_Z1: -5.4,
  ROAD_Z0: -5.4, ROAD_Z1: 0.8,
  NEAR_WALK_Z0: 0.8, NEAR_WALK_Z1: 3.2,
  STREET_Y: 0.1,
  LANE_Z: [-4.6, -3.05, -1.45, 0.1],
  LANE_DIR: [1, 1, -1, -1],
  CROSS_X: [-12.5, 12.5],
  SIGNAL_OFFSET: [0, 3.0],
  // east-west traffic signal phase (seconds inside a 24 s cycle)
  GREEN: 10.6, YELLOW: 1.5, RED: 24 - 10.6 - 1.5,
  WALK_START: 12.9, WALK_END: 21.3,

  // ---- ticket hall ----
  CONC_X0: -20, CONC_X1: 22,
  CONC_Z0: 0.8, CONC_Z1: 7.2,
  CONC_FLOOR: -3.2, CONC_SLAB: -3.7,

  // entry bank, descending along -X, lanes across Z
  ENTRY_TOP_X: 16.2, ENTRY_BOT_X: 10.6,
  ENTRY_LANES_Z: [4.3, 5.5, 6.7],
  ENTRY_TOP_Y: 0.1, ENTRY_LANE_W: 0.96,
  ENTRY_LANDING_X0: 16.2, ENTRY_LANDING_X1: 18.7,
  ENTRY_LANDING_Z0: 3.2, ENTRY_LANDING_Z1: 7.2,

  // fare gates
  GATE_X: 8.2, GATE_Z: [4.0, 4.8, 5.6, 6.4, 7.2],
  GATE_LANES_Z: [4.4, 5.2, 6.0, 6.8],

  // concourse -> platform bank, descending along +Z
  PESC_LANES_X: [2.4, 3.5, 4.6],
  PESC_TOP_Z: 6.0, PESC_BOT_Z: 11.7,
  PESC_LANE_W: 0.96,

  // ---- platform hall ----
  PLAT_X0: -15, PLAT_X1: 10,
  PLAT_Z0: 7.2, PLAT_Z1: 12.5,
  PLAT_FLOOR: -6.4, PLAT_SLAB: -8.4,
  PLAT_BACK_TOP: -3.65,
  TRACK_Z0: 7.35, TRACK_Z1: 9.85, TRACK_C: 8.6, TRACK_BED: -7.1,
  PLAT_EDGE_Z: 9.88,
  TUNNEL_X0: 10, TUNNEL_X1: 25.4, TUNNEL_CEIL: -4.1, TUNNEL_END_X: 25.85,

  // ---- main train ----
  TRAIN_STOP_X: 0.5, TRAIN_WAIT_X: 18.6,
  TRAIN_CARS: 3, CAR_LEN: 4.15, CAR_GAP: 0.14, CAR_W: 2.15, CAR_H: 2.7,
  TRAIN_HALF_LEN: (4.15 * 3 + 0.14 * 2) / 2,
  TRAIN_Z: 8.6, TRAIN_FLOOR: -6.4, TRAIN_BOTTOM: -6.78, TRAIN_TOP: -4.08,
  DOOR_LOCAL: [-1.06, 1.06], DOOR_W: 0.95, DOOR_H: 1.92,
  // seconds inside a 24 s main-line cycle
  T_ARRIVE_END: 5.0, T_OPEN_START: 5.35, T_OPEN_END: 6.15,
  T_CLOSE_START: 12.1, T_CLOSE_END: 12.85,
  T_DEPART_START: 13.3, T_DEPART_END: 19.4,

  // ---- Line 2 (deeper crossing line, runs along Z) ----
  L2_X0: -8.2, L2_X1: 0.2, L2_Z0: 6.8, L2_Z1: 12.5,
  L2_CEIL: -8.4, L2_PLATFORM: -11.0, L2_TRACK_BED: -11.42,
  L2_PLATFORM_X1: -4.85, L2_TRAIN_X: -3.35,
  L2_CARS: 2, L2_CAR_LEN: 3.9, L2_CAR_GAP: 0.12,
  L2_HALF_LEN: (3.9 * 2 + 0.12) / 2,
  L2_STOP_CZ: 7.45, L2_WAIT_CZ: 0.15,
  L2_ARRIVE_END: 4.0, L2_OPEN_START: 4.35, L2_OPEN_END: 5.05,
  L2_CLOSE_START: 9.7, L2_CLOSE_END: 10.4, L2_DEPART_START: 10.7, L2_DEPART_END: 16.4,

  // ---- camera ----
  CAM_TARGET: [0.2, -2.4, 2.6],
  CAM_THETA: 0.58, CAM_PHI: 0.59, CAM_RADIUS: 93,
};
