// Every pixelfx effect the game uses, and how to export it.
// key: the name under assets/fx/. id: pixelfx effect id. opts: effect options. fps/t0/t1: frame rate and time window.
// center: put the pivot at the middle of the cropped frame (for projectiles).
// Anything not listed here is drawn by tools/art/*.mjs or by the game itself.

const ICE = ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"];
const ARCANE = ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"];
const VOLT = ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"];
const SHADOW = ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"];

// loops are sampled at 20 fps: pixel animation reads fine at that rate and it halves the texture memory
const L = { fps: 20 };

export const MANIFEST = [
  // ── enemies (critters, loops) ─────────────────────────────────────────────
  { key: "e_slime", id: "critters/slime", ...L },
  { key: "e_slime_fire", id: "critters/slime", ...L, opts: { palette: ["#1a0608", "#4a0f10", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a"], hop: 20 } },
  { key: "e_slime_ice", id: "critters/slime", ...L, opts: { palette: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff"], hop: 16 } },
  { key: "e_slime_shadow", id: "critters/slime", ...L, opts: { palette: ["#050308", "#150c26", "#2a1150", "#461a84", "#6f2cc0", "#9d5cec", "#cfa6ff"], hop: 22 } },
  { key: "e_slime_gold", id: "critters/slime", ...L, opts: { palette: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4"], hop: 30 } },
  { key: "e_snake", id: "critters/snake", ...L },
  { key: "e_frog", id: "critters/frog", ...L },
  { key: "e_ghost", id: "critters/ghost", ...L },
  { key: "e_ghost_blood", id: "critters/ghost", ...L, opts: { palette: ["#1a0408", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff7a70", "#ffc8c0"] } },
  { key: "e_bat", id: "critters/bat", ...L },
  { key: "e_butterfly", id: "critters/butterfly", ...L },
  { key: "e_bird", id: "critters/bird", ...L },
  { key: "e_skull", id: "critters/flying-skull", ...L },
  { key: "e_skull_ice", id: "critters/flying-skull", ...L, opts: { palette: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff", "#ffffff"] } },
  { key: "e_eyeball", id: "critters/eyeball", ...L },
  { key: "e_jelly", id: "critters/jellyfish", ...L },
  { key: "e_wisp", id: "critters/wisp", ...L },

  // ── status overlays (loops, drawn on an enemy) ────────────────────────────
  { key: "st_burning", id: "status/burning", ...L },
  { key: "st_slowed", id: "status/slowed", ...L },
  { key: "st_frozen", id: "status/frozen", ...L },
  { key: "st_stunned", id: "status/stunned", ...L },
  { key: "st_cursed", id: "status/cursed", ...L },
  { key: "st_haste", id: "status/haste", ...L },
  { key: "st_rage", id: "status/rage", ...L },
  { key: "st_shocked", id: "lightning/electrified", ...L },

  // ── hits ──────────────────────────────────────────────────────────────────
  { key: "hit_spark", id: "impacts/hit-spark" },
  { key: "hit_spark_ice", id: "impacts/hit-spark", opts: { palette: ICE } },
  { key: "hit_spark_arcane", id: "impacts/hit-spark", opts: { palette: ARCANE } },
  { key: "hit_spark_volt", id: "impacts/hit-spark", opts: { palette: VOLT } },
  { key: "hit_spark_shadow", id: "impacts/hit-spark", opts: { palette: SHADOW } },
  { key: "hit_zap", id: "lightning/zap-hit" },
  { key: "hit_blunt", id: "impacts/blunt-hit" },
  { key: "hit_crit", id: "impacts/crit-hit" },
  { key: "hit_bullet", id: "impacts/bullet-impact", fps: 24 },
  { key: "hit_shield", id: "impacts/shield-block", fps: 24 },

  // ── projectiles ───────────────────────────────────────────────────────────
  { key: "p_arrow", id: "projectiles/arrow", ...L, center: true },
  { key: "p_fireball", id: "fire/fireball", ...L, center: true, opts: { radius: 4 } },

  // ── explosions ────────────────────────────────────────────────────────────
  { key: "ex_small", id: "explosions/small-explosion", t1: 3.0, fps: 24 },
  { key: "ex_small_s", id: "explosions/small-explosion", opts: { size: 0.6 }, t1: 2.2, fps: 24 },
  { key: "ex_plasma", id: "explosions/plasma-explosion", fps: 24 },
  { key: "ex_implosion", id: "explosions/implosion", fps: 24 },
  { key: "ex_dark", id: "shadow/dark-explosion", t1: 3.0, fps: 24 },

  // ── fire ──────────────────────────────────────────────────────────────────
  { key: "fire_camp_l", id: "fire/campfire", ...L, opts: { height: 26, light: 0.45 } },
  { key: "fire_camp_m", id: "fire/campfire", ...L, opts: { height: 17, light: 0.45 } },
  { key: "fire_camp_s", id: "fire/campfire", ...L, opts: { height: 9, light: 0.45 } },
  { key: "fire_torch", id: "fire/torch", ...L, opts: { light: 0.5 } },
  { key: "fire_brazier", id: "fire/brazier", ...L, opts: { light: 0.5 } },
  { key: "fire_ring", id: "fire/fire-ring", opts: { reach: 34 }, t1: 3.0, fps: 24 },
  { key: "fire_pillar", id: "fire/flame-pillar", opts: { height: 90 }, t1: 3.4, fps: 24 },
  { key: "fire_meteor", id: "fire/meteor", t1: 3.6, fps: 24 },

  // ── ice ───────────────────────────────────────────────────────────────────
  { key: "ice_nova_s", id: "ice/frost-nova", opts: { reach: 50 }, t1: 2.6, fps: 24 },
  { key: "ice_nova_m", id: "ice/frost-nova", opts: { reach: 58 }, t1: 2.6, fps: 24 },
  { key: "ice_nova_l", id: "ice/frost-nova", opts: { reach: 72 }, t1: 2.8, fps: 24 },
  { key: "ice_snow", id: "ice/snowflake-burst", t1: 2.4, fps: 24 },
  { key: "ice_shatter", id: "ice/ice-shatter", t1: 2.2, fps: 24 },
  { key: "ice_spikes", id: "ice/ice-spikes", opts: { reach: 40, height: 30 }, t1: 2.4, fps: 24 },
  { key: "ice_crystal", id: "ice/ice-crystal", ...L, opts: { height: 26 } },
  { key: "ice_blizzard", id: "ice/blizzard-vortex", ...L, opts: { height: 56 } },

  // ── lightning ─────────────────────────────────────────────────────────────
  { key: "ln_strike", id: "lightning/lightning-strike", t1: 2.2, fps: 24 },
  { key: "ln_ball", id: "lightning/ball-lightning", ...L },
  { key: "ln_thunder", id: "lightning/thunderclap", opts: { reach: 62 }, fps: 24 },
  { key: "ln_spark", id: "lightning/spark-arc", ...L },

  // ── arcane ────────────────────────────────────────────────────────────────
  { key: "arc_portal", id: "arcane/portal", ...L, opts: { palette: ["#0a0614", "#1c0f36", "#3a1a6a", "#5e2a9e", "#8a44d0", "#b878f0", "#e0c0ff", "#ffffff"], light: 0.55 } },
  { key: "arc_rune", id: "arcane/rune-circle", ...L },
  { key: "arc_burst", id: "arcane/mana-burst", fps: 24 },
  { key: "arc_circle", id: "arcane/magic-circle-cast", t1: 3.2, fps: 24 },

  // ── holy ──────────────────────────────────────────────────────────────────
  { key: "holy_halo", id: "holy/halo", ...L },
  { key: "holy_blessing", id: "holy/blessing", ...L },
  { key: "holy_heal", id: "holy/heal", fps: 24 },
  { key: "holy_sunburst", id: "holy/sunburst", ...L },
  { key: "holy_shield", id: "holy/divine-shield", ...L, opts: { radius: 18 } },

  // ── shadow ────────────────────────────────────────────────────────────────
  { key: "sh_hex", id: "shadow/hex-sigil", t1: 3.2, fps: 24 },
  { key: "sh_curse", id: "shadow/curse", t1: 2.6, fps: 24 },
  { key: "sh_hands", id: "shadow/grasping-hands", t1: 2.6, fps: 24 },
  { key: "sh_flames", id: "shadow/shadow-flames", ...L },

  // ── nature ────────────────────────────────────────────────────────────────
  { key: "nat_bloom", id: "nature/healing-bloom", t1: 2.6, fps: 24 },

  // ── spawn & death ─────────────────────────────────────────────────────────
  { key: "d_poof", id: "spawn/poof", fps: 24 },
  { key: "d_disintegrate", id: "spawn/disintegrate", t1: 2.4, fps: 24 },
  { key: "d_dissolve", id: "spawn/dissolve-burn", t1: 2.6, fps: 24 },
  { key: "d_shatter", id: "spawn/shatter-death", t1: 2.4, fps: 24 },
  { key: "d_soul", id: "spawn/soul-rise", t1: 2.4, fps: 24 },
  { key: "d_spawn_portal", id: "spawn/spawn-portal", opts: { width: 22 }, t1: 3.0, fps: 24 },
  { key: "d_summon", id: "spawn/summon-rise", t1: 3.6, fps: 24 },
  { key: "d_coin", id: "spawn/coin-drop", opts: { coins: 4 }, t1: 2.0, fps: 24 },

  // ── pickups ───────────────────────────────────────────────────────────────
  { key: "pk_coin", id: "pickups/coin-spin", ...L },
  { key: "pk_gem", id: "pickups/gem-spin", ...L },
  { key: "pk_heart", id: "pickups/heart-pickup", ...L },
  { key: "pk_chest", id: "pickups/chest-open", t1: 3.6, fps: 24 },
  { key: "pk_star", id: "pickups/power-star", ...L },
  { key: "pk_shard", id: "pickups/crystal-shard", ...L },
  { key: "pk_potion", id: "pickups/potion", ...L },
  { key: "pk_collect", id: "pickups/collect-burst", fps: 24 },

  // ── ui ────────────────────────────────────────────────────────────────────
  { key: "ui_levelup", id: "ui/level-up", t1: 2.4, fps: 24 },
  { key: "ui_heartlost", id: "ui/heart-lost", fps: 24 },
  { key: "ui_exclaim", id: "ui/exclamation", fps: 24 },
  { key: "ui_confetti", id: "ui/confetti", t1: 3.0, fps: 24 },

  // ── sci-fi ────────────────────────────────────────────────────────────────
  { key: "sf_emp", id: "scifi/emp-blast", opts: { radius: 40 }, t1: 2.4, fps: 24 },
];
