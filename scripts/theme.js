/* ==========================================================================
   THEME — dark/light toggle with persistence.
   Initial theme is applied by the inline <head> script (pre-paint);
   this file only handles switching.
   ========================================================================== */

window.App = window.App || {};

(function (App) {
  'use strict';

  App.themeListeners = []; // hero canvas re-reads its colors on change

  App.initTheme = function () {
    var btn = document.getElementById('theme-btn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var root = document.documentElement;
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

      // Enable color transitions only for the flip itself
      root.classList.add('theme-anim');
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      setTimeout(function () {
        root.classList.remove('theme-anim');
      }, 550);

      App.themeListeners.forEach(function (fn) { fn(next); });
    });
  };

})(window.App);
