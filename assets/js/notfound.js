/* Talent Home Services · 404: the home's room, stopped at the framing (rooms.js state r0: studs only).
   rooms.js loads after this file, so the room is drawn once every deferred script has run. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var svg = document.querySelector('[data-room-404]');
  if (!svg || !window.TalentRooms) return;
  window.TalentRooms.mount(svg, 'basement');
  window.TalentRooms.state(svg, 0);
});
