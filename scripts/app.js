/* ==========================================================================
   APP — boot + all GSAP choreography.
   Order: flags → Lenis → loader → hero intro → scroll effects.
   Every effect degrades gracefully without GSAP or with reduced motion.
   ========================================================================== */

window.App = window.App || {};

(function (App) {
  'use strict';

  /* ---------- Tunables ---------- */
  var CONFIG = {
    horizontalMin: 992,   // px — pinned horizontal work needs this width
    letterStagger: 0.045, // hero letters
    revealY: 44           // px travel for scroll reveals
  };

  App.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (App.reducedMotion) document.documentElement.classList.add('reduced-motion');

  var hasGsap = false;

  /* ======================================================================
     SMOOTH SCROLL
     ====================================================================== */

  function initLenis() {
    if (App.reducedMotion || typeof Lenis === 'undefined') return;
    App.lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    document.documentElement.classList.add('lenis');
    App.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { App.lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ======================================================================
     LOADER → HERO INTRO
     ====================================================================== */

  function initLoader() {
    var loader = document.querySelector('.loader');

    if (!hasGsap || App.reducedMotion) {
      if (loader) loader.remove();
      finishCountersInstantly();
      return;
    }

    document.body.classList.add('is-locked');
    if (App.lenis) App.lenis.stop();

    var count = { v: 0 };
    var countEl = document.querySelector('.loader-count');

    var tl = gsap.timeline({
      onComplete: function () {
        loader.remove();
        document.body.classList.remove('is-locked');
        if (App.lenis) App.lenis.start();
        heroIntro();
      }
    });

    tl.from('.loader-name span', { yPercent: 110, duration: 0.55, ease: 'power3.out' })
      .to(count, {
        v: 100,
        duration: 1.3,
        ease: 'power2.inOut',
        onUpdate: function () {
          countEl.textContent = String(Math.round(count.v)).padStart(3, '0');
        }
      }, '-=0.15')
      .to('.loader-ui', { autoAlpha: 0, duration: 0.3, ease: 'power2.in' })
      .to('.loader-col', {
        yPercent: -100,
        duration: 0.85,
        ease: 'power4.inOut',
        stagger: 0.09
      }, '-=0.05');
  }

  function heroIntro() {
    var letters = document.querySelectorAll('.hero-name .ltr');

    gsap.to(letters, {
      y: 0,
      duration: 1.05,
      ease: 'power4.out',
      stagger: CONFIG.letterStagger
    });
    gsap.to('[data-hero-fade]', {
      autoAlpha: 1,
      duration: 0.9,
      ease: 'power2.out',
      stagger: 0.12,
      delay: 0.45
    });

    initLetterPlay(letters);
  }

  /* Kinetic letters: hop when hovered */
  function initLetterPlay(letters) {
    if (!matchMedia('(pointer: fine)').matches) return;
    letters.forEach(function (l) {
      var busy = false;
      l.addEventListener('mouseenter', function () {
        if (busy) return;
        busy = true;
        gsap.timeline({ onComplete: function () { busy = false; } })
          .to(l, { yPercent: -14, rotate: gsap.utils.random(-7, 7), duration: 0.18, ease: 'power2.out' })
          .to(l, { yPercent: 0, rotate: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' });
      });
    });
  }

  /* ======================================================================
     NAV + MENU + ANCHORS
     ====================================================================== */

  function initNav() {
    var nav = document.querySelector('.nav');
    var lastY = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 30);
      var menuOpen = document.querySelector('.menu.is-open');
      if (!menuOpen) nav.classList.toggle('is-hidden', y > lastY && y > 350);
      lastY = y;
    }, { passive: true });
  }

  function initMenu() {
    var btn = document.querySelector('.menu-btn');
    var menu = document.getElementById('menu');
    if (!btn || !menu) return;

    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
      if (App.lenis) open ? App.lenis.stop() : App.lenis.start();
      if (open) document.querySelector('.nav').classList.remove('is-hidden');
    };

    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  function initAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (App.lenis) {
          App.lenis.scrollTo(target, { duration: 1.2 });
        } else {
          target.scrollIntoView({ behavior: App.reducedMotion ? 'auto' : 'smooth' });
        }
      });
    });
  }

  /* ======================================================================
     SCROLL EFFECTS
     ====================================================================== */

  function initReveals() {
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      gsap.fromTo(el,
        { autoAlpha: 0, y: CONFIG.revealY },
        {
          autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });
  }

  /* Justus-john style: statement words darken as you scroll through */
  function initStatement() {
    var el = document.getElementById('statement');
    if (!el) return;

    // Wrap plain words in spans; keep .serif spans as single units
    var nodes = Array.prototype.slice.call(el.childNodes);
    nodes.forEach(function (node) {
      if (node.nodeType === 3) { // text node
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (piece) {
          if (/^\s+$/.test(piece) || piece === '') {
            frag.appendChild(document.createTextNode(piece));
          } else {
            var s = document.createElement('span');
            s.className = 'word';
            s.textContent = piece;
            frag.appendChild(s);
          }
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        node.classList.add('word');
      }
    });

    gsap.fromTo(el.querySelectorAll('.word'),
      { opacity: 0.13 },
      {
        opacity: 1,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 78%',
          end: 'bottom 45%',
          scrub: 0.4
        }
      });
  }

  function initCounters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var target = parseFloat(el.dataset.count);
      var obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: function () { el.textContent = Math.round(obj.v); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
  }

  function finishCountersInstantly() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      el.textContent = el.dataset.count;
    });
  }

  /* Kalkbrenner-style pinned horizontal gallery + live counter + skew */
  function initHorizontalWork() {
    var section = document.querySelector('.work');
    var track = document.querySelector('.work-track');
    var counter = document.querySelector('.work-counter');
    var panels = document.querySelectorAll('.work-track .panel');
    if (!section || !track) return;

    var mm = gsap.matchMedia();

    mm.add('(min-width: ' + CONFIG.horizontalMin + 'px)', function () {

      var getDistance = function () {
        return Math.max(0, track.scrollWidth - window.innerWidth);
      };

      var skewSetter = gsap.quickTo(panels, 'skewX', { duration: 0.4, ease: 'power2.out' });

      var tween = gsap.to(track, {
        x: function () { return -getDistance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: function () { return '+=' + getDistance(); },
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: function (st) {
            // Live "01 / 03" counter
            if (counter && panels.length) {
              var idx = Math.min(
                panels.length,
                Math.floor(st.progress * panels.length) + 1
              );
              counter.textContent =
                String(idx).padStart(2, '0') + ' / ' +
                String(panels.length).padStart(2, '0');
            }
            // Velocity skew for a tactile feel
            var v = gsap.utils.clamp(-4, 4, st.getVelocity() / -350);
            skewSetter(v);
          },
          onScrubComplete: function () { skewSetter(0); }
        }
      });

      return function () {
        tween.scrollTrigger && tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'x' });
        gsap.set(panels, { clearProps: 'skewX' });
      };
    });
  }

  /* ======================================================================
     WIDGETS
     ====================================================================== */

  function initCopy() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var done = function () {
          btn.classList.add('is-copied');
          setTimeout(function () { btn.classList.remove('is-copied'); }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(btn.dataset.copy).then(done, function () {
            legacyCopy(btn.dataset.copy) && done();
          });
        } else {
          legacyCopy(btn.dataset.copy) && done();
        }
      });
    });
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* give up quietly */ }
    ta.remove();
    return ok;
  }

  function initClock() {
    var navT = document.getElementById('nav-time');
    var footT = document.getElementById('foot-time');
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    var tick = function () {
      var t = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi'
      }).format(new Date());
      if (navT) navT.textContent = 'RYK ' + t;
      if (footT) footT.textContent = t;
    };
    tick();
    setInterval(tick, 30000);
  }

  /* ======================================================================
     BOOT
     ====================================================================== */

  function boot() {
    hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
    if (hasGsap) gsap.registerPlugin(ScrollTrigger);

    if (hasGsap) initLenis();
    App.initTheme();
    App.initCursor();
    App.initHeroCanvas();
    initNav();
    initMenu();
    initAnchors();
    initClock();
    initCopy();

    if (hasGsap && !App.reducedMotion) {
      initLoader();          // chains into heroIntro()
      initReveals();
      initStatement();
      initCounters();
      initHorizontalWork();
    } else {
      initLoader();          // removes loader + fills counters
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})(window.App);
