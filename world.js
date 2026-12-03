// One shared 3D world. Five stations (one per page). The camera flies between them.
import * as THREE from "./vendor/three.module.min.js";

const K = { INK: 0x1d1b2a, ACC: 0xe8542b, COB: 0x2b49c9, YEL: 0xf2b632, PAP: 0xf6f1e6, PINK: 0xf0a0a0, MINT: 0x49b38a, MET: 0xb8b8c4, SKY: 0x7fb2f0, GRN: 0x4aa564 };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const STEP = 72; // distance between stations

const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, metalness: 0.0, clearcoat: 0.8, clearcoatRoughness: 0.25, ...o });
const edgeMat = new THREE.LineBasicMaterial({ color: K.INK });
function part(geo, c, pos = [0, 0, 0], rot = [0, 0, 0], o) {
  const m = new THREE.Mesh(geo, mat(c, o));
  m.position.set(...pos); m.rotation.set(...rot);
  return m;
}
const box = (w, h, d, c, p, r, o) => part(new THREE.BoxGeometry(w, h, d), c, p, r, o);
const cyl = (rt, rb, h, c, p, r, seg = 32, o) => part(new THREE.CylinderGeometry(rt, rb, h, seg), c, p, r, o);
const sph = (r, c, p, seg = 28) => part(new THREE.SphereGeometry(r, seg, Math.max(10, seg - 6)), c, p);
const group = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; };

let shadowTex;
function shadow(r = 2) {
  if (!shadowTex) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,.42)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02;
  return m;
}
const at = (g, x, y = 0, z = 0) => { g.position.set(x, y, z); return g; };

/* ---------- props ---------- */
function pencil(scale = 1) {
  const g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(0.5, 0.5, 3.4, 6), K.YEL, [0, 0.2, 0]));
  g.add(part(new THREE.ConeGeometry(0.5, 1, 6), K.PAP, [0, -1.99, 0], [Math.PI, 0, 0]));
  g.add(part(new THREE.ConeGeometry(0.17, 0.34, 6), K.INK, [0, -2.32, 0], [Math.PI, 0, 0]));
  g.add(part(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 6), K.MET, [0, 2.07, 0]));
  g.add(part(new THREE.CylinderGeometry(0.46, 0.46, 0.45, 6), K.PINK, [0, 2.44, 0]));
  g.scale.setScalar(scale);
  return g;
}
function network(layers = [3, 4, 4, 2], w = 5, h = 3.4) {
  const g = new THREE.Group(), nodes = [], pts = [];
  layers.forEach((n, li) => {
    for (let i = 0; i < n; i++) {
      const s = sph(0.28, [K.COB, K.MINT, K.YEL, K.ACC][li % 4], [(li / (layers.length - 1) - 0.5) * w, (i - (n - 1) / 2) * (h / Math.max(n - 1, 1)) * 0.8 + 2, 0], 10);
      g.add(s); nodes.push({ li, s });
    }
  });
  nodes.forEach((a) => nodes.forEach((b) => { if (b.li === a.li + 1) pts.push(a.s.position, b.s.position); }));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 })));
  g.userData.tick = (t) => nodes.forEach((n, i) => { const s = 1 + 0.25 * Math.max(0, Math.sin(t * 2.4 - n.li * 1.1 + i * 0.3)); n.s.scale.setScalar(s); });
  g.add(shadow(3));
  return g;
}

/* ---------- stations ---------- */
const stations = [];
function addStation(i, build) {
  const root = new THREE.Group(); root.position.x = i * STEP;
  const s = build(root); s.root = root; stations.push(s);
  return root;
}

// 0 HOME ------------------------------------------------
function buildHome(root) {
  const p = pencil(1.45); p.position.set(0, 3.4, 0); p.rotation.z = 0.55; root.add(p);
  root.add(at(shadow(4.5), 0, 0));
  const ring = part(new THREE.TorusGeometry(5.4, 0.09, 8, 80), K.COB, [0, 3.4, 0], [1.25, 0.3, 0]); root.add(ring);
  const orbit = new THREE.Group(); orbit.position.y = 3.4; root.add(orbit);
  const shapes = [
    [part(new THREE.IcosahedronGeometry(0.7, 0), K.ACC), 0],
    [part(new THREE.BoxGeometry(0.9, 0.9, 0.9), K.MINT), 1.3],
    [part(new THREE.OctahedronGeometry(0.8), K.PINK), 2.6],
    [part(new THREE.ConeGeometry(0.6, 1.2, 5), K.COB), 3.9],
    [part(new THREE.TorusGeometry(0.55, 0.2, 8, 16), K.YEL), 5.2],
  ];
  shapes.forEach(([m, a]) => { m.userData.a = a; orbit.add(m); });
  return {
    name: "Home", props: [root], names: ["home"], map: [0],
    looks: [{ p: [0, 4.2, 27], t: [0, 3.2, 0], label: "A spinning yellow pencil circled by floating shapes" }],
    tick: (t) => {
      p.rotation.y = t * 0.6; p.position.y = 3.4 + Math.sin(t * 1.2) * 0.22; ring.rotation.z = t * 0.25;
      shapes.forEach(([m, a]) => { const q = a + t * 0.45; m.position.set(Math.cos(q) * 5.4, Math.sin(q * 2) * 0.9, Math.sin(q) * 2.4); m.rotation.x = t; m.rotation.y = t * 0.7; });
    },
  };
}

