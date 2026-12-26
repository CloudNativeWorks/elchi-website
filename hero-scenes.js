/* The plates of the home hero (hero-stack.jsx) and what happens on each. Ported from the product's
   sign-in page (elchi: src/pages/auth/loginScenes.ts), in the site's colours and both languages.
   A plate is a unit square (u to the lower right, v to the lower left) with heights in plate
   widths; t is seconds since it opened, or SETTLED for a plate that is not playing. Each scene
   shows what the product does; the places, paths and counts in it are only illustration. */

export const C = { ink: '#ffffff', light: '#a9d8e8', red: '#ff8a73', amber: '#f2b866' };
const BLUE = ['#6fb3cc', '#2d7592', '#1d566f'];
const STEEL = ['#eef5f3', '#a9c0c9', '#7f9ba8'];
const DARK = ['#2f5a78', '#1d425c', '#12293b'];
const RED = ['#ff8a73', '#c2412d', '#96301f'];
const AMBER = ['#f2b866', '#c07d1e', '#935c12'];

export const SETTLED = 99;
export const SLOPE = 0.44;
export const THICK = 0.026;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const out = (x) => 1 - (1 - clamp(x)) ** 3;
const span = (t, from, to) => clamp((t - from) / (to - from));

/** Draws on one plate, in plate coordinates. `lift` flattens a closed plate. */
export class Pen {
  /** set while the scene is run once for its shadows: boxes add theirs here and nothing else draws */
  shade;
  constructor(g, cx, cy, w, lift, words = {}) {
    this.g = g;
    this.cx = cx;
    this.cy = cy;
    this.w = w;
    this.lift = lift;
    this.words = words; // the signs in the page's language
  }
  /** the shadows a scene's boxes throw on the plate, to the right, as one shape */
  shadows(draw, alpha) {
    const shade = this.shade = new Path2D();
    draw();
    this.shade = undefined;
    const { g } = this;
    g.save();
    g.beginPath();
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v], i) => { if (i) g.lineTo(...this.at(u, v)); else g.moveTo(...this.at(u, v)); });
    g.clip();
    g.fillStyle = `rgba(4,10,24,${alpha})`;
    g.fill(shade);
    g.restore();
  }
  at(u, v, h = 0) {
    return [this.cx + (u - v) * this.w / 2, this.cy + (u + v - 1) * this.w / 2 * SLOPE - h * this.w * this.lift];
  }
  face(points, fill) {
    if (this.shade) return;
    const { g } = this;
    g.beginPath();
    points.forEach((p, i) => { const [x, y] = this.at(...p); if (i)
      g.lineTo(x, y);
    else g.moveTo(x, y); });
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }
  /** a box standing on the plate, its middle at u, v */
  box(u, v, du, dv, h, [top, left, right], from = 0) {
    if (h <= 0) return;
    const a = u - du / 2, b = u + du / 2, c = v - dv / 2, d = v + dv / 2, z = from + h;
    if (this.shade) {
      const near = from * 0.55, far = z * 0.55;
      [[a + near, d - near], [a + near, c - near], [a + far, c - far], [b + far, c - far], [b + far, d - far], [b + near, d - near]].forEach(([x, y], i) => {
        const at = this.at(x, y);
        if (i) this.shade?.lineTo(...at);
        else this.shade?.moveTo(...at);
      });
      this.shade.closePath();
      return;
    }
    this.face([[a, d, from], [b, d, from], [b, d, z], [a, d, z]], left);
    this.face([[b, c, from], [b, d, from], [b, d, z], [b, c, z]], right);
    this.face([[a, c, z], [b, c, z], [b, d, z], [a, d, z]], top);
  }
  line(points, color, width = 1.2, dash) {
    if (this.shade) return;
    const { g } = this;
    g.beginPath();
    points.forEach((p, i) => { const [x, y] = this.at(...p); if (i)
      g.lineTo(x, y);
    else g.moveTo(x, y); });
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash ?? []);
    g.stroke();
    g.setLineDash([]);
  }
  /** a ring lying on the plate */
  ring(u, v, r, color, width = 1.5) {
    if (this.shade) return;
    const [x, y] = this.at(u, v);
    this.g.beginPath();
    this.g.ellipse(x, y, r * this.w * 0.7, r * this.w * 0.7 * SLOPE, 0, 0, 7);
    this.g.strokeStyle = color;
    this.g.lineWidth = width;
    this.g.stroke();
  }
  /** a request `p` (0..1) of the way along a path, with its tail; `big` is the one we follow */
  mover(path, p, color = C.ink, big = false, tail = 0.16) {
    if (this.shade || p <= 0 || p >= 1 + tail) return;
    const { g } = this, n = 14;
    if (p < 1) this.dot(...along(path, p), '#17324a', big ? 7 : 4);
    const tailOf = (paint, more) => {
      g.strokeStyle = paint;
      let [x0, y0] = this.at(...along(path, p - tail));
      for (let i = 1; i <= n; i++) {
        const [x, y] = this.at(...along(path, p - tail + tail * i / n));
        g.globalAlpha = (i / n) ** 1.6;
        g.lineWidth = (big ? 4.5 : 2.6) * (0.4 + 0.6 * i / n) + more;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
        [x0, y0] = [x, y];
      }
    };
    // a dark edge, to be seen on the pale page past the plate
    tailOf('#17324a', big ? 3 : 2);
    tailOf(color, 0);
    g.globalAlpha = 1;
    if (p < 1) this.dot(...along(path, p), color, big ? 5 : 2.8);
  }
  dot(u, v, h, color, r) {
    if (this.shade) return;
    const [x, y] = this.at(u, v, h);
    this.g.beginPath();
    this.g.arc(x, y, r, 0, 7);
    this.g.fillStyle = color;
    this.g.fill();
  }
  /** words standing at a point; small plates go without */
  say(u, v, h, words, color, alpha = 1, align = 'left') {
    if (this.shade || alpha <= 0.01 || this.w < 330) return;
    const { g } = this, [x, y] = this.at(u, v, h);
    g.globalAlpha = alpha;
    g.font = '600 13px "Hanken Grotesk", system-ui, sans-serif';
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 4;
    g.strokeStyle = '#17324a';
    words = this.words[words] ?? words;
    g.strokeText(words, x, y);
    g.fillStyle = color;
    g.fillText(words, x, y);
    g.globalAlpha = 1;
  }
  /** a small sign on a stem, `stem` px above its point (below, when negative) */
  tag(u, v, h, words, color, shown, stem = 16) {
    const alpha = shown * clamp((this.lift - 0.75) / 0.25); // gone before its plate closes
    if (this.shade || alpha <= 0.01 || this.w < 330) return;
    const { g } = this, [x, y0] = this.at(u, v, h), high = 21;
    const y = y0 - stem * (0.6 + 0.4 * alpha), mid = y - Math.sign(stem) * high / 2;
    g.globalAlpha = alpha;
    g.font = '600 13px "Hanken Grotesk", system-ui, sans-serif';
    words = this.words[words] ?? words;
    const wide = g.measureText(words).width + 16;
    g.strokeStyle = color;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x, y);
    g.stroke();
    this.dot(u, v, h, color, 2);
    g.beginPath();
    g.roundRect(x - wide / 2, mid - high / 2, wide, high, 5);
    g.fillStyle = '#0d1b26';
    g.fill();
    g.stroke();
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, x, mid + 0.5);
    g.globalAlpha = 1;
  }
}
function along(path, p) {
  const q = clamp(p), lens = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], ((path[i][2] ?? 0) - (path[i - 1][2] ?? 0)) * 2);
    lens.push(l);
    total += l;
  }
  let left = q * total;
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i] || i === lens.length - 1) {
      const f = lens[i] ? left / lens[i] : 0, a = path[i], b = path[i + 1], z = a[2] ?? 0;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, z + ((b[2] ?? 0) - z) * f];
    }
    left -= lens[i];
  }
  return [path[0][0], path[0][1], path[0][2] ?? 0];
}

