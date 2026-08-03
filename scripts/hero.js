/* ==========================================================================
   HERO CANVAS — interactive dot field (trionn-style playful hero).
   A grid of dots breathes and repels away from the cursor; dots near
   the pointer flash to the accent color. Colors re-read on theme flip.
   Falls back to a static grid on touch / reduced motion.
   ========================================================================== */

window.App = window.App || {};

(function (App) {
  'use strict';

  App.initHeroCanvas = function () {
    var canvas = document.getElementById('hero-canvas');
    var hero = document.querySelector('.hero');
    if (!canvas || !hero) return;

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var dots = [];
    var SPACING = 30;         // px between dots
    var RADIUS = 130;         // cursor influence radius
    var PUSH = 34;            // max displacement
    var mouse = { x: -9999, y: -9999 };
    var running = false;
    var interactive = matchMedia('(pointer: fine)').matches && !App.reducedMotion;

    /* Colors come from the live theme tokens */
    var colors = { dot: '#999', accent: '#ff4d00' };
    function readColors() {
      var cs = getComputedStyle(document.documentElement);
      colors.dot = cs.getPropertyValue('--ink-3').trim() || '#999';
      colors.accent = cs.getPropertyValue('--accent').trim() || '#ff4d00';
    }
    App.themeListeners.push(function () {
      readColors();
      if (!running) draw(); // repaint static canvas after theme flip
    });

    function build() {
      var rect = hero.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      for (var y = SPACING; y < rect.height; y += SPACING) {
        for (var x = SPACING; x < rect.width; x += SPACING) {
          dots.push({ ox: x, oy: y, x: x, y: y });
        }
      }
    }

    function draw() {
      var w = canvas.width / dpr;
      var h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var dx = d.ox - mouse.x;
        var dy = d.oy - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var tx = d.ox;
        var ty = d.oy;
        var near = dist < RADIUS;

        if (near && dist > 0.01) {
          // Push away, stronger the closer the cursor is
          var force = (1 - dist / RADIUS) * PUSH;
          tx = d.ox + (dx / dist) * force;
          ty = d.oy + (dy / dist) * force;
        }
        // Ease toward the target for a fluid feel
        d.x += (tx - d.x) * 0.14;
        d.y += (ty - d.y) * 0.14;

        ctx.fillStyle = near ? colors.accent : colors.dot;
        ctx.globalAlpha = near ? 0.9 : 0.55;
        ctx.beginPath();
        ctx.arc(d.x, d.y, near ? 2.2 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop() {
      if (!running) return;
      draw();
      requestAnimationFrame(loop);
    }

    /* Track the pointer relative to the hero */
    if (interactive) {
      hero.addEventListener('mousemove', function (e) {
        var rect = hero.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      }, { passive: true });
      hero.addEventListener('mouseleave', function () {
        mouse.x = mouse.y = -9999;
      });
    }

    /* Only animate while the hero is on screen */
    var io = new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      if (visible && interactive && !running) {
        running = true;
        loop();
      } else if (!visible) {
        running = false;
      }
    });
    io.observe(hero);

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        build();
        draw();
      }, 150);
    });

    readColors();
    build();
    draw(); // static first paint (also the fallback for touch/reduced motion)
  };

})(window.App);
