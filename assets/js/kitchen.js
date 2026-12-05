/* Talent Home Services · kitchen remodeling page (uses svc-kit.js).
   The kitchen model, built in the order of the work: the open studs (1), drywall sheet by sheet (2), floor, cabinets,
   counters and backsplash in the layout the visitor picked (3), the cabinet trim: crown and light rail (4),
   lights on (5). The same layout is drawn as a pencil plan further down the page ("Plan the layout with you").
   Layouts: L-shape · U-shape · Galley, plus an island (not with a galley: there is no floor for it). Illustration. */
(function () {
  'use strict';
  var K = window.TalentSvc;
  if (!K) return;
  var $ = K.$, $$ = K.$$;
  var W = 16, D = 11, H = 7, T = 0.7, OC = 4 / 3;
  var WIN = [5.6, 8.4], SILL = 3.7, HEAD = 6.0;
  var BASE = 2.55, CTR = 0.2, UP0 = 4.25, UP1 = 6.45, CROWN = 0.38;

  /* the layout as data: both drawings read it (iso model and plan) */
  function plan(st) {
    var lay = st.layout || 'L', island = !!st.island && lay !== 'galley';
    var P = { lay: lay, island: island, runs: [], tall: null, sink: null, range: null, part: null };
    if (lay === 'galley') {
      P.tall = { x: 0.45, y: 0.45, w: 2.1, d: 2.1 };
      P.runs.push({ wall: 'A', x0: 2.55, x1: 14.6, upper: true });
      P.runs.push({ wall: 'G', x0: 1.6, x1: 13.4 });   // the second galley run, against a partition cut low
      P.part = { y: 10.3, x0: 0.45, x1: 15 };
      P.sink = { wall: 'A', at: 7 }; P.range = { wall: 'A', at: 11.6 };
    } else {
      P.runs.push({ wall: 'A', x0: 0.45, x1: lay === 'U' ? 14.6 : 12.4, upper: true });
      P.runs.push({ wall: 'B', y0: 2.55, y1: 8.2, upper: true });
      P.tall = { x: 0.45, y: 8.3, w: 2.1, d: 2.2 };
      if (lay === 'U') P.runs.push({ wall: 'P', y0: 2.55, y1: 8.2, x0: 12.5 });  // peninsula, base only
      P.sink = { wall: 'A', at: 7 }; P.range = { wall: 'B', at: 5.4 };
    }
    if (island) P.isl = lay === 'U' ? { x: 4.6, y: 5.2, w: 5.2, d: 2.2 } : { x: 5.2, y: 5.2, w: 5.6, d: 2.2 };
    return P;
  }

  var WHT = ['#FFFFFF', '#E9E3D7', '#D7CFC0'], STONE = ['#FBF7EE', '#DDD5C6', '#C9C0AE'], NAVY = ['#3A4A66', '#26324A', '#1C2638'],
    STEEL = ['#C3C5C6', '#9A9D9F', '#808385'], BLK = ['#353330', '#22211F', '#191817'], GOLD = '#D9AA4F', TRIM = ['#FFFFFF', '#F1ECE2', '#E2DACB'];

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, onB = d.onB, xy = d.xy, studsAlong = d.studsAlong;
    var P = plan(st), gf = d.glowDef(svg);
    var G = d.layers(svg, ['shell', 'frame', 'sheet', 'floor', 'cab', 'trim', 'light']);
    var li = 0, si = 0, ci = 0;
    function stud(a, b) { return seg(G.frame, a, b, { class: 'bm-ln', pathLength: 1, style: '--i:' + (li++) }); }
    function item() { return el('g', { class: 'k-it', style: '--i:' + (ci++) }, G.cab); }

    /* shell: the subfloor and the two outside walls opened down to the sheathing */
    var s = G.shell;
    poly(s, [[0, D, -0.5], [W, D, -0.5], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.5], [W, D, -0.5], [W, D, 0], [W, 0, 0]], '#121110');
    poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#2D2B28');
    for (var py = 1.2; py < D; py += 1.2) seg(s, [0, py, 0.01], [W, py, 0.01], { stroke: '#34322E', 'stroke-width': 0.5 });
    onB(s, 0, 0, D, 0, H, '#3A3833'); poly(s, [[-T, D, 0], [0, D, 0], [0, D, H], [-T, D, H]], '#2A2927'); poly(s, [[-T, 0, H], [0, 0, H], [0, D, H], [-T, D, H]], '#4A4844');
    onA(s, 0, 0, W, 0, H, '#423F3A'); poly(s, [[W, -T, 0], [W, 0, 0], [W, 0, H], [W, -T, H]], '#2A2927'); poly(s, [[-T, -T, H], [W, -T, H], [W, 0, H], [0, 0, H]], '#4F4D48');
    onA(s, 0.01, WIN[0], WIN[1], SILL, HEAD, '#151617');

    /* 1 · the open studs at 16 in. on center, the window framed with a header and a sill */
    var sa = studsAlong(W, 0.42, OC), sb = studsAlong(D, 0.42, OC);
    stud([0.35, 0.35, 0.12], [W, 0.35, 0.12]); stud([0.35, 0.35, H - 0.12], [W, 0.35, H - 0.12]);
    sa.forEach(function (v) { var inW = v > WIN[0] && v < WIN[1]; stud([v, 0.35, 0.12], [v, 0.35, inW ? SILL : H - 0.12]); if (inW) stud([v, 0.35, HEAD], [v, 0.35, H - 0.12]); });
    [WIN[0], WIN[1]].forEach(function (v) { stud([v, 0.35, 0.12], [v, 0.35, H - 0.12]); });
    stud([WIN[0], 0.35, SILL], [WIN[1], 0.35, SILL]); stud([WIN[0], 0.35, HEAD], [WIN[1], 0.35, HEAD]); stud([WIN[0], 0.35, HEAD + 0.25], [WIN[1], 0.35, HEAD + 0.25]);
    stud([0.35, 0.35, 0.12], [0.35, D, 0.12]); stud([0.35, 0.35, H - 0.12], [0.35, D, H - 0.12]);
    sb.forEach(function (v) { stud([0.35, v, 0.12], [0.35, v, H - 0.12]); });
    if (P.part) { stud([P.part.x0, P.part.y, 0.12], [P.part.x1, P.part.y, 0.12]); stud([P.part.x0, P.part.y, 1.0], [P.part.x1, P.part.y, 1.0]); studsAlong(P.part.x1, P.part.x0 + 0.1, OC).forEach(function (v) { stud([v, P.part.y, 0.12], [v, P.part.y, 1.0]); }); }

    /* 2 · drywall, 4 ft sheets */
    [[0.45, 4], [4, 8], [8, 12], [12, W]].forEach(function (r) { onA(G.sheet, 0.45, r[0], r[1], 0, H, '#F1EBDE', { class: 'bm-sh', style: '--i:' + (si++), stroke: '#E1D8C7', 'stroke-width': 0.5 }); });
    [[0.45, 4], [4, 8], [8, D]].forEach(function (r) { onB(G.sheet, 0.45, r[0], r[1], 0, H, '#DDD4C3', { class: 'bm-sh', style: '--i:' + (si++), stroke: '#CEC4B2', 'stroke-width': 0.5 }); });
    /* 3 · floor, window casing, backsplash */
    var fl = G.floor;
    poly(fl, [[0.45, 0.45, 0.02], [W, 0.45, 0.02], [W, D, 0.02], [0.45, D, 0.02]], '#C39A62', { class: 'bm-fl' });
    var pl = el('g', { class: 'bm-fl' }, fl), x, y, i;
    for (y = 0.45 + 0.62, i = 0; y < D; y += 0.62, i++) { seg(pl, [0.45, y, 0.02], [W, y, 0.02], { stroke: '#A67F49', 'stroke-width': 0.45, fill: 'none' }); for (x = 1.6 + (i % 3) * 1.9; x < W; x += 5.6) seg(pl, [x, y - 0.62, 0.02], [x, y, 0.02], { stroke: '#A67F49', 'stroke-width': 0.45 }); }
    var bs = el('g', { class: 'bm-fl' }, fl);
    function splashA(x0, x1) { onA(bs, 0.47, x0, x1, BASE + CTR, UP0, '#EDE8DE'); for (var z = BASE + CTR + 0.28; z < UP0; z += 0.28) seg(bs, [x0, 0.48, z], [x1, 0.48, z], { stroke: '#D6CFC1', 'stroke-width': 0.35 }); }
    function splashB(y0, y1) { onB(bs, 0.47, y0, y1, BASE + CTR, UP0, '#E3DDD1'); for (var z = BASE + CTR + 0.28; z < UP0; z += 0.28) seg(bs, [0.48, y0, z], [0.48, y1, z], { stroke: '#CFC7B8', 'stroke-width': 0.35 }); }
    P.runs.forEach(function (r) { if (r.wall === 'A') splashA(r.x0, r.x1); if (r.wall === 'B') splashB(r.y0, r.y1); });
    if (P.tall && P.lay !== 'galley') splashA(0.45, 2.55);
    var wc = el('g', { class: 'bm-fl' }, fl);
    onA(wc, 0.47, WIN[0] - 0.2, WIN[1] + 0.2, SILL - 0.08, HEAD + 0.2, '#FFFDF8'); onA(wc, 0.48, WIN[0] + 0.06, WIN[1] - 0.06, SILL + 0.06, HEAD - 0.06, '#20262A');
    seg(wc, [(WIN[0] + WIN[1]) / 2, 0.49, SILL + 0.06], [(WIN[0] + WIN[1]) / 2, 0.49, HEAD - 0.06], { stroke: '#FFFDF8', 'stroke-width': 1.1 });

    /* cabinets: base runs with door seams and hardware, counters, uppers; the island in navy */
    function doorsA(g, y, x0, x1, z0, z1, n, pulls) { var w = (x1 - x0) / n; for (var k = 1; k < n; k++) seg(g, [x0 + w * k, y, z0 + 0.1], [x0 + w * k, y, z1 - 0.08], { stroke: '#CFC6B5', 'stroke-width': 0.5 }); if (pulls) for (k = 0; k < n; k++) seg(g, [x0 + w * k + w * 0.38, y, z1 - 0.35], [x0 + w * k + w * 0.62, y, z1 - 0.35], { stroke: GOLD, 'stroke-width': 0.9 }); }
    function doorsB(g, x, y0, y1, z0, z1, n, pulls) { var w = (y1 - y0) / n; for (var k = 1; k < n; k++) seg(g, [x, y0 + w * k, z0 + 0.1], [x, y0 + w * k, z1 - 0.08], { stroke: '#C2B9A8', 'stroke-width': 0.5 }); if (pulls) for (k = 0; k < n; k++) seg(g, [x, y0 + w * k + w * 0.38, z1 - 0.35], [x, y0 + w * k + w * 0.62, z1 - 0.35], { stroke: GOLD, 'stroke-width': 0.9 }); }
    function sinkTop(g, cx, cy, alongX) { var a = alongX ? [cx - 0.75, cy - 0.45, cx + 0.75, cy + 0.45] : [cx - 0.45, cy - 0.75, cx + 0.45, cy + 0.75]; poly(g, [[a[0], a[1], BASE + CTR + 0.01], [a[2], a[1], BASE + CTR + 0.01], [a[2], a[3], BASE + CTR + 0.01], [a[0], a[3], BASE + CTR + 0.01]], '#A9ABAB'); }
    function faucetA(g, x) { seg(g, [x, 0.75, BASE + CTR], [x, 0.75, BASE + CTR + 0.85], { stroke: GOLD, 'stroke-width': 1.1 }); seg(g, [x, 0.75, BASE + CTR + 0.85], [x, 1.25, BASE + CTR + 0.85], { stroke: GOLD, 'stroke-width': 1.1 }); }
    function rangeTop(g, cx, cy, alongX) { var r = [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]]; r.forEach(function (o) { var p = alongX ? [cx + o[0], cy + o[1]] : [cx + o[1], cy + o[0]]; var q = xy(p[0], p[1], BASE + CTR + 0.02); el('ellipse', { cx: q[0], cy: q[1], rx: 2.6, ry: 1.5, fill: 'none', stroke: '#3D3B38', 'stroke-width': 0.8 }, g); }); }
    var g;
    // the tall unit (fridge) first: it sits at the back
    if (P.tall) { g = item(); box(g, P.tall.x, P.tall.y, 0, P.tall.w, P.tall.d, UP1, STEEL); if (P.lay === 'galley') seg(g, [P.tall.x + P.tall.w - 0.05, P.tall.y + P.tall.d, 1.6], [P.tall.x + P.tall.w - 0.05, P.tall.y + P.tall.d, 4.4], { stroke: '#5E6163', 'stroke-width': 0.9 }); else seg(g, [P.tall.x + P.tall.w, P.tall.y + 0.25, 1.6], [P.tall.x + P.tall.w, P.tall.y + 0.25, 4.4], { stroke: '#5E6163', 'stroke-width': 0.9 }); }
    P.runs.forEach(function (r) {
      if (r.wall === 'B') {
        g = item(); box(g, 0.45, r.y0, 0, 2.1, r.y1 - r.y0, BASE, WHT); doorsB(g, 2.55, r.y0, r.y1, 0.35, BASE, 4, true); onB(g, 2.56, r.y0 + 0.05, r.y1 - 0.05, 0, 0.3, '#2A2825');
        box(g, 0.45, r.y0 - 0.05, BASE, 2.3, r.y1 - r.y0 + 0.1, CTR, STONE);
        rangeTop(g, 1.5, P.range.at, false);
        g = item(); box(g, 0.45, r.y0, UP0, 1.15, P.range.at - 1.0 - r.y0, UP1 - UP0, WHT); doorsB(g, 1.6, r.y0, P.range.at - 1.0, UP0, UP1, 2, false);
        box(g, 0.45, P.range.at + 1.0, UP0, 1.15, r.y1 - P.range.at - 1.0, UP1 - UP0, WHT); doorsB(g, 1.6, P.range.at + 1.0, r.y1, UP0, UP1, 2, false);
        // the hood over the range
        poly(g, [[0.45, P.range.at - 0.9, UP0 + 0.4], [1.9, P.range.at - 0.9, UP0 + 0.4], [1.9, P.range.at + 0.9, UP0 + 0.4], [0.45, P.range.at + 0.9, UP0 + 0.4]], '#9A9D9F');
        box(g, 0.45, P.range.at - 0.35, UP0 + 0.4, 0.7, 0.7, UP1 - UP0 - 0.4, STEEL);
      }
      if (r.wall === 'A') {
        var wx0 = WIN[0] - 0.25, wx1 = WIN[1] + 0.25;
        g = item(); box(g, r.x0, 0.45, 0, r.x1 - r.x0, 2.1, BASE, WHT); doorsA(g, 2.55, r.x0, r.x1, 0.35, BASE, Math.round((r.x1 - r.x0) / 1.5), true); onA(g, 2.56, Math.max(r.x0, P.lay === 'galley' ? r.x0 : 2.55) + 0.05, r.x1 - (P.lay === 'U' ? 2.1 : 0.05), 0, 0.3, '#2A2825');
        box(g, r.x0 - 0.05, 0.45, BASE, r.x1 - r.x0 + 0.1, 2.3, CTR, STONE);
        sinkTop(g, P.sink.at, 1.5, true); faucetA(g, P.sink.at);
        if (P.range.wall === 'A') rangeTop(g, P.range.at, 1.5, true);
        g = item();
        var segs = [[r.x0, wx0], [wx1, r.x1]];
        if (P.range.wall === 'A') segs = [[r.x0, wx0], [wx1, P.range.at - 1.0], [P.range.at + 1.0, r.x1]];
        segs.forEach(function (q) { if (q[1] - q[0] < 0.6) return; box(g, q[0], 0.45, UP0, q[1] - q[0], 1.15, UP1 - UP0, WHT); doorsA(g, 1.6, q[0], q[1], UP0, UP1, Math.max(1, Math.round((q[1] - q[0]) / 1.4)), false); });
        if (P.range.wall === 'A') { poly(g, [[P.range.at - 0.9, 0.45, UP0 + 0.4], [P.range.at + 0.9, 0.45, UP0 + 0.4], [P.range.at + 0.9, 1.9, UP0 + 0.4], [P.range.at - 0.9, 1.9, UP0 + 0.4]], '#9A9D9F'); box(g, P.range.at - 0.35, 0.45, UP0 + 0.4, 0.7, 0.7, UP1 - UP0 - 0.4, STEEL); }
      }
      if (r.wall === 'P') { g = item(); box(g, r.x0, r.y0, 0, 2.1, r.y1 - r.y0, BASE, WHT); doorsB(g, r.x0 + 2.1, r.y0, r.y1, 0.35, BASE, 4, true); onB(g, r.x0 + 2.11, r.y0 + 0.05, r.y1 - 0.05, 0, 0.3, '#2A2825'); box(g, r.x0 - 0.05, r.y0 - 0.05, BASE, 2.4, r.y1 - r.y0 + 0.1, CTR, STONE); }
      if (r.wall === 'G') { g = item(); box(g, r.x0, P.part.y - 2.25, 0, r.x1 - r.x0, 2.1, BASE, WHT); box(g, r.x0 - 0.05, P.part.y - 2.4, BASE, r.x1 - r.x0 + 0.1, 2.25, CTR, STONE);
        var pw = item(); onA(pw, P.part.y + 0.15, P.part.x0, P.part.x1, 0, 1.0, '#ECE5D7'); poly(pw, [[P.part.x0, P.part.y - 0.15, 1.0], [P.part.x1, P.part.y - 0.15, 1.0], [P.part.x1, P.part.y + 0.15, 1.0], [P.part.x0, P.part.y + 0.15, 1.0]], '#B5AC9B'); poly(pw, [[P.part.x1, P.part.y - 0.15, 0], [P.part.x1, P.part.y + 0.15, 0], [P.part.x1, P.part.y + 0.15, 1.0], [P.part.x1, P.part.y - 0.15, 1.0]], '#CFC6B5'); }
    });
    if (P.isl) {
      var I = P.isl;
      g = item(); box(g, I.x, I.y, 0, I.w, I.d, BASE, NAVY); doorsA(g, I.y + I.d, I.x, I.x + I.w, 0.35, BASE, 3, true); onA(g, I.y + I.d + 0.01, I.x + 0.05, I.x + I.w - 0.05, 0, 0.3, '#141A26');
      box(g, I.x - 0.25, I.y - 0.1, BASE, I.w + 0.5, I.d + 0.6, CTR, STONE);
      g = item(); [I.x + 0.9, I.x + I.w / 2, I.x + I.w - 0.9].forEach(function (sx) { var sy = I.y + I.d + 0.75; [[0, 0], [0.6, 0], [0, 0.6], [0.6, 0.6]].forEach(function (o) { seg(g, [sx - 0.3 + o[0], sy + o[1], 0], [sx - 0.3 + o[0], sy + o[1], 1.85], { stroke: '#1A1918', 'stroke-width': 0.9 }); }); seg(g, [sx - 0.3, sy + 0.6, 0.7], [sx + 0.3, sy + 0.6, 0.7], { stroke: '#1A1918', 'stroke-width': 0.7 }); box(g, sx - 0.38, sy - 0.08, 1.85, 0.76, 0.76, 0.18, BLK); });
    }

    /* 4 · the cabinet trim: crown on the uppers and a light rail under them (a gold glow while it goes on) */
    var tg = G.trim;
    function crownA(x0, x1) { box(tg, x0 - 0.06, 0.45, UP1, x1 - x0 + 0.12, 1.3, CROWN, TRIM); seg(tg, [x0 - 0.06, 1.75, UP1 + 0.14], [x1 + 0.06, 1.75, UP1 + 0.14], { stroke: '#D7CFC0', 'stroke-width': 0.4 }); box(tg, x0, 0.45, UP0 - 0.16, x1 - x0, 1.2, 0.16, TRIM); }
    function crownB(y0, y1) { box(tg, 0.45, y0 - 0.06, UP1, 1.3, y1 - y0 + 0.12, CROWN, TRIM); box(tg, 0.45, y0, UP0 - 0.16, 1.2, y1 - y0, 0.16, TRIM); }
    P.runs.forEach(function (r) {
      if (r.wall === 'A') { var wx0 = WIN[0] - 0.25, wx1 = WIN[1] + 0.25; var segs = [[r.x0, wx0], [wx1, r.x1]]; if (P.range.wall === 'A') segs = [[r.x0, wx0], [wx1, P.range.at - 1.0], [P.range.at + 1.0, r.x1]]; segs.forEach(function (q) { if (q[1] - q[0] >= 0.6) crownA(q[0], q[1]); }); }
      if (r.wall === 'B') { crownB(r.y0, P.range.at - 1.0); crownB(P.range.at + 1.0, r.y1); }
    });
    if (P.tall) box(tg, P.tall.x - 0.05, P.tall.y - 0.05, UP1, P.tall.w + 0.1, P.tall.d + 0.1, CROWN, TRIM);

    /* 5 · lights on: under-cabinet strips, the pendants over the island, the cans, the window */
    var L = G.light;
    P.runs.forEach(function (r) {
      if (r.wall === 'A') { seg(L, [r.x0 + 0.2, 1.45, UP0 - 0.18], [r.x1 - 0.2, 1.45, UP0 - 0.18], { stroke: '#FFE3A6', 'stroke-width': 1.4, 'stroke-linecap': 'round' }); d.glow(L, gf, (r.x0 + r.x1) / 2, 1.0, BASE + 0.6, 46, 12); }
      if (r.wall === 'B') { seg(L, [1.45, r.y0 + 0.2, UP0 - 0.18], [1.45, r.y1 - 0.2, UP0 - 0.18], { stroke: '#FFE3A6', 'stroke-width': 1.4, 'stroke-linecap': 'round' }); d.glow(L, gf, 1.0, (r.y0 + r.y1) / 2, BASE + 0.6, 30, 12); }
    });
    onA(L, 0.5, WIN[0] + 0.06, WIN[1] - 0.06, SILL + 0.06, HEAD - 0.06, 'rgba(255,214,132,.16)');
    [[5, 4], [10, 4], [13.5, 8.5], [6, 9]].forEach(function (c) { d.glow(L, gf, c[0], c[1], 0.05, 24, 12); var q = xy(c[0], c[1], H - 0.05); el('ellipse', { cx: q[0], cy: q[1], rx: 2.2, ry: 1.2, fill: '#FFF2CF' }, L); });
    if (P.isl) [P.isl.x + 1.2, P.isl.x + P.isl.w / 2, P.isl.x + P.isl.w - 1.2].forEach(function (px) {
      var cy = P.isl.y + P.isl.d / 2; seg(L, [px, cy, H - 0.05], [px, cy, 5.0], { stroke: GOLD, 'stroke-width': 0.8 });
      var q = xy(px, cy, 4.85); el('circle', { cx: q[0], cy: q[1], r: 2.6, fill: '#FFE6AE' }, L); d.glow(L, gf, px, cy, 4.7, 20); d.glow(L, gf, px, cy, BASE + CTR + 0.02, 22, 10);
    });
  }

  /* the plan: a pencil drawing on graph paper of the same layout, numbered (1 sink · 2 range · 3 fridge · 4 island) */
  var S = 20, OX = 34, OY = 24;
  function drawPlan(svg, st) {
    var P = plan(st), el = K.draw.el;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + (OX * 2 + W * S) + ' ' + (OY * 2 + D * S));
    function r(x, y, w, h, cls) { return el('rect', { x: OX + x * S, y: OY + y * S, width: w * S, height: h * S, class: cls }, svg); }
    function ln(x0, y0, x1, y1, cls) { return el('line', { x1: OX + x0 * S, y1: OY + y0 * S, x2: OX + x1 * S, y2: OY + y1 * S, class: cls }, svg); }
    function tag(n, x, y) { var g = el('g', { class: 'pl-n' }, svg); el('circle', { cx: OX + x * S, cy: OY + y * S, r: 11 }, g); var t = el('text', { x: OX + x * S, y: OY + y * S + 4.5, 'text-anchor': 'middle' }, g); t.textContent = String(n); }
    // walls (A on top, B on the left), the window, the galley partition
    r(-0.4, -0.4, W + 0.4, 0.4, 'pl-wall'); r(-0.4, 0, 0.4, D, 'pl-wall');
    ln(WIN[0], -0.2, WIN[1], -0.2, 'pl-win');
    if (P.part) r(P.part.x0, P.part.y, P.part.x1 - P.part.x0, 0.3, 'pl-part');
    // cabinets (base) and uppers (dashed)
    P.runs.forEach(function (q) {
      if (q.wall === 'A') { r(q.x0, 0.45, q.x1 - q.x0, 2.1, 'pl-cab'); ln(q.x0, 1.6, q.x1, 1.6, 'pl-up'); }
      if (q.wall === 'B') { r(0.45, q.y0, 2.1, q.y1 - q.y0, 'pl-cab'); ln(1.6, q.y0, 1.6, q.y1, 'pl-up'); }
      if (q.wall === 'P') r(q.x0, q.y0, 2.1, q.y1 - q.y0, 'pl-cab');
      if (q.wall === 'G') r(q.x0, P.part.y - 2.25, q.x1 - q.x0, 2.1, 'pl-cab');
    });
    if (P.tall) r(P.tall.x, P.tall.y, P.tall.w, P.tall.d, 'pl-tall');
    if (P.isl) { r(P.isl.x, P.isl.y, P.isl.w, P.isl.d, 'pl-isl'); r(P.isl.x - 0.25, P.isl.y - 0.1, P.isl.w + 0.5, P.isl.d + 0.6, 'pl-ctr'); }
    // the sink, the range, the work triangle in pencil
    var sk = [P.sink.at, 1.4], rg = P.range.wall === 'A' ? [P.range.at, 1.4] : [1.4, P.range.at], fr = [P.tall.x + P.tall.w / 2, P.tall.y + P.tall.d / 2];
    el('ellipse', { cx: OX + sk[0] * S, cy: OY + sk[1] * S, rx: 14, ry: 9, class: 'pl-sink' }, svg);
    [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]].forEach(function (o) { el('circle', { cx: OX + (rg[0] + o[0]) * S, cy: OY + (rg[1] + o[1]) * S, r: 5, class: 'pl-burner' }, svg); });
    el('path', { d: 'M' + (OX + sk[0] * S) + ' ' + (OY + sk[1] * S) + 'L' + (OX + rg[0] * S) + ' ' + (OY + rg[1] * S) + 'L' + (OX + fr[0] * S) + ' ' + (OY + fr[1] * S) + 'Z', class: 'pl-tri', pathLength: 1 }, svg);
    // pencil dimension ticks along the top wall (no numbers: the real ones are taken at the house)
    ln(0, -1.05, W, -1.05, 'pl-dim'); [0, WIN[0], WIN[1], W].forEach(function (v) { ln(v, -1.3, v, -0.8, 'pl-dim'); });
    tag(1, sk[0], sk[1] + 1.6); tag(2, P.range.wall === 'A' ? rg[0] : rg[0] + 1.9, P.range.wall === 'A' ? rg[1] + 1.6 : rg[1]); tag(3, P.lay === 'galley' ? fr[0] + 1.9 : fr[0] + 1.9, fr[1]);
    if (P.isl) tag(4, P.isl.x + P.isl.w / 2, P.isl.y + P.isl.d / 2 + 0.15);
  }

  var NAMES = { L: 'L-shape', U: 'U-shape', galley: 'Galley' };
  var planSvg = $('[data-kplan]');
  var api = K.page({
    service: 'kitchen-remodeling',
    viewBox: '-104 -80 252 224',
    stages: [120, 1050, 1900, 2900, 3600],
    build: build,
    wordAt: function (n) { return n >= 4 ? 3 : n >= 1 ? 1 : 0; },
    normalize: function (m) { if (m.layout === 'galley') delete m.island; return m; },
    replayFrom: function () { return 3; },
    isOff: function (c, all) { if (c.getAttribute('data-opt') !== 'island') return false; var g = all.filter(function (x) { return x.getAttribute('data-val') === 'galley'; })[0]; return !!(g && g.checked); },
    onInput: function (c, all) {
      // a galley has no floor for an island: the switch turns off and says why
      var isl = all.filter(function (x) { return x.getAttribute('data-opt') === 'island'; })[0], gal = all.filter(function (x) { return x.getAttribute('data-val') === 'galley'; })[0];
      if (!isl || !gal) return;
      isl.disabled = gal.checked; if (gal.checked) isl.checked = false;
      var why = $('[data-island-why]'); if (why) why.hidden = !gal.checked;
    },
    onState: function (m) {
      if (planSvg) drawPlan(planSvg, m);
      $$('[data-opt-set]').forEach(function (b) { var k = b.getAttribute('data-opt-set'), v = b.getAttribute('data-val'); var on = v ? (m[k] || 'L') === v : !!m[k]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (k === 'island') b.disabled = m.layout === 'galley'; });
      var now = $('[data-kplan-now]'); if (now) now.textContent = NAMES[m.layout || 'L'] + (m.island ? ' + island' : '');
    }
  });
  if (planSvg && api) drawPlan(planSvg, api.state());

  /* the loupes come up as each card reaches the screen (the rail moves sideways while the section is pinned) */
  var cards = $$('.work--kit .wcard');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-near'); io.unobserve(e.target); } }); }, { threshold: 0.55 });
    cards.forEach(function (c) { io.observe(c); });
  } else cards.forEach(function (c) { c.classList.add('is-near'); });
})();
