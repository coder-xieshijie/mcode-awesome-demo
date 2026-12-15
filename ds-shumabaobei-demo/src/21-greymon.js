/* ============================================================
   21 · Greymon / MetalGreymon silhouette rig (facing right)
   local space: origin between feet, y up = negative; height ~ 900 with horns
   All parts are filled with o.fill so the caller can render glow passes
   (coloured fill + shadowBlur) followed by the opaque black pass.
   ============================================================ */
function drawGreymonRig(ctx, o = {}) {
  const F = o.fill || '#050606';
  const jaw = o.jaw || 0;
  const tailGrow = o.tailGrow === undefined ? 1 : o.tailGrow;
  const wingGrow = o.wingGrow || 0;
  const armGrow = o.armGrow || 0;
  const chestGrow = o.chestGrow || 0;
  const metal = !!o.metal;

  function P(pts, smooth = true, tension = 1) {
    fillPts(ctx, pts, F, { stroke: null, smooth, tension });
  }

  /* --- wings (behind everything) --- */
  const wingPts = [[24, 16], [-28, -116], [-156, -250], [-322, -356], [-310, -264], [-378, -240], [-282, -198], [-320, -132], [-220, -130], [-190, -56], [-114, -86], [-44, 30]];
  if (wingGrow > 0.02) {
    ctx.save();
    ctx.translate(-100, -492); ctx.rotate(-0.30 + (1 - wingGrow) * 0.55); ctx.scale(wingGrow * 0.82, wingGrow * 0.82);
    P(wingPts);
    ctx.restore();
  }

  /* --- tail (behind torso) --- */
  const tl = 0.55 + 0.45 * tailGrow;
  const tBase = -70;
  const tailPts = [[-60, -392], [-170, -388], [-300, -404], [-432, -450], [-544, -518], [-606, -545], [-628, -512], [-560, -460], [-470, -392], [-364, -336], [-260, -288], [-168, -255], [-92, -248], [-58, -288], [-48, -350]]
    .map(p => [tBase + (p[0] - tBase) * tl, p[1]]);
  P(tailPts);
  P([[-258, -390], [-292, -446], [-326, -392]], false);
  P([[-368, -398], [-404, -456], [-438, -416]], false);
  P([[-470, -444], [-506, -496], [-536, -466]], false);
  if (metal) {
    P([[-600 * tl - 30, -540], [-668 * tl - 20, -590], [-636 * tl - 20, -498], [-590 * tl - 20, -486]], false);
  }

  /* --- far leg --- */
  ctx.save(); ctx.translate(-96, 0); ctx.scale(0.92, 0.95);
  P([[0, -330], [86, -346], [152, -262], [142, -176], [86, -136], [8, -154], [-38, -224]]);
  P([[38, -210], [140, -200], [156, -104], [122, -34], [42, -22], [-12, -68], [10, -136]]);
  P([[-30, -46], [26, -80], [108, -82], [176, -68], [226, -48], [238, -20], [210, 4], [150, 30], [60, 40], [-40, 36], [-64, 8]]);
  P([[176, -58], [282, -66], [230, -36]], false);
  P([[210, -34], [310, -26], [236, -4]], false);
  P([[190, -6], [284, 14], [214, 32]], false);
  ctx.restore();

  /* --- main wing --- */
  if (wingGrow > 0.02) {
    ctx.save();
    ctx.translate(-26, -484); ctx.rotate((1 - wingGrow) * 0.5); ctx.scale(wingGrow, wingGrow);
    P(wingPts);
    ctx.restore();
  }

  /* --- near leg --- */
  P([[0, -330], [86, -346], [152, -262], [142, -176], [86, -136], [8, -154], [-38, -224]]);
  P([[38, -210], [140, -200], [156, -104], [122, -34], [42, -22], [-12, -68], [10, -136]]);
  P([[-30, -46], [26, -80], [108, -82], [176, -68], [226, -48], [238, -20], [210, 4], [150, 30], [60, 40], [-40, 36], [-64, 8]]);
  P([[176, -58], [286, -68], [230, -36]], false);
  P([[210, -34], [314, -26], [236, -4]], false);
  P([[190, -6], [288, 14], [214, 32]], false);

  /* --- torso --- */
  P([[-112, -386], [-122, -450], [-88, -520], [-20, -558], [66, -566], [142, -548], [194, -492], [206, -420], [176, -340], [132, -268], [66, -220], [-20, -208], [-92, -236], [-136, -302]]);
  // back plates between neck and tail
  P([[-90, -508], [-156, -564], [-68, -548]], false);
  P([[-40, -556], [-94, -634], [-6, -586]], false);
  P([[26, -566], [-12, -648], [64, -576]], false);

  /* --- neck (joins torso and head) --- */
  P([[-30, -506], [8, -588], [64, -668], [130, -726], [238, -694], [290, -602], [298, -548], [242, -500], [160, -464], [70, -470]]);

  /* --- belly / chest front bulge --- */
  P([[120, -438], [196, -436], [210, -372], [176, -312], [110, -300], [134, -370]]);

  /* --- small Greymon arm --- */
  if (!metal && armGrow <= 0.02) {
    P([[136, -506], [200, -522], [260, -478], [298, -424], [294, -394], [260, -386], [218, -412], [172, -446], [128, -462]]);
    P([[286, -422], [346, -418], [300, -396]], false);
    P([[288, -404], [350, -380], [296, -378]], false);
  }

  /* --- chest pod (MetalGreymon) --- */
  if (chestGrow > 0.02) {
    ctx.save(); ctx.translate(250, -456); ctx.scale(chestGrow, chestGrow); ctx.translate(-250, 456);
    P([[132, -548], [298, -568], [396, -506], [404, -418], [336, -352], [202, -346], [112, -412]]);
    ctx.restore();
  }

  /* --- mechanical trident arm (MetalGreymon) --- */
  if (metal && armGrow > 0.02) {
    ctx.save();
    ctx.translate(152, -498); ctx.rotate(lerp(-0.55, 0, clamp(armGrow))); ctx.scale(lerp(0.2, 1, clamp(armGrow)), lerp(0.2, 1, clamp(armGrow)));
    // thick cable behind
    trace(ctx, [[-36, -18], [-108, 74], [-72, 190], [42, 250], [182, 246]], false, true);
    ctx.strokeStyle = F; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    // pauldron
    P([[-58, -42], [8, -82], [90, -64], [122, -6], [92, 58], [20, 62], [-42, 28]]);
    // upper arm
    P([[24, 20], [102, 4], [150, 82], [112, 168], [40, 136], [4, 74]]);
    // forearm gauntlet
    P([[92, 102], [244, 62], [340, 124], [348, 212], [266, 258], [152, 234], [84, 166]]);
    // three giant claws
    P([[266, 118], [406, 82], [532, 88], [584, 122], [516, 140], [422, 140], [320, 158]]);
    P([[298, 160], [434, 162], [552, 198], [616, 252], [574, 264], [470, 228], [334, 210]]);
    P([[292, 210], [386, 268], [448, 346], [468, 406], [416, 372], [336, 292], [272, 242]]);
    ctx.restore();
  }

  /* --- head: horns & helmet --- */
  P([[192, -744], [146, -794], [60, -876], [4, -906], [-20, -884], [-4, -850], [64, -774], [124, -724]]);
  P([[126, -690], [68, -734], [-26, -790], [-72, -806], [-82, -778], [-24, -724], [54, -676]]);
  P([[446, -694], [498, -718], [562, -816], [592, -826], [588, -792], [534, -694], [488, -658]]);
  P([[242, -804], [260, -860], [294, -808]], false);
  P([[318, -802], [348, -856], [378, -790]], false);
  P([[392, -772], [432, -814], [440, -754]], false);
  P([[152, -616], [84, -654], [54, -640], [96, -588], [160, -572]], false);
  // upper head + upper jaw
  P([[86, -586], [60, -660], [90, -740], [164, -796], [260, -818], [352, -800], [430, -758], [500, -708], [550, -656], [568, -616], [550, -584], [494, -578], [422, -592], [352, -602], [292, -598], [234, -568], [150, -542], [94, -548]]);
  // upper teeth
  P([[318, -600], [340, -600], [328, -552]], false);
  P([[356, -604], [380, -604], [368, -548]], false);
  P([[396, -606], [420, -606], [408, -550]], false);
  P([[438, -602], [462, -600], [450, -554]], false);
  P([[482, -594], [504, -592], [492, -556]], false);

  /* --- lower jaw (pivots open) --- */
  ctx.save();
  ctx.translate(250, -580); ctx.rotate(jaw * 0.36);
  P([[-38, 4], [8, 26], [108, 26], [204, 8], [262, -12], [286, 8], [262, 38], [198, 64], [108, 76], [26, 66], [-22, 44]]);
  P([[64, 24], [86, 22], [78, -16]], false);
  P([[116, 26], [138, 24], [130, -14]], false);
  P([[168, 20], [190, 16], [182, -18]], false);
  P([[214, 10], [234, 4], [226, -22]], false);
  if (metal) P([[238, 4], [270, -58], [264, 10]], false);
  ctx.restore();
}

