/* Talent Home Services · /service-area/.
   Step 1 of the hero form is the ZIP: at 5 digits the town lights on the real map (the same map and the same answers as
   the home's ZIP checker; a ZIP outside the usual area gets the form module's own note, so nothing is said twice).
   The town list below fills that ZIP and brings the visitor up to the form (site.js scrolls: data-go-estimate).
   Without JS the form works the same and the map shows every town. Runs before site.js (both deferred). */
(function () {
  'use strict';
  var form = document.getElementById('quote-hero');
  var zip = form && form.querySelector('[name="zip"]');
  if (!zip) return;
  var ans = form.querySelector('[data-area-ans]');
  var map = form.querySelector('[data-map]');
  // same table as the home's ZIP checker (site.js): the towns published in the copy, by their USPS ZIP codes
  var TOWN_ZIPS = { maynard: ['01754'], stow: ['01775'], sudbury: ['01776'], acton: ['01720'], concord: ['01742'], wayland: ['01778'], bolton: ['01740'], bedford: ['01730'], westford: ['01886'], wellesley: ['02481', '02482'], westborough: ['01581'], 'nashua-nh': ['03060', '03062', '03063', '03064'], 'manchester-nh': ['03101', '03102', '03103', '03104', '03109'], 'concord-nh': ['03301', '03303'] };
  var TOWN_NAMES = { 'nashua-nh': 'Nashua, NH', 'manchester-nh': 'Manchester, NH', 'concord-nh': 'Concord, NH' };
  function townOf(z) { return Object.keys(TOWN_ZIPS).filter(function (k) { return TOWN_ZIPS[k].indexOf(z) > -1; })[0] || ''; }
  function nameOf(t) { return TOWN_NAMES[t] || t.charAt(0).toUpperCase() + t.slice(1) + ', MA'; }

  function show() {
    var z = (zip.value || '').replace(/\D/g, '');
    var town = z.length === 5 ? townOf(z) : '';
    var near = !town && z.length === 5 && ((window.CS_CONFIG && window.CS_CONFIG.serviceArea && window.CS_CONFIG.serviceArea.zips) || []).indexOf(z) > -1;
    if (map) {
      map.classList.toggle('has-hit', !!town);
      Array.prototype.forEach.call(map.querySelectorAll('[data-town]'), function (t) { t.classList.toggle('is-hit', t.getAttribute('data-town') === town); });
    }
    var text = town ? 'Yes. ' + nameOf(town) + ' is on the list.' : near ? 'That ZIP is near the towns Talent serves. Send it and Johnny will confirm.' : '';
    if (ans) { ans.textContent = text; ans.hidden = !text; ans.classList.toggle('is-yes', !!town); }
  }
  zip.addEventListener('input', show);
  show();

  Array.prototype.forEach.call(document.querySelectorAll('[data-town-pick]'), function (b) {
    b.addEventListener('click', function () {
      zip.value = b.getAttribute('data-zip') || '';
      zip.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
})();