// 1 ABOUT -----------------------------------------------
function buildAbout(root) {
  // story: open book
  const book = new THREE.Group();
  const l = box(2.6, 0.2, 3.2, K.PAP, [-1.35, 0.35, 0], [0, 0, 0.1]), r = box(2.6, 0.2, 3.2, K.PAP, [1.35, 0.35, 0], [0, 0, -0.1]);
  book.add(box(5.6, 0.25, 3.5, K.COB, [0, 0.12, 0]), l, r, box(0.12, 0.3, 3.3, K.INK, [0, 0.4, 0]));
  for (let i = 0; i < 4; i++) { book.add(box(1.8, 0.02, 0.1, K.INK, [-1.4, 0.48 + 0.0 * i, -1 + i * 0.6], [0, 0, 0.1]), box(1.8, 0.02, 0.1, K.INK, [1.4, 0.48, -1 + i * 0.6], [0, 0, -0.1])); }
  book.add(shadow(3.4)); at(book, -9);
  // strengths: three pillars
  const pil = new THREE.Group(); const hs = [1.6, 2.6, 3.7], cs = [K.MINT, K.YEL, K.ACC], bars = [];
  hs.forEach((h, i) => { const b = box(1.2, h, 1.2, cs[i], [(i - 1) * 1.7, h / 2, 0]); b.userData.h = h; bars.push(b); pil.add(b); });
  pil.add(shadow(3.6)); at(pil, -3);
  // subjects: monitor + palette
  const sub = new THREE.Group();
  sub.add(box(3, 2, 0.2, K.INK, [-1.2, 2.2, 0]), box(2.6, 1.6, 0.05, K.SKY, [-1.2, 2.2, 0.12]), cyl(0.12, 0.12, 0.9, K.MET, [-1.2, 0.95, 0]), box(1.4, 0.15, 1, K.MET, [-1.2, 0.5, 0]));
  [[-1.9, 2.5, K.ACC], [-1.2, 2.3, K.YEL], [-0.5, 2.5, K.MINT]].forEach(([x, y, c]) => sub.add(box(0.5, 0.18, 0.04, c, [x, y, 0.16])));
  const pal = group(cyl(1.3, 1.3, 0.18, K.PAP, [0, 0, 0], [0, 0, 0], 20), ...[[-0.6, 0.7, K.ACC], [0.1, 0.9, K.COB], [0.7, 0.3, K.YEL], [0.5, -0.5, K.MINT]].map(([x, z, c]) => cyl(0.26, 0.26, 0.2, c, [x, 0.06, z], [0, 0, 0], 12)));
  pal.position.set(2.6, 0.5, 0.5); pal.rotation.x = -0.15;
  sub.add(pal, shadow(3.8)); at(sub, 3);
  // goals: stairs + flag
  const goal = new THREE.Group();
  for (let i = 0; i < 4; i++) goal.add(box(1.7, 0.7 * (i + 1), 1.8, [K.PAP, K.MINT, K.YEL, K.COB][i], [i * 1.6 - 2.4, 0.35 * (i + 1), 0]));
  const pole = cyl(0.07, 0.07, 2.6, K.INK, [3.8 - 2.4, 3.8, 0], [0, 0, 0], 8);
  const flag = box(1.3, 0.8, 0.06, K.ACC, [0.65 + 1.4, 4.7, 0]); flag.geometry.translate(0, 0, 0);
  goal.add(pole, flag, shadow(4.2)); at(goal, 10);
  root.add(book, pil, sub, goal);
  const look = (x, y = 2.4) => ({ p: [x, y + 1.4, 16], t: [x, y, 0] });
  return {
    name: "About", props: [book, pil, sub, goal], names: ["book", "pillars", "subjects", "goals"],
    looks: [{ ...look(-9, 1.2), label: "An open book" }, { ...look(-3, 2.2), label: "Three pillars of different heights" }, { ...look(3, 1.8), label: "A computer screen and a paint palette" }, { ...look(10, 2.6), label: "A staircase with a flag at the top" }],
    tick: (t) => { bars.forEach((b, i) => { const k = 0.92 + 0.08 * Math.sin(t * 1.6 + i); b.scale.y = k; b.position.y = (b.userData.h * k) / 2; }); flag.rotation.y = Math.sin(t * 3) * 0.25; book.rotation.y = Math.sin(t * 0.5) * 0.12; pal.rotation.y = t * 0.4; },
  };
}

// 2 INTERESTS -------------------------------------------
function buildInterests(root) {
  // laptop
  const lap = new THREE.Group();
  lap.add(box(4.2, 0.2, 2.8, K.MET, [0, 0.1, 0]));
  const scr = new THREE.Group(); scr.position.set(0, 0.2, -1.4); scr.rotation.x = -0.25;
  scr.add(box(4.2, 2.8, 0.15, K.MET, [0, 1.4, 0]), box(3.8, 2.4, 0.05, K.INK, [0, 1.4, 0.09]));
  [[-1.1, 2.1, 1.2, K.MINT], [-0.9, 1.7, 1.6, K.YEL], [-1.0, 1.3, 1.0, K.SKY], [-0.7, 0.9, 1.8, K.PINK]].forEach(([x, y, w, c]) => scr.add(box(w, 0.16, 0.03, c, [x, y, 0.13])));
  lap.add(scr, shadow(4)); at(lap, -9);
  // blender cube
  const cube = new THREE.Group();
  const c = box(2.6, 2.6, 2.6, K.PINK, [0, 1.8, 0]);
  cube.add(c);
  cube.add(cyl(0.07, 0.07, 3.6, K.ACC, [-1.9, 0.5, 1.4], [0, 0, Math.PI / 2], 8), cyl(0.07, 0.07, 3.6, K.GRN, [-1.4, 1.0, 1.4], [0, 0, 0], 8), cyl(0.07, 0.07, 3.6, K.COB, [-1.4, 0.5, 2.1], [Math.PI / 2, 0, 0], 8));
  cube.add(shadow(3.4));
  // game controller
  const sk = new THREE.Group();
  sk.add(box(4.4, 0.9, 2.2, 0x3a4170, [0, 1.6, 0]), box(1.5, 1.0, 2.0, 0x3a4170, [-2.2, 1.35, 0.2], [0, 0, 0.25]), box(1.5, 1.0, 2.0, 0x3a4170, [2.2, 1.35, 0.2], [0, 0, -0.25]));
  sk.add(box(1.0, 0.18, 0.3, K.MET, [-2, 2.12, 0]), box(0.3, 0.18, 1.0, K.MET, [-2, 2.12, 0]));
  [[1.6, 0.35, K.ACC], [2.2, 0.0, K.YEL], [2.8, 0.35, K.MINT], [2.2, 0.7, K.SKY]].forEach(([x, z, c]) => sk.add(cyl(0.2, 0.2, 0.2, c, [x, 2.12, z - 0.25])));
  const arc = sph(0.001, K.INK, [0, 0, 0], 4);
  sk.add(shadow(3.6)); sk.position.y = 0.5; sk.rotation.x = 0.75; at(sk, 9);
  root.add(lap, at(cube, 0), sk);
  const look = (x, y) => ({ p: [x, y + 1.6, 15], t: [x, y, 0] });
  return {
    name: "Interests", props: [lap, cube, sk], names: ["laptop", "cube", "pad"],
    looks: [{ ...look(-9, 2), label: "A laptop showing lines of code" }, { ...look(0, 2), label: "A 3D cube with three coloured axis arrows" }, { ...look(9, 2.2), label: "A game controller" }],
    tick: (t) => { scr.rotation.x = -0.25 + Math.sin(t * 0.8) * 0.04; c.rotation.y = t * 0.6; c.rotation.x = Math.sin(t) * 0.2; arc.rotation.z = t * 0.7; },
  };
}