// ---- GSLB: visitors go to a near site; a site that fails leaves the answer ----

// land, by row from 72° north to 47° south: [first, last] columns, 8° each
const LAND = [
  [1, 3, 5, 12, 14, 18, 30, 42], [1, 4, 5, 13, 15, 16, 19, 19, 23, 43], [2, 2, 5, 9, 12, 13, 21, 21, 23, 23, 25, 38, 41, 41],
  [6, 14, 21, 38], [6, 13, 20, 20, 22, 38, 39, 39], [6, 12, 20, 20, 24, 24, 25, 36, 38, 38], [7, 11, 20, 36],
  [8, 9, 11, 11, 19, 28, 30, 32, 34, 36], [9, 10, 19, 27, 30, 31, 33, 34, 36, 36], [11, 14, 20, 26, 31, 31, 34, 34, 36, 36],
  [12, 14, 22, 26, 33, 33, 35, 36], [12, 16, 23, 26, 34, 34, 36, 36, 38, 39], [12, 16, 23, 26, 37, 38], [13, 16, 23, 25, 27, 27, 35, 39],
  [13, 15, 23, 25, 35, 40], [12, 14, 24, 24, 36, 36, 38, 39], [12, 13, 39, 39, 42, 42], [12, 13],
];
const DOTS = LAND.flatMap((row, r) => {
  const xs = [];
  for (let i = 0; i < row.length; i += 2)
    for (let c = row[i]; c <= row[i + 1]; c++)
      xs.push([0.04 + 0.92 * c / 43, 0.14 + 0.7 * r / 17]);
  return xs;
});
const SITES = { va: [0.285, 0.347], fra: [0.52, 0.27], gru: [0.37, 0.684], sin: [0.77, 0.555] };
const VISITORS = [
  { at: [0.18, 0.321], to: 'va', d: 0 }, { at: [0.24, 0.438], to: 'va', d: 0.7 }, { at: [0.47, 0.386], to: 'fra', else: 'va', d: 0.3 },
  { at: [0.62, 0.321], to: 'fra', else: 'sin', d: 0.9 }, { at: [0.71, 0.412], to: 'sin', d: 0.2 }, { at: [0.85, 0.684], to: 'sin', d: 1.0 },
  { at: [0.33, 0.555], to: 'gru', d: 0.5 }, { at: [0.8, 0.296], to: 'sin', d: 0.6 },
];
const ME = [0.5, 0.516];
const FAILS = 1.9;
const arc = (a, b) => {
  const top = 0.06 + 0.42 * Math.hypot(a[0] - b[0], a[1] - b[1]);
  return Array.from({ length: 17 }, (_, i) => { const f = i / 16; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, top * 4 * f * (1 - f)]; });
};
const gslb = (pen, t) => {
  const { g } = pen, r = Math.max(1, pen.w * 0.0042);
  if (!pen.shade) {
    g.beginPath();
    for (const [u, v] of DOTS) {
      const [x, y] = pen.at(u, v);
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, 7);
    }
    g.fillStyle = '#5f9db5';
    g.fill();
  }
  const down = t !== SETTLED && t > FAILS;
  Object.keys(SITES).forEach(k => {
    const [u, v] = SITES[k], bad = k === 'fra' && down;
    if (bad) pen.ring(u, v, 0.03 + 0.05 * ((t * 0.9) % 1), `rgba(255,138,115,${1 - (t * 0.9) % 1})`);
    else pen.ring(u, v, 0.045, 'rgba(169,216,232,0.5)');
    pen.box(u, v, 0.036, 0.036, bad ? 0.075 - 0.045 * out((t - FAILS) / 0.5) : 0.075, bad ? RED : STEEL);
  });
  if (t === SETTLED) return;
  for (const x of VISITORS) {
    for (let k = 0; k < 4; k++) {
      const start = 0.5 + x.d + k * 1.3;
      if (t < start) break;
      const to = x.else && start + 0.5 > FAILS ? x.else : x.to, path = arc(x.at, SITES[to]), p = (t - start) / 0.95;
      if (p < 1.5) pen.line(path, `rgba(169,216,232,${0.4 * (1 - clamp((p - 0.9) / 0.6))})`, 1);
      pen.mover(path, p, C.light);
    }
    pen.dot(x.at[0], x.at[1], 0, C.light, r * 1.7);
  }
  // ours: its near site has failed, so it is answered with another
  pen.dot(ME[0], ME[1], 0, C.ink, 4.5);
  pen.ring(ME[0], ME[1], 0.02 + 0.05 * ((t * 1.1) % 1), `rgba(255,255,255,${1 - (t * 1.1) % 1})`);
  const path = arc(ME, SITES.gru);
  if (t > 2.7) pen.line(path, 'rgba(255,255,255,0.35)', 1.2);
  pen.mover(path, (t - 2.7) / 1.3, C.ink, true);
  pen.tag(SITES.fra[0], SITES.fra[1], 0.03, 'Site down', '#ffb8a8', span(t, FAILS, FAILS + 0.3), 30);
};

