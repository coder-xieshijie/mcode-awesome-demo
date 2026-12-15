/* ============================================================
   30 · scene dispatch (18.0 s, six 3-second movements)
   ============================================================ */
function drawScene(ctx, t) {
  if (t < 3.0) drawAwaken(ctx, t);
  else if (t < 6.0) drawEvolutionSpace(ctx, t);
  else if (t < 9.0) drawGreymonSilhouette(ctx, t);
  else if (t < 12.0) drawMetalGreymonScene(ctx, t);
  else if (t < 15.0) drawGoldenPillars(ctx, t);
  else drawWarGreymonLanding(ctx, t);
}