// 3 AI --------------------------------------------------
function buildAI(root) {
  const net = at(network(), -22);
  net.userData.big = true;
  // globe + satellite (environment)
  const globe = new THREE.Group();
  const earth = part(new THREE.IcosahedronGeometry(2, 2), K.SKY, [0, 2.6, 0]);
  globe.add(earth);
  [[0.6, 0.9], [-1.1, 0.2], [1.3, -0.6], [0.2, -1.2]].forEach(([a, b]) => { const d = sph(0.14, K.ACC, [Math.cos(a) * Math.cos(b) * 2.05, 2.6 + Math.sin(b) * 2.05, Math.sin(a) * Math.cos(b) * 2.05], 6); earth.add(d); d.position.sub(new THREE.Vector3(0, 2.6, 0)); });
  const sat = new THREE.Group(); sat.position.y = 2.6;
  const satBody = group(box(0.6, 0.6, 0.6, K.MET), box(1.5, 0.05, 0.5, K.COB, [-1.1, 0, 0]), box(1.5, 0.05, 0.5, K.COB, [1.1, 0, 0]));
  satBody.position.set(3.4, 0, 0); sat.add(satBody);
  globe.add(sat, shadow(3.2)); at(globe, -14);
  // health: cross + heartbeat
  const hp = new THREE.Group();
  hp.add(cyl(2.2, 2.2, 0.3, K.PAP, [0, 2.6, 0], [Math.PI / 2, 0, 0], 28), box(1.0, 3.0, 0.4, K.ACC, [0, 2.6, 0.25]), box(3.0, 1.0, 0.4, K.ACC, [0, 2.6, 0.25]));
  const beat = []; for (let i = 0; i < 9; i++) { const b = box(0.35, 0.3, 0.2, K.INK, [-1.6 + i * 0.4, 2.6, 0.5]); beat.push(b); hp.add(b); }
  hp.add(shadow(3)); at(hp, -7);
  // automation: traffic light
  const tl = new THREE.Group();
  tl.add(box(1.8, 4.6, 1.4, 0x2d3354, [0, 3.1, 0]), cyl(0.22, 0.22, 1, K.MET, [0, 0.5, 0], [0, 0, 0], 8));
  const lights = [K.ACC, K.YEL, K.GRN].map((c, i) => { const s = sph(0.5, c, [0, 4.4 - i * 1.3, 0.72], 12); tl.add(s); return s; });
  tl.add(shadow(2.4)); at(tl, 0);
  // education: cap + books
  const edu = new THREE.Group();
  edu.add(box(3.6, 0.2, 3.6, 0x3a4170, [0, 3.5, 0], [0, Math.PI / 4, 0]), cyl(1.3, 1.5, 1, 0x3a4170, [0, 2.8, 0], [0, 0, 0], 32));
  const tas = box(0.08, 1.3, 0.08, K.YEL, [1.7, 2.9, 0]); edu.add(tas, sph(0.2, K.YEL, [1.7, 2.2, 0], 8));
  [[K.COB, 0], [K.MINT, 0.5], [K.ACC, 1]].forEach(([c, y], i) => edu.add(box(3 - i * 0.3, 0.45, 2, c, [0, 0.25 + y * 0.5, 0], [0, 0.1 * i, 0])));
  edu.position.y = 0.9; edu.add(shadow(3)); at(edu, 7);
  // idea: 4-stage conveyor
  const idea = new THREE.Group();
  idea.add(box(26, 0.4, 3, K.MET, [0, 0.2, 0]));
  const stage = (x, col) => { idea.add(box(3.4, 0.2, 3.6, col, [x, 0.5, 0])); };
  const xs = [-9.5, -3.2, 3.2, 9.5], cols = [K.YEL, K.MINT, K.COB, K.ACC];
  xs.forEach((x, i) => stage(x, cols[i]));
  const pile = group(); for (let i = 0; i < 7; i++) pile.add(box(0.7, 0.7, 0.7, [K.PAP, K.PINK, K.SKY][i % 3], [(i % 3 - 1) * 0.8, 1.2 + Math.floor(i / 3) * 0.75, (i % 2) * 0.6 - 0.3], [0, i, 0])); pile.position.x = xs[0];
  const tags = group(); [[-1, K.ACC], [0, K.COB], [1, K.MINT]].forEach(([o, c]) => tags.add(box(0.9, 0.9, 0.9, K.PAP, [o * 1.1, 1.3, 0]), box(0.95, 0.2, 0.95, c, [o * 1.1, 1.85, 0]))); tags.position.x = xs[1];
  const mini = new THREE.Group(); mini.position.set(xs[2], 0, 0);
  const mn = []; [[-1.2, 2.4], [-1.2, 1.4], [0, 2.9], [0, 1.9], [0, 0.9], [1.2, 2.4], [1.2, 1.4]].forEach(([x, y]) => { const s = sph(0.3, K.PAP, [x, y + 0.4, 0], 10); mini.add(s); mn.push(s); });
  const chk = group(box(0.6, 1.8, 0.5, K.GRN, [0.5, 0, 0], [0, 0, -0.7]), box(0.6, 1.0, 0.5, K.GRN, [-0.55, -0.35, 0], [0, 0, 0.7])); chk.position.set(xs[3], 2.2, 0);
  idea.add(pile, tags, mini, chk, shadow(11)); idea.children[idea.children.length - 1].scale.set(1.2, 1, 0.4);
  idea.userData.xs = xs; at(idea, 24);
  root.add(net, globe, hp, tl, edu, idea);
  const look = (x, y = 2.5, z = 15) => ({ p: [x, y + 1.4, z], t: [x, y, 0] });
  return {
    name: "AI", props: [net, globe, hp, tl, edu, idea], names: ["net", "globe", "health", "traffic", "edu", "idea"],
    looks: [
      { ...look(-22), label: "A neural network of glowing nodes" },
      { ...look(-14), label: "A globe with a satellite circling it" },
      { ...look(-7), label: "A medical cross with a heartbeat line" },
      { ...look(0), label: "A traffic light" },
      { ...look(7), label: "A graduation cap on a stack of books" },
      { ...look(24, 1.6, 36), label: "A conveyor belt with four stages" },
      { ...look(14.5, 1.8, 14), label: "Step one, collect: a pile of photos" },
      { ...look(20.8, 1.8, 14), label: "Step two, label: sorted boxes with colour tags" },
      { ...look(27.2, 2, 14), label: "Step three, train: a small network learning" },
      { ...look(33.5, 2, 14), label: "Step four, test: a green tick" },
    ],
    tick: (t) => {
      net.userData.tick(t); earth.rotation.y = t * 0.3; sat.rotation.y = t * 0.8; sat.rotation.z = 0.4;
      beat.forEach((b, i) => { const ph = (t * 3 - i * 0.5) % 4; b.position.y = 2.6 + (ph > 0 && ph < 1 ? Math.sin(ph * Math.PI * 2) * 0.9 * (i % 2 ? 1 : -1) : 0); });
      const ph = Math.floor(t * 0.9) % 3; lights.forEach((s, i) => { s.material.emissive = new THREE.Color(i === ph ? 0xffffff : 0x000000); s.material.emissiveIntensity = i === ph ? 0.55 : 0; s.scale.setScalar(i === ph ? 1.12 : 1); });
      edu.rotation.y = Math.sin(t * 0.6) * 0.3; tas.rotation.z = Math.sin(t * 3) * 0.2;
      mn.forEach((s, i) => s.scale.setScalar(1 + 0.3 * Math.max(0, Math.sin(t * 3 - i))));
      tags.rotation.y = Math.sin(t) * 0.15; chk.rotation.y = Math.sin(t * 1.5) * 0.4; pile.rotation.y = t * 0.3;
    },
  };
}