// ---- TLS certificates: one runs out and is renewed before it does ----

const LOCKS = [{ u: 0.2, left: 0.8 }, { u: 0.5, left: 0.42 }, { u: 0.8, left: 0.62 }];
const LOCK_V = 0.5, RENEWS = 2.0;
const UPRIGHT = 0.635; // a height that looks as long as the same length along u
const TUBE = ['#3f5b69', '#7393a0', '#a5bfc8', '#d6e4e6', '#fafdfc']; // the shackle's steel, from its edge to its shine

const mix = (a, b, k) => `#${[1, 3, 5].map((i) => {
  const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
  return Math.round(x + (y - x) * clamp(k)).toString(16).padStart(2, '0');
}).join('')}`;

/** a padlock standing on the plate; `open` (0..1) lifts its shackle and turns it on its left leg */
const padlock = (pen, u, v, open, tone) => {
  const wide = 0.19, deep = 0.09, high = 0.125, round = 0.026, reach = 0.056;
  const near = v + deep / 2, far = v - deep / 2;
  if (pen.shade) { pen.box(u, v, wide, deep, high, BLUE); return; }
  // the body: a rounded front, carried back
  const rim = [[1, 1], [1, 0], [0, 0], [0, 1]].flatMap(([right, up], c) => Array.from({ length: 7 }, (_, k) => {
    const a = Math.PI / 2 * (1 - c - k / 6), nx = Math.cos(a), nz = Math.sin(a);
    return { nx, nz, x: u + (right ? 1 : -1) * (wide / 2 - round) + round * nx, z: (up ? high - round * UPRIGHT : round * UPRIGHT) + round * UPRIGHT * nz };
  }));
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % rim.length], nx = (p.nx + q.nx) / 2, nz = (p.nz + q.nz) / 2;
    if (nx * UPRIGHT + nz * SLOPE <= 0) return;
    const color = mix(tone(2), tone(0), nz <= 0 ? 0 : nz ** 1.5), side = [[p.x, near, p.z], [q.x, near, q.z], [q.x, far, q.z], [p.x, far, p.z]];
    pen.face(side, color);
    pen.line([...side, side[0]], color, 0.6);
  });
  const front = rim.map((p) => [p.x, near, p.z]);
  pen.face(front, tone(1));
  pen.line(front.slice(14).concat(front.slice(0, 7)), 'rgba(255,255,255,0.38)', Math.max(0.6, pen.w * 0.0022));
  // the keyhole in its plate
  const disc = (r, z) => Array.from({ length: 24 }, (_, k) => [u + r * Math.cos(Math.PI * k / 12), near, z + r * UPRIGHT * Math.sin(Math.PI * k / 12)]);
  pen.face(disc(0.036, high * 0.47), mix(tone(1), tone(2), 0.75));
  pen.line(disc(0.036, high * 0.47).slice(12), 'rgba(255,255,255,0.3)', Math.max(0.5, pen.w * 0.0018));
  pen.face(disc(0.0125, high * 0.53), '#0a1a26');
  pen.face([[u - 0.005, near, high * 0.52], [u + 0.005, near, high * 0.52], [u + 0.009, near, high * 0.34], [u - 0.009, near, high * 0.34]], '#0a1a26');
  // the shackle, out of its two holes
  const { g } = pen, thick = pen.w * 0.022, lift = 0.04 * open, turn = -0.6 * open; // away from us, so the gap shows
  const foot = (x, y, z, r, color) => {
    const [sx, sy] = pen.at(x, y, z);
    g.beginPath(); g.ellipse(sx, sy, r, r * SLOPE, 0, 0, 7); g.fillStyle = color; g.fill();
  };
  const on = (d) => [u - reach + d * Math.cos(turn), v + d * Math.sin(turn)];
  [u - reach, u + reach].forEach((x) => foot(x, v, high, thick * 0.78, mix(tone(2), '#0a1a26', 0.55)));
  const bend = high + 0.044 + lift, free = Math.max(high, high + lift - 0.012);
  const bow = [[...on(0), high], ...Array.from({ length: 25 }, (_, k) => {
    const a = Math.PI * k / 24;
    return [...on(reach * (1 - Math.cos(a))), bend + reach * UPRIGHT * Math.sin(a)];
  }), [...on(2 * reach), free]];
  foot(...on(0), high, thick / 2, TUBE[0]);
  foot(...on(2 * reach), free, thick / 2, TUBE[0]);
  g.save();
  g.lineJoin = 'round';
  TUBE.forEach((color, i) => {
    if (i) g.translate(-thick * 0.045, -thick * 0.03);
    pen.line(bow, color, thick * (1 - i * 0.215));
  });
  g.restore();
};

