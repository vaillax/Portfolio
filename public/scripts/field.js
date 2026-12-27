// Particle fields. Each <canvas data-field="…"> gets one slowly drifting form.
// CSS places the form inside its canvas: --fx/--fy (centre, 0–1) and --fs (size, 0–1).
// Pauses off screen and in hidden tabs. Reduced motion gets a single still frame.
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const cursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const phone = window.matchMedia("(max-width: 760px)").matches;
const narrow = window.matchMedia("(max-width: 1079px)").matches; // less room around the hero, so its fades are shorter
const TAU = Math.PI * 2;
const STILL = 6; // the moment shown in the still frame
const TONES = ["#f4f8ff", "#a9c4f5"]; // bright and soft particles, unless a form sets its own
const MAIZE = "#ffcb05";
const BLUE = "#2f8ae6"; // Michigan blue (#00274c) at the same hue, lifted: the real one disappears on this background
const GROUND = ["#7ccf63", "#c58a55"]; // grass and dirt of the hero's island
const HOLD = 6; // seconds the hero keeps each shape
const MOVE = 1.8; // seconds it takes to become the next one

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
const mix = (a, b, v) => a + (b - a) * v;
const blend = (a, b, v) => {
  const part = (hex, k) => parseInt(hex.slice(k, k + 2), 16);
  return v <= 0 ? a : v >= 1 ? b : `#${[1, 3, 5].map((k) => Math.round(mix(part(a, k), part(b, k), v)).toString(16).padStart(2, "0")).join("")}`;
};
const onSphere = (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
};

