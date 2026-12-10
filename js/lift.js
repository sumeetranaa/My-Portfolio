/* Visual lift (proposal): tags the hero and the problem row so lift.css can style them. */
(function () {
  'use strict';
  var main = document.getElementById('main'); if (!main) return;
  [].slice.call(main.children).forEach(function (s, i) {
    var m = s.querySelector('.mono'), l = m ? m.textContent.trim().toLowerCase() : '';
    if (i === 0) s.classList.add('lift-hero');
    if (l === 'the problem') s.classList.add('lift-problem');
  });
})();