const certificates = (pen, t) => {
  const still = t === SETTLED;
  const states = LOCKS.map((lock, i) => {
    const due = i === 1 && !still, fresh = due && t > RENEWS, age = t - RENEWS;
    const left = still ? lock.left : due ? (fresh ? out(age / 0.7) : lock.left * (1 - 0.8 * span(t, 0.3, RENEWS))) : lock.left - 0.01 * t;
    return { u: lock.u, due, fresh, age, left, late: due && !fresh ? clamp((0.27 - left) / 0.05) : 0 };
  });
  // the time each has left, round its foot
  if (!pen.shade) states.forEach(({ u, left, late, fresh, age }) => {
    const [x, y] = pen.at(u, LOCK_V), r = pen.w * 0.096;
    for (const [part, color] of [[1, 'rgba(124,196,220,0.2)'], [left, mix(C.light, C.amber, late)]]) {
      pen.g.beginPath();
      pen.g.ellipse(x, y, r, r * SLOPE, 0, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * part);
      pen.g.strokeStyle = color; pen.g.lineWidth = Math.max(1.5, pen.w * 0.007); pen.g.stroke();
    }
    if (fresh && age < 1) pen.ring(u, LOCK_V, 0.137 + 0.16 * age, `rgba(255,255,255,${1 - age})`, 2);
  });
  // the padlocks; one opens while its new certificate goes in, and shines for a moment
  states.forEach(({ u, due, fresh, age, late }) => {
    const open = due ? ease(span(t, RENEWS - 0.35, RENEWS)) * (1 - ease(span(t, RENEWS + 0.4, RENEWS + 0.75))) : 0;
    const [to, k] = fresh ? [STEEL, 0.4 * (1 - span(age, 0.5, 1.4))] : [AMBER, late];
    padlock(pen, u, LOCK_V, open, (face) => mix(BLUE[face], to[face], k));
  });
  if (pen.shade) return;
  if (still) return;
  LOCKS.forEach((lock, i) => {
    if (i !== 1) for (let k = 0; k < 4; k++)
        pen.mover([[lock.u, 0.99], [lock.u, LOCK_V + 0.12]], (t - 0.4 - i * 0.25 - k) / 0.7, C.light);
  });
  pen.mover([[0.37, 0.684], [0.5, 0.684], [0.5, LOCK_V + 0.1]], (t - 0.75) / 0.8, C.ink, true);
  pen.mover([[0.5, LOCK_V + 0.1], [0.5, 0.86], [0.37, 0.86]], (t - 3) / 0.9, C.ink, true);
  pen.tag(0.5, LOCK_V + 0.16, 0, late(t) ? 'Expiring' : 'Renewed', late(t) ? '#f7cf93' : C.ink, late(t) ? span(t, 1.3, 1.5) : span(t, RENEWS, RENEWS + 0.3) * (1 - span(t, 3, 3.3)), -18);
};
function late(t) { return t < RENEWS; }

// ---- WAF: a wall that opens for a request and stops an attack ----

