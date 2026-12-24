import { useEffect, useRef, useState } from 'react';
import './hero-stack.css';
import { locHref } from './i18n.js';
import { clamp, ease, Pen, SCENES, SETTLED, SLOPE, THICK } from './hero-scenes.js';

/* The hero's picture: one request falls through everything Elchi does, a plate at a time. The plate
   it is on opens and plays its scene (hero-scenes.js); the others wait, closed. The server renders
   the plates as plain SVG (the first paint); in the browser a canvas takes over in the same place
   and runs while it is on screen. React renders only when another plate opens. */

const STR = {
  en: {
    label: 'What Elchi does to a request', pause: 'Pause', play: 'Play', prev: 'Previous', next: 'Next', more: 'See how it works',
    scenes: {
      gslb: ['GSLB', 'Answers with a healthy site, and moves visitors when one fails.'],
      tls: ['TLS certificates', 'Issued over ACME and renewed before they expire.'],
      waf: ['WAF', 'OWASP Core Rule Set at the edge, from detect to block.'],
      api: ['API Security', 'Keys, schemas and rate limits, set per route.'],
      discovery: ['API Discovery', 'Every endpoint your traffic uses, even the undocumented ones.'],
      ai: ['AI Gateway', 'One address for every model, with quotas and fallbacks.'],
      k8s: ['Kubernetes discovery', 'Nodes come and go, your endpoints follow.'],
      lb: ['Load balancing', 'Weights, health checks and blue/green switches.'],
      live: ['Live updates', 'Changes and Envoy upgrades reach the fleet while traffic flows.'],
    },
    signs: {},
  },
  tr: {
    label: "Elchi'nin bir istek için yaptıkları", pause: 'Durdur', play: 'Oynat', prev: 'Önceki', next: 'Sonraki', more: 'Nasıl çalıştığını görün',
    scenes: {
      gslb: ['GSLB', 'Sağlıklı merkezle yanıt verir, biri düşünce ziyaretçileri taşır.'],
      tls: ['TLS sertifikaları', 'ACME ile alınır, süresi dolmadan yenilenir.'],
      waf: ['WAF', 'Uçta OWASP Core Rule Set: önce izleyin, sonra engelleyin.'],
      api: ['API Security', 'Anahtar, şema ve istek sınırı, her rota için ayrı.'],
      discovery: ['API Discovery', 'Trafiğinizin kullandığı her uç nokta, belgelenmemişler dahil.'],
      ai: ['AI Gateway', 'Her model için tek adres, kota ve yedek sağlayıcı ile.'],
      k8s: ['Kubernetes keşfi', 'Node’lar gelir gider, uç noktalarınız onları izler.'],
      lb: ['Yük dengeleme', 'Ağırlıklar, sağlık kontrolleri ve blue/green geçişler.'],
      live: ['Kesintisiz güncelleme', 'Değişiklikler ve Envoy yükseltmeleri trafik akarken yayılır.'],
    },
    signs: {
      'Site down': 'Merkez düştü', Expiring: 'Süresi doluyor', Renewed: 'Yenilendi', Key: 'Anahtar', Schema: 'Şema', 'Rate limit': 'İstek sınırı',
      'Provider down': 'Sağlayıcı düştü', Fallback: 'Yedek', 'New node': 'Yeni node', 'Node gone': 'Node gitti', Unhealthy: 'Sağlıksız',
      Publish: 'Yayınla', 'Envoy upgrade': 'Envoy yükseltme',
    },
  },
};

const N = SCENES.length;
const SHIFT = 0.85;             // seconds a plate takes to open
const GAP = 0.066, OPEN = 0.47; // above a closed and an open plate, in plate widths
const TALL = GAP * (N - 1) + OPEN + SLOPE + THICK + 0.05;
const NARROW = 700;             // below this the names leave the plates' side (also in hero-stack.css)
const NAMES = 256, LEAD = 34;
const TOP = '#17324a', LEFT = ['#24506e', '#2f6d8c'], RIGHT = ['#10273a', '#1c4a64']; // sides: closed, open