// 4 REFLECTION ------------------------------------------
function buildReflection(root) {
  // learned: stack of glowing steps with bulb
  const learned = new THREE.Group();
  learned.add(cyl(1.4, 1.6, 0.6, K.COB, [0, 0.3, 0]), cyl(1.0, 1.2, 0.6, K.MINT, [0, 0.9, 0]), cyl(0.6, 0.8, 0.6, K.YEL, [0, 1.5, 0]));
  const bulb = sph(0.9, K.PAP, [0, 3.0, 0], 14); bulb.material.emissive = new THREE.Color(0xf8cf45); bulb.material.emissiveIntensity = 0.5; learned.add(bulb, cyl(0.35, 0.35, 0.5, K.MET, [0, 2.0, 0]), shadow(3)); at(learned, -9);
  // hard: wall with a gap and key
  const wall = new THREE.Group();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { if (r === 1 && (c === 1 || c === 2)) continue; if (r === 2 && (c === 1 || c === 2)) continue; wall.add(box(1.1, 0.8, 0.9, (r + c) % 2 ? K.PAP : K.INK, [(c - 1.5) * 1.15, 0.4 + r * 0.82, 0])); }
  const key = group(cyl(0.4, 0.4, 0.15, K.YEL, [0, 0.5, 0], [Math.PI / 2, 0, 0], 12), box(0.14, 1.2, 0.14, K.YEL, [0, -0.3, 0]), box(0.45, 0.14, 0.14, K.YEL, [0.2, -0.6, 0]));
  key.position.set(0, 2.1, 0.9); wall.add(key, shadow(3.4)); at(wall, 0);
  // next: rocket
  const rk = new THREE.Group();
  rk.add(cyl(0.8, 0.8, 3, K.PAP, [0, 2.4, 0], [0, 0, 0], 14), part(new THREE.ConeGeometry(0.8, 1.4, 32), K.INK, [0, 4.6, 0]), sph(0.32, K.SKY, [0, 3.0, 0.72], 8));
  [-1, 1].forEach((s) => rk.add(box(0.2, 1.3, 1.1, K.COB, [s * 0.95, 1.4, 0], [0, 0, s * 0.35])));
  const fl = part(new THREE.ConeGeometry(0.5, 1.2, 8), K.YEL, [0, 0.4, 0], [Math.PI, 0, 0]); rk.add(fl, shadow(2.6)); at(rk, 9);
  // thank-you star
  const star = group(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; star.add(part(new THREE.ConeGeometry(0.55, 1.6, 4), K.YEL, [Math.sin(a) * 1.1, 3 + Math.cos(a) * 1.1, 0], [0, 0, -a])); } star.add(part(new THREE.IcosahedronGeometry(0.9, 0), K.YEL, [0, 3, 0])); at(star, 18);
  star.add(shadow(2.4));
  root.add(learned, wall, rk, star);
  const look = (x, y) => ({ p: [x, y + 1.5, 15], t: [x, y, 0] });
  return {
    name: "Reflection", props: [learned, wall, rk, star], names: ["learned", "wall", "rocket", "star"],
    looks: [{ ...look(-9, 2), label: "A glowing light bulb on a stack of steps" }, { ...look(0, 1.6), label: "A brick wall with a gap and a golden key" }, { ...look(9, 2.6), label: "A rocket ready to launch" }, { ...look(18, 3), label: "A golden star" }],
    tick: (t) => { bulb.material.emissiveIntensity = 0.45 + Math.sin(t * 2) * 0.2; key.rotation.y = t * 1.2; key.position.y = 2.1 + Math.sin(t * 2) * 0.12; rk.position.y = Math.sin(t * 1.6) * 0.3; fl.scale.set(1, 1 + Math.sin(t * 18) * 0.3, 1); star.rotation.y = t * 0.8; star.position.y = Math.sin(t * 1.3) * 0.25; },
  };
}