const WALL_V = 0.47, COLS = 12, ROWS = 4, BRICK = 0.036;
const HITS = [{ u: 0.79, at: 1.1, name: 'SQL injection' }, { u: 0.12, at: 2.0, name: 'XSS' }, { u: 0.62, at: 2.7, name: 'Path traversal' }];
const PASSES = [{ u: 0.54, at: 0.9 }, { u: 0.37, at: 2.3 }, { u: 0.88, at: 3.0 }];
const waf = (pen, t) => {
  const still = t === SETTLED, laneTo = (u, v) => [[u, 0.98, 0.03], [u, v, 0.03]];
  for (let c = 0; c < COLS; c++)
    pen.line([[(c + 0.5) / COLS, 0.99], [(c + 0.5) / COLS, 0.03]], 'rgba(124,196,220,0.14)', 1);
  // behind the wall first
  if (!still) for (const x of PASSES)
      pen.mover([[x.u, WALL_V, 0.03], [x.u, 0.09, 0.03]], (t - x.at - 0.75) / 0.8, C.ink, x.u === 0.37);
  for (let c = 0; c < COLS; c++) {
    const u = (c + 0.5) / COLS;
    const gate = still ? undefined : PASSES.find(x => Math.floor(x.u * COLS) === c);
    const open = gate ? ease(span(t, gate.at + 0.3, gate.at + 0.6)) * (1 - ease(span(t, gate.at + 1.5, gate.at + 1.9))) : 0;
    const hit = still ? undefined : HITS.find(x => Math.abs(x.u - u) < 1.45 / COLS);
    const heat = hit ? span(t, hit.at + 0.7, hit.at + 0.74) * (1 - span(t, hit.at + 1.3, hit.at + 2.2)) : 0;
    const near = hit && Math.floor(hit.u * COLS) === c;
    for (let r = 0; r < ROWS; r++) {
      const z = r * BRICK - open * ROWS * BRICK, h = Math.min(BRICK - 0.005, z + BRICK - 0.005);
      const hot = heat > (near ? [0.05, 0.05, 0.5, 2] : [0.3, 0.7, 2, 2])[r];
      pen.box(u, WALL_V, 1 / COLS - 0.006, 0.05, h, hot ? RED : r === ROWS - 1 ? STEEL : BLUE, Math.max(0, z));
    }
  }
  if (still) return;
  for (const x of HITS) {
    const p = (t - x.at) / 0.7;
    pen.mover(laneTo(x.u, WALL_V + 0.03), p, C.red);
    if (p > 1 && p < 2) pen.ring(x.u, WALL_V + 0.05, 0.02 + 0.07 * (p - 1), `rgba(255,138,115,${2 - p})`, 2);
    pen.say(x.u, WALL_V + 0.17, 0, x.name, '#ffb8a8', span(t, x.at + 0.6, x.at + 0.8) * (1 - span(t, x.at + 1.9, x.at + 2.3)), 'center');
  }
  for (const x of PASSES)
    pen.mover(x.u === 0.37 ? [[0.37, 0.86, 0.03], [0.37, WALL_V, 0.03]] : laneTo(x.u, WALL_V), (t - x.at) / 0.75, C.ink, x.u === 0.37);
};

// ---- API security: a key, a schema and a limit to pass ----

const HOOPS = [{ u: 0.44, name: 'Key' }, { u: 0.64, name: 'Schema' }, { u: 0.84, name: 'Rate limit' }];
const LANE = 0.62, HIGH = 0.165;
const CALLS = [{ at: 0.7 }, { at: 1.1, stop: 0 }, { at: 1.6, mine: true }, { at: 2.2, stop: 1 }, { at: 2.6 }, { at: 2.85, stop: 2 }, { at: 3.1, stop: 2 }, { at: 3.35, stop: 2 }];
const RUN = 1.7;
const apiSecurity = (pen, t) => {
  const still = t === SETTLED;
  pen.face([[0.02, LANE - 0.06], [0.98, LANE - 0.06], [0.98, LANE + 0.06], [0.02, LANE + 0.06]], 'rgba(124,196,220,0.12)');
  const spot = (c) => {
    const from = c.mine ? 0.37 : 0.02, to = c.stop === undefined ? 0.95 : HOOPS[c.stop].u - 0.03;
    const u = from + (0.95 - from) * (t - c.at) / RUN;
    return { u: Math.min(u, to), done: u >= to, since: t - c.at - RUN * (to - from) / (0.95 - from), from, to };
  };
  const calls = still ? [] : CALLS.filter(c => t > c.at).map(c => ({ c, ...spot(c) }));
  const draw = (lo, hi) => calls.forEach(({ c, u, done, since, from, to }) => {
    if (u < lo || u >= hi) return;
    const color = c.stop === undefined ? C.ink : c.stop === 2 ? C.amber : C.red;
    if (!done || c.stop === undefined) pen.mover([[from, LANE, 0.05], [to, LANE, 0.05]], (u - from) / (to - from) + (done ? since : 0), done || c.stop === undefined ? C.ink : u > to - 0.12 ? color : C.ink, c.mine);
    else if (since < 0.7) {
      pen.dot(u, LANE, 0.05 * (1 - since), color, 4 * (1 - since / 0.7));
      pen.ring(u, LANE, 0.02 + 0.12 * since, color, 2 * (1 - since / 0.7));
    }
  });
  let lo = -1;
  HOOPS.forEach((hoop, i) => {
    draw(lo, hoop.u);
    lo = hoop.u;
    const stopped = calls.find(x => x.c.stop === i && x.done && x.since < 0.6), passed = calls.some(x => x.u > hoop.u && x.u < hoop.u + 0.1);
    const paint = stopped ? (i === 2 ? AMBER : RED) : passed ? STEEL : BLUE;
    pen.box(hoop.u, LANE - 0.17, 0.035, 0.035, HIGH, paint);
    pen.box(hoop.u, LANE + 0.17, 0.035, 0.035, HIGH, paint);
    pen.box(hoop.u, LANE, 0.035, 0.375, 0.035, paint, HIGH); // rests on both posts
    if (!still) pen.say(hoop.u, LANE + 0.23, 0, hoop.name, C.ink, span(t, 0.5, 0.9), 'right');
  });
  draw(lo, 2);
  // ours arrives on the lane from where the wall let it through
  if (!still) pen.mover([[0.37, 0.09, 0.05], [0.37, LANE, 0.05]], (t - 0.75) / 0.85, C.ink, true);
};

// ---- API discovery: endpoints appear as traffic reaches them ----

