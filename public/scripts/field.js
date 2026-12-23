// Particle fields. Each <canvas data-field="…"> gets one slowly drifting form.
// CSS places the form inside its canvas: --fx/--fy (centre, 0–1) and --fs (size, 0–1).
// Pauses off screen and in hidden tabs. Reduced motion gets a single still frame.
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const cursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const phone = window.matchMedia("(max-width: 760px)").matches;
const TAU = Math.PI * 2;
const STILL = 6; // the moment shown in the still frame

// Seeded, so a form looks the same on every visit.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const onSphere = (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
};

// A form calls add(x, y, z, light, driftX, driftY, driftZ, phase) for each particle, in a box of about ±1.
const forms = {
  // Hero: a sphere with an uneven surface and loose wisps around it.
  sphere: {
    count: 9000,
    turn: 0.07,
    tilt: 0.25,
    build(n, rnd, add) {
      const shell = Math.floor(n * 0.8);
      for (let i = 0; i < shell; i++) {
        // Half are spread evenly. The rest gather where the surface swells, like cloud.
        let x, y, z, clump;
        let tries = i % 2 ? 6 : 1;
        do {
          [x, y, z] = onSphere(tries > 1 ? Math.floor(rnd() * shell) : i, shell);
          clump = Math.sin(x * 3.4 + Math.sin(y * 2.6) * 1.4) * Math.cos(z * 2.9 + y * 2.1);
        } while (--tries > 0 && clump < 0.35);
        const r = 0.7 + clump * 0.1 + (rnd() - 0.5) * 0.07;
        const ripple = 0.035 + rnd() * 0.02;
        add(x * r, y * r, z * r, 0.12 + 0.88 * smooth(-0.7, 0.55, clump), x * ripple, y * ripple, z * ripple, x * 3 + y * 4);
      }
      for (let i = shell; i < n; i++) {
        const wisp = i % 6;
        const u = rnd();
        const a = wisp * 1.05 + u * 2.5;
        const r = 0.74 + u * 0.4;
        const fray = 0.015 + u * 0.09;
        const y = Math.sin(wisp * 2.1) * 0.5 + Math.sin(u * 3 + wisp) * 0.3;
        const j = () => (rnd() + rnd() - 1) * fray;
        add(Math.cos(a) * r + j(), y + j(), Math.sin(a) * r + j(), 0.75 * (1 - u) + 0.1, 0.02, 0.03, 0.02, u * 6 + wisp);
      }
    },
  },

  // Club website: a check-in code. The modules are random, so it does not scan.
  code: {
    count: 5200,
    sway: 0.3,
    yaw: -0.42,
    tilt: 0.3,
    build(n, rnd, add) {
      const cells = [];
      const finder = (c, r) => {
        const d = Math.max(Math.abs(c - 3), Math.abs(r - 3));
        return d === 4 ? 0 : d === 3 || d < 2 ? 1 : 0;
      };
      for (let r = 0; r < 21; r++) {
        for (let c = 0; c < 21; c++) {
          const corner = r < 8 && c < 8 ? [c, r] : r < 8 && c > 12 ? [20 - c, r] : r > 12 && c < 8 ? [c, 20 - r] : null;
          if (corner ? finder(...corner) : rnd() < 0.44) cells.push([c, r, corner ? 1 : 0.35 + rnd() * 0.5, rnd() * TAU]);
        }
      }
      for (let i = 0; i < n; i++) {
        const [c, r, light, phase] = cells[i % cells.length];
        const loose = rnd() < 0.14 ? rnd() * 0.6 : 0;
        add(
          (c - 10 + (rnd() - 0.5) * 0.86) * 0.078,
          (r - 10 + (rnd() - 0.5) * 0.86) * 0.078,
          -loose + (rnd() - 0.5) * 0.03,
          loose ? 0.3 : light,
          0, 0, 0.03, phase,
        );
      }
    },
  },

  // Gift officer agent: one stream of requests, a switch, five paths.
  paths: {
    count: 4200,
    sway: 0.22,
    yaw: 0.2,
    tilt: 0.12,
    build(n, rnd, add) {
      const jitter = (s) => (rnd() + rnd() + rnd() - 1.5) * s;
      const lanes = [-0.66, -0.33, 0, 0.33, 0.66];
      const flow = [];
      for (let i = 0; i < n; i++) {
        const kind = rnd();
        const lane = lanes[i % lanes.length];
        if (kind < 0.3) {
          const hub = kind < 0.09;
          const [x, y, z] = onSphere(Math.floor(rnd() * 500), 500);
          const r = (hub ? 0.13 : 0.085) * (0.85 + rnd() * 0.25);
          add((hub ? -0.4 : 0.82) + x * r, (hub ? 0 : lane) + y * r, (hub ? 0 : lane * 0.35) + z * r, 0.95, x * 0.01, y * 0.01, z * 0.01, i);
        } else {
          const u = rnd();
          flow[i] = [kind < 0.46 ? null : lane, u, jitter(0.035), jitter(0.035)];
          add(0, 0, 0, 0.3 + rnd() * 0.6, 0, 0, 0, 0);
        }
      }
      return (i, t, out) => {
        const f = flow[i];
        if (!f) return;
        const u = (f[1] + t * 0.035) % 1;
        const bend = f[0] === null ? 0 : f[0] * smooth(0, 0.85, u);
        out[0] = f[0] === null ? -1.2 + u * 0.8 : -0.4 + u * 1.22;
        out[1] = bend + f[2];
        out[2] = bend * 0.35 + f[3];
      };
    },
  },

  // Ontology: an abstract lattice of linked nodes. It shows nothing from the real one.
  lattice: {
    count: 4600,
    turn: 0.06,
    tilt: 0.3,
    build(n, rnd, add) {
      const nodes = [];
      for (let i = 0; i < 26; i++) nodes.push(onSphere(i, 26).map((v) => v * 0.86));
      for (let i = 0; i < 7; i++) nodes.push(onSphere(i, 7).map((v) => v * 0.4));
      const links = [];
      nodes.forEach((a, i) => {
        nodes
          .map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j])
          .sort((p, q) => p[0] - q[0])
          .slice(1, 4)
          .forEach(([, j]) => links.push([a, nodes[j]]));
      });
      for (let i = 0; i < n; i++) {
        const j = (s) => (rnd() + rnd() - 1) * s;
        if (i % 5 < 2) {
          const p = nodes[i % nodes.length];
          add(p[0] + j(0.05), p[1] + j(0.05), p[2] + j(0.05), 1, 0.006, 0.006, 0, i);
        } else {
          const [a, b] = links[i % links.length];
          const u = rnd();
          add(a[0] + (b[0] - a[0]) * u + j(0.012), a[1] + (b[1] - a[1]) * u + j(0.012), a[2] + (b[2] - a[2]) * u + j(0.012), 0.42, 0.005, 0.005, 0, i);
        }
      }
    },
  },

  // Shattered Reach: a crystal coming apart.
  shards: {
    count: 5200,
    turn: 0.08,
    tilt: 0.35,
    build(n, rnd, add) {
      const g = 1.618;
      const v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
      const faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map((f) => {
        const c = [0, 1, 2].map((k) => (v[f[0]][k] + v[f[1]][k] + v[f[2]][k]) / 3);
        return { f, c, push: 0.04 + rnd() ** 2 * 0.6, phase: rnd() * TAU };
      });
      for (let i = 0; i < n; i++) {
        const { f, c, push, phase } = faces[i % 20];
        let a = rnd();
        let b = rnd();
        if (a + b > 1) (a = 1 - a), (b = 1 - b);
        const edge = rnd() < 0.62;
        if (edge) {
          b = 0;
          const side = Math.floor(rnd() * 3);
          if (side === 1) (b = a), (a = 0);
          if (side === 2) b = 1 - a;
        }
        const w = [1 - a - b, a, b];
        const p = [0, 1, 2].map((k) => (v[f[0]][k] * w[0] + v[f[1]][k] * w[1] + v[f[2]][k] * w[2] + c[k] * push) * 0.4 + (rnd() - 0.5) * 0.012);
        add(p[0], p[1], p[2], edge ? 0.95 : 0.3, c[0] * 0.03, c[1] * 0.03, c[2] * 0.03, phase);
      }
    },
  },
};

