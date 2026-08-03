# Muhammad Haris® — Portfolio

Personal portfolio of **Muhammad Haris**, WordPress developer — custom themes,
Elementor / Gutenberg builds, SEO and performance optimization.

**Live:** enable GitHub Pages (Settings → Pages → Deploy from branch → `main`, root)
and the site will be served at `https://<username>.github.io/<repo>/`.

## Highlights

- Monochrome editorial design — bone white ⇄ near black, single orange accent
- **Dark / light mode** toggle (persisted in `localStorage`, no flash on reload)
- Interactive hero — canvas dot-field that reacts to the cursor
- Ink-column **loader** with counter, kinetic hover letters
- Scroll-scrubbed statement text, invert-hover service rows
- **Pinned horizontal work gallery** with live counter and velocity skew
- Custom difference-blend cursor with contextual labels, magnetic buttons
- Self-made SVG poster artwork for each project
- Lenis smooth scroll + GSAP ScrollTrigger choreography
- Accessible: keyboard navigation, skip link, `prefers-reduced-motion`
  fallbacks, semantic HTML — content never hidden if scripts fail

## Stack

Vanilla HTML / CSS / JS · [GSAP 3](https://gsap.com) (ScrollTrigger) ·
[Lenis](https://lenis.darkroom.engineering/) · Canvas 2D — no build step.

## Structure

```
index.html            entry point
styles/
  theme.css           design tokens + light/dark themes
  main.css            layout + components
  motion.css          keyframes, reveal states, motion fallbacks
scripts/
  theme.js            dark mode toggle
  cursor.js           custom cursor + magnetic elements
  hero.js             interactive canvas dot-field
  app.js              loader + GSAP scroll choreography + widgets
Assets/               self-generated SVG project posters
```

## Editing

- **Colors / fonts / spacing:** `styles/theme.css` (all design tokens)
- **Motion tunables:** `CONFIG` object at the top of `scripts/app.js`
- **Content:** plain HTML in `index.html`

Run locally by opening `index.html` in a browser (CDN access needed for
GSAP, Lenis and fonts).

## Contact

- Email: [haris.030025@gmail.com](mailto:haris.030025@gmail.com)
- LinkedIn: [muhammad-haris](https://www.linkedin.com/in/muhammad-haris-a221a921a/)
- Upwork: [profile](https://www.upwork.com/freelancers/~01d495a3369dc86285)
