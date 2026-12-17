// Shared world layout for Beneath the City.
// Units are metres; +X runs along the street, +Z points toward the viewer / cut face.

export const L = {
  T: 48,                 // full scene loop (s)
  CYCLE: 24,             // traffic light + train cycle (s)
  X0: -25, X1: 25,
  Z_BACK: -11, Z_STREET: 3.9, Z_CONC: 7.3, Z_FRONT: 12.2,
  Y_BOTTOM: -14.0,

  // Street
  BLD_Z0: -11, BLD_Z1: -7.6,
  FAR_WALK_Z0: -7.6, FAR_WALK_Z1: -5.6,
  ROAD_Z0: -5.6, ROAD_Z1: 1.4,
  NEAR_WALK_Z0: 1.4, NEAR_WALK_Z1: 3.9,
  LANE_CURB_N: 0.525, LANE_INNER_N: -1.225,
  LANE_INNER_S: -2.975, LANE_CURB_S: -4.725,
  STOP_E: 10.2, STOP_W: -10.2,
  CROSS_E: 13.0, CROSS_W: -13.0,

  // Concourse
  CONC_X0: -21, CONC_X1: 21,
  CONC_FLOOR: -3.2, CONC_SLAB: -3.75, CONC_CEIL: -1.0,
  BACK_WALL_TOP: -0.35,

  // Entry bay (sidewalk -> concourse), lane centres
  BAY_Z0: 3.98, BAY_Z1: 7.24,
  BAY_TOP_X0: 13.4, BAY_TOP_X1: 14.65, BAY_BOT_X0: 6.0, BAY_BOT_X1: 6.9,
  BAY_LANES: [4.51, 5.61, 6.71], // stairs, escalator down, escalator up/stairs
  LANE_STAIRS: 4.51, LANE_ESC_D: 5.61, LANE_ESC_U: 6.71,
  ESC_SPEED: 0.78,

  // Gates
  GATE_X: 3.0, GATE_LANES: [4.4, 5.2, 6.0, 6.8],
  GATE_Z: [4.0, 4.8, 5.6, 6.4, 7.2],

  // Platform escalator bank (concourse -> platform)
  PB_TOP_X0: -0.4, PB_TOP_X1: 0.9, PB_BOT_X0: -7.8, PB_BOT_X1: -6.7,
  PB_HOLE_X0: -6.95, PB_HOLE_X1: -0.38, PB_HOLE_Z0: 4.02, PB_HOLE_Z1: 7.2,

  // Platform level
  PLAT_X0: -21, PLAT_X1: 11.0,
  PLAT_Z0: 3.9, PLAT_Z1: 12.2,
  PLAT_FLOOR: -6.4, PLAT_SLAB_BOTTOM: -8.45,
  TRACK_Z0: 7.35, TRACK_Z1: 9.65, TRACK_C: 8.5, TRACK_BED: -7.1,
  TRACK_X0: -6.0, TRACK_X1: 25.35,
  TUNNEL_CEIL: -3.95,
  RIGHT_EARTH_X0: 11, RIGHT_EARTH_Z0: 7.3, RIGHT_EARTH_TOP: -3.75,

  // Hero train
  TRAIN_STOP_X: 4.0, TRAIN_WAIT_X: 17.9,
  TRAIN_CAR_LEN: 4.3, TRAIN_CAR_GAP: 0.16, TRAIN_CARS: 3,
  TRAIN_HALF_LEN: (4.3 * 3 + 0.16 * 2) / 2,
  TRAIN_Z: 8.5, TRAIN_FLOOR: -6.8, TRAIN_HEIGHT: 2.58,
  DOOR_HALF: 0.52,

  // Line 2 (deep crossing line, runs along Z)
  L2_X0: -6.4, L2_X1: 2.0, L2_Z0: 8.0, L2_Z1: 12.2,
  L2_FLOOR: -11.3, L2_CEIL: -8.45,
  L2_TRACK_X: -0.7, L2_BED: -11.45,
  L2_TRAIN_STOP_Z: 5.5, L2_TRAIN_WAIT_Z: -4.8,
  L2_CAR_LEN: 4.2, L2_CAR_GAP: 0.15, L2_CARS: 3,
  L2_HALF_LEN: (4.2 * 3 + 0.15 * 2) / 2,

  // Camera
  CAM_TARGET: [2.4, -2.7, 2.2],
  CAM_THETA: 0.67, CAM_PHI: 0.57, CAM_RADIUS: 83,
};