/* ---------- tile renderer: one canvas draws live wallpapers + 3D models into DOM rectangles ---------- */
const PAL = {
  home: ["#cfe3ff", "#e9d9ff", "#ffe9b8", "#bff0e0"], about: ["#ffd9c7", "#ffc4d6", "#fff0c2", "#e4d4ff"],
  interests: ["#c9f2dc", "#d7ecff", "#f7ffd1", "#ffe0cf"], ai: ["#d5d8ff", "#bff3ea", "#e7ccff", "#cde8ff"],
  reflection: ["#ffe7a8", "#ffcfc2", "#f6d4ff", "#d4f1ff"],
  a: ["#ffe3d3", "#ffd0e0", "#fff3cf", "#ece0ff"], b: ["#d6ecff", "#e2dcff", "#d7f7ec", "#fff0d6"], c: ["#d9f6e4", "#f4ffd0", "#d2e9ff", "#ffe1e1"],
  d: ["#e4dcff", "#cfeaff", "#ffdff0", "#dffaf0"], e: ["#fff0c2", "#ffd9cf", "#e6dcff", "#d6f4ff"],
};
const WALL_FRAG = `uniform float uT;uniform vec2 uRes;uniform float uR;uniform vec3 uA,uB,uC,uD;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return v;}
void main(){vec2 px=vUv*uRes;vec2 q=(px-uRes*.5)/uRes.y;
vec2 d=abs(px-uRes*.5)-(uRes*.5-uR);float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-uR;float al=1.-smoothstep(-1.,1.,sd);
float t=uT*.1;vec2 p=q*1.5+vec2(0.,.0);
vec2 w=vec2(fbm(p+vec2(t,-t)),fbm(p+vec2(5.2,1.3)-vec2(t*.8)));
float f=fbm(p+2.2*w+t*.5);
vec3 c=mix(uA,uB,smoothstep(.12,.68,f));c=mix(c,uC,smoothstep(.35,.85,w.x));c=mix(c,uD,smoothstep(.5,1.,w.y)*.85);
c+=(h(px+uT)-.5)*.018;gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}`;