/* glowing eye; call after silhouette passes */
function drawGreymonEye(ctx, o = {}) {
  const alpha = o.eyeAlpha === undefined ? 1 : o.eyeAlpha;
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= alpha;
  ctx.shadowColor = '#ff8a1f'; ctx.shadowBlur = 26;
  const x = 398, y = -660;
  trace(ctx, [[x - 34, y + 8], [x - 10, y - 12], [x + 26, y - 18], [x + 42, y - 2], [x + 14, y + 8], [x - 14, y + 14]], true, true);
  ctx.fillStyle = '#ffb347'; ctx.fill(); ctx.fill();
  trace(ctx, [[x - 14, y - 2], [x + 8, y - 9], [x + 28, y - 7], [x + 8, y + 2]], true, true);
  ctx.fillStyle = '#fff4cf'; ctx.fill();
  ctx.restore();
}

/* detail line-work drawn over the opaque silhouette (helmet seams, rivets, hatch, arm) */
function drawGreymonDetails(ctx, o = {}, color = '#ffcf7a', alpha = 0.6) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.metal) {
    // helmet plate seams
    strokePts(ctx, [[124, -742], [232, -776], [344, -768], [424, -732]], color, 5);
    strokePts(ctx, [[152, -782], [222, -802], [302, -792]], color, 4);
    strokePts(ctx, [[330, -704], [392, -736], [466, -724]], color, 4.5);
    for (const [rx, ry] of [[160, -746], [220, -766], [292, -762], [362, -744], [424, -716], [470, -692]]) ellipse(ctx, rx, ry, 5, 5, color);
    // cheek vent
    strokePts(ctx, [[128, -606], [184, -590], [232, -570]], color, 5);
    strokePts(ctx, [[142, -580], [192, -566]], color, 4);
    // neck plate lines
    strokePts(ctx, [[60, -548], [126, -560], [190, -530]], color, 4.5);
    // chest pod hatch
    if ((o.chestGrow || 0) > 0.05) {
      ctx.save(); ctx.translate(250, -456); ctx.scale(o.chestGrow, o.chestGrow); ctx.translate(-250, 456);
      ctx.beginPath(); ctx.ellipse(262, -462, 74, 44, -0.22, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(262, -462, 44, 25, -0.22, 0, TAU); ctx.stroke();
      strokePts(ctx, [[190, -462], [334, -462]], color, 4);
      for (const [dx, dy] of [[150, -526], [364, -506], [384, -430], [326, -378], [140, -420], [300, -550]]) ellipse(ctx, dx, dy, 5, 5, color);
      ctx.restore();
    }
    // arm plates & rivets (same local coordinates as the rig)
    if ((o.armGrow || 0) > 0.55) {
      ctx.save(); ctx.translate(152, -498); ctx.scale(o.armGrow, o.armGrow);
      for (const [rx, ry] of [[10, -42], [64, -44], [90, 0], [42, 36], [62, 82], [116, 102], [162, 124], [236, 102], [310, 140], [316, 206], [220, 214], [124, 182]]) ellipse(ctx, rx, ry, 5, 5, color);
      strokePts(ctx, [[104, 128], [236, 98], [314, 144]], color, 4.5);
      strokePts(ctx, [[108, 158], [222, 204], [310, 222]], color, 4.5);
      strokePts(ctx, [[330, 150], [430, 136], [500, 130]], color, 4);
      strokePts(ctx, [[340, 196], [440, 214], [520, 240]], color, 4);
      strokePts(ctx, [[320, 240], [378, 300], [420, 348]], color, 4);
      ctx.restore();
    }
  }
  ctx.restore();
}