/* where everything stands in a W by H box, for each plate's openness */
function layout(W, H, open) {
  const narrow = W < NARROW, side = narrow ? 0 : NAMES + LEAD;
  // beside their names the plates stand to the right, clear of the headline
  const w = Math.min(W - side - (narrow ? 8 : W * 0.055), H / TALL);
  const cx = narrow ? W / 2 : W - side - w / 2;
  let y = (H - TALL * w) / 2 + SLOPE * w / 2 - GAP * w;
  const mid = open.map((o) => (y += (GAP + (OPEN - GAP) * o) * w));
  return { narrow, w, cx, mid, nameX: cx + w / 2 + LEAD };
}

/* the first paint: the plates with the first one open, as the canvas will draw them */
const FIRST = SCENES.map((_, i) => (i ? 0 : 1));
function Poster({ W, H, names, className }) {
  const { narrow, w, cx, mid, nameX } = layout(W, H, FIRST);
  const a = w / 2, b = a * SLOPE, d = THICK * w;
  return (
    <svg className={`hs-poster ${className}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {mid.map((y, i) => ({ y, i })).reverse().map(({ y, i }) => (
        <g key={i}>
          <path d={`M${cx - a} ${y}L${cx} ${y + b}v${d}L${cx - a} ${y + d}Z`} fill={LEFT[FIRST[i]]} />
          <path d={`M${cx + a} ${y}L${cx} ${y + b}v${d}L${cx + a} ${y + d}Z`} fill={RIGHT[FIRST[i]]} />
          <path d={`M${cx} ${y - b}L${cx + a} ${y}L${cx} ${y + b}L${cx - a} ${y}Z`} fill={TOP} />
          {!narrow && i > 0 && <text x={nameX} y={y + d / 2 + 5}>{names[SCENES[i].id][0]}</text>}
        </g>
      ))}
    </svg>
  );
}

/* the picture itself; returns what the buttons need */
function run({ el, cv, items, words, opened }) {
  const g = cv.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = reduced.matches, seen = false, held = false, stay = 0;
  let W = 0, H = 0, bleed = 0, raf = 0, last = 0, active = 0, over = -1, shift = 1, plates = null;
  const at = [...FIRST], from = [...FIRST], glow = SCENES.map(() => 0);
  const clock = SCENES.map((s, i) => (i ? SETTLED : still ? s.still : 0));

  const go = (i) => {
    if (i !== active) {
      at.forEach((x, k) => { from[k] = x; });
      shift = 0; active = i; opened(i);
    }
    clock[i] = 0;
    if (still) {
      clock.fill(SETTLED); clock[i] = SCENES[i].still; shift = 1;
      draw();
    }
  };

  // part of a bent line, from f0 to f1 of its length
  const stretch = (pts, f0, f1, color, width) => {
    const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    const total = lens.reduce((a, b) => a + b, 0);
    let a = clamp(f0) * total, b = clamp(f1) * total;
    g.beginPath();
    lens.forEach((l, i) => {
      if (b > 0 && a < l && l > 0) {
        const p = Math.max(0, a) / l, q = Math.min(l, b) / l, [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        if (a >= 0) g.moveTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p);
        g.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q);
      }
      a -= l; b -= l;
    });
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  };
  const shape = (pts, fill) => {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
    g.fillStyle = fill; g.fill();
  };

  function draw() {
    if (!W) return;
    const k = ease(shift);
    at.forEach((_, i) => { at[i] = from[i] + ((i === active ? 1 : 0) - from[i]) * k; });
    plates = layout(W, H, at);
    const { narrow, w, cx, mid, nameX } = plates, d = THICK * w;
    g.clearRect(-bleed, 0, W + 2 * bleed, H);

    // the shade the stack throws on the page
    g.save();
    g.translate(cx, mid[N - 1] + d + w * 0.05); g.scale(1, SLOPE);
    const shade = g.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.56);
    shade.addColorStop(0, 'rgba(13,27,38,.42)'); shade.addColorStop(0.6, 'rgba(13,27,38,.16)'); shade.addColorStop(1, 'rgba(13,27,38,0)');
    g.fillStyle = shade; g.fillRect(-w, -w, 2 * w, 2 * w);
    g.restore();

    for (let i = N - 1; i >= 0; i--) {
      const o = at[i], t = clock[i], scene = SCENES[i];
      const pen = new Pen(g, cx, mid[i], w, 0.12 + 0.88 * o, words);
      const l = pen.at(0, 1), b = pen.at(1, 1), r = pen.at(1, 0), back = pen.at(0, 0);
      const down = ([x, y]) => [x, y + d];
      shape([l, b, down(b), down(l)], LEFT[0]); shape([b, r, down(r), down(b)], RIGHT[0]);
      if (o > 0) {
        g.globalAlpha = o;
        shape([l, b, down(b), down(l)], LEFT[1]); shape([b, r, down(r), down(b)], RIGHT[1]);
        g.globalAlpha = 1;
      }
      const light = g.createLinearGradient(l[0], l[1], r[0], back[1]);
      light.addColorStop(0, '#1d3d58'); light.addColorStop(1, '#132b40');
      shape([back, r, b, l], light);
      if (o > 0.05) pen.shadows(() => scene.draw(pen, t), 0.42 * o);
      scene.draw(pen, t);
      // our request, falling here from the plate above
      if (scene.lands && t < 1) {
        const [u, v] = scene.lands;
        pen.mover([[u, v, OPEN * 0.95], [u, v, 0.03]], (t - 0.1) / 0.6, '#ffffff', true, 0.35);
        if (t > 0.65) pen.ring(u, v, 0.02 + 0.2 * (t - 0.65), `rgba(255,255,255,${(1 - t) / 0.35})`, 2);
      }
      if (o < 1) { g.globalAlpha = (0.6 - 0.35 * glow[i]) * (1 - o); shape([back, r, b, l], TOP); g.globalAlpha = 1; }
      // its front edges, lit when it opens; light runs along them once
      stretch([l, b, r], 0, 1, `rgba(169,216,232,${0.3 + 0.4 * glow[i]})`, 1);
      if (o > 0) { g.globalAlpha = o; stretch([l, b, r], 0, 1, scene.edge, 1.8); g.globalAlpha = 1; }
      if (i === active && !still && t < 1.1) for (let n = 0; n < 8; n++) stretch([l, b, r], t / 1.1 * 1.35 - 0.35 + n * 0.04, t / 1.1 * 1.35 - 0.31 + n * 0.04, `rgba(255,255,255,${((n + 1) / 8) ** 2})`, 2.8);

      // its name, on a line from the plate's corner; the line fills as the scene plays
      const y0 = r[1] + d / 2, item = items[i];
      if (!narrow) {
        const y1 = y0 - RISE * o, lead = [[r[0] + 5, y0], [r[0] + 13, y0], [r[0] + 13, y1], [nameX - 9, y1]];
        stretch(lead, 0, 1, 'rgba(23,50,74,.28)', 1);
        if (i === active && !still) stretch(lead, 0, t / scene.play, scene.ink, 2);
      }
      item.style.setProperty('--x', `${nameX}px`);
      item.style.setProperty('--y', `${y0}px`);
      item.style.setProperty('--open', o.toFixed(3));
      item.classList.toggle('is-over', i === over);
    }
  }

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    shift = Math.min(1, shift + dt / SHIFT);
    glow.forEach((x, i) => { glow[i] = clamp(x + (i === over ? dt : -dt) / 0.15); });
    clock.forEach((x, i) => { if (x !== SETTLED) clock[i] = i !== active && shift === 1 ? SETTLED : x + dt; });
    if (clock[active] > SCENES[active].play) {
      // a plate being read, or just chosen, plays again
      if (held) go(active); else if (stay > 0) { stay--; go(active); } else go((active + 1) % N);
    }
    draw();
  };
  const start = () => {
    cancelAnimationFrame(raf);
    if (still || !seen) { draw(); return; }
    last = performance.now(); raf = requestAnimationFrame(frame);
  };

  const plateAt = (e) => {
    if (!plates) return -1;
    const box = cv.getBoundingClientRect(), { w, cx, mid } = plates; // the upper plates cover the lower
    const dx = Math.abs(e.clientX - box.left - bleed - cx) / (w / 2), y = e.clientY - box.top, half = w / 2 * SLOPE * (1 - dx);
    return dx > 1 ? -1 : mid.findIndex((m) => y - m >= -half && y - m <= half + THICK * w);
  };
  const hover = (i) => {
    if (i === over) return;
    over = i; cv.style.cursor = i >= 0 ? 'pointer' : '';
    if (still) { glow.fill(0); if (i >= 0) glow[i] = 1; draw(); }
  };
  const pick = (i) => { stay = 1; go(i); };
  const off = new AbortController(), on = (target, type, fn) => target.addEventListener(type, fn, { signal: off.signal });
  on(cv, 'pointermove', (e) => hover(plateAt(e)));
  on(cv, 'pointerleave', () => hover(-1));
  on(cv, 'click', (e) => { const i = plateAt(e); if (i >= 0) pick(i); });
  items.forEach((item, i) => {
    on(item, 'pointerenter', (e) => { hover(i); if (e.pointerType === 'mouse') held = i === active; });
    on(item, 'pointerleave', () => { hover(-1); held = false; });
    on(item, 'focusin', (e) => { held = e.target.matches(':focus-visible'); });
    on(item, 'focusout', () => { held = false; });
  });

  const fit = new ResizeObserver(() => {
    // the canvas is a little wider than its place, for the shade
    W = el.clientWidth; H = cv.clientHeight; bleed = (cv.clientWidth - W) / 2;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, bleed * dpr, 0);
    draw();
    el.classList.add('is-live');
  });
  fit.observe(cv);
  const look = new IntersectionObserver(([e]) => { seen = e.isIntersecting; start(); }, { threshold: 0.1 });
  look.observe(cv);

  return {
    pick,
    step: (by) => pick((active + by + N) % N),
    // paused, the open plate stops where it is
    pause: (yes) => { still = yes; if (!yes && clock[active] >= SCENES[active].play) clock[active] = 0; start(); },
    end: () => { cancelAnimationFrame(raf); fit.disconnect(); look.disconnect(); off.abort(); },
  };
}
const RISE = 128; // px an open plate's name rises, to leave room for what it does

export function HeroStack({ locale = 'en' }) {
  const t = STR[locale];
  const el = useRef(null), cv = useRef(null), items = useRef([]), show = useRef(null);
  const [open, setOpen] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    show.current = run({ el: el.current, cv: cv.current, items: items.current, words: STR[locale].signs, opened: setOpen });
    return () => show.current.end();
  }, [locale]);
  const toggle = () => { show.current.pause(!paused); setPaused(!paused); };

  return (
    <div className="hs" ref={el} role="group" aria-label={t.label} style={{ '--rise': `${RISE}px` }}>
      <Poster W={800} H={740} names={t.scenes} className="is-wide" />
      <Poster W={360} H={530} names={t.scenes} className="is-narrow" />
      <canvas ref={cv} aria-hidden="true" />
      <ul>
        {SCENES.map((s, i) => (
          <li key={s.id} ref={(x) => { items.current[i] = x; }} className={i === open ? 'is-open' : undefined} style={{ '--ink': s.ink }}>
            <button type="button" aria-expanded={i === open} onClick={() => show.current.pick(i)}>{t.scenes[s.id][0]}</button>
            <div className="hs-about">
              <p>{t.scenes[s.id][1]}</p>
              <a href={locHref(`products/${s.page}`)} aria-label={`${t.scenes[s.id][0]}: ${t.more}`}>{t.more}</a>
            </div>
          </li>
        ))}
      </ul>
      <div className="hs-ctl">
        <button type="button" className="hs-step" onClick={() => show.current.step(-1)} aria-label={t.prev}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" /></svg></button>
        <button type="button" onClick={toggle} aria-label={paused ? t.play : t.pause}><svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="M8 5.5v13l10-6.5Z" /> : <path d="M9 6v12M15 6v12" />}</svg></button>
        <button type="button" className="hs-step" onClick={() => show.current.step(1)} aria-label={t.next}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" /></svg></button>
      </div>
    </div>
  );
}