/* ---------- extra craft: small details so every model feels built, not blocky ---------- */
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const torus = (r, t, c, pos = [0, 0, 0], rot = [0, 0, 0], arc = Math.PI * 2) => part(new THREE.TorusGeometry(r, t, 12, 64, arc), c, pos, rot);
const cone = (r, h, c, pos, rot = [0, 0, 0], seg = 24) => part(new THREE.ConeGeometry(r, h, seg), c, pos, rot);
function sparkle(g, n, spread, y0, cols) { for (let i = 0; i < n; i++) { const s = 0.07 + rnd() * 0.12, m = box(s, s, s, cols[i % cols.length], [(rnd() - 0.5) * spread, y0 + rnd() * spread * 0.6, (rnd() - 0.5) * spread * 0.6], [rnd() * 3, rnd() * 3, rnd() * 3]); g.add(m); } }
function addDetail(P) {
  const { pencilG, book, lap, pad, globe, tl, rocket, learned, net, cube, pillars, goals, edu, wallG, star, idea, health, subjects } = P;
  const COL = [K.ACC, K.YEL, K.MINT, K.COB, K.PINK, K.SKY];
  // pencil (home): ferrule ridges, brand bands, wood grain tip
  if (pencilG) { [0.2, 0.38, 0.56].forEach((y, i) => pencilG.add(cyl(0.54, 0.54, 0.035, 0xe6e6ee, [0, 1.88 + y * 0.5 + i * 0.0, 0], [0, 0, 0], 6)));
    [-1.1, -0.2, 0.7].forEach((y) => pencilG.add(cyl(0.505, 0.505, 0.07, K.INK, [0, y, 0], [0, 0, 0], 6)));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52; pencilG.add(box(0.045, 3.0, 0.045, 0xd09a1e, [Math.cos(a) * 0.5, 0.2, Math.sin(a) * 0.5], [0, -a, 0])); }
    pencilG.add(sph(0.12, K.INK, [0, -2.42, 0], 10)); }
  // open book: page stacks, ribbon, corners, illustration, extra lines
  if (book) { for (let i = 0; i < 14; i++) { book.add(box(2.45, 0.014, 3.0, i % 2 ? 0xf1ece0 : K.PAP, [-1.36, 0.2 + i * 0.012, 0.0], [0, 0, 0.1 - i * 0.003]), box(2.45, 0.014, 3.0, i % 2 ? 0xf1ece0 : K.PAP, [1.36, 0.2 + i * 0.012, 0], [0, 0, -0.1 + i * 0.003])); }
    book.add(box(0.07, 0.012, 2.2, K.ACC, [0.15, 0.52, 2.0], [0, 0.05, 0]), box(0.07, 0.012, 1.0, K.ACC, [0.3, 0.48, 1.85]));
    [[-2.7, -1.65], [2.7, -1.65], [-2.7, 1.65], [2.7, 1.65]].forEach(([x, z]) => book.add(box(0.28, 0.27, 0.28, K.YEL, [x, 0.12, z])));
    book.add(box(1.5, 0.014, 1.0, K.SKY, [1.4, 0.56, -0.5], [0, 0, -0.1]), cyl(0.3, 0.3, 0.016, K.YEL, [1.4, 0.58, -0.5], [0, 0, -0.1]));
    for (let i = 0; i < 6; i++) book.add(box(1.4 - (i % 3) * 0.3, 0.016, 0.07, K.INK, [-1.4, 0.57, -1.1 + i * 0.35], [0, 0, 0.1])); }
  // laptop: keyboard grid, trackpad, hinge, UI on screen
  if (lap) { for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) lap.add(box(0.25, 0.07, 0.23, r === 4 && c > 2 && c < 10 ? 0x5a5a6a : 0x2d2d3a, [-1.65 + c * 0.275, 0.24, -0.9 + r * 0.29]));
    lap.add(box(1.3, 0.02, 0.8, 0xc8c8d4, [0, 0.21, 0.97]), cyl(0.09, 0.09, 4.0, 0x888896, [0, 0.22, -1.42], [0, 0, Math.PI / 2], 12));
    const scr = lap.children.find((c) => c.isGroup);
    if (scr) { [-1.7, -1.5, -1.3].forEach((x, i) => scr.add(sph(0.06, [K.ACC, K.YEL, K.MINT][i], [x, 2.55, 0.14], 10)));
      scr.add(box(0.7, 2.0, 0.03, 0x2b2f45, [-1.55, 1.3, 0.125]), box(0.7, 0.16, 0.03, K.COB, [-1.55, 2.1, 0.14]), sph(0.05, 0x111118, [0, 2.72, 0.12], 8));
      [[0.1, 2.0, 1.5, K.MINT], [0.3, 1.75, 1.0, K.SKY], [0.3, 1.5, 1.7, K.YEL], [0.1, 1.25, 1.1, K.PINK], [0.1, 1.0, 1.9, K.MINT], [0.3, 0.75, 0.9, K.SKY]].forEach(([x, y, w, c]) => scr.add(box(w, 0.1, 0.03, c, [x + w / 2 - 0.35 + 0.2, y, 0.14]))); } }
  // controller: sticks, triggers, start/select, d-pad nub
  if (pad) { [[-1.2, 0.3], [1.0, -0.4]].forEach(([x, z]) => pad.add(cyl(0.34, 0.38, 0.1, 0x20233a, [x - 0.2, 2.1, z + 0.35]), cyl(0.26, 0.26, 0.22, 0x8d93b8, [x - 0.2, 2.25, z + 0.35])));
    [-1.8, 1.8].forEach((x) => pad.add(box(1.0, 0.35, 0.5, 0x2d3354, [x, 1.75, -1.15], [0.2, 0, 0])));
    pad.add(box(0.4, 0.06, 0.16, K.MET, [-0.35, 2.08, -0.1]), box(0.4, 0.06, 0.16, K.MET, [0.35, 2.08, -0.1]), sph(0.2, K.MINT, [0, 2.1, 0.45], 12)); }
  // globe + satellite: rings, grid lines, dish, panel cells
  if (globe) { globe.add(torus(2.12, 0.012, 0xffffff, [0, 2.6, 0], [Math.PI / 2, 0, 0]), torus(2.12, 0.012, 0xffffff, [0, 2.6, 0], [0, 0, 0]), torus(2.12, 0.012, 0xffffff, [0, 2.6, 0], [Math.PI / 2, 0, 1.0]), torus(3.4, 0.02, 0xffffff, [0, 2.6, 0], [Math.PI / 2 + 0.4, 0, 0]));
    for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, b = (rnd() - 0.5) * 2.4, cc = box(0.5 + rnd() * 0.5, 0.18, 0.5 + rnd() * 0.4, K.MINT, [Math.cos(a) * Math.cos(b) * 2.0, 2.6 + Math.sin(b) * 2.0, Math.sin(a) * Math.cos(b) * 2.0]); cc.lookAt(0, 2.6, 0); globe.add(cc); }
    const sat = globe.children.find((c) => c.isGroup && c.position.y === 2.6);
    if (sat && sat.children[0]) { const sb = sat.children[0]; sb.add(cyl(0.02, 0.02, 0.7, K.MET, [0, 0.55, 0], [0, 0, 0], 8), cone(0.4, 0.22, 0xe6e6ee, [0, 0.95, 0], [Math.PI, 0, 0]), cyl(0.36, 0.36, 0.1, K.YEL, [0, 0, 0.35], [Math.PI / 2, 0, 0], 20));
      for (let i = 0; i < 4; i++) { sb.add(box(0.015, 0.06, 0.5, K.INK, [-0.5 - i * 0.3, 0.03, 0]), box(0.015, 0.06, 0.5, K.INK, [0.5 + i * 0.3, 0.03, 0])); } } }
  // traffic light: visors, bracket, ped button, base
  if (tl) { [0, 1, 2].forEach((i) => tl.add(cyl(0.62, 0.62, 0.5, 0x20233a, [0, 4.4 - i * 1.3, 0.95], [Math.PI / 2, 0, 0], 28), box(1.3, 0.12, 0.7, 0x20233a, [0, 4.4 - i * 1.3 + 0.52, 0.95])));
    tl.add(cyl(0.45, 0.6, 0.3, 0x555566, [0, 0.15, 0], [0, 0, 0], 20), box(0.7, 0.9, 0.35, K.YEL, [1.3, 1.6, 0.0]), sph(0.14, K.ACC, [1.3, 1.7, 0.2], 12), box(1.4, 0.1, 0.1, K.MET, [0.8, 1.6, 0]));
    for (let i = 0; i < 3; i++) tl.add(box(0.05, 0.5, 0.05, K.MET, [-0.7 + i * 0.7, 5.6, 0]), box(1.9, 0.12, 1.5, 0x2d3354, [0, 5.45, 0])); }
  // rocket: stripes, window ring, third fin, nozzle, flame glow, smoke puffs
  if (rocket) { rocket.add(cyl(0.82, 0.82, 0.22, K.ACC, [0, 2.9, 0], [0, 0, 0], 32), cyl(0.82, 0.82, 0.22, K.ACC, [0, 1.7, 0], [0, 0, 0], 32), torus(0.4, 0.07, K.INK, [0, 3.0, 0.7], [0, 0, 0]), cyl(0.5, 0.65, 0.4, 0x555566, [0, 0.8, 0], [0, 0, 0], 24), box(0.2, 1.3, 1.1, K.COB, [0, 1.4, -0.95], [0.35, 0, 0]));
    for (let i = 0; i < 6; i++) rocket.add(sph(0.35 + rnd() * 0.3, 0xf2f0ea, [(rnd() - 0.5) * 1.6, -0.1 - rnd() * 0.4, (rnd() - 0.5) * 1.6], 14)); }
  // bulb: filament, glass shell, base threads, rays
  if (learned) { learned.add(torus(0.28, 0.025, 0xffb020, [0, 3.0, 0], [Math.PI / 2, 0, 0]), cyl(0.5, 0.5, 0.45, 0x9a9aa8, [0, 2.15, 0], [0, 0, 0], 24));
    for (let i = 0; i < 3; i++) learned.add(torus(0.5, 0.04, 0x777788, [0, 1.98 + i * 0.12, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; learned.add(box(0.07, 0.5, 0.07, K.YEL, [Math.cos(a) * 1.55, 3.0 + Math.sin(a) * 1.55, 0], [0, 0, a - Math.PI / 2])); } }
  // net: halos + drifting data motes
  if (net) { net.children.filter((c) => c.geometry && c.geometry.type === "SphereGeometry").forEach((s) => s.add(torus(0.42, 0.012, 0xffffff, [0, 0, 0], [Math.PI / 2, 0, 0]))); sparkle(net, 26, 6, 0.8, COL); }
  // cube: wire edges, vertex dots, axis arrow heads
  if (cube) { const c = cube.children[0]; c.add(new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry), new THREE.LineBasicMaterial({ color: 0x141414 })));
    [[1.3, 1.3, 1.3], [-1.3, 1.3, 1.3], [1.3, -1.3, 1.3], [-1.3, -1.3, 1.3], [1.3, 1.3, -1.3], [-1.3, 1.3, -1.3], [1.3, -1.3, -1.3], [-1.3, -1.3, -1.3]].forEach((p) => c.add(sph(0.12, K.YEL, p, 10)));
    cube.add(cone(0.18, 0.5, K.ACC, [-0.1, 0.5, 1.4], [0, 0, -Math.PI / 2]), cone(0.18, 0.5, K.GRN, [-1.4, 2.8, 1.4]), cone(0.18, 0.5, K.COB, [-1.4, 0.5, 3.9], [Math.PI / 2, 0, 0])); }
  // pillars: caps and sparkle
  if (pillars) { sparkle(pillars, 18, 5, 3.6, COL); pillars.children.filter((c) => c.geometry && c.geometry.type === "BoxGeometry" && c.geometry.parameters.width === 1.2).forEach((b) => b.add(box(1.34, 0.12, 1.34, 0xffffff, [0, b.geometry.parameters.height / 2 + 0.05, 0]))); pillars.add(box(5.4, 0.18, 1.8, 0xe9e5da, [0, 0.0, 0])); }
  // goals: confetti + trophy
  if (goals) { sparkle(goals, 30, 7, 2.5, COL); goals.add(cyl(0.3, 0.2, 0.5, K.YEL, [2.4, 5.2, 0], [0, 0, 0], 20), torus(0.28, 0.04, K.YEL, [2.4, 5.2, 0.0], [0, 0, 0])); }
  // edu: tassel cord + page edges on books
  if (edu) { for (let i = 0; i < 3; i++) edu.add(box(2.8 - i * 0.3, 0.3, 0.04, 0xf4efe2, [0, 0.25 + i * 0.25 + 0.0, 1.02], [0, 0.1 * i, 0])); edu.add(cyl(0.05, 0.05, 1.0, K.YEL, [0, 3.62, 0], [0, 0, 0], 8)); }
  // wall (hard): cracks + key glow
  if (wallG) { sparkle(wallG, 16, 5.5, 3.5, [K.YEL, K.PAP]); }
  // star: orbiting motes
  if (star) { sparkle(star, 34, 6, 1.0, [K.YEL, K.ACC, K.PINK, K.PAP]); star.add(torus(2.4, 0.03, K.YEL, [0, 3, 0], [Math.PI / 2 - 0.4, 0, 0]), torus(1.9, 0.025, K.PINK, [0, 3, 0], [Math.PI / 2 + 0.5, 0.4, 0])); }
  // conveyor: rollers, side rails, supports
  if (idea) { for (let i = 0; i < 20; i++) idea.add(cyl(0.12, 0.12, 2.9, 0x666678, [-12 + i * 1.26, 0.42, 0], [Math.PI / 2, 0, 0], 12)); idea.add(box(26, 0.35, 0.2, 0x444458, [0, 0.35, 1.6]), box(26, 0.35, 0.2, 0x444458, [0, 0.35, -1.6])); [-11, -4, 4, 11].forEach((x) => idea.add(box(0.4, 0.9, 3.3, 0x444458, [x, -0.1, 0]))); }
  // health: ecg trace dots and ring
  if (health) { health.add(torus(2.35, 0.05, K.ACC, [0, 2.6, 0.12], [0, 0, 0])); }
}