// Soft round glow, drawn once and reused for the fog and the brightest particles.
const glow = document.createElement("canvas");
glow.width = glow.height = 128;
{
  const g = glow.getContext("2d");
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "rgba(176,200,240,1)");
  fade.addColorStop(0.35, "rgba(140,170,220,0.32)");
  fade.addColorStop(1, "rgba(110,140,200,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
}

// Text that may sit over or beside a form is marked data-quiet. Particles fade to QUIET around it.
// data-quiet="column" is for fixed text: it passes over every height, so its whole column is quiet.
const quiet = [...document.querySelectorAll("[data-quiet]")];
const QUIET = 0.12;
const SOFT = 56; // px over which the fade happens
const MASK = 8; // the mask is drawn this many times smaller; it is only a soft shape

class Field {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.form = forms[canvas.dataset.field];
    this.visible = false;
    this.cost = 0;
    this.lean = [0, 0]; // eased cursor position, -1 to 1
    this.pull = 0;
  }

  build() {
    const total = Math.round(this.form.count * (phone ? 0.42 : 1));
    const dust = Math.round(total * 0.05);
    const rnd = random(this.canvas.dataset.field.length * 977);
    const points = [];
    this.move = this.form.build(total, rnd, (...p) => points.push([...p, rnd()]));
    this.solid = points.length;
    for (let i = 0; i < dust; i++) {
      const p = () => (rnd() - 0.5) * 3.4;
      points.push([p(), p(), p(), 0.25, 0.05, 0.08, 0.05, rnd() * TAU, rnd()]);
    }
    this.points = points;
    this.keep = 1;
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return void (this.w = 0);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const css = getComputedStyle(this.canvas);
    const read = (name, fallback) => parseFloat(css.getPropertyValue(name)) || fallback;
    this.w = w;
    this.h = h;
    this.cx = w * read("--fx", 0.5);
    this.cy = h * read("--fy", 0.5);
    this.size = (Math.min(w, h) / 2) * read("--fs", 0.8);
    this.canvas.width = Math.round(w * ratio);
    this.canvas.height = Math.round(h * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.hush();
    if (!this.points) this.build();
    this.draw(reduced.matches ? STILL : this.time || STILL);
  }

  // Soft shape of the text around this canvas. draw() erases most of what is under it.
  hush() {
    this.mask = null;
    const box = this.canvas.getBoundingClientRect();
    const rects = [];
    for (const el of quiet) {
      const r = el.getBoundingClientRect();
      const column = el.dataset.quiet === "column";
      const x = r.left - box.left;
      const y = column ? 0 : r.top - box.top;
      const h = column ? this.h : r.height;
      if (r.width && x < this.w + SOFT && x + r.width > -SOFT && y < this.h + SOFT && y + h > -SOFT) rects.push([x, y, r.width, h]);
    }
    if (!rects.length) return;
    const mask = document.createElement("canvas");
    mask.width = Math.ceil(this.w / MASK);
    mask.height = Math.ceil(this.h / MASK);
    const m = mask.getContext("2d");
    const image = m.createImageData(mask.width, mask.height);
    for (let j = 0, k = 3; j < mask.height; j++) {
      for (let i = 0; i < mask.width; i++, k += 4) {
        const px = (i + 0.5) * MASK;
        const py = (j + 0.5) * MASK;
        let near = SOFT;
        for (const [x, y, w, h] of rects) {
          near = Math.min(near, Math.hypot(Math.max(x - px, 0, px - x - w), Math.max(y - py, 0, py - y - h)));
        }
        image.data[k] = 255 * (1 - QUIET) * (1 - smooth(8, SOFT, near));
      }
    }
    m.putImageData(image, 0, 0);
    this.mask = mask;
  }

  draw(t) {
    if (!this.w) return;
    this.time = t;
    const { ctx, w, h, cx, cy, size, form, points, move, lean } = this;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.22;
    // Keep the fog inside the canvas so its edge never shows.
    const fog = Math.min(size * 1.7, Math.max(size, Math.min(cx, cy, w - cx, h - cy)));
    ctx.drawImage(glow, cx - fog, cy - fog, fog * 2, fog * 2);

    const ry = (form.yaw || 0) + (form.turn ? t * form.turn : Math.sin(t * 0.2) * form.sway) + lean[0] * 0.16;
    const rx = form.tilt + lean[1] * 0.1;
    const [sy, cyaw, sx, cx2] = [Math.sin(ry), Math.cos(ry), Math.sin(rx), Math.cos(rx)];
    const reach = 170 * 170;
    const out = [0, 0, 0];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const solid = i < this.solid;
      if (solid && p[8] > this.keep) continue;
      const wave = Math.sin(t * 0.5 + p[7]);
      out[0] = p[0] + p[4] * wave;
      out[1] = p[1] + p[5] * wave;
      out[2] = p[2] + p[6] * wave;
      if (solid && move) move(i, t, out);
      const x = out[0] * cyaw + out[2] * sy;
      const z0 = out[2] * cyaw - out[0] * sy;
      const y = out[1] * cx2 - z0 * sx;
      const z = out[1] * sx + z0 * cx2;
      const depth = 1 / (1 + z * 0.28);
      let px = cx + x * size * depth;
      let py = cy + y * size * depth;
      if (this.pull > 0.01) {
        const dx = this.mx - px;
        const dy = this.my - py;
        const d = dx * dx + dy * dy;
        if (d < reach) {
          const f = (1 - d / reach) * 0.14 * this.pull;
          px += dx * f;
          py += dy * f;
        }
      }
      const edge = Math.min(px, w - px, py, h - py) / 70;
      if (edge <= 0) continue;
      const alpha = p[3] * Math.min(1, edge) * Math.max(0.14, Math.min(1, 0.72 - z * 0.5));
      const s = (0.75 + p[8] * p[8] * 1.35) * depth;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p[8] > 0.45 ? "#f4f8ff" : "#a9c4f5";
      ctx.fillRect(px, py, s, s);
      if (solid && alpha > 0.35 && i % 9 === 0) {
        ctx.globalAlpha = alpha * 0.3;
        ctx.drawImage(glow, px - 7, py - 7, 14, 14);
      }
    }
    if (this.mask) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.drawImage(this.mask, 0, 0, this.mask.width * MASK, this.mask.height * MASK);
    }
  }

  step(t) {
    const target = this.over ? 1 : 0;
    this.pull += (target - this.pull) * 0.05;
    const lx = this.over ? (this.mx / this.w) * 2 - 1 : 0;
    const ly = this.over ? (this.my / this.h) * 2 - 1 : 0;
    this.lean[0] += (lx - this.lean[0]) * 0.03;
    this.lean[1] += (ly - this.lean[1]) * 0.03;
    const start = performance.now();
    this.draw(t);
    // Slow device: thin the field out until a frame is cheap again.
    this.cost += (performance.now() - start - this.cost) * 0.1;
    if (this.cost > 7 && this.keep > 0.3) {
      this.keep *= 0.8;
      this.cost = 0;
    }
  }
}

