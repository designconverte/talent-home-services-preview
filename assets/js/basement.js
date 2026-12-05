/* Talent Home Services · basement finishing page.
   1. The basement model: an isometric illustration (SVG) built in the order of the work. Concrete shell, framing at
      16 in. on center, insulation in every bay, drywall sheet by sheet, floor and trim, lights on. Each part the
      visitor picks in step 1 (family room, kitchenette, full bath) is added to it. CSS does the motion; JS only
      switches classes. Reduced motion: the model appears finished and still.
   2. Step 1 wiring: the parts, the "not a basement?" switch, the H1 words that light with the build.
   3. "Add to my estimate" cards, the five-layer wall detail (pinned, scrubbed by the scroll) and the final model.
   Without JS the page and the form work the same (the model is just not drawn). Runs before site.js (both deferred). */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ═════ 1 · the model ═════ */
  var C = 0.8660254, U = 10, W = 16, D = 11, H = 7, T = 0.7, OC = 4 / 3;
  function pt(x, y, z) { return ((x - y) * C * U).toFixed(1) + ' ' + ((x + y) * 0.5 * U - z * U).toFixed(1); }
  function el(tag, a, p) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function poly(g, pts, fill, x) { var a = { d: 'M' + pts.map(function (q) { return pt(q[0], q[1], q[2]); }).join('L') + 'Z', fill: fill }; for (var k in (x || {})) a[k] = x[k]; return el('path', a, g); }
  function seg(g, a, b, x) { var o = { d: 'M' + pt(a[0], a[1], a[2]) + 'L' + pt(b[0], b[1], b[2]) }; for (var k in (x || {})) o[k] = x[k]; return el('path', o, g); }
  function box(g, x, y, z, w, d, h, f) {
    poly(g, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], f[1]);
    poly(g, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], f[2]);
    poly(g, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], f[0]);
  }
  /* a face on wall A (y = const) or wall B (x = const) */
  function onA(g, y, x0, x1, z0, z1, fill, x) { return poly(g, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], fill, x); }
  function onB(g, x, y0, y1, z0, z1, fill, o) { return poly(g, [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], fill, o); }

  var WHT = ['#FFFFFF', '#E9E3D7', '#D7CFC0'], STONE = ['#FBF7EE', '#DDD5C6', '#C9C0AE'], BLK = ['#353330', '#22211F', '#191817'],
    STEEL = ['#C3C5C6', '#9A9D9F', '#808385'], WOOD = ['#C79B5E', '#A67C43', '#8E6835'], PINE = ['#E9D6B2', '#CDB68C', '#B79F74'],
    SOFA = ['#6B665E', '#57524B', '#48443E'], OAK = ['#C99A5B', '#FFFDF8', '#E4DDCF'], GOLD = '#D9AA4F';

  function studsAlong(len, start) { var s = []; for (var v = start; v <= len - 0.1; v += OC) s.push(+v.toFixed(3)); s.push(len - 0.08); return s; }
  var WIN = [2.85, 5.55], SILL = 4.95, HEAD = 6.6;
  var BATH = { y: 7.2, x: 5, door: [9.0, 10.4], cutBack: 3.4, cutFront: 1.0 };

  function build(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '-104 -80 252 224');
    var defs = el('defs', {}, svg), gid = 'bg' + Math.random().toString(36).slice(2, 7);
    var rg = el('radialGradient', { id: gid }, defs);
    el('stop', { offset: 0, 'stop-color': '#FFE2A1', 'stop-opacity': 0.95 }, rg); el('stop', { offset: 0.45, 'stop-color': '#F3BE5C', 'stop-opacity': 0.38 }, rg); el('stop', { offset: 1, 'stop-color': '#F3BE5C', 'stop-opacity': 0 }, rg);
    var glowFill = 'url(#' + gid + ')';
    var G = {};
    ['shell', 'frame', 'insul', 'rough', 'sheet', 'floor', 'stairs', 'parts', 'light'].forEach(function (k) { G[k] = el('g', { class: 'bm-' + k }, svg); });
    var li = 0, ii = 0, si = 0;
    function stud(a, b, part) { var e = seg(G.frame, a, b, { class: 'bm-ln' + (part ? ' bm-p' : ''), pathLength: 1, style: '--i:' + (li++) }); if (part) e.setAttribute('data-part', part); return e; }

    /* shell: slab and the two foundation walls (concrete, form-tie holes), the window well */
    var s = G.shell;
    poly(s, [[0, D, -0.5], [W, D, -0.5], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.5], [W, D, -0.5], [W, D, 0], [W, 0, 0]], '#121110');
    poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#2D2B28');
    onB(s, 0, 0, D, 0, H, '#353431'); poly(s, [[-T, D, 0], [0, D, 0], [0, D, H], [-T, D, H]], '#2A2927'); poly(s, [[-T, 0, H], [0, 0, H], [0, D, H], [-T, D, H]], '#4A4844');
    onA(s, 0, 0, W, 0, H, '#3D3C38'); poly(s, [[W, -T, 0], [W, 0, 0], [W, 0, H], [W, -T, H]], '#2A2927'); poly(s, [[-T, -T, H], [W, -T, H], [W, 0, H], [0, 0, H]], '#4F4D48');
    var x, y, z;
    for (x = 1; x < W; x += 2) for (z = 1.2; z < H; z += 1.7) if (!(x > WIN[0] - 0.3 && x < WIN[1] + 0.3 && z > SILL - 0.3)) { var q = pt(x, 0, z).split(' '); el('circle', { cx: q[0], cy: q[1], r: 0.7, fill: '#2B2A27' }, s); }
    for (y = 1; y < D; y += 2) for (z = 1.2; z < H; z += 1.7) { var r = pt(0, y, z).split(' '); el('circle', { cx: r[0], cy: r[1], r: 0.7, fill: '#272623' }, s); }
    onA(s, 0.01, WIN[0], WIN[1], SILL + 0.15, HEAD - 0.05, '#151617');

    /* 1 · frame: plates and studs at 16 in. on center (pencil lines), the window opening, the bath partitions */
    var sa = studsAlong(W, 0.42), sb = studsAlong(D, 0.42);
    stud([0.35, 0.35, 0.12], [W, 0.35, 0.12]); stud([0.35, 0.35, H - 0.12], [W, 0.35, H - 0.12]);
    sa.forEach(function (v) { var inWin = v > WIN[0] && v < WIN[1]; stud([v, 0.35, 0.12], [v, 0.35, inWin ? SILL : H - 0.12]); if (inWin) stud([v, 0.35, HEAD], [v, 0.35, H - 0.12]); });
    stud([WIN[0], 0.35, 0.12], [WIN[0], 0.35, H - 0.12]); stud([WIN[1], 0.35, 0.12], [WIN[1], 0.35, H - 0.12]);
    stud([WIN[0], 0.35, SILL], [WIN[1], 0.35, SILL]); stud([WIN[0], 0.35, HEAD], [WIN[1], 0.35, HEAD]);
    stud([0.35, 0.35, 0.12], [0.35, D, 0.12]); stud([0.35, 0.35, H - 0.12], [0.35, D, H - 0.12]);
    sb.forEach(function (v) { stud([0.35, v, 0.12], [0.35, v, H - 0.12]); });
    // bath partitions, cut low so the room inside reads (cutaway)
    stud([0.45, BATH.y, 0.12], [BATH.x, BATH.y, 0.12], 'bath'); stud([0.45, BATH.y, BATH.cutBack], [BATH.x, BATH.y, BATH.cutBack], 'bath');
    studsAlong(BATH.x, 0.5).forEach(function (v) { stud([v, BATH.y, 0.12], [v, BATH.y, BATH.cutBack], 'bath'); });
    [[BATH.y, BATH.door[0]], [BATH.door[1], D]].forEach(function (r) {
      stud([BATH.x, r[0], 0.12], [BATH.x, r[1], 0.12], 'bath'); stud([BATH.x, r[0], BATH.cutFront], [BATH.x, r[1], BATH.cutFront], 'bath');
      for (var v = r[0]; v <= r[1] + 0.01; v += Math.max(0.6, (r[1] - r[0]) / Math.max(1, Math.round((r[1] - r[0]) / OC)))) stud([BATH.x, v, 0.12], [BATH.x, v, BATH.cutFront], 'bath');
    });

    /* 2 · insulation: every bay filled (the drawing symbol for batts: a loop down the bay) */
    function bayA(a, b, top) {
      var g = el('g', { class: 'bm-bay', style: '--i:' + (ii++) }, G.insul);
      onA(g, 0.3, a + 0.07, b - 0.07, 0.2, top, '#CDB68C');
      var m = (a + b) / 2, d = 'M' + pt(m, 0.3, 0.3), k = 0;
      for (var zz = 0.3; zz + 0.5 <= top - 0.1; zz += 0.5) { d += 'Q' + pt(k++ % 2 ? a + 0.22 : b - 0.22, 0.3, zz + 0.25) + ' ' + pt(m, 0.3, zz + 0.5); }
      el('path', { d: d, fill: 'none', stroke: '#9C845A', 'stroke-width': 0.7 }, g);
    }
    function bayB(a, b) {
      var g = el('g', { class: 'bm-bay', style: '--i:' + (ii++) }, G.insul);
      onB(g, 0.3, a + 0.07, b - 0.07, 0.2, H - 0.2, '#C4AD83');
      var m = (a + b) / 2, d = 'M' + pt(0.3, m, 0.3), k = 0;
      for (var zz = 0.3; zz + 0.5 <= H - 0.3; zz += 0.5) { d += 'Q' + pt(0.3, k++ % 2 ? a + 0.22 : b - 0.22, zz + 0.25) + ' ' + pt(0.3, m, zz + 0.5); }
      el('path', { d: d, fill: 'none', stroke: '#94805A', 'stroke-width': 0.7 }, g);
    }
    var allA = sa.concat(WIN).sort(function (p, q) { return p - q; });
    for (var i = 0; i < allA.length - 1; i++) { var a = allA[i], b = allA[i + 1]; if (b - a < 0.3) continue; bayA(a, b, (a >= WIN[0] - 0.01 && b <= WIN[1] + 0.01) ? SILL - 0.1 : H - 0.2); }
    bayA(0.35, sa[0], H - 0.2);
    for (var j = 0; j < sb.length - 1; j++) bayB(sb[j], sb[j + 1]);

    /* the stairs, rough (pine) until the walls close */
    function stairs(g, f, rail) {
      var y0 = 0.7, run = 5.6 / 9, rise = H / 9;
      for (var k = 0; k < 8; k++) box(g, 0.45, y0 + k * run, 0, 2.7, run, H - (k + 1) * rise, f);
      if (rail) {
        seg(g, [3.15, y0 + 3 * run, H - 4 * rise + 2.9], [3.15, y0 + 8 * run, 2.9], { stroke: '#0B0B0B', 'stroke-width': 1.5, fill: 'none' });
        for (var n = 3; n <= 8; n++) seg(g, [3.15, y0 + n * run, H - (n + 1) * rise], [3.15, y0 + n * run, H - (n + 1) * rise + 2.9], { stroke: '#0B0B0B', 'stroke-width': 0.6 });
        box(g, 3.0, y0 + 8 * run - 0.15, 0, 0.32, 0.32, 3.25, BLK);
      }
    }
    stairs(G.rough, PINE, false);

    /* 3 · drywall, sheet by sheet (4 ft sheets), then the floor, trim and the finished window */
    [[0.45, 4], [4, 8], [8, 12], [12, W]].forEach(function (r) { onA(G.sheet, 0.45, r[0], r[1], 0, H, '#F1EBDE', { class: 'bm-sh', style: '--i:' + (si++), stroke: '#E1D8C7', 'stroke-width': 0.5 }); });
    [[0.45, 4], [4, 8], [8, D]].forEach(function (r) { onB(G.sheet, 0.45, r[0], r[1], 0, H, '#DDD4C3', { class: 'bm-sh', style: '--i:' + (si++), stroke: '#CEC4B2', 'stroke-width': 0.5 }); });
    // bath partitions: the back wall cut at 3.4 ft, the front wall cut low (cutaway), a door opening
    var pb = el('g', { class: 'bm-sh bm-p', 'data-part': 'bath', style: '--i:' + (si++) }, G.sheet);
    onA(pb, BATH.y + 0.15, 0.45, BATH.x + 0.15, 0, BATH.cutBack, '#ECE5D7'); poly(pb, [[0.45, BATH.y - 0.15, BATH.cutBack], [BATH.x + 0.15, BATH.y - 0.15, BATH.cutBack], [BATH.x + 0.15, BATH.y + 0.15, BATH.cutBack], [0.45, BATH.y + 0.15, BATH.cutBack]], '#B5AC9B');

    var fl = G.floor;
    poly(fl, [[0.45, 0.45, 0.02], [W, 0.45, 0.02], [W, D, 0.02], [0.45, D, 0.02]], '#BE9A68', { class: 'bm-fl' });
    var pl = el('g', { class: 'bm-fl' }, fl);
    for (y = 0.45 + 0.62, i = 0; y < D; y += 0.62, i++) { seg(pl, [0.45, y, 0.02], [W, y, 0.02], { stroke: '#A6824F', 'stroke-width': 0.45, fill: 'none' }); for (x = 1.6 + (i % 3) * 1.9; x < W; x += 5.6) seg(pl, [x, y - 0.62, 0.02], [x, y, 0.02], { stroke: '#A6824F', 'stroke-width': 0.45 }); }
    var bt = el('g', { class: 'bm-fl bm-p', 'data-part': 'bath' }, fl);
    poly(bt, [[0.45, BATH.y + 0.15, 0.03], [BATH.x, BATH.y + 0.15, 0.03], [BATH.x, D, 0.03], [0.45, D, 0.03]], '#D3CCBF');
    for (x = 1.2; x < BATH.x; x += 1.1) seg(bt, [x, BATH.y + 0.15, 0.03], [x, D, 0.03], { stroke: '#B9B1A2', 'stroke-width': 0.4 });
    for (y = BATH.y + 1; y < D; y += 1.1) seg(bt, [0.45, y, 0.03], [BATH.x, y, 0.03], { stroke: '#B9B1A2', 'stroke-width': 0.4 });
    var tr = el('g', { class: 'bm-fl' }, fl);
    onA(tr, 0.47, 0.45, W, 0, 0.4, '#FFFDF8'); onB(tr, 0.47, 0.45, D, 0, 0.4, '#F4EFE5');
    onA(tr, 0.47, WIN[0] - 0.2, WIN[1] + 0.2, SILL - 0.05, HEAD + 0.2, '#FFFDF8'); onA(tr, 0.48, WIN[0] + 0.05, WIN[1] - 0.05, SILL + 0.15, HEAD - 0.05, '#20262A');
    seg(tr, [(WIN[0] + WIN[1]) / 2, 0.49, SILL + 0.15], [(WIN[0] + WIN[1]) / 2, 0.49, HEAD - 0.05], { stroke: '#FFFDF8', 'stroke-width': 1.1 });
    stairs(G.stairs, OAK, true);

    /* the parts the visitor picks */
    var P = {};
    function part(name) { var g = el('g', { class: 'bm-p bm-part', 'data-part': name }, G.parts); P[name] = g; return g; }
    function item(g, k) { return el('g', { class: 'bm-it', style: '--i:' + k }, g); }
    var g, it;
    // full bath: tiled to the ceiling, shower base and glass, vanity, the front partition cut low
    g = part('bath');
    it = item(g, 0); onB(it, 0.5, BATH.y + 0.15, 10, 0, H - 0.4, '#E6DECF'); for (z = 0.7; z < H - 0.4; z += 0.7) seg(it, [0.5, BATH.y + 0.15, z], [0.5, 10, z], { stroke: '#C6BBA8', 'stroke-width': 0.4 }); for (y = BATH.y + 0.7; y < 10; y += 0.9) seg(it, [0.5, y, 0], [0.5, y, H - 0.4], { stroke: '#C6BBA8', 'stroke-width': 0.4 });
    seg(it, [0.5, 8.6, 5.7], [1.2, 8.6, 5.7], { stroke: GOLD, 'stroke-width': 1.4 }); box(it, 1.05, 8.35, 5.45, 0.5, 0.5, 0.15, [GOLD, '#B58A37', '#9D7529']);
    it = item(g, 1); box(it, 0.5, BATH.y + 0.15, 0, 2.2, 2.65, 0.25, WHT);
    it = item(g, 2); box(it, 3.0, BATH.y + 0.15, 0, 1.75, 1.2, 2.5, WOOD); box(it, 2.95, BATH.y + 0.15, 2.5, 1.85, 1.3, 0.18, STONE); seg(it, [3.85, BATH.y + 0.3, 2.68], [3.85, BATH.y + 0.3, 3.2], { stroke: GOLD, 'stroke-width': 1.2 });
    it = item(g, 3); poly(it, [[2.7, BATH.y + 0.15, 0.25], [2.7, 10, 0.25], [2.7, 10, 6.2], [2.7, BATH.y + 0.15, 6.2]], 'rgba(214,232,232,.14)', { stroke: 'rgba(255,255,255,.6)', 'stroke-width': 0.6 }); poly(it, [[0.5, 10, 0.25], [2.7, 10, 0.25], [2.7, 10, 6.2], [0.5, 10, 6.2]], 'rgba(214,232,232,.12)', { stroke: 'rgba(255,255,255,.55)', 'stroke-width': 0.6 });
    it = item(g, 4);
    [[BATH.y - 0.15, BATH.door[0]], [BATH.door[1], D]].forEach(function (r) {
      onB(it, BATH.x + 0.15, r[0], r[1], 0, BATH.cutFront, '#E4DCCD');
      poly(it, [[BATH.x - 0.15, r[0], BATH.cutFront], [BATH.x + 0.15, r[0], BATH.cutFront], [BATH.x + 0.15, r[1], BATH.cutFront], [BATH.x - 0.15, r[1], BATH.cutFront]], '#B5AC9B');
      poly(it, [[BATH.x - 0.15, r[1], 0], [BATH.x + 0.15, r[1], 0], [BATH.x + 0.15, r[1], BATH.cutFront], [BATH.x - 0.15, r[1], BATH.cutFront]], '#CFC6B5');
    });
    // family room: rug, TV and console, coffee table, sofa
    g = part('family');
    it = item(g, 0); poly(it, [[5.7, 3.0, 0.04], [10.8, 3.0, 0.04], [10.8, 7.3, 0.04], [5.7, 7.3, 0.04]], '#2A2927');
    it = item(g, 1); onA(it, 0.5, 6.0, 9.0, 2.6, 4.4, '#0E0E0E', { stroke: '#2E2C29', 'stroke-width': 0.6 }); box(it, 6.1, 0.5, 0, 2.8, 1.0, 1.0, BLK);
    it = item(g, 2); box(it, 7.0, 3.8, 0, 2.0, 1.0, 0.85, PINE);
    it = item(g, 3); box(it, 5.7, 5.4, 0, 0.6, 2.2, 1.7, SOFA); box(it, 6.3, 5.4, 0, 4.0, 1.5, 1.1, SOFA); box(it, 6.3, 6.9, 0, 4.0, 0.7, 2.4, SOFA); box(it, 10.3, 5.4, 0, 0.6, 2.2, 1.7, SOFA);
    // kitchenette: fridge, base cabinets with the counter and sink, backsplash, uppers
    g = part('kitchen');
    it = item(g, 0); box(it, 9.3, 0.5, 0, 1.2, 2.0, 6.0, STEEL); seg(it, [10.5, 2.0, 2.4], [10.5, 2.0, 4.0], { stroke: '#5E6163', 'stroke-width': 0.9 });
    it = item(g, 1); onA(it, 0.5, 10.5, W, 3.15, 4.35, '#EAE5DB'); for (z = 3.45; z < 4.35; z += 0.3) seg(it, [10.5, 0.51, z], [W, 0.51, z], { stroke: '#D4CDBF', 'stroke-width': 0.35 });
    it = item(g, 2); box(it, 10.5, 0.5, 0, 5.45, 1.9, 2.9, WHT); for (x = 10.5 + 1.36; x < W - 0.2; x += 1.36) seg(it, [x, 2.4, 0.2], [x, 2.4, 2.75], { stroke: '#C9C0AF', 'stroke-width': 0.5 }); for (x = 11.1; x < W; x += 1.36) seg(it, [x, 2.4, 2.4], [x + 0.35, 2.4, 2.4], { stroke: GOLD, 'stroke-width': 1 });
    box(it, 10.45, 0.45, 2.9, 5.55, 2.15, 0.22, STONE); poly(it, [[12.5, 1.0, 3.13], [13.7, 1.0, 3.13], [13.7, 1.9, 3.13], [12.5, 1.9, 3.13]], '#9EA0A0');
    seg(it, [13.1, 0.75, 3.12], [13.1, 0.75, 3.85], { stroke: GOLD, 'stroke-width': 1.1 }); seg(it, [13.1, 0.75, 3.85], [13.1, 1.3, 3.85], { stroke: GOLD, 'stroke-width': 1.1 });
    it = item(g, 3); box(it, 10.5, 0.5, 4.35, 5.45, 1.0, 2.05, WHT); for (x = 10.5 + 1.36; x < W - 0.2; x += 1.36) seg(it, [x, 1.5, 4.45], [x, 1.5, 6.3], { stroke: '#C9C0AF', 'stroke-width': 0.5 });

    /* lights on: recessed cans and their pools; the parts bring their own light */
    var L = G.light;
    function glow(x, y, z, rx, ry, part) { var q = pt(x, y, z).split(' '); var e = el('ellipse', { cx: q[0], cy: q[1], rx: rx, ry: ry || rx, fill: glowFill, class: 'bm-gl' + (part ? ' bm-p' : '') }, L); if (part) e.setAttribute('data-part', part); return e; }
    [[4.5, 3.5], [9, 3.5], [13.5, 4.8], [9, 8], [13.5, 8.6]].forEach(function (c) { glow(c[0], c[1], H - 0.05, 10, 6); glow(c[0], c[1], 0.05, 26, 13); var q = pt(c[0], c[1], H - 0.05).split(' '); el('ellipse', { cx: q[0], cy: q[1], rx: 2.2, ry: 1.2, fill: '#FFF2CF' }, L); });
    glow(2.2, 8.6, H - 0.05, 14, 8, 'bath'); glow(2.2, 8.6, 0.25, 18, 9, 'bath');
    var uc = seg(L, [10.6, 1.45, 4.3], [W - 0.1, 1.45, 4.3], { stroke: '#FFE3A6', 'stroke-width': 1.6, class: 'bm-p', 'data-part': 'kitchen' }); uc.setAttribute('stroke-linecap', 'round');
    glow(13.2, 1.6, 3.3, 30, 10, 'kitchen');
    onA(L, 0.52, 6.25, 8.75, 2.8, 4.2, 'rgba(255,214,132,.10)', { class: 'bm-p', 'data-part': 'family' });
  }

  function Model(svg) {
    this.svg = svg; this.stage = -1; this.timers = []; this.parts = {};
    build(svg);
  }
  Model.prototype.set = function (n) {
    var c = this.svg.classList; this.stage = n;
    c.toggle('bm-s1', n >= 1); c.toggle('bm-s2', n >= 2); c.toggle('bm-s3', n >= 3); c.toggle('bm-lit', n >= 4);
    if (this.onStage) this.onStage(n);
  };
  Model.prototype.play = function (fast) {
    var self = this;
    this.timers.forEach(clearTimeout); this.timers = [];
    if (reduce || fast) { this.svg.classList.add('bm-now'); this.set(4); return; }
    this.set(0);
    [[1, 120], [2, 1150], [3, 2050], [4, 2900]].forEach(function (s) { self.timers.push(setTimeout(function () { self.set(s[0]); }, s[1])); });
  };
  Model.prototype.setParts = function (map) {
    var c = this.svg.classList;
    ['family', 'kitchen', 'bath'].forEach(function (k) { c.toggle('has-' + k, !!map[k]); });
    this.parts = map;
  };
  window.TalentBasement = { Model: Model };

  /* ═════ 2 · step 1 of the hero form ═════ */
  var hero = $('#quote-hero');
  var heroSvg = $('[data-bsmt="hero"]'), finalSvg = $('[data-bsmt="final"]');
  var heroModel = heroSvg ? new Model(heroSvg) : null;
  var finalModel = finalSvg ? new Model(finalSvg) : null;
  var chips = hero ? $$('input[data-part]', hero) : [];
  var words = $$('[data-h1-step]');

  function partsNow() { var m = {}; chips.forEach(function (c) { if (c.checked && !c.disabled) m[c.getAttribute('data-part')] = true; }); return m; }
  function syncParts() {
    var m = partsNow();
    if (heroModel) heroModel.setParts(m);
    if (finalModel) finalModel.setParts(m);
    $$('[data-part-add]').forEach(function (a) {
      var on = !!m[a.getAttribute('data-part-add')];
      a.classList.toggle('is-in', on);
      var lab = $('[data-part-label]', a); if (lab) lab.textContent = on ? 'In my estimate' : 'Add to my estimate';
    });
  }
  if (heroModel) {
    heroModel.onStage = function (n) { words.forEach(function (w) { w.classList.toggle('is-on', +w.getAttribute('data-h1-step') <= n); }); };
    var go = function () { setTimeout(function () { heroModel.play(); }, 260); };
    if (reduce) heroModel.play(true); else if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  } else words.forEach(function (w) { w.classList.add('is-on'); });
  if (finalModel) finalModel.play(true);
  chips.forEach(function (c) { c.addEventListener('change', syncParts); });
  syncParts();

  /* "not a basement?": another project hides the basement parts (and they stay out of the request) */
  if (hero) {
    var isBsmt = function () { var r = hero.querySelector('input[name="service"]:checked'); return !r || r.value === 'basement-finishing'; };
    var other = function () {
      var b = isBsmt();
      hero.classList.toggle('is-other', !b);
      chips.forEach(function (c) { c.disabled = !b; });
      var cur = $('[data-proj-now]', hero), r = hero.querySelector('input[name="service"]:checked');
      if (cur && r) cur.textContent = r.getAttribute('data-name') || '';
      syncParts();
    };
    hero.addEventListener('change', function (e) { if (e.target && e.target.name === 'service') other(); });
    other();
  }

  /* cards elsewhere on the page: "Add to my estimate" checks the part up top (site.js scrolls to the form) */
  $$('[data-part-add]').forEach(function (a) {
    a.addEventListener('click', function () {
      var k = a.getAttribute('data-part-add');
      var c = chips.filter(function (x) { return x.getAttribute('data-part') === k; })[0];
      if (!c || c.checked) return;
      var r = hero && hero.querySelector('input[name="service"][value="basement-finishing"]');
      if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
      var wait = reduce ? 0 : Math.min(1150, 300 + window.scrollY / 4) + 150;
      setTimeout(function () { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }, wait);
    });
  });

  /* ═════ 3 · the five layers: the section pins and the scroll builds the wall, one layer per step ═════ */
  (function () {
    var sec = $('[data-layers]');
    if (!sec) return;
    var steps = $$('[data-layer-step]', sec), fig = $('[data-layer-fig]', sec), raf = 0, last = -1;
    // phones: the drawing frames the wall itself (the room side is mostly empty at that width)
    var dsvg = $('svg', fig), wide = null;
    function frame() { var w = window.innerWidth >= 768; if (w !== wide && dsvg) { wide = w; dsvg.setAttribute('viewBox', w ? '0 0 640 410' : '40 0 430 410'); } }
    frame(); window.addEventListener('resize', frame);
    function paint(n) {
      if (n === last) return; last = n;
      fig.setAttribute('data-n', String(n));
      steps.forEach(function (s) { var k = +s.getAttribute('data-layer-step'); s.classList.toggle('is-on', k === n); s.classList.toggle('is-past', k < n); });
      var now = $('[data-layer-now]', sec); if (now) now.textContent = String(n);
    }
    if (reduce || !('IntersectionObserver' in window)) { paint(5); return; }
    sec.classList.add('is-scrub');
    function upd() {
      raf = 0;
      var r = sec.getBoundingClientRect(), T = sec.offsetHeight - window.innerHeight;
      var t = T > 0 ? clamp(-r.top / T, 0, 1) : 1;
      paint(clamp(Math.floor(t * 5.6) + 1, 1, 5));
    }
    var kick = function () { if (!raf) raf = requestAnimationFrame(upd); };
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    // keyboard: a step that takes the focus brings the page to its place
    steps.forEach(function (s) {
      s.addEventListener('focusin', function () {
        var k = +s.getAttribute('data-layer-step'), T = sec.offsetHeight - window.innerHeight;
        window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY + T * (k - 0.5) / 5.6, behavior: 'auto' });
      });
    });
    upd();
  })();
})();