export function createWorld() {
  const canvas = document.getElementById("world");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.autoClear = false; renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x4a4c5a);
  [[0, 10, 0, 14, 0.3, 14, 0xffffff, 4], [-12, 3, 4, 0.3, 8, 10, 0xfff1d8, 3], [12, 2, 6, 0.3, 7, 8, 0xcfe0ff, 2.5], [0, 3, -12, 14, 6, 0.3, 0xffffff, 1.6]].forEach(([x, y, z, w, h, d, c, i]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); envScene.add(m); });
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.04).texture; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b4c8, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(6, 12, 9); scene.add(sun);

  [buildHome, buildAbout, buildInterests, buildAI, buildReflection].forEach((b, i) => scene.add(addStation(i, b)));
  scene.updateMatrixWorld(true);
  // wrap each prop so we can sway/rotate it without fighting its own animation
  const PROPS = {}, stationOf = new Map();
  stations.forEach((s) => s.props.forEach((p, k) => {
    const w = new THREE.Group(), par = p.parent; w.position.copy(p.position);
    if (p === s.root) { s.root.remove; }
    if (par) { par.add(w); p.position.set(0, 0, 0); w.add(p); } else { scene.add(w); w.add(p); }
    PROPS[s.names[k]] = { w, p, st: s, ph: k * 1.7 };
  }));
  { const g = (n) => PROPS[n]?.p; const home = g("home");
    const pencilG = home && home.children.find((c) => c.isGroup && c.children.length >= 5 && c.scale.x > 1.2);
    addDetail({ pencilG, book: g("book"), lap: g("laptop"), pad: g("pad"), globe: g("globe"), tl: g("traffic"), rocket: g("rocket"), learned: g("learned"), net: g("net"), cube: g("cube"), pillars: g("pillars"), goals: g("goals"), edu: g("edu"), wallG: g("wall"), star: g("star"), idea: g("idea"), health: g("health") }); }
  scene.updateMatrixWorld(true);
  Object.values(PROPS).forEach((o) => {
    o.p.visible = true; const b = new THREE.Box3().setFromObject(o.w); const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    o.c = c; o.r = Math.max(Math.hypot(s.x, s.z) * 0.5, s.y * 0.5, 1.8) * 0.92; o.el = (s.y < s.x * 0.35) ? 0.85 : 0.32; if (s.y < s.x * 0.2) o.r *= 0.72; o.base = c.clone(); o.wp = new THREE.Vector3().setFromMatrixPosition(o.w.matrixWorld);
  });

  const wallScene = new THREE.Scene(), wallCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const wallMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uR: { value: 20 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() }, uD: { value: new THREE.Color() } },
    vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: WALL_FRAG });
  wallScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wallMat));
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 400);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let walls = [], props = [], W = innerWidth, H = innerHeight, t = reduce ? 3 : 0, last = performance.now();
  const resize = () => { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); draw(); };

  const mount = (root) => {
    walls = [...root.querySelectorAll("[data-wall]")].map((el) => ({ el, pal: PAL[el.dataset.wall] || PAL.a, r: +el.dataset.r || 16 }));
    props = [...root.querySelectorAll("[data-prop]")].map((el) => {
      const o = PROPS[el.dataset.prop]; const tile = { el, o, rot: 0, drag: false, fi: -1, cx: 0, cr: 1, ph: Math.random() * 6 };
      el.addEventListener("pointerdown", (e) => { tile.drag = true; tile.lx = e.clientX; el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", (e) => { if (tile.drag) { tile.rot += (e.clientX - tile.lx) * 0.012; tile.lx = e.clientX; } });
      const up = () => (tile.drag = false); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      el._tile = tile; return tile;
    });
  };
  const vp = (r) => { const x = Math.max(0, r.left), y = Math.max(0, H - r.bottom), w = Math.min(W, r.right) - x, h = Math.min(H - 0, H - r.top) - y; return [x, y, w, h]; };
  const onscreen = (r) => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W && r.width > 4 && r.height > 4;

  function draw() {
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear();
    renderer.setScissorTest(true);
    wallMat.uniforms.uT.value = t;
    for (const w of walls) {
      if (w.el.dataset.skip) continue; const r = w.el.getBoundingClientRect(); if (!onscreen(r)) continue;
      const [x, y, vw, vh] = vp(r); if (vw < 2 || vh < 2) continue;
      renderer.setViewport(r.left, H - r.bottom, r.width, r.height); renderer.setScissor(x, y, vw, vh);
      wallMat.uniforms.uRes.value.set(r.width, r.height); wallMat.uniforms.uR.value = w.r;
      ["uA", "uB", "uC", "uD"].forEach((k, i) => wallMat.uniforms[k].value.set(w.pal[i]));
      renderer.render(wallScene, wallCam);
    }
    const live = new Set();
    for (const p of props) {
      if (p.el.dataset.skip) continue; const r = p.el.getBoundingClientRect(); if (!onscreen(r)) continue;
      const [x, y, vw, vh] = vp(r); if (vw < 2 || vh < 2) continue;
      live.add(p);
    }
    live.forEach((p) => p.o.st.tick && 0);
    const ticked = new Set(); live.forEach((p) => { if (!ticked.has(p.o.st)) { ticked.add(p.o.st); p.o.st.tick(t); } });
    for (const p of live) {
      const r = p.el.getBoundingClientRect(), [x, y, vw, vh] = vp(r), o = p.o;
      Object.values(PROPS).forEach((q) => (q.w.visible = false)); o.w.visible = true;
      const sway = reduce ? 0 : (p.fi >= 0 ? 0.12 : 0.38);
      o.w.rotation.y = p.rot + Math.sin(t * 0.5 + o.ph) * sway;
      const aspect = r.width / r.height; cam.aspect = aspect; cam.updateProjectionMatrix();
      let cx = o.c.x, cr = o.r;
      if (p.fi >= 0 && o.p.userData.xs) { cx = o.wp.x + o.p.userData.xs[p.fi]; cr = o.r * 0.26; }
      if (!p.init) { p.init = 1; p.cx = cx; p.cr = cr; } p.cx += (cx - p.cx) * 0.08; p.cr += (cr - p.cr) * 0.08;
      const fit = p.cr / (Math.sin(THREE.MathUtils.degToRad(cam.fov / 2)) * Math.min(1, aspect)) * 0.92;
      cam.position.set(p.cx, o.c.y + p.cr * o.el, o.c.z + fit); cam.lookAt(p.cx, o.c.y, o.c.z);
      renderer.setViewport(r.left, H - r.bottom, r.width, r.height); renderer.setScissor(x, y, vw, vh);
      renderer.clearDepth(); renderer.render(scene, cam);
    }
  }
  let raf = 0;
  const loop = (now) => { raf = requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, 0.05); last = now; if (!reduce) t += dt; draw(); canvas.classList.add("ready"); };
  addEventListener("resize", resize); resize();
  addEventListener("scroll", () => draw(), { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  raf = requestAnimationFrame(loop);
  return { mount, focus(el, i) { if (el._tile) el._tile.fi = i; } };
}