const ROOT = [0.9, 0.5], FORK = 0.72;
const FOUND = [
  { u: 0.6, v: 0.18, at: 0.8, path: '/orders' }, { u: 0.34, v: 0.18, at: 1.5, path: '/orders/{id}' },
  { u: 0.4, v: 0.5, at: 1.1, path: '/login' }, { u: 0.2, v: 0.62, at: 2.7, path: '/chat' },
  { u: 0.52, v: 0.84, at: 1.8, path: '/users/{id}' }, { u: 0.18, v: 0.84, at: 2.3, path: '/export', shadow: true },
];
const wayTo = (x) => [ROOT, [FORK, 0.5], [FORK, x.v], [x.u, x.v]];
const apiDiscovery = (pen, t) => {
  const still = t === SETTLED;
  for (const x of FOUND)
    if (still || t > x.at + 0.7) pen.line(wayTo(x), x.shadow ? 'rgba(242,184,102,0.6)' : 'rgba(124,196,220,0.55)', 1.6);
  pen.box(0.9, 0.5, 0.09, 0.09, 0.05, DARK);
  for (const x of FOUND) {
    if (!still) for (let k = 0; k < 3; k++) {
        const mine = x.path === '/chat' && k === 0;
        pen.mover(wayTo(x), (t - x.at - k * 1.25) / 0.8, x.shadow ? C.amber : C.ink, mine, 0.2);
      }
    const grown = still ? 1 : out(span(t, x.at + 0.7, x.at + 1.1));
    if (grown > 0) pen.box(x.u, x.v, 0.085, 0.085, 0.07 * grown, x.shadow ? AMBER : STEEL);
    if (!still && grown > 0 && grown < 1) pen.ring(x.u, x.v, 0.04 + 0.08 * grown, `rgba(255,255,255,${1 - grown})`);
  }
  if (!still) for (const x of FOUND)
      pen.say(x.u + 0.085, x.v + 0.085, 0, x.path, x.shadow ? '#f7cf93' : C.ink, span(t, x.at + 0.8, x.at + 1.1), 'center');
};

// ---- AI gateway: one address, several providers, tokens counted ----

const HUB = [0.42, 0.5], MODELS = [0.16, 0.5, 0.84], BREAKS = 2.0;
const ASKS = [
  { at: 0.5, to: 0 }, { at: 0.85, to: 1 }, { at: 1.2, to: 2 }, { at: 1.5, to: 1 }, { at: 1.9, to: 0 },
  { at: 2.2, to: 1, then: 2, mine: true }, { at: 2.6, to: 0 }, { at: 3.0, to: 2 }, { at: 3.3, to: 0 },
];
const X4 = [0.8, 0.84];
const aiGateway = (pen, t) => {
  const still = t === SETTLED, broken = !still && t > BREAKS;
  pen.line([[0.02, 0.5], [0.8, 0.5]], 'rgba(124,196,220,0.45)', 1.6);
  MODELS.forEach((v, i) => pen.line([HUB, [0.6, 0.5], [0.6, v], [0.8, v]], broken && i === 1 ? 'rgba(255,138,115,0.6)' : 'rgba(124,196,220,0.45)', 1.6, broken && i === 1 ? [4, 5] : undefined));
  // a provider, and the tokens it has served stacked on it
  const tower = (i) => {
    const v = MODELS[i], bad = broken && i === 1;
    const served = still ? [5, 3, 4][i] : 1 + ASKS.filter(a => (a.then ?? a.to) === i && t > a.at + (a.then === undefined ? 1.2 : 1.9)).length;
    pen.box(0.8, v, 0.14, 0.14, 0.03, bad ? RED : DARK);
    for (let k = 0; k < served; k++)
      pen.box(0.8, v, 0.1, 0.1, 0.02, bad ? RED : k === served - 1 ? STEEL : BLUE, 0.036 + k * 0.026);
  };
  // drawn from the back, so requests pass behind what stands in front of them
  const each = (draw) => { if (!still)
    ASKS.forEach(draw); };
  each(a => pen.mover([a.mine ? [0.2, 0.62] : [0.02, 0.5], ...(a.mine ? [[0.2, 0.5]] : []), HUB], (t - a.at) / 0.55, C.ink, a.mine, 0.3));
  tower(0);
  pen.box(HUB[0], HUB[1], 0.17, 0.17, 0.09, BLUE);
  pen.box(HUB[0], HUB[1], 0.09, 0.09, 0.03, STEEL, 0.09);
  each(a => {
    if (a.then === undefined) return pen.mover([[0.52, 0.5], [0.6, 0.5], [0.6, MODELS[a.to]], [0.72, MODELS[a.to]]], (t - a.at - 0.6) / 0.6, a.to === 1 && t > BREAKS ? C.red : C.ink, false, 0.3);
    pen.mover([[0.52, 0.5], [0.71, 0.5]], (t - a.at - 0.6) / 0.35, C.ink, true, 0.3);
    pen.mover([[0.71, 0.5], [0.6, 0.5], [0.6, X4[1]], [0.72, X4[1]]], (t - a.at - 1.05) / 0.8, C.ink, true, 0.3);
  });
  tower(1);
  tower(2);
  if (still) return;
  pen.tag(0.8, 0.5, 0.036 + 0.026 * 4, 'Provider down', '#ffb8a8', span(t, BREAKS, BREAKS + 0.3));
  pen.tag(0.87, 0.91, 0, 'Fallback', C.ink, span(t, BREAKS + 1.1, BREAKS + 1.4), -20);
};

// ---- Kubernetes discovery: nodes come and go, the endpoint list follows ----

