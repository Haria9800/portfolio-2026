/* ==========================================================================
   CURSOR — difference-blend dot + contextual label ("Visit", "Open"...),
   plus magnetic elements. Fine pointers only; skipped on touch and
   under reduced motion.
   ========================================================================== */

window.App = window.App || {};

(function (App) {
  'use strict';

  App.initCursor = function () {
    var fine = matchMedia('(pointer: fine)').matches;
    var dot = document.querySelector('.cursor');
    var label = document.querySelector('.cursor-label');

    if (!fine || App.reducedMotion || typeof gsap === 'undefined') {
      if (dot) dot.remove();
      if (label) label.remove();
      return;
    }

    /* ---------- Follower ---------- */
    var mouse = { x: -100, y: -100 };
    var pos = { x: -100, y: -100 };

    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      label.style.transform =
        'translate(' + (mouse.x + 18) + 'px,' + (mouse.y + 18) + 'px)';
    }, { passive: true });

    gsap.ticker.add(function () {
      pos.x += (mouse.x - pos.x) * 0.22;
      pos.y += (mouse.y - pos.y) * 0.22;
      var half = dot.offsetWidth / 2;
      dot.style.transform =
        'translate(' + (pos.x - half) + 'px,' + (pos.y - half) + 'px)';
    });

    /* ---------- Grow on interactive, label on [data-cursor] ---------- */
    document.querySelectorAll('a, button, .service-row').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        dot.classList.add('is-grow');
        var text = el.getAttribute('data-cursor');
        if (text) {
          label.textContent = text;
          label.classList.add('is-on');
        }
      });
      el.addEventListener('mouseleave', function () {
        dot.classList.remove('is-grow');
        label.classList.remove('is-on');
      });
    });

    /* ---------- Magnetic pills ---------- */
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.35,
          y: (e.clientY - r.top - r.height / 2) * 0.35,
          duration: 0.4,
          ease: 'power2.out'
        });
      });
      el.addEventListener('mouseleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
      });
    });
  };

})(window.App);
