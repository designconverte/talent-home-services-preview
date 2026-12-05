/* Talent Home Services · stairs & finish carpentry page (uses svc-kit.js).
   The stair model, in a finish carpenter's order: the stringers, the saw-tooth carriage in pine (1) · treads and risers,
   one by one from the bottom: oak treads with a nosing, white risers (2) · the newels, the oak handrail and the balusters
   one by one, or the glass with the rail on the wall (3) · the trim: the skirt board along the stair, baseboard, the
   casing of the door and the window and, when asked, the wall panels, raked along the stair and square on the landing (4)
   · lights on (5). "from the company" lights with the stringers, "that started with trim." with the trim.
   What the visitor picks: Wood balusters · Iron balusters · Glass panel, and "Add panels on the wall". Illustration. */
(function () {
  'use strict';
  var K = window.TalentSvc;
  if (!K) return;
  var W = 16, D = 9.6, HW = 9.6;
  var XB = 13.2, R = 1.05, r = 0.62, N = 9, SW = 3.6, LW = 5.4, RH = 3.0;
  var XT = XB - (N - 1) * R, TOP = N * r;
  var WIN = [7.6, 10.4, 6.9, 9.0], DOOR = [6.2, 8.8, 6.8];
  var WALLA = '#E6DFD2', WALLB = '#D2C9B9', WHT = ['#FFFFFF', '#EFE9DE', '#DCD4C6'], OAK = ['#C99A5B', '#A87C42', '#8F6834'],
    PINE = ['#E9D6B2', '#CDB68C', '#B79F74'], IRON = '#191817', GOLD = '#D9AA4F';
  function zN(x) { return r * (1 + (XB - x) / R); }   // the line through the nosings

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, onB = d.onB, xy = d.xy;
    var gf = d.glowDef(svg), rail = st.rail || 'iron', panels = !!st.panels, glass = rail === 'glass';
    var G = d.layers(svg, ['shell', 'trimw', 'land', 'frame', 'body', 'balc', 'rail', 'light']);
    var bi = 0, si = 0, ti = 0;

    /* the room: oak floor, the stair wall (A) with its window, the side wall (B) with a door, the landing up top */
    var s = G.shell;
    poly(s, [[0, D, -0.4], [W, D, -0.4], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.4], [W, D, -0.4], [W, D, 0], [W, 0, 0]], '#121110');
    poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#B98A52');
    for (var fy = 0.55; fy < D; fy += 0.55) seg(s, [0, fy, 0.005], [W, fy, 0.005], { stroke: '#A57843', 'stroke-width': 0.45 });
    for (var fx = 1.7, row = 0; fx < W; fx += 2.3, row++) for (var fy2 = (row % 2) * 0.55; fy2 < D - 0.5; fy2 += 1.1) seg(s, [fx, fy2, 0.006], [fx, fy2 + 0.55, 0.006], { stroke: '#A57843', 'stroke-width': 0.4 });
    onB(s, 0, 0, D, 0, HW, WALLB); poly(s, [[-0.5, D, 0], [0, D, 0], [0, D, HW], [-0.5, D, HW]], '#8E877B'); poly(s, [[-0.5, 0, HW], [0, 0, HW], [0, D, HW], [-0.5, D, HW]], '#A39B8E');
    onA(s, 0, 0, W, 0, HW, WALLA); poly(s, [[W, -0.5, 0], [W, 0, 0], [W, 0, HW], [W, -0.5, HW]], '#9C9587'); poly(s, [[-0.5, -0.5, HW], [W, -0.5, HW], [W, 0, HW], [0, 0, HW]], '#B5AD9F');
    onA(s, 0.01, WIN[0], WIN[1], WIN[2], WIN[3], '#24313A'); seg(s, [(WIN[0] + WIN[1]) / 2, 0.02, WIN[2]], [(WIN[0] + WIN[1]) / 2, 0.02, WIN[3]], { stroke: '#F4F0E8', 'stroke-width': 1 });
    onB(s, 0.01, DOOR[0], DOOR[1], 0, DOOR[2], '#F7F3EA'); onB(s, 0.02, DOOR[0] + 0.25, DOOR[1] - 0.25, 0.25, DOOR[2] - 0.3, '#ECE6DA');
    onB(s, 0.03, DOOR[0] + 0.4, DOOR[1] - 0.4, 3.7, DOOR[2] - 0.5, '#E2DBCD'); onB(s, 0.03, DOOR[0] + 0.4, DOOR[1] - 0.4, 0.45, 3.3, '#E2DBCD');
    var kq = xy(0.04, DOOR[1] - 0.5, 3.3); el('circle', { cx: kq[0], cy: kq[1], r: 1.1, fill: '#7C6A4A' }, s);

    /* the landing: the floor up top, its edge (the top riser line) and the wall under it */
    var L = G.land;
    box(L, 0, 0, 0, XT, LW, TOP, [OAK[0], WHT[1], WHT[2]]);
    for (var ly = 0.55; ly < LW; ly += 0.55) seg(L, [0.05, ly, TOP + 0.004], [XT - 0.05, ly, TOP + 0.004], { stroke: '#A57843', 'stroke-width': 0.4 });
    box(L, XT - 0.12, 0, TOP - 0.12, 0.2, LW + 0.08, 0.14, OAK);   // the landing nosing

    /* 4 · the trim on the walls, painted behind the stair: skirt board, baseboard, casings, and the panels when asked */
    var T = G.trimw;
    function trim(fn) { var g = el('g', { class: 'st-t', style: '--i:' + (ti++) }, T); fn(g); return g; }
    trim(function (g) {   // skirt board along the stair wall, parallel to the nosings
      poly(g, [[XB + 0.35, 0.02, 0], [XB + 0.35, 0.02, 0.55], [XT, 0.02, TOP + 0.55], [XT, 0.02, TOP - r]], '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 });
    });
    trim(function (g) { onA(g, 0.02, XB + 0.35, W, 0, 0.55, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); onA(g, 0.02, 0, XT, TOP, TOP + 0.5, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); });
    trim(function (g) { onB(g, 0.02, LW, DOOR[0] - 0.2, 0, 0.55, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); onB(g, 0.02, DOOR[1] + 0.2, D, 0, 0.55, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); onB(g, 0.02, 0, LW, TOP, TOP + 0.5, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); });
    trim(function (g) {   // casings: the door and the window
      var c = { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.6, 'stroke-linejoin': 'miter' };
      el('path', { d: 'M' + d.pt(0.03, DOOR[0] - 0.12, 0) + 'L' + d.pt(0.03, DOOR[0] - 0.12, DOOR[2] + 0.12) + 'L' + d.pt(0.03, DOOR[1] + 0.12, DOOR[2] + 0.12) + 'L' + d.pt(0.03, DOOR[1] + 0.12, 0), fill: c.fill, stroke: c.stroke, 'stroke-width': c['stroke-width'] }, g);
      el('path', { d: 'M' + d.pt(WIN[0] - 0.12, 0.03, WIN[2] - 0.12) + 'L' + d.pt(WIN[0] - 0.12, 0.03, WIN[3] + 0.12) + 'L' + d.pt(WIN[1] + 0.12, 0.03, WIN[3] + 0.12) + 'L' + d.pt(WIN[1] + 0.12, 0.03, WIN[2] - 0.12) + 'Z', fill: c.fill, stroke: c.stroke, 'stroke-width': c['stroke-width'] }, g);
      box(g, WIN[0] - 0.3, 0, WIN[2] - 0.2, WIN[1] - WIN[0] + 0.6, 0.22, 0.12, WHT);   // the stool
    });
    if (panels) {
      var P = { fill: 'none', stroke: '#C9C0AF', 'stroke-width': 0.7 }, RAIL = 2.7;
      // raked panels between the skirt and a chair rail that runs with the stair
      trim(function (g) { seg(g, [XB + 0.35, 0.025, 0.55 + RAIL], [XT, 0.025, TOP + 0.55 + RAIL], { stroke: '#FFFFFF', 'stroke-width': 1.8 }); });
      var xs = [XB + 0.1, XB - 1.9, XB - 3.9, XB - 5.9, XT + 0.15];
      for (var i = 0; i < xs.length - 1; i++) (function (a, b) {
        trim(function (g) { poly(g, [[a - 0.25, 0.025, zN(a - 0.25) + 0.9], [a - 0.25, 0.025, zN(a - 0.25) + RAIL - 0.2], [b + 0.25, 0.025, zN(b + 0.25) + RAIL - 0.2], [b + 0.25, 0.025, zN(b + 0.25) + 0.9]], 'none', P); });
      })(xs[i], xs[i + 1]);
      // square panels: the lower wall past the stair, and the landing walls up top
      trim(function (g) { seg(g, [XB + 0.35, 0.025, 3.3], [W, 0.025, 3.3], { stroke: '#FFFFFF', 'stroke-width': 1.8 }); onA(g, 0.025, XB + 0.75, W - 0.4, 0.95, 3.0, 'none', P); });
      trim(function (g) { seg(g, [0, 0.025, TOP + 3.2], [XT, 0.025, TOP + 3.2], { stroke: '#FFFFFF', 'stroke-width': 1.8 }); onA(g, 0.025, 0.4, XT / 2 - 0.15, TOP + 0.9, TOP + 2.9, 'none', P); onA(g, 0.025, XT / 2 + 0.15, XT - 0.4, TOP + 0.9, TOP + 2.9, 'none', P); });
      trim(function (g) { seg(g, [0.025, 0, TOP + 3.2], [0.025, LW, TOP + 3.2], { stroke: '#FFFFFF', 'stroke-width': 1.8 }); onB(g, 0.025, 0.4, LW / 2 - 0.15, TOP + 0.9, TOP + 2.9, 'none', P); onB(g, 0.025, LW / 2 + 0.15, LW - 0.4, TOP + 0.9, TOP + 2.9, 'none', P); });
      trim(function (g) { seg(g, [0.025, LW, 3.3], [0.025, DOOR[0] - 0.25, 3.3], { stroke: '#FFFFFF', 'stroke-width': 1.8 }); onB(g, 0.025, LW + 0.25, DOOR[0] - 0.45, 0.95, 3.0, 'none', P); });
    }

    /* 1 · the stringers: three saw-tooth carriages in pine, wall side first */
    function stringer(y) {
      var p = [];
      for (var k = 0; k < N; k++) { p.push([XB - k * R, y, k * r]); p.push([XB - k * R, y, (k + 1) * r]); if (k < N - 1) p.push([XB - (k + 1) * R, y, (k + 1) * r]); }
      var dz = 1.35, xb = XB - dz * R / r;
      p.push([XT, y, TOP - r - dz + (N - 1) * 0]); p.push([xb, y, 0]);
      return p;
    }
    [0.3, SW / 2, SW - 0.3].forEach(function (y, k) {
      var g = el('g', { class: 'st-f', style: '--i:' + k }, G.frame);
      poly(g, stringer(y), PINE[1], { stroke: PINE[2], 'stroke-width': 0.6 });
      poly(g, stringer(y + 0.16), PINE[0], { stroke: PINE[2], 'stroke-width': 0.6 });
    });

    /* 2 · treads and risers, from the bottom: a white box per step, an oak tread with a nosing over it (back to front) */
    for (var k = N - 2; k >= 0; k--) {
      var g = el('g', { class: 'st-b', style: '--i:' + k }, G.body), x0 = XB - (k + 1) * R;
      box(g, x0, 0, 0, R, SW, (k + 1) * r - 0.1, WHT);
      box(g, x0, 0, (k + 1) * r - 0.1, R + 0.1, SW + 0.08, 0.12, OAK);
    }

    /* 3 · the rail: newels and an oak handrail with the balusters one by one, or glass with the rail on the wall */
    var RL = G.rail, BC = G.balc, yS = SW - 0.18, xBot = XB - 0.32;
    function newel(g, x, y, z0, h) { box(g, x - 0.24, y - 0.24, z0, 0.48, 0.48, h, rail === 'wood' ? WHT : WHT); box(g, x - 0.31, y - 0.31, z0 + h, 0.62, 0.62, 0.16, OAK); }
    function handrail(g, a, b) { seg(g, a, b, { stroke: OAK[2], 'stroke-width': 3 }); seg(g, [a[0], a[1], a[2] + 0.07], [b[0], b[1], b[2] + 0.07], { stroke: OAK[0], 'stroke-width': 1.3 }); }
    function baluster(g, x, y, z0, z1) {
      var b = el('g', { class: 'st-bal', style: '--i:' + (bi++) }, g);
      if (rail === 'wood') { seg(b, [x, y, z0], [x, y, z1], { stroke: '#D9D2C4', 'stroke-width': 1.9 }); seg(b, [x, y - 0.03, z0], [x, y - 0.03, z1], { stroke: '#FFFFFF', 'stroke-width': 1.1 }); }
      else { seg(b, [x, y, z0], [x, y, z1], { stroke: IRON, 'stroke-width': 0.9 }); if (bi % 2) { var q = xy(x, y, z0 + (z1 - z0) * 0.45); el('ellipse', { cx: q[0], cy: q[1], rx: 0.95, ry: 1.5, fill: 'none', stroke: IRON, 'stroke-width': 0.8 }, b); } }
    }
    function glassRun(g, pts) {   // a glass panel between two pairs of points (bottom a→b, top raised RH-0.3), clamps at the foot
      var b = el('g', { class: 'st-bal', style: '--i:' + (bi++) }, g);
      poly(b, pts, 'rgba(190, 222, 230, .26)', { stroke: 'rgba(230, 246, 250, .8)', 'stroke-width': 0.7 });
      seg(b, pts[3], pts[2], { stroke: 'rgba(255,255,255,.9)', 'stroke-width': 0.9 });
    }

    // the balcony rail along the landing edges (behind the stair): x = XT side, then the front edge y = LW
    var yE = LW - 0.2, xE = XT - 0.2, zT = TOP + RH;
    var bl = el('g', { class: 'st-n' }, BC);
    if (!glass) {
      newel(bl, 0.35, yE, TOP, RH + 0.35); newel(bl, xE, yE, TOP, RH + 0.35); newel(bl, xE, yS, TOP, RH + 0.35);
      handrail(bl, [0.35, yE, zT], [xE, yE, zT]); handrail(bl, [xE, SW - 0.1, zT], [xE, yE, zT]);
      for (var by = SW + 0.25; by < yE - 0.2; by += 0.42) baluster(BC, xE, by, TOP, zT - 0.05);
      for (var bx = 0.75; bx < xE - 0.2; bx += 0.42) baluster(BC, bx, yE, TOP, zT - 0.05);
    } else {
      glassRun(BC, [[xE, SW, TOP + 0.15], [xE, yE, TOP + 0.15], [xE, yE, zT - 0.15], [xE, SW, zT - 0.15]]);
      glassRun(BC, [[0.2, yE, TOP + 0.15], [xE, yE, TOP + 0.15], [xE, yE, zT - 0.15], [0.2, yE, zT - 0.15]]);
    }
    // the stair rail along the open side
    var sr = el('g', { class: 'st-n' }, RL);
    if (!glass) {
      newel(sr, xBot, yS, r, RH + 0.75);
      handrail(sr, [xBot, yS, zN(xBot) + RH + 0.1], [XT - 0.2, yS, TOP + RH]);
      for (var t = 0; t < N - 1; t++) [0.3, 0.75].forEach(function (f) { var x = XB - t * R - f * R; if (x > xBot - 0.2) return; baluster(RL, x, yS, (t + 1) * r + 0.02, zN(x) + RH - 0.02); });
    } else {
      for (var t2 = 0; t2 < N - 1; t2 += 2) {
        var xa = XB - t2 * R - 0.1, xb2 = Math.max(XT, XB - (t2 + 2) * R + 0.05);
        glassRun(RL, [[xa, yS, (t2 + 1) * r + 0.1], [xb2, yS, (t2 + 2) * r + 0.1], [xb2, yS, zN(xb2) + RH - 0.25], [xa, yS, zN(xa) + RH - 0.25]]);
      }
      // the handrail goes on the wall, on brackets
      var wr = el('g', { class: 'st-n' }, G.trimw);
      handrail(wr, [XB + 0.2, 0.28, zN(XB + 0.2) + RH - 0.2], [XT - 0.6, 0.28, TOP + RH - 0.2]);
      for (var hx = XB - 0.6; hx > XT; hx -= 2.6) seg(wr, [hx, 0.03, zN(hx) + RH - 0.45], [hx, 0.28, zN(hx) + RH - 0.25], { stroke: '#8E9193', 'stroke-width': 1 });
    }

    /* 5 · lights on: the window, a sconce on the landing wall, the light on the treads */
    var Lg = G.light;
    onA(Lg, 0.03, WIN[0], WIN[1], WIN[2], WIN[3], 'rgba(255, 214, 132, .34)');
    box(Lg, 2.25, 0.02, TOP + 4.3, 0.3, 0.25, 0.5, ['#2A2928', '#1F1E1C', '#1A1918']); var sq = xy(2.4, 0.3, TOP + 4.95); el('circle', { cx: sq[0], cy: sq[1], r: 1.5, fill: '#FFEBBB' }, Lg);
    d.glow(Lg, gf, 2.4, 0.4, TOP + 4.7, 24, 18);
    d.glow(Lg, gf, (WIN[0] + WIN[1]) / 2, 0.6, WIN[2] + 0.6, 34, 22);
    d.glow(Lg, gf, XB - 4 * R, SW / 2, zN(XB - 4 * R), 44, 20);
    d.glow(Lg, gf, XB + 1.4, 5.6, 0.05, 40, 16);
  }

  var api = K.page({
    service: 'doors-and-small-repairs',
    viewBox: '-89 -109 233 242',
    stages: [650, 1700, 2900, 3950, 4900],
    build: build,
    wordAt: function (n) { return n >= 4 ? 3 : n >= 1 ? 1 : 0; },
    replayFrom: function (prev, m) { return prev && prev.rail !== m.rail ? 2 : 3; }
  });
  void api;
})();