const POST = [0.84, 0.9];
const NODES = [
  { u: 0.24, v: 0.29, on: -1 }, { u: 0.53, v: 0.29, on: -1 }, { u: 0.82, v: 0.29, on: 1.6 },
  { u: 0.24, v: 0.6, on: -1, off: 2.4 }, { u: 0.53, v: 0.6, on: 0.9 }, { u: 0.82, v: 0.6, on: 2.9 },
];
const kubernetes = (pen, t) => {
  const still = t === SETTLED;
  const up = (n) => still ? 1 : (n.on < 0 ? 1 : out(span(t, n.on, n.on + 0.5))) * (n.off ? 1 - ease(span(t, n.off, n.off + 0.5)) : 1);
  const way = (n) => [POST, [0.68, 0.9], [0.68, n.v + 0.14], [n.u, n.v + 0.14], [n.u, n.v + 0.08]];
  pen.face([[0.1, 0.16], [0.95, 0.16], [0.95, 0.77], [0.1, 0.77]], 'rgba(124,196,220,0.1)');
  const row = (v) => {
    const nodes = NODES.filter(n => n.v === v);
    for (const n of nodes) {
      const h = up(n);
      if (h <= 0.02) {
        pen.line([[n.u - 0.08, n.v - 0.08], [n.u + 0.08, n.v - 0.08], [n.u + 0.08, n.v + 0.08], [n.u - 0.08, n.v + 0.08], [n.u - 0.08, n.v - 0.08]], 'rgba(124,196,220,0.4)', 1, [3, 4]);
        continue;
      }
      const fresh = !still && n.on > 0 && t < n.on + 1.2, going = !still && n.off !== undefined && t > n.off;
      if (fresh) pen.ring(n.u, n.v, 0.12 + 0.1 * (t - n.on), `rgba(255,255,255,${1 - (t - n.on) / 1.2})`);
      for (let k = 0; k < 3; k++)
        pen.box(n.u, n.v, 0.16, 0.16, 0.034 * h, going ? RED : fresh || k === 2 ? STEEL : BLUE, k * 0.042 * h);
    }
    for (const n of nodes)
      if (up(n) > 0.05) pen.line(way(n), `rgba(124,196,220,${0.6 * up(n)})`, 1.6);
    if (!still) for (const n of nodes)
        for (let k = 0; k < 5; k++) {
          const i = NODES.indexOf(n), at = 0.5 + i * 0.17 + k * 0.95, mine = i === 4 && k === 2;
          if (at > n.on + 0.5 && (n.off === undefined || at + 0.7 < n.off)) pen.mover(way(n), (t - at) / 0.8, mine ? C.ink : C.light, mine, 0.18);
        }
  };
  row(NODES[0].v);
  row(NODES[3].v);
  pen.box(POST[0], POST[1], 0.13, 0.13, 0.06, DARK);
  if (still) return;
  pen.tag(0.53, 0.6, 0.12, 'New node', C.ink, span(t, 1.1, 1.4) * (1 - span(t, 2.2, 2.5)));
  pen.tag(0.24, 0.6, 0, 'Node gone', '#ffb8a8', span(t, 2.6, 2.9), 20);
};

// ---- Load balancing: the next request goes where there is room ----

const LB = [0.27, 0.5], UPS = [0.14, 0.38, 0.62, 0.86], SICK = 2.5;
const LOADS = [0.75, 0.25, 0.5, 0.15];
// who takes each request: the least loaded, and never the one that is unwell
const DEALT = (() => {
  const load = [...LOADS], deals = [];
  for (let at = 0.5; at < 3.9; at += 0.2) {
    const open = load.map((x, i) => [x, i]).filter(([, i]) => i !== 1 || at < SICK);
    const to = open.reduce((a, b) => (b[0] < a[0] ? b : a))[1];
    load[to] += 0.11;
    for (let i = 0; i < 4; i++)
      load[i] = Math.max(0.1, load[i] - 0.022);
    deals.push({ at, to });
  }
  return deals;
})();
const MINE = DEALT.findIndex(d => d.at > 1.5 && d.to === 2);
const loadBalancing = (pen, t) => {
  const still = t === SETTLED, sick = !still && t > SICK;
  const way = (v) => [[LB[0] + 0.07, 0.5], [0.5, 0.5], [0.5, v], [0.74, v]];
  pen.line([[0.02, 0.5], [0.5, 0.5]], 'rgba(124,196,220,0.45)', 1.6);
  UPS.forEach((v, i) => pen.line(way(v), sick && i === 1 ? 'rgba(255,138,115,0.6)' : 'rgba(124,196,220,0.45)', 1.6, sick && i === 1 ? [4, 5] : undefined));
  if (!still) DEALT.forEach((d, i) => {
      if (i !== MINE) pen.mover([[0.02, 0.5], [LB[0], 0.5]], (t - d.at + 0.15) / 0.35, C.light, false, 0.4);
    });
  pen.box(LB[0], LB[1], 0.12, 0.3, 0.07, BLUE);
  if (!still) {
    pen.mover([[0.53, 0.6], [0.4, 0.6], [LB[0] + 0.06, 0.6]], (t - 0.75) / 0.6, C.ink, true);
    DEALT.forEach((d, i) => pen.mover(way(UPS[d.to]), (t - d.at - 0.25) / 0.5, i === MINE ? C.ink : C.light, i === MINE, 0.3));
  }
  UPS.forEach((v, i) => {
    const bad = sick && i === 1;
    let load = still ? 0.45 : LOADS[i];
    if (!still) for (const d of DEALT) {
        const f = ease(span(t, d.at + 0.75, d.at + 0.95));
        load = Math.max(0.1, load + (d.to === i ? 0.11 * f : 0) - 0.022 * f);
      }
    if (bad) load *= 1 - 0.85 * ease(span(t, SICK, SICK + 0.5));
    pen.box(0.82, v, 0.17, 0.17, 0.025, bad ? RED : DARK);
    pen.box(0.82, v, 0.12, 0.12, 0.2 * Math.min(1, load), bad ? RED : BLUE, 0.025);
    pen.box(0.82, v, 0.12, 0.12, 0.008, bad ? RED : STEEL, 0.025 + 0.2 * Math.min(1, load));
  });
  if (still) return;
  pen.tag(0.82, UPS[1], 0.07, 'Unhealthy', '#ffb8a8', span(t, SICK + 0.2, SICK + 0.5), 34);
};