// A form calls add(x, y, z, light, driftX, driftY, driftZ, phase) for each particle, in a box of about ±1.
// It may return a function that places particle i at time t: out is [x, y, z, light].
// A form with a cycle opens as itself, then its particles take each of those shapes in a random order.
const forms = {
  // Hero: a sphere with an uneven surface and loose wisps around it.
  sphere: {
    count: 9000,
    turn: 0.07,
    tilt: 0.25,
    cycle: ["hex", "tree", "figure", "goblue"],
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

  // Hero: a ribbon of energy wound around a glowing core, with sparks leaving its edges.
  hex: {
    sway: 0.2,
    tilt: 0.85, // looks into the loops, so they stay open around the core
    core: 0.5, // size of the glow in the middle
    build(n, rnd, add) {
      const parts = [];
      for (let i = 0; i < n; i++) {
        if (rnd() < 0.09) {
          const r = 0.17 * rnd() ** 1.5;
          const [x, y, z] = onSphere(Math.floor(rnd() * 500), 500);
          add(x * r, y * r, z * r, 1, x * 0.02, y * 0.02, z * 0.02, rnd() * TAU);
          continue;
        }
        const spark = rnd() < 0.374; // 34% of all particles
        const thin = !spark && rnd() < 0.12; // a second, narrow strand on the far side
        const edge = rnd() < 0.5 ? -1 : 1;
        // Across the ribbon: bright edges, and threads between them.
        const v = spark || rnd() < 0.3 ? edge * (1 - rnd() * 0.05) : (Math.floor(rnd() * 11) - 5) / 5.5 + (rnd() - 0.5) * 0.07;
        parts[i] = { spark, thin, v, u: rnd(), life: rnd(), fly: 0.12 + rnd() * 0.3, rise: (rnd() - 0.6) * 0.3, lag: (rnd() - 0.5) * 0.5 };
        add(0, 0, 0, spark ? 1 : 0.45 + 0.55 * Math.abs(v) ** 3, 0.004, 0.004, 0.004, rnd() * TAU);
      }
      return (i, t, out) => {
        if (!parts[i]) return;
        const { spark, thin, v, u: start, life, fly, rise, lag } = parts[i];
        const u = (start + t * (spark ? 0.012 : 0.03)) % 1;
        const a = u * TAU * 2.2 + (thin ? Math.PI : 0) - t * 0.12;
        const r = 0.24 + 0.36 * Math.sin(Math.PI * u) + 0.03 * Math.sin(u * 13 + t * 0.6);
        const twist = 1.5 + 0.75 * Math.sin(u * 8 + t * 0.35); // it rocks, so its face stays in view
        const wide = (thin ? 0.02 : 0.15) * (0.3 + 0.7 * Math.sin(Math.PI * u)) * v;
        const age = spark ? (life + t * 0.3) % 1 : 0;
        const away = age * fly * (v < 0 ? -1 : 1);
        const reach = r + Math.cos(twist) * (wide + away);
        const at = a - age * lag;
        const x = Math.cos(at) * reach;
        const y = 0.52 - u * 1.04 + Math.sin(twist) * (wide + away) - age * rise;
        out[0] += x * 0.95 - y * 0.3; // the whole spiral leans
        out[1] += x * 0.3 + y * 0.95;
        out[2] += Math.sin(at) * reach;
        const ends = smooth(0, 0.1, u) * smooth(1, 0.9, u);
        out[3] *= ends * (spark ? Math.sin(Math.PI * age) : 0.62 + 0.38 * Math.sin(u * 26 - t * 1.4 + v * 2));
      };
    },
  },

  // Hero: a tree. Limbs fork at uneven angles and carry the leaves at their ends.
  tree: {
    sway: 0.3,
    tilt: 0.05,
    build(n, rnd, add) {
      const jitter = (s) => (rnd() + rnd() - 1) * s;
      const wood = [];
      const tips = [];
      const grow = (x, y, z, lean, side, long, wide, level) => {
        // Each limb is a few short pieces that wander, so nothing is straight.
        for (let k = 0; k < 4; k++) {
          lean += jitter(0.16);
          side += jitter(0.2);
          const to = [x + (Math.sin(lean) * long) / 4, y - (Math.cos(lean) * Math.cos(side) * long) / 4, z + (Math.sin(side) * long) / 4];
          wood.push([[x, y, z], to, wide * (1 - k * 0.09), wide * (1 - (k + 1) * 0.09)]);
          [x, y, z] = to;
          if (level > 2) tips.push([x, y, z]);
          if (level === 1 && k === 2) grow(x, y, z, lean - 0.95, side + 0.3, long * 0.62, wide * 0.4, 2);
        }
        if (level > 4) return;
        const forks = level < 3 ? 3 : 2;
        for (let k = 0; k < forks; k++) {
          const open = (k / (forks - 1) - 0.5) * 1.35 + jitter(0.3);
          grow(x, y, z, lean * 0.75 + open, side * 0.6 + jitter(0.9), long * (0.6 + rnd() * 0.2), wide * 0.58, level + 1);
        }
      };
      grow(0.03, 0.84, 0, -0.06, 0, 0.62, 0.075, 1);
      for (const [x, z] of [[-0.24, 0.05], [0.2, 0.1], [0.08, -0.2], [-0.1, -0.15]]) wood.push([[x, 0.88, z], [0.02, 0.7, 0], 0.012, 0.05]);
      let sum = 0;
      const ends = wood.map(([p, q, a, b]) => (sum += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * (a + b + 0.012)));
      for (let i = 0; i < n; i++) {
        if (rnd() < 0.36) {
          const at = rnd() * sum;
          const [p, q, from, to] = wood[ends.findIndex((e) => e >= at)];
          const u = rnd();
          const a = rnd() * TAU;
          const r = mix(from, to, u) * Math.sqrt(rnd());
          add(mix(p[0], q[0], u) + Math.cos(a) * r, mix(p[1], q[1], u), mix(p[2], q[2], u) + Math.sin(a) * r, 0.62 - Math.cos(a) * 0.28, 0.003, 0, 0, 0);
        } else {
          const [x, y, z] = tips[Math.floor(rnd() * tips.length)];
          const [dx, dy, dz] = [jitter(0.13), jitter(0.1), jitter(0.13)];
          // Leaves on the upper left of a clump catch the light.
          add(x + dx, y + dy, z + dz, Math.min(1, Math.max(0.16, 0.5 - dy * 4.5 - dx * 2)), 0.012, 0.007, 0.01, x * 4 + y * 3 + rnd());
        }
      }
    },
  },

  // Hero: a plain block avatar waving on a small floating island of cubes. Both bob as one piece.
  figure: {
    sway: 0.2,
    yaw: -0.38,
    tilt: 0.2,
    build(n, rnd, add) {
      const S = 0.094; // half a stud. The body keeps block-avatar proportions: torso 2x2x1, limbs 1x2x1
      const C = 0.12; // width of an island cube
      const X = 0.14; // the figure stands right of the middle, which leaves room for the tree
      const G = 0.2; // height of the ground
      const faces = [];
      // One box: [middle x, y, z], [half width, height, depth]. Only sides that can face the viewer: front, top, left, right.
      const box = (at, [w, h, d], tint, dense, rim, open = [1, 1, 1, 1], arm = false) =>
        [w * h, w * d, h * d, h * d].forEach((area, side) => open[side] && faces.push({ at, half: [w, h, d], side, tint, rim, arm, weight: area * dense }));

      box([X, G - 6 * S, 0], [2 * S, 2 * S, S], 0, 1, 0.34);
      for (const x of [-S, S]) box([X + x, G - 2 * S, 0], [S, 2 * S, S], 0, 1, 0.34);
      box([X - 3 * S, G - 6 * S, 0], [S, 2 * S, S], 0, 1, 0.34);
      box([0, -S, 0], [S, 2 * S, S], 0, 1, 0.34, undefined, true); // the raised arm, hung from its shoulder
      const head = { x: X, y: G - 9.25 * S, r: 1.22 * S, h: 1.2 * S };
      faces.push({ head, tint: 0, weight: 7.5 * S * S });

      // The island, as cells: [column, row, depth]. Row 0 is grass, the rows below are dirt and taper.
      const cells = new Set();
      const rows = [
        [-4, 4, -2, 2], // grass: first and last column, then front and back
        [-3, 4, -2, 1],
        [-2, 2, -1, 1],
        [-1, 1, -1, 0],
      ];
      rows.forEach(([a, b, front, back], r) => {
        for (let c = a; c <= b; c++) for (let z = front; z <= back; z++) cells.add([c, r, z].join());
      });
      for (const loose of ["-3,2,-1", "3,2,-1", "0,4,-1"]) cells.add(loose); // hanging off the edges
      for (const cell of cells) {
        const [c, r, z] = cell.split(",").map(Number);
        const free = (dc, dr, dz) => !cells.has([c + dc, r + dr, z + dz].join());
        box([c * C, G + (r + 0.5) * C, z * C], [C * 0.48, C * 0.48, C * 0.48], r ? 2 : 1, r ? 1.2 : 0.85, r ? 0.6 : 0.5, [free(0, 0, -1), free(0, -1, 0), free(-1, 0, 0), free(1, 0, 0)]);
      }
      box([-0.3, G + 4.6 * C, 0], [0.036, 0.036, 0.036], 2, 1.6, 0.6); // two small cubes adrift below
      box([0.27, G + 4.05 * C, -0.05], [0.028, 0.028, 0.028], 2, 1.6, 0.6);
      box([-0.4, G - 0.09, 0.06], [0.024, 0.09, 0.024], 2, 1.6, 0.5); // a tiny tree
      box([-0.4, G - 0.24, 0.06], [0.1, 0.07, 0.1], 1, 1.2, 0.45);
      box([-0.4, G - 0.36, 0.06], [0.06, 0.05, 0.06], 1, 1.2, 0.45);

      let sum = 0;
      const ends = faces.map((f) => (sum += f.weight));
      const waving = [];
      this.tints = [];
      for (let i = 0; i < n; i++) {
        const at = rnd() * sum;
        const f = faces[ends.findIndex((e) => e >= at)];
        this.tints[i] = f.tint;
        let p = rnd() * 2 - 1;
        let q = rnd() * 2 - 1;
        if (f.head) {
          // A short cylinder: two eyes and a smile in front, bright rims, and a faint wall and top.
          const { x, y, r, h } = f.head;
          const kind = rnd();
          let a = p * 1.9; // angle around the front half
          let up = q;
          let far = 1;
          let light = 0.5;
          if (kind < 0.14) [a, up, light] = [Math.sign(p) * 0.36 + p * 0.09, -0.2 + q * 0.17, 1];
          else if (kind < 0.24) [a, up, light] = [p * 0.52, 0.42 - p * p * 0.2 + q * 0.03, 1];
          else if (kind < 0.62) [a, up, light] = [p * Math.PI, kind < 0.45 ? -1 : 1, kind < 0.45 ? 1 : 0.8];
          else if (kind < 0.74) [a, up, far, light] = [p * Math.PI, -1, Math.sqrt(rnd()), 0.7];
          add(x + Math.sin(a) * r * far, y + up * h, -Math.cos(a) * r * far, light, 0, 0.014, 0, 0);
          continue;
        }
        const { at: [x, y, z], half: [w, h, d], side, arm } = f;
        const rim = rnd() < f.rim;
        if (rim && rnd() < 0.5) p = Math.sign(p) * (1 - rnd() * 0.03);
        else if (rim) q = Math.sign(q) * (1 - rnd() * 0.03);
        const spot = side === 0 ? [p * w, q * h, -d] : side === 1 ? [p * w, -h, q * d] : [side === 2 ? -w : w, p * h, q * d];
        const light = rim ? 1 : [0.62, 0.8, 0.3, 0.3][side];
        if (arm) waving[i] = [spot[0] + x, spot[1] + y, spot[2] + z];
        add(arm ? 0 : spot[0] + x, arm ? 0 : spot[1] + y, arm ? 0 : spot[2] + z, light, 0, 0.014, 0, 0);
      }
      return (i, t, out) => {
        const p = waving[i];
        if (!p) return;
        const a = 0.5 + Math.sin(t * 2.4) * 0.2;
        out[0] += X + 2.95 * S + p[0] * Math.cos(a) - p[1] * Math.sin(a);
        out[1] += G - 7 * S + p[0] * Math.sin(a) + p[1] * Math.cos(a);
        out[2] += p[2];
      };
    },
  },

  // Hero: GO BLUE, sampled from the site's display font. The upper word is maize and the lower one blue.
  goblue: {
    sway: 0.06,
    tilt: 0,
    team: true,
    font: '800 expanded 150px "Archivo Variable"',
    build(n, rnd, add) {
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 280;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.font = this.font;
      g.textAlign = "center";
      g.fillText("GO", 320, 126);
      g.fillText("BLUE", 320, 262);
      const { data } = g.getImageData(0, 0, c.width, c.height);
      const ink = (x, y) => data[(y * c.width + x) * 4 + 3] > 127;
      const fill = [];
      const rim = [];
      for (let y = 2; y < c.height - 2; y++) {
        for (let x = 2; x < c.width - 2; x++) {
          if (!ink(x, y)) continue;
          fill.push([x, y]);
          if (!ink(x - 2, y) || !ink(x + 2, y) || !ink(x, y - 2) || !ink(x, y + 2)) rim.push([x, y]);
        }
      }
      // Some privacy settings return noise in place of the pixels. Then this shape is left out.
      if (!rim.length || fill.length > c.width * c.height * 0.6) return false;
      const wide = g.measureText("BLUE").width / 2 / 0.74;
      for (let i = 0; i < n; i++) {
        const edge = rnd() < 0.36;
        const from = edge ? rim : fill;
        const [x, y] = from[Math.floor(rnd() * from.length)];
        add((x + rnd() - 320) / wide, (y + rnd() - 141) / wide, (rnd() - 0.5) * 0.06 - 0.56, edge ? 1 : 0.85, 0.003, 0.003, 0.02, x * 0.02);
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

  // Shattered Reach: a crystal frozen mid-shatter. A bright core, chunky detached shards around it, faint streaks.
  shards: {
    count: 5200,
    sway: 0.12,
    tilt: 0.06,
    tones: ["#dcf3ff", "#6fc3f7"],
    warm: 12, // the first few particles are maize sparks
    flare: [-0.2, 0.36], // height and size of the glow at the core
    build(n, rnd, add) {
      const core = this.flare[0]; // a little high, so the screenshot does not cover it
      const jitter = (s) => (rnd() + rnd() - 1) * s;
      // Outlines run from the end near the core (0) to the outer end (1), then half-widths across. Facets are lines inside.
      const cuts = [
        { edge: [[0, -0.1], [0.22, -0.46], [0.7, -0.5], [1, -0.12], [0.86, 0.34], [0.3, 0.5]], facets: [[[0, -0.1], [0.45, 0.04], [1, -0.12]], [[0.45, 0.04], [0.3, 0.5]]] },
        { edge: [[0, 0.12], [0.3, -0.5], [0.84, -0.36], [1, 0.1], [0.5, 0.5]], facets: [[[0, 0.12], [0.5, -0.04], [1, 0.1]], [[0.5, -0.04], [0.84, -0.36]]] },
        { edge: [[0, -0.25], [0.55, -0.5], [1, 0.05], [0.62, 0.5], [0.08, 0.3]], facets: [[[0, -0.25], [0.58, 0.05], [1, 0.05]]] },
        { edge: [[0, -0.2], [0.6, -0.5], [1, 0.2], [0.3, 0.5]], facets: [[[0, -0.2], [1, 0.2]]] },
      ];
      // [x and y of its middle, from the core; length; width; cut]. Each one points away from the core.
      const shards = [
        [-0.7, -0.43, 0.58, 0.31, 0], [0.64, -0.48, 0.52, 0.29, 1], [0.77, 0.33, 0.56, 0.29, 2], [-0.68, 0.34, 0.52, 0.28, 1],
        [-0.05, -0.49, 0.36, 0.2, 2], [0.45, -0.04, 0.3, 0.15, 3], [-0.46, -0.02, 0.3, 0.15, 0], [0.04, 0.38, 0.3, 0.18, 1],
        [-1.06, -0.1, 0.1, 0.06, 3], [1.06, -0.14, 0.12, 0.07, 3], [-0.34, -0.74, 0.09, 0.06, 3], [0.24, -0.72, 0.1, 0.06, 3], [0.38, 0.42, 0.08, 0.05, 3],
      ].map(([x, y, long, wide, cut]) => {
        const line = (pts) => pts.slice(1).map((q, k) => [pts[k], q].map(([u, v]) => [(u - 0.5) * long, v * wide]));
        const { edge, facets } = cuts[cut];
        const small = long < 0.2;
        return {
          a: Math.atan2(y, x), mid: Math.hypot(x, y), small, long, wide,
          depth: (rnd() - 0.5) * 0.3,
          roll: (rnd() - 0.5) * 0.5,
          phase: rnd() * TAU,
          edges: line([...edge, edge[0]]),
          facets: small ? [] : facets.flatMap(line),
        };
      });
      // Picks at random, weighted, so lines and faces are equally dense on every shard.
      const picker = (list, weight) => {
        let sum = 0;
        const ends = list.map((l) => (sum += weight(l)));
        return () => {
          const at = rnd() * sum;
          return list[ends.findIndex((e) => e >= at)];
        };
      };
      const lines = (kind) => picker(shards.flatMap((s) => s[kind].map(([p, q]) => ({ s, p, q }))), ({ p, q }) => Math.hypot(q[0] - p[0], q[1] - p[1]));
      const outline = lines("edges");
      const facet = lines("facets");
      const face = picker(shards, (s) => s.long * s.wide);
      const within = (s, u, v) => s.edges.reduce((odd, [p, q]) => (p[1] > v !== q[1] > v && u < ((q[0] - p[0]) * (v - p[1])) / (q[1] - p[1]) + p[0] ? !odd : odd), false);
      const streaks = Array.from({ length: 30 }, (_, k) => {
        const from = 0.16 + rnd() * 0.45;
        return { a: ((k + rnd() * 0.8) / 30) * TAU, from, long: 0.3 + rnd() * 0.65, z: (rnd() - 0.5) * 0.3 };
      });
      const parts = [];
      for (let i = 0; i < n; i++) {
        const kind = i / n;
        if (i < this.warm) {
          const a = rnd() * TAU;
          const r = 0.1 + rnd() * 0.22;
          add(Math.cos(a) * r, core + Math.sin(a) * r, 0, 1, Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0, rnd() * TAU);
        } else if (kind < 0.07) {
          const a = rnd() * TAU;
          const r = rnd() ** 2 * 0.1;
          add(Math.cos(a) * r, core + Math.sin(a) * r, jitter(0.04), 1, 0.004, 0.004, 0, rnd() * TAU);
        } else if (kind < 0.19) {
          const { a, from, long, z } = streaks[i % streaks.length];
          const u = rnd();
          const r = from + u * long;
          add(Math.cos(a) * r, core + Math.sin(a) * r, z * r, 0.55 * (1 - u * 0.75), Math.cos(a) * 0.015, Math.sin(a) * 0.015, 0, a * 5);
        } else if (kind < 0.5) {
          const s = face();
          let u, v;
          do {
            u = (rnd() - 0.5) * s.long;
            v = (rnd() - 0.5) * s.wide;
          } while (!within(s, u, v));
          parts[i] = [s, u, v];
          add(0, 0, 0, v < 0 ? 0.84 : 0.48, 0, 0, 0, 0); // one side catches more light
        } else {
          const inside = kind < 0.59;
          const { s, p, q } = inside ? facet() : outline();
          const u = rnd();
          parts[i] = [s, p[0] + (q[0] - p[0]) * u + jitter(0.006), p[1] + (q[1] - p[1]) * u + jitter(0.006)];
          add(0, 0, 0, inside ? 0.6 : 0.95, 0, 0, 0, 0);
        }
      }
      // Each shard moves as one piece: it eases outward, turns a little and rolls about its length.
      return (i, t, out) => {
        const part = parts[i];
        if (!part) return;
        const [s, u, v] = part;
        if (s.at !== t) {
          s.at = t;
          const turn = s.a + Math.sin(t * 0.17 + s.phase) * (s.small ? 0.3 : 0.08);
          const roll = s.roll + Math.sin(t * 0.21 + s.phase * 2) * 0.2;
          const r = s.mid + 0.025 * Math.sin(t * 0.23 + s.phase);
          s.now = [Math.cos(s.a) * r, core + Math.sin(s.a) * r, s.depth * r, Math.cos(turn), Math.sin(turn), Math.cos(roll), Math.sin(roll)];
        }
        const [x, y, z, c, d, flat, lift] = s.now;
        out[0] = x + c * u - d * v * flat;
        out[1] = y + d * u + c * v * flat;
        out[2] = z + v * lift;
      };
    },
  },
};

// Soft round glow, drawn once and reused for the fog and the brightest particles.
function halo(inner, middle, outer) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, `rgba(${inner},1)`);
  fade.addColorStop(0.35, `rgba(${middle},0.32)`);
  fade.addColorStop(1, `rgba(${outer},0)`);
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return c;
}
const glow = halo("176,200,240", "140,170,220", "110,140,200");
const maizeGlow = halo("255,203,5", "255,190,5", "255,180,5");

// Text that may sit over or beside a form is marked data-quiet. Particles fade to QUIET around it.
// data-quiet="column" is for fixed text: it passes over every height, so its whole column is quiet.
const quiet = [...document.querySelectorAll("[data-quiet]")];
const QUIET = 0.12;
const SOFT = narrow ? 28 : 56; // px over which the fade happens
const EDGE = narrow ? 24 : 70; // px over which a shape fades at the canvas edge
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
    this.to = null; // the shape the particles are moving into
    this.held = 0; // seconds since the last shape arrived, or since they left it
    this.queue = [];
    this.made = {};
    this.fit = [0, 0, 1];
  }

  // Sets the hero's other shapes up, one at a time, just before each is needed.
  shape(name) {
    if (name === this.canvas.dataset.field) return this.base;
    if (name in this.made) return this.made[name];
    const form = forms[name];
    if (form.font && !this.font) {
      this.font = "loading";
      const done = () => (this.font = "done");
      document.fonts.load(form.font, "GO BLUE").then(done, done);
    }
    if (form.font && this.font !== "done") return null;
    const points = [];
    const move = form.build(this.solid, random(name.length * 977), (...p) => points.push(p));
    return (this.made[name] = move === false ? false : { form, points, move });
  }

  // Every shape once in a random order, then back to the first one.
  cycle(dt) {
    const { cycle } = this.form;
    if (!cycle) return;
    this.held += dt;
    if (this.to) {
      if (this.held < MOVE) return;
      this.from = this.to;
      this.to = null;
      this.held = 0;
    }
    if (!this.queue.length) {
      const round = [...cycle];
      for (let i = round.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [round[i], round[j]] = [round[j], round[i]];
      }
      if (round[0] === this.ended) round.push(round.shift()); // a round never opens with the shape that closed the last one
      this.ended = round.at(-1);
      this.queue = [...round, this.canvas.dataset.field];
    }
    if (this.held < 1) return;
    const next = this.shape(this.queue[0]);
    if (next === false) this.queue.shift();
    else if (next && this.held >= HOLD) {
      this.to = next;
      this.queue.shift();
      this.held = 0;
    }
  }

  // Back to the first shape, as on arrival.
  reset() {
    this.from = this.base;
    this.to = null;
    this.held = 0;
    this.queue = [];
  }

  build() {
    const total = Math.round(this.form.count * (phone ? 0.42 : 1));
    const dust = Math.round(total * 0.05);
    const rnd = random(this.canvas.dataset.field.length * 977);
    const points = [];
    const move = this.form.build(total, rnd, (...p) => points.push([...p, rnd()]));
    this.solid = points.length;
    for (let i = 0; i < dust; i++) {
      const p = () => (rnd() - 0.5) * 3.4;
      points.push([p(), p(), p(), 0.25, 0.05, 0.08, 0.05, rnd() * TAU, rnd()]);
    }
    this.points = points;
    this.base = this.from = { form: this.form, points, move };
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
    this.fit = this.room(rects);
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

  // The hero's other shapes need all their parts visible, so they shift and shrink to stay clear of text and edges.
  room(rects) {
    const { w, h, cx, cy } = this;
    const half = this.size * 0.86;
    let [left, right, top, bottom] = [24, w - (narrow ? 44 : 24), Math.min(64, cy - half), h];
    for (const [x, y, rw, rh] of rects) {
      if (y < cy && y + rh > cy) {
        if (x + rw < cx) left = Math.max(left, x + rw + 28);
        else if (x > cx) right = Math.min(right, x - 28);
      } else if (y > cy && x < cx + half && x + rw > cx - half) bottom = Math.min(bottom, y - 16);
    }
    const scale = Math.max(0.5, Math.min(1, (right - left) / 2 / half, (bottom - top) / 2 / half));
    const r = half * scale;
    const clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
    return [clamp(cx, left + r, right - r) - cx, clamp(cy, top + r, bottom - r) - cy, scale];
  }

  // How a shape is turned at time t: sine and cosine of both angles.
  spin(form, t) {
    const ry = (form.yaw || 0) + (form.turn ? t * form.turn : Math.sin(t * 0.2) * form.sway) + this.lean[0] * 0.16;
    const rx = form.tilt + this.lean[1] * 0.1;
    return [Math.sin(ry), Math.cos(ry), Math.sin(rx), Math.cos(rx)];
  }

  // Puts particle i of a shape in out: x, y and z as seen by the viewer, then light.
  place({ points, move }, spin, i, t, out) {
    const p = points[i];
    const wave = Math.sin(t * 0.5 + p[7]);
    out[0] = p[0] + p[4] * wave;
    out[1] = p[1] + p[5] * wave;
    out[2] = p[2] + p[6] * wave;
    out[3] = p[3];
    if (move && i < this.solid) move(i, t, out);
    const x = out[0] * spin[1] + out[2] * spin[0];
    const z = out[2] * spin[1] - out[0] * spin[0];
    const y = out[1];
    out[0] = x;
    out[1] = y * spin[3] - z * spin[2];
    out[2] = y * spin[2] + z * spin[3];
  }

  draw(t) {
    if (!this.w) return;
    this.time = t;
    const { ctx, w, h, form, points, base, from, to } = this;
    const gone = to ? Math.min(1, this.held / MOVE) : 0;
    // 0 to 1 for a trait that one shape has and the other may not.
    const share = (has) => mix(has(from) ? 1 : 0, has(to || from) ? 1 : 0, smooth(0, 1, gone));
    const fitted = share((s) => s !== base);
    const cx = this.cx + this.fit[0] * fitted;
    const cy = this.cy + this.fit[1] * fitted;
    const size = this.size * mix(1, this.fit[2], fitted);
    const { tones: [bright, soft] = TONES, warm = 0, flare } = form;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.22;
    // Keep the fog inside the canvas so its edge never shows.
    const fog = Math.min(size * 1.7, Math.max(size, Math.min(cx, cy, w - cx, h - cy)));
    ctx.drawImage(glow, cx - fog, cy - fog, fog * 2, fog * 2);
    if (flare) {
      const r = flare[1] * size;
      ctx.globalAlpha = 0.85;
      ctx.drawImage(glow, cx - r, cy + flare[0] * size - r, r * 2, r * 2);
    }

    const core = share((s) => s.form.core);
    if (core) {
      const r = forms.hex.core * size;
      ctx.globalAlpha = 0.8 * core;
      ctx.drawImage(glow, cx - r, cy - r, r * 2, r * 2);
    }
    const team = share((s) => s.form.team);
    const words = team ? (from.form.team ? from : to).points : null;
    const tones = [bright, soft, blend(bright, MAIZE, team), blend(soft, MAIZE, team), blend(bright, BLUE, team), blend(soft, BLUE, team)];
    // Grass and dirt: which particles take which colour, and every tone mixed with it.
    const land = share((s) => s.form.tints);
    const tints = land ? (from.form.tints ? from : to).form.tints : null;
    const ground = land ? GROUND.map((c) => tones.map((tone) => blend(tone, c, land))) : null;
    const spins = [base, from, to || from].map((s) => this.spin(s.form, t));
    // Overlapping particles add up to a brighter colour. Coloured ones would turn into other colours, so they cover each other.
    if (team > 0.5 || land > 0.5) ctx.globalCompositeOperation = "source-over";
    const reach = 170 * 170;
    const out = [0, 0, 0, 0];
    const end = [0, 0, 0, 0];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const solid = i < this.solid;
      if (solid && p[8] > this.keep) continue;
      this.place(solid ? from : base, spins[solid ? 1 : 0], i, t, out);
      if (solid && to) {
        // Particles leave a little apart from each other and swing outward on the way.
        const u = smooth(0, 1, gone * 1.25 - ((i * 0.618) % 1) * 0.25);
        const swing = 1 + 0.3 * Math.sin(Math.PI * u);
        this.place(to, spins[2], i, t, end);
        for (let k = 0; k < 4; k++) out[k] = mix(out[k], end[k], u) * (k < 3 ? swing : 1);
      }
      const [x, y, z, light] = out;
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
      const edge = Math.min(px, w - px, py, h - py) / (solid ? EDGE : 70);
      if (edge <= 0) continue;
      const alpha = light * Math.min(1, edge) * Math.max(0.14, Math.min(1, 0.72 - z * 0.5));
      const s = (i < warm ? 2.2 : 0.75 + p[8] * p[8] * 1.35) * depth;
      ctx.globalAlpha = alpha;
      const blue = team && (solid ? words[i] : p)[1] > 0;
      const tone = (p[8] > 0.45 ? 0 : 1) + (team ? (blue ? 4 : 2) : 0);
      const tint = solid && tints ? tints[i] : 0;
      ctx.fillStyle = i < warm ? MAIZE : (tint ? ground[tint - 1] : tones)[tone];
      ctx.fillRect(px, py, s, s);
      if (solid && alpha > 0.35 && i % 9 === 0 && !(tint && land > 0.5)) {
        const warmth = team && !blue ? team : 0;
        ctx.globalAlpha = alpha * 0.3 * (1 - warmth);
        if (warmth < 1) ctx.drawImage(glow, px - 7, py - 7, 14, 14);
        ctx.globalAlpha = alpha * 0.3 * warmth;
        if (warmth) ctx.drawImage(maizeGlow, px - 7, py - 7, 14, 14);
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
    this.cycle(Math.min(0.05, Math.max(0, t - this.time))); // time off screen does not count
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
  const run = !reduced.matches && !root.classList.contains("paused") && !document.hidden && fields.some((f) => f.visible);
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
  if (!reduced.matches) return;
  for (const f of fields) {
    f.reset();
    f.draw(STILL);
  }
});

// "Pause motion" in the hero stops every form and the blinking cursor. no-js.js restores the choice on the next page.
const motion = document.getElementById("motion");
if (motion) {
  const label = () => (motion.textContent = root.classList.contains("paused") ? "Play motion" : "Pause motion");
  label();
  motion.addEventListener("click", () => {
    const paused = root.classList.toggle("paused");
    try {
      if (paused) localStorage.setItem("motion", "paused");
      else localStorage.removeItem("motion");
    } catch {} // storage can be blocked; the button still works on this page
    label();
    update();
  });
}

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
