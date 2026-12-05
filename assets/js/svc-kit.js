/* Talent Home Services · the kit of the service pages built after the basement page (kitchen, bathroom, deck).
   The basement page keeps its own basement.js; these pages share this file and add one model file each.
   1. Iso drawing helpers (same projection as the basement model) and a Model: an SVG rebuilt from the visitor's answers
      and shown in the order of the work (classes bm-s1 … bm-sN and bm-lit on the svg; CSS does the motion).
   2. TalentSvc.page(cfg): step 1 of the hero form (the options draw the model; "not a kitchen?" switches the project),
      the H1 words that light with the build, the cards that add an option up top, the final model and the pinned
      scrub drawings ([data-layers]). Without JS the page and the forms work the same (no drawing).
   Runs before site.js (both deferred). */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ═════ 1 · drawing ═════ */
  var C = 0.8660254, U = 10;
  function pt(x, y, z) { return ((x - y) * C * U).toFixed(1) + ' ' + ((x + y) * 0.5 * U - z * U).toFixed(1); }
  function xy(x, y, z) { var q = pt(x, y, z).split(' '); return [+q[0], +q[1]]; }
  function el(tag, a, p) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function poly(g, pts, fill, x) { var a = { d: 'M' + pts.map(function (q) { return pt(q[0], q[1], q[2]); }).join('L') + 'Z', fill: fill }; for (var k in (x || {})) a[k] = x[k]; return el('path', a, g); }
  function seg(g, a, b, x) { var o = { d: 'M' + pt(a[0], a[1], a[2]) + 'L' + pt(b[0], b[1], b[2]) }; for (var k in (x || {})) o[k] = x[k]; return el('path', o, g); }
  /* box: front-left (+y), front-right (+x) and top faces */
  function box(g, x, y, z, w, d, h, f) {
    poly(g, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], f[1]);
    poly(g, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], f[2]);
    poly(g, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], f[0]);
  }
  /* a face on a plane y = const (wall A) or x = const (wall B) */
  function onA(g, y, x0, x1, z0, z1, fill, x) { return poly(g, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], fill, x); }
  function onB(g, x, y0, y1, z0, z1, fill, o) { return poly(g, [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], fill, o); }
  function studsAlong(len, start, oc) { var s = []; for (var v = start; v <= len - 0.1; v += oc) s.push(+v.toFixed(3)); s.push(len - 0.08); return s; }
  function glowDef(svg) {
    var defs = el('defs', {}, svg), id = 'sg' + Math.random().toString(36).slice(2, 7);
    var rg = el('radialGradient', { id: id }, defs);
    el('stop', { offset: 0, 'stop-color': '#FFE2A1', 'stop-opacity': 0.95 }, rg); el('stop', { offset: 0.45, 'stop-color': '#F3BE5C', 'stop-opacity': 0.38 }, rg); el('stop', { offset: 1, 'stop-color': '#F3BE5C', 'stop-opacity': 0 }, rg);
    return 'url(#' + id + ')';
  }
  function glow(g, fill, x, y, z, rx, ry, cls) { var q = xy(x, y, z); return el('ellipse', { cx: q[0], cy: q[1], rx: rx, ry: ry || rx, fill: fill, class: cls || 'bm-gl' }, g); }
  /* layer groups in paint order; a counter per group for the stagger (--i) */
  function layers(svg, names) {
    var G = {};
    names.forEach(function (k) { G[k] = el('g', { class: 'bm-' + k }, svg); G[k].__i = 0; });
    G.next = function (k) { return G[k].__i++; };
    return G;
  }
  var PAL = {
    WHT: ['#FFFFFF', '#E9E3D7', '#D7CFC0'], STONE: ['#FBF7EE', '#DDD5C6', '#C9C0AE'], BLK: ['#353330', '#22211F', '#191817'],
    STEEL: ['#C3C5C6', '#9A9D9F', '#808385'], WOOD: ['#C79B5E', '#A67C43', '#8E6835'], PINE: ['#E9D6B2', '#CDB68C', '#B79F74'],
    NAVY: ['#3A4A66', '#26324A', '#1C2638'], GREY: ['#8C8F91', '#F4F0E8', '#E2DCD0'], GOLD: '#D9AA4F'
  };

  /* ═════ the model: rebuilt from the answers, shown in the order of the work ═════ */
  function Model(svg, o) {
    this.svg = svg; this.o = o; this.stage = -1; this.timers = []; this.state = {};
    this.n = o.stages.length; // stage n = lit
  }
  Model.prototype.draw = function (state) {
    var s = this.svg;
    while (s.firstChild) s.removeChild(s.firstChild);
    if (this.o.viewBox) s.setAttribute('viewBox', typeof this.o.viewBox === 'function' ? this.o.viewBox(state) : this.o.viewBox);
    this.state = state || {};
    this.o.build(s, this.state, { el: el, poly: poly, seg: seg, box: box, onA: onA, onB: onB, pt: pt, xy: xy, glow: glow, glowDef: glowDef, layers: layers, studsAlong: studsAlong, PAL: PAL });
  };
  Model.prototype.set = function (n) {
    var c = this.svg.classList; this.stage = n;
    for (var k = 1; k < this.n; k++) c.toggle('bm-s' + k, n >= k);
    c.toggle('bm-lit', n >= this.n);
    if (this.onStage) this.onStage(n);
  };
  /* play from a stage (0 = empty room) to lit; fast = jump to the end */
  Model.prototype.play = function (fast, from) {
    var self = this, st = this.o.stages;
    this.timers.forEach(clearTimeout); this.timers = [];
    if (reduce || fast) { this.svg.classList.add('bm-now'); this.set(this.n); return; }
    from = from || 0;
    this.svg.classList.add('bm-now'); this.set(from);
    // two frames: the new elements are painted in their "before" state, then they move
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      self.svg.classList.remove('bm-now');
      var t0 = from > 0 ? st[from - 1] : 0;
      for (var k = from; k < st.length; k++) (function (n, at) { self.timers.push(setTimeout(function () { self.set(n); }, Math.max(0, at - t0) + (from > 0 ? 60 : 0))); })(k + 1, st[k]);
    }); });
  };
  /* new answers: redraw and replay from a stage (the cabinets, the shower…) */
  Model.prototype.update = function (state, from, fast) { this.draw(state); this.play(fast, from); };

  /* ═════ 2 · the page ═════ */
  function page(cfg) {
    var hero = $('#quote-hero');
    var heroSvg = $('[data-model="hero"]'), finalSvg = $('[data-model="final"]');
    var mo = { stages: cfg.stages, build: cfg.build, viewBox: cfg.viewBox };
    var heroModel = heroSvg ? new Model(heroSvg, mo) : null;
    var finalModel = finalSvg ? new Model(finalSvg, mo) : null;
    var opts = hero ? $$('input[data-opt]', hero) : [];
    var words = $$('[data-h1-step]');

    function stateNow() {
      var m = {};
      opts.forEach(function (c) { if (c.checked && !c.disabled) { var k = c.getAttribute('data-opt'); if (c.type === 'radio') m[k] = c.getAttribute('data-val'); else m[k] = true; } });
      return cfg.normalize ? cfg.normalize(m) : m;
    }
    var last = null;
    function sync(replay) {
      var m = stateNow(), key = JSON.stringify(m);
      if (key !== last) {
        var prev = last ? JSON.parse(last) : null; last = key;
        var from = prev && cfg.replayFrom ? cfg.replayFrom(prev, m) : 1;
        if (heroModel && replay) heroModel.update(m, from);
        if (finalModel) finalModel.update(m, 0, true);
      }
      $$('[data-opt-add]').forEach(function (a) {
        var k = a.getAttribute('data-opt-add'), v = a.getAttribute('data-val'), on = v ? m[k] === v : !!m[k];
        a.classList.toggle('is-in', on);
        var lab = $('[data-part-label]', a); if (lab) lab.textContent = on ? 'In my estimate' : 'Add to my estimate';
      });
      if (cfg.onState) cfg.onState(m);
    }
    if (heroModel) {
      heroModel.onStage = function (n) { words.forEach(function (w) { w.classList.toggle('is-on', +w.getAttribute('data-h1-step') <= (cfg.wordAt ? cfg.wordAt(n) : n)); }); };
      var first = stateNow(); last = JSON.stringify(first);
      heroModel.draw(first);
      var go = function () { setTimeout(function () { heroModel.play(); }, 260); };
      if (reduce) heroModel.play(true); else if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    } else words.forEach(function (w) { w.classList.add('is-on'); });
    if (finalModel) { finalModel.draw(stateNow()); finalModel.play(true); }
    opts.forEach(function (c) { c.addEventListener('change', function () { if (cfg.onInput) cfg.onInput(c, opts); sync(true); }); });
    sync(false);

    /* "not a kitchen?": another project hides this page's options (and they stay out of the request) */
    if (hero) {
      var mine = function () { var r = hero.querySelector('input[name="service"]:checked'); return !r || r.value === cfg.service; };
      var other = function () {
        var b = mine();
        hero.classList.toggle('is-other', !b);
        opts.forEach(function (c) { c.disabled = !b || (cfg.isOff ? cfg.isOff(c, opts) : false); });
        var cur = $('[data-proj-now]', hero), r = hero.querySelector('input[name="service"]:checked');
        if (cur && r) cur.textContent = r.getAttribute('data-name') || '';
        sync(false);
      };
      hero.addEventListener('change', function (e) { if (e.target && e.target.name === 'service') other(); });
      other();
    }

    /* cards elsewhere: "Add to my estimate" answers the option up top (site.js scrolls to the form) */
    function choose(k, v) {
      var c = opts.filter(function (x) { return x.getAttribute('data-opt') === k && (!v || x.getAttribute('data-val') === v); })[0];
      if (!c || c.checked) return;
      var r = hero && hero.querySelector('input[name="service"][value="' + cfg.service + '"]');
      if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
      c.disabled = false;
      c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true }));
    }
    $$('[data-opt-add]').forEach(function (a) {
      a.addEventListener('click', function () {
        var k = a.getAttribute('data-opt-add'), v = a.getAttribute('data-val');
        var wait = reduce ? 0 : Math.min(1150, 300 + window.scrollY / 4) + 150;
        setTimeout(function () { choose(k, v); }, wait);
      });
    });
    /* controls that answer in place (no scroll): the plan's layout buttons */
    $$('[data-opt-set]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-opt-set'), v = b.getAttribute('data-val');
        var c = opts.filter(function (x) { return x.getAttribute('data-opt') === k && (!v || x.getAttribute('data-val') === v); })[0];
        if (!c) return;
        if (c.type === 'checkbox') c.checked = !c.checked; else c.checked = true;
        c.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });

    scrub();
    return { state: stateNow, hero: heroModel, final: finalModel };
  }

  /* ═════ pinned drawings scrubbed by the scroll ([data-layers]: N steps, one layer per step; same as the basement) ═════ */
  function scrub() {
    $$('[data-layers]').forEach(function (sec) {
      var steps = $$('[data-layer-step]', sec), fig = $('[data-layer-fig]', sec), raf = 0, last = -1, N = steps.length;
      var dsvg = $('svg', fig), wide = null, vbD = dsvg && dsvg.getAttribute('data-vb-d'), vbM = dsvg && dsvg.getAttribute('data-vb-m');
      function frame() { var w = window.innerWidth >= 768; if (w !== wide && dsvg && vbD && vbM) { wide = w; dsvg.setAttribute('viewBox', w ? vbD : vbM); } }
      frame(); window.addEventListener('resize', frame);
      function paint(n) {
        if (n === last) return; last = n;
        fig.setAttribute('data-n', String(n));
        steps.forEach(function (s) { var k = +s.getAttribute('data-layer-step'); s.classList.toggle('is-on', k === n); s.classList.toggle('is-past', k < n); });
      }
      if (reduce || !('IntersectionObserver' in window)) { paint(N); return; }
      sec.classList.add('is-scrub');
      function upd() {
        raf = 0;
        var r = sec.getBoundingClientRect(), T = sec.offsetHeight - window.innerHeight;
        var t = T > 0 ? clamp(-r.top / T, 0, 1) : 1;
        paint(clamp(Math.floor(t * (N + 0.6)) + 1, 1, N));
      }
      var kick = function () { if (!raf) raf = requestAnimationFrame(upd); };
      window.addEventListener('scroll', kick, { passive: true });
      window.addEventListener('resize', kick);
      steps.forEach(function (s) {
        s.addEventListener('focusin', function () {
          var k = +s.getAttribute('data-layer-step'), T = sec.offsetHeight - window.innerHeight;
          window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY + T * (k - 0.5) / (N + 0.6), behavior: 'auto' });
        });
      });
      upd();
    });
  }

  window.TalentSvc = { page: page, Model: Model, reduce: reduce, $: $, $$: $$, draw: { el: el, poly: poly, seg: seg, box: box, onA: onA, onB: onB, pt: pt, xy: xy, glow: glow, glowDef: glowDef, layers: layers, studsAlong: studsAlong, PAL: PAL } };
})();