// ---- Live updates: a change reaches every proxy, traffic keeps going ----

const RINGS = [0.15, 0.5, 0.85];
const FLEET = RINGS.flatMap(u => RINGS.map(v => ({ u, v }))).filter(p => p.u !== 0.5 || p.v !== 0.5);
const PUBLISH = [1.0, 2.7], REACH = 0.62;
const liveUpdates = (pen, t) => {
  const still = t === SETTLED;
  for (const u of RINGS)
    pen.line([[u, 0.99], [u, 0.01]], 'rgba(124,196,220,0.35)', 1.4);
  const wave = still ? undefined : PUBLISH.find(p => t >= p && t < p + 1);
  if (wave !== undefined) {
    const f = t - wave;
    for (const p of FLEET)
      pen.line([[0.5, 0.5], [0.5 + (p.u - 0.5) * out(f / 0.7), 0.5 + (p.v - 0.5) * out(f / 0.7)]], `rgba(255,255,255,${0.7 * (1 - f)})`, 1.4);
    pen.ring(0.5, 0.5, 0.75 * f, `rgba(255,255,255,${1 - f})`, 2.2);
  }
  if (!still) {
    [RINGS[0], RINGS[2]].forEach((u, i) => {
      for (let k = 0; k < 9; k++)
        pen.mover([[u, 0.99], [u, 0.01]], (t - i * 0.25 - k * 0.5) / 1.3, C.light, false, 0.1);
    });
    pen.mover([[0.8, 0.62], [RINGS[2], 0.6], [RINGS[2], 0.01]], (t - 0.75) / 1.1, C.ink, true);
  }
  [...FLEET, { u: 0.5, v: 0.5 }].sort((a, b) => a.u + a.v - b.u - b.v).forEach(p => {
    if (p.u === 0.5 && p.v === 0.5) {
      pen.box(0.5, 0.5, 0.2, 0.2, 0.05, DARK);
      pen.box(0.5, 0.5, 0.14, 0.14, 0.12, wave !== undefined && t - wave < 0.35 ? STEEL : BLUE, 0.05);
      return;
    }
    const reach = REACH * Math.hypot(p.u - 0.5, p.v - 0.5) / 0.5;
    const got = still ? 2 : PUBLISH.filter(at => t > at + reach).length, since = got && !still ? t - PUBLISH[got - 1] - reach : 9;
    const hop = since < 0.4 ? 0.03 * Math.sin(Math.PI * since / 0.4) : 0;
    pen.box(p.u, p.v, 0.13, 0.13, 0.035, got ? STEEL : BLUE, hop);
    pen.box(p.u, p.v, 0.13, 0.13, 0.035, got > 1 ? STEEL : BLUE, 0.042 + hop);
    if (since < 0.6) pen.ring(p.u, p.v, 0.08 + 0.1 * since, `rgba(255,255,255,${1 - since / 0.6})`);
  });
  if (still) return;
  for (const at of PUBLISH)
    pen.tag(0.5, 1, -THICK / 2, at === PUBLISH[0] ? 'Publish' : 'Envoy upgrade', C.ink, span(t, at - 0.2, at) * (1 - span(t, at + 1.2, at + 1.5)), -20);
};

/* play: seconds a scene runs; still: the second shown without motion; lands: where the request falls
   on the plate; page: the product it belongs to; edge: its light, on the plate and (ink) on the page */
const CORE = { page: 'core', edge: '#7cc4dc', ink: '#1f7a99' };
const SHIELD = { page: 'api-security', edge: '#ff8a73', ink: '#c2412d' };
export const SCENES = [
  { id: 'gslb', page: 'gslb', edge: '#b5dbb6', ink: '#4d7a55', play: 4.3, still: 3.2, draw: gslb },
  { id: 'tls', ...CORE, play: 4.1, still: 1.8, lands: [0.37, 0.684], draw: certificates },
  { id: 'waf', ...SHIELD, play: 4.4, still: 2.2, lands: [0.37, 0.86], draw: waf },
  { id: 'api', ...SHIELD, play: 4.4, still: 3.05, lands: [0.37, 0.09], draw: apiSecurity },
  { id: 'discovery', page: 'api-discovery', edge: '#7cc4dc', ink: '#1f7a99', play: 4.4, still: 4, lands: [0.9, 0.5], draw: apiDiscovery },
  { id: 'ai', page: 'ai-gateway', edge: '#f2b866', ink: '#9a5b13', play: 4.4, still: 3.6, lands: [0.2, 0.62], draw: aiGateway },
  { id: 'k8s', ...CORE, play: 4.4, still: 3.4, lands: [0.84, 0.9], draw: kubernetes },
  { id: 'lb', ...CORE, play: 4.4, still: 3.2, lands: [0.53, 0.6], draw: loadBalancing },
  { id: 'live', ...CORE, play: 4.4, still: 1.5, lands: [0.8, 0.62], draw: liveUpdates },
];