const fields = [...document.querySelectorAll("canvas[data-field]")].filter((c) => forms[c.dataset.field]).map((c) => new Field(c));
const byCanvas = new Map(fields.map((f) => [f.canvas, f]));

const gap = cursor ? 0 : 1000 / 32; // about 30 frames a second on touch devices
let frame = 0;
let last = 0;
let clock = STILL;
function tick(now) {
  frame = requestAnimationFrame(tick);
  if (now - last < gap) return;
  clock += Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const f of fields) if (f.visible && f.w) f.step(clock);
}
function update() {
  const run = !reduced.matches && !document.hidden && fields.some((f) => f.visible);
  if (run && !frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  } else if (!run && frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

const sizes = new ResizeObserver((entries) => entries.forEach((e) => byCanvas.get(e.target).resize()));
const views = new IntersectionObserver((entries) => {
  for (const e of entries) byCanvas.get(e.target).visible = e.isIntersecting;
  update();
});
// Text changes size when the fonts arrive or the window changes, so the quiet areas follow it.
const texts = new ResizeObserver(() => fields.forEach((f) => f.resize()));
quiet.forEach((el) => texts.observe(el));
for (const f of fields) {
  sizes.observe(f.canvas);
  views.observe(f.canvas);
}
document.addEventListener("visibilitychange", update);
reduced.addEventListener("change", () => {
  update();
  if (reduced.matches) fields.forEach((f) => f.draw(STILL));
});

if (cursor) {
  window.addEventListener(
    "pointermove",
    (e) => {
      for (const f of fields) {
        if (!f.visible) continue;
        const r = f.canvas.getBoundingClientRect();
        f.mx = e.clientX - r.left;
        f.my = e.clientY - r.top;
        f.over = f.mx > 0 && f.my > 0 && f.mx < r.width && f.my < r.height;
      }
    },
    { passive: true },
  );
}
