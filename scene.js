// 梦 / Dream — a one-minute papercraft stop-motion film.
// Two friends, a disappearance, and a walk into the snow.
// Built with the papercraft kit: harness.js as is, this file is the film.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, paperMaterial, paperTextures } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';

// ---- palette: sampled from the two characters and the world of the film --------------------------------
const C = {
  // paper stock / rooms
  stock: '#f4efe4', ground: '#c9bda4', roomFloor: '#d4ad78', roomFloorDeep: '#b88652',
  wall: '#f0dfc2', wallShade: '#dfc9a4', wainscot: '#c99a6a', ink: '#35261a',
  rug: '#b9523c', rugCream: '#efdfc2', rugTeal: '#4f7f78',
  wood: '#8f5a32', woodDark: '#5f3a22', kraft: '#c69a62', kraftDark: '#9a6a3c',
  // fox (sRGB from the model's linear base colours)
  foxRed: '#ed242f', foxRedDeep: '#c61824', foxCream: '#fcf1e0', foxEarDark: '#3a1218',
  foxTailCream: '#f2daa6', foxEye: '#1a080c',
  // sea bunny (sRGB from the model's emissive colours)
  bunnyWhite: '#fffdf8', bunnyOutline: '#454a7a', bunnyBlue: '#94c5f8',
  bunnyBlueDeep: '#618fcf', bunnyEarOrange: '#fd9926', bunnyEye: '#40456a',
  bunnyCheek: '#fdaeaf', bunnyBow: '#9ecffa',
  // snow
  snow: '#eef2f6', snowShade: '#ccd8e4', snowDeep: '#a9bccf', ice: '#8fa8bf',
  ridge: '#bccbda', ridgeFar: '#a7b9cc', tree: '#596a7a', treeDark: '#3f4d5c',
  winterSky: '#22345a', moon: '#ffe9c4', dawn: '#ffe1b6',
  blueRibbon: '#5b8fd0', redScarf: '#c7472f',
  // props
  redString: '#bf4034', mapSea: '#a9c4cf', mapLand: '#d8c49a', mapLand2: '#c3a97c',
  paper: '#f7ecd6', paperShade: '#e3d2ae', lamp: '#ffcf86', glow: '#ffd98f',
};

// ---- harness -----------------------------------------------------------------------------------------
const H = createHarness({
  bounds: { x0: -44, x1: 156, z0: -68, z1: 48 },
  ground: C.ground,
  stock: C.stock,
  autoOpen: false,
  roam: true,
  crossTurn: 40,
  view: { pitch: 45, dist: 40, yaw: 0, target: [0, 2, -2] },
  lens: { focusBand: 0.34, ramp: 0.3, maxBlur: 16, haze: '#e0cba6', hazeStart: 32, hazeEnd: 100, hazeAmount: 0.28, exposure: 0.9, vignette: 0.05 },
  moods: {
    room: {
      key: '#ffe2c0', ki: 3.0, dir: [-0.82, 0.58, 0.5], fill: '#c8d0e4', fi: 0.9,
      sky: '#ffe8c9', skyG: '#8f7c6c', si: 0.4, leak: '#8f5034', wrap: 0.3,
      post: { exposure: 1.0, tint: [1.02, 1.0, 0.985], saturation: 0.9, haze: '#e2c091', hazeStart: 30, hazeEnd: 95, hazeAmount: 0.24,
        focusBand: 0.34, ramp: 0.3, maxBlur: 15, vignette: 0.05, shadowTint: '#7a4a2c' }
    },
    night: {
      key: '#ffb98a', ki: 1.9, dir: [-0.78, 0.42, 0.55], fill: '#6d68ad', fi: 1.15,
      sky: '#39427d', skyG: '#39304a', si: 0.75, leak: '#2b2350', glow: 1.25, lamp: 5,
      post: { exposure: 1.0, tint: [1.02, 0.98, 1.0], saturation: 0.98, haze: '#1d2450', hazeStart: 20, hazeEnd: 70, hazeAmount: 0.55,
        focusBand: 0.32, ramp: 0.32, maxBlur: 16, vignette: 0.12, shadowTint: '#1c1e44' }
    },
    morning: {
      key: '#dfe6f4', ki: 2.1, dir: [-0.86, 0.55, 0.45], fill: '#a8b4cf', fi: 0.9,
      sky: '#dbe6f4', skyG: '#8f96a3', si: 0.55, leak: '#6f7897', wrap: 0.32,
      post: { exposure: 0.92, tint: [0.99, 1.0, 1.02], saturation: 0.82, haze: '#c9d3dd', hazeStart: 26, hazeEnd: 90, hazeAmount: 0.38,
        focusBand: 0.33, ramp: 0.3, maxBlur: 15, vignette: 0.06, shadowTint: '#68769a' }
    },
    snow: {
      key: '#e4eeff', ki: 2.35, dir: [-0.85, 0.5, 0.42], fill: '#a3b8d8', fi: 1.05,
      sky: '#edf4ff', skyG: '#a9b8c9', si: 0.62, leak: '#7183a8', wrap: 0.34,
      post: { exposure: 0.94, tint: [0.98, 0.995, 1.03], saturation: 0.72, haze: '#e2ebf4', hazeStart: 14, hazeEnd: 80, hazeAmount: 0.74,
        focusBand: 0.34, ramp: 0.3, maxBlur: 22, vignette: 0.065, shadowTint: '#6879a4' }
    },
    dawn: {
      key: '#ffd7a3', ki: 2.9, dir: [-0.8, 0.38, 0.5], fill: '#bcc9e2', fi: 1.0,
      sky: '#ffe7c6', skyG: '#a8a6ad', si: 0.55, leak: '#b17c7c', wrap: 0.34,
      post: { exposure: 0.96, tint: [1.035, 1.0, 0.98], saturation: 0.82, haze: '#f2dcc0', hazeStart: 24, hazeEnd: 90, hazeAmount: 0.5,
        focusBand: 0.35, ramp: 0.3, maxBlur: 17, vignette: 0.045, shadowTint: '#8a7080' }
    },
  },
  mood: 'room',
});

const { THREE, flags } = H;
const D = P2.draw2;
const rr = P2.rng(23);
const between = (a, b) => a + rr() * (b - a);

// a small helper for cards built outside the popup system (characters, attachable props)
const card = (pts, paint, { x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, parent = null, seed = 1, back = 'kraft', thickness = 0.055, edgeWidth = 0.04, pxPerUnit = 72, name = '', folds = [], holes = null, visible = true } = {}) => {
  const m = makeCard(pts, { paint, paper: H.paper, thickness, edgeWidth, pxPerUnit, seed, back, folds, holes, rimLight: [-0.8, 0.6] });
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.name = name; m.visible = visible;
  if (parent) parent.add(m); else H.scene.add(m);
  return m;
};

const blob = (seed, w, h, { lobes = 6, depth = 0.025, n = 96 } = {}) => P2.shape.radial(P2.rng(seed), { cx: 0, cy: h / 2, rx: w / 2, ry: h / 2, lobes, depth, wobble: 0.006, n });
const capsule = (w, h) => {                    // origin at the TOP, hangs down to -h (arms, feet, little paws)
  const r = w / 2, pts = [[-r, 0]], n = 14;
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; pts.push([Math.cos(a) * r, -h + r + Math.sin(a) * r]); }
  pts.push([r, 0]);
  return pts;
};
const earFox = (w, h) => {
  const pts = [[-w / 2, 0]];
  const n = 16;
  for (let i = 0; i <= n; i++) { const u = i / n, x = -w / 2 + u * w, k = Math.abs(u - 0.5) * 2; pts.push([x, h * (1 - Math.pow(k, 1.9)) + Math.sin(u * Math.PI) * h * 0.06]); }
  pts.push([w / 2, 0]);
  return pts;
};
const earBunny = (w, h) => {
  const pts = [];
  const n = 40;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; pts.push([Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2]); }
  return pts;
};
const eyeOpenPts = (w = 0.4, h = 0.13) => {
  const pts = [], n = 18;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([-w / 2 + u * w, Math.sin(u * Math.PI) * h]); }
  for (let i = n; i >= 0; i--) { const u = i / n; pts.push([-w / 2 + u * w, Math.sin(u * Math.PI) * h * 0.16]); }
  return pts;
};
// a thicker, higher arc: the happy squint ( ^ )
const eyeHappyPts = (w = 0.36, h = 0.095) => {
  const pts = [], n = 18;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([-w / 2 + u * w, Math.sin(u * Math.PI) * h]); }
  for (let i = n; i >= 0; i--) { const u = i / n; pts.push([-w / 2 + u * w, Math.sin(u * Math.PI) * h * 0.42]); }
  return pts;
};
// a small ∪ for a smile
const smilePts = (w = 0.28, h = 0.06) => {
  const pts = [], n = 16;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([-w / 2 + u * w, -Math.sin(u * Math.PI) * h]); }
  for (let i = n; i >= 0; i--) { const u = i / n; pts.push([-w / 2 + u * w, -Math.sin(u * Math.PI) * h * 0.32]); }
  return pts;
};

// ---- the fox: a red paper doll, same colours and face as the gift-page model -----------------------------
const makeFox = (seed = 11, px = 92) => {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const S = seed;
  const bodyPts = blob(S + 1, 2.06, 2.52, { lobes: 7, depth: 0.028, n: 110 });
  const body = card(bodyPts, (P) => {
    P.gradient(C.foxRed, C.foxRedDeep, 0.2); P.felt(0.55);
    P.parts((g, ink) => {
      // the cream mask: one continuous cut from the chest to the bridge of the nose
      g.fillStyle = ink(C.foxCream);
      g.beginPath();
      g.moveTo(-0.63, 0.08);
      g.bezierCurveTo(-0.8, 0.62, -0.6, 1.22, -0.4, 1.3);
      g.bezierCurveTo(-0.18, 1.5, 0.18, 1.5, 0.4, 1.3);
      g.bezierCurveTo(0.6, 1.22, 0.8, 0.62, 0.63, 0.08);
      g.bezierCurveTo(0.3, -0.03, -0.3, -0.03, -0.63, 0.08);
      g.closePath(); g.fill();
      // fur tufts at the cheeks: tiny darker red paper cuts
      g.fillStyle = ink(P2.shade(C.foxRed, -0.12));
      for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
        g.beginPath(); g.moveTo(sx * (0.9 + k * 0.06), 1.02 + k * 0.12); g.lineTo(sx * (1.0 + k * 0.05), 1.08 + k * 0.12); g.lineTo(sx * (0.88 + k * 0.06), 1.12 + k * 0.12); g.closePath(); g.fill();
      }
      // cream chest edge scallops
      g.fillStyle = ink(P2.shade(C.foxCream, -0.05));
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-0.42 + k * 0.21, 0.13 + (k % 2) * 0.03, 0.09, 0.1, Math.PI - 0.1); g.fill(); }
    }, { shadow: 0.55, lip: 0.6, shade: 0.5 });
    // whisker dots and a tiny cheek line
    P.marks('dot', { color: P2.rgba(C.foxEarDark, 0.55), size: 0.012, density: 1.2, region: { x0: -0.75, x1: 0.75, y0: 1.1, y1: 1.55 } });
    P.innerShade(P2.shade(C.foxRed, -0.55), { alpha: 0.32, blurPx: 10, dx: 0.03, dy: -0.02 });
  }, { y: 0, z: 0, parent: rig, seed: S + 2, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.foxRed, -0.12)); P.felt(0.4); P.innerShade(P2.shade(C.foxRed, -0.5), { alpha: 0.35, blurPx: 10 }); }, name: 'fox body' });

  // nose: a small dark paper bean flat on the cream muzzle
  const nosePts = P2.shape.radial(P2.rng(S + 5), { cx: 0, cy: 0.055, rx: 0.1, ry: 0.065, lobes: 4, depth: 0.03, n: 40 });
  card(nosePts, (P) => { P.fill(C.foxEye); P.felt(0.3); }, { y: 1.4, z: 0.075, parent: rig, seed: S + 6, pxPerUnit: px, name: 'fox nose' });

  // ears: two rounded cards on base pivots; the dark inner is a smaller cut, the tip stays red
  const earPts = earFox(0.7, 0.9);
  const ears = [-1, 1].map((sx, i) => {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.54, 2.22, -0.015); pivot.rotation.z = -sx * 0.09; rig.add(pivot);
    const e = card(earPts, (P) => {
      P.gradient(C.foxRed, P2.shade(C.foxRed, -0.22), sx * 0.15); P.felt(0.5);
      P.parts((g, ink) => {
        g.fillStyle = ink(C.foxEarDark);
        g.beginPath(); g.moveTo(-0.22, 0.12); g.quadraticCurveTo(-0.12, 0.48, 0, 0.58); g.quadraticCurveTo(0.12, 0.48, 0.22, 0.12); g.closePath(); g.fill();
      }, { shadow: 0.45, lip: 0.7, shade: 0.45 });
      P.innerShade(P2.shade(C.foxRed, -0.5), { alpha: 0.28, blurPx: 6 });
    }, { parent: pivot, seed: S + 10 + i, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.foxRed, -0.14)); P.felt(0.4); }, name: 'fox ear ' + i });
    return { pivot, card: e };
  });

  // eyes: soft contented arcs; closed lines for a blink; a thick ^ for joy
  const eyes = [], lids = [], happy = [];
  [-1, 1].forEach((sx, i) => {
    const open = card(eyeOpenPts(0.34, 0.085), (P) => { P.fill(C.foxEye); P.felt(0.2); }, { x: sx * 0.38, y: 1.66, z: 0.075, parent: rig, seed: S + 20 + i, pxPerUnit: px, edgeWidth: 0.012, name: 'fox eye ' + i });
    const closed = card(eyeOpenPts(0.3, 0.025), (P) => { P.fill(C.foxEye); }, { x: sx * 0.38, y: 1.665, z: 0.077, parent: rig, seed: S + 22 + i, pxPerUnit: px, edgeWidth: 0.012, name: 'fox eye closed ' + i, visible: false });
    const joy = card(eyeHappyPts(0.36, 0.095), (P) => { P.fill(C.foxEye); P.felt(0.2); }, { x: sx * 0.38, y: 1.665, z: 0.079, parent: rig, seed: S + 23 + i, pxPerUnit: px, edgeWidth: 0.012, name: 'fox eye happy ' + i, visible: false });
    eyes.push(open); lids.push(closed); happy.push(joy);
  });
  const smile = card(smilePts(0.24, 0.05), (P) => { P.fill(C.foxEye); }, { x: 0, y: 1.22, z: 0.082, parent: rig, seed: S + 25, pxPerUnit: px, edgeWidth: 0.01, name: 'fox smile', visible: false });

  // arms: small hanging cards at the sides, with cream paws
  const armPts = capsule(0.28, 0.74);
  const arms = [-1, 1].map((sx, i) => {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.98, 1.14, 0.06); rig.add(pivot);
    card(armPts, (P) => {
      P.gradient(C.foxRed, P2.shade(C.foxRed, -0.2), 0.25); P.felt(0.4);
      P.parts((g, ink) => { g.fillStyle = ink(C.foxCream); g.beginPath(); g.ellipse(0, -0.62, 0.13, 0.12, 0, 0, 7); g.fill(); }, { shadow: 0.6, lip: 0.7 });
    }, { y: 0, parent: pivot, seed: S + 30 + i, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.foxRed, -0.08)); P.felt(0.35); }, name: 'fox arm ' + i });
    return pivot;
  });

  // feet: two little cards at the base
  const footPts = capsule(0.5, 0.3);
  const feet = [-1, 1].map((sx, i) => {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.46, 0.3, 0.06); rig.add(pivot);
    card(footPts, (P) => { P.gradient(C.foxRed, P2.shade(C.foxRed, -0.28), 0.3); P.felt(0.5); P.innerShade('#5a120c', { alpha: 0.3, blurPx: 4 }); },
      { y: 0, parent: pivot, seed: S + 40 + i, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.foxRed, -0.12)); P.felt(0.35); }, name: 'fox foot ' + i });
    return pivot;
  });

  // tail: a bushy plume behind, cream tip
  const tailPts = [[0, 0], [-0.35, 0.15], [-0.72, 0.46], [-1.0, 0.56], [-1.1, 0.4], [-0.88, 0.12], [-0.5, -0.08], [-0.2, -0.14]];
  const tailPivot = new THREE.Group(); tailPivot.position.set(-0.55, 0.5, -0.3); tailPivot.rotation.z = 0.05; rig.add(tailPivot);
  card(tailPts, (P) => {
    P.gradient(C.foxRed, P2.shade(C.foxRed, -0.25), 0.2); P.felt(0.55);
    P.parts((g, ink) => { g.fillStyle = ink(C.foxTailCream); g.beginPath(); g.ellipse(-0.95, 0.45, 0.22, 0.2, 0.15, 0, 7); g.fill(); }, { shadow: 0.6, lip: 0.7 });
    P.innerShade('#5a120c', { alpha: 0.3, blurPx: 6 });
  }, { parent: tailPivot, seed: S + 50, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.foxRed, -0.1)); P.felt(0.4); }, name: 'fox tail' });

  // props the film brings on and off the fox: scarf, wrist ribbon, paper sword, the found drawing
  const scarf = new THREE.Group(); scarf.position.set(0, 1.02, 0.07); scarf.visible = false; rig.add(scarf);
  card([[-0.72, 0.02], [0.72, 0.02], [0.66, 0.3], [-0.66, 0.3]], (P) => { P.gradient(C.redScarf, P2.shade(C.redScarf, -0.2), 0.2); P.felt(0.55); P.marks('stripe', { color: 'rgba(247,232,208,0.35)', size: 0.07 }); }, { parent: scarf, seed: S + 60, pxPerUnit: px, name: 'scarf band' });
  card([[0.22, 0.12], [0.55, 0.12], [0.48, -0.9], [0.3, -0.82]], (P) => { P.fill(C.redScarf); P.felt(0.5); }, { parent: scarf, seed: S + 61, z: 0.02, pxPerUnit: px, name: 'scarf tail a' });
  card([[0.0, 0.1], [0.3, 0.1], [0.12, -0.72], [-0.05, -0.65]], (P) => { P.fill(P2.shade(C.redScarf, -0.08)); P.felt(0.5); }, { parent: scarf, seed: S + 62, z: 0.03, pxPerUnit: px, name: 'scarf tail b' });
  // the same scarf read from behind: a soft band across the back of the neck
  card([[-0.7, 0.02], [0.7, 0.02], [0.64, 0.22], [-0.64, 0.22]], (P) => { P.fill(C.redScarf); P.felt(0.55); P.innerShade(P2.shade(C.redScarf, -0.5), { alpha: 0.4, blurPx: 5 }); }, { parent: scarf, seed: S + 67, z: -0.14, ry: Math.PI, edgeColor: '#7e2b20', pxPerUnit: px, name: 'scarf band back' });
  const wrist = card([[-0.2, -0.06], [0.2, -0.06], [0.2, 0.08], [-0.2, 0.08]], (P) => { P.fill(C.blueRibbon); P.felt(0.35); }, { y: -0.28, z: 0.14, parent: arms[1], seed: S + 63, pxPerUnit: px, name: 'wrist ribbon', visible: false });
  const sword = new THREE.Group(); sword.position.set(0, -0.55, 0.06); sword.rotation.z = 0.55; sword.visible = false; arms[1].add(sword);
  card([[-0.055, 0], [0.055, 0], [0.045, 1.5], [0, 1.62], [-0.045, 1.5]], (P) => { P.gradient('#f5eedd', '#cbbfa8', 0.2); P.felt(0.3); }, { parent: sword, seed: S + 64, pxPerUnit: px, name: 'sword blade' });
  card([[-0.24, -0.02], [0.24, -0.02], [0.3, 0.1], [-0.3, 0.1]], (P) => { P.fill('#8f5a32'); P.felt(0.3); }, { parent: sword, seed: S + 65, pxPerUnit: px, name: 'sword guard' });
  const drawing = card(P2.shape.roundedRect(0.95, 0.7, 0.03), (P) => {
    P.fill('#f6ecd6'); P.felt(0.3);
    P.draw((q) => {
      q.strokeStyle = '#c9542b'; q.fillStyle = '#c9542b'; q.lineWidth = 0.035;
      q.beginPath(); q.arc(-0.2, 0.42, 0.12, 0, 7); q.fill();
      q.beginPath(); q.moveTo(-0.36, 0.26); q.quadraticCurveTo(-0.2, 0.44, -0.04, 0.26); q.lineTo(-0.05, 0.06); q.lineTo(-0.35, 0.06); q.closePath(); q.fill();
      q.fillStyle = '#618fcf'; q.beginPath(); q.ellipse(0.22, 0.34, 0.13, 0.16, 0, 0, 7); q.fill();
      q.beginPath(); q.ellipse(0.16, 0.58, 0.04, 0.12, -0.2, 0, 7); q.fill(); q.beginPath(); q.ellipse(0.28, 0.58, 0.04, 0.12, 0.2, 0, 7); q.fill();
      q.strokeStyle = '#618fcf'; q.beginPath(); q.arc(0.22, 0.32, 0.03, 0, 7); q.stroke();
      q.strokeStyle = '#8f3f35'; q.lineWidth = 0.03; q.beginPath(); q.moveTo(-0.34, 0.02); q.quadraticCurveTo(0.2, -0.08, 0.42, 0.04); q.stroke();
    });
  }, { parent: rig, y: 0.95, z: 0.18, seed: S + 66, pxPerUnit: px, name: 'drawing', visible: false });
  return { root, rig, body, ears, eyes, lids, happy, smile, arms, feet, tail: tailPivot, scarf, wrist, sword, drawing, blink: false, kind: 'fox' };
};

// ---- the sea bunny: white paper blob, blue ears with orange inners, pink cheeks --------------------------
const makeBunny = (seed = 71, px = 92) => {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const S = seed;
  const bodyPts = blob(S + 1, 1.78, 1.74, { lobes: 5, depth: 0.018, n: 100 });
  const body = card(bodyPts, (P) => {
    P.gradient('#fffef9', '#e9e4da', 0.18); P.felt(0.5);
    P.parts((g, ink) => {
      // the pale-blue scalloped base rim
      g.fillStyle = ink(C.bunnyBlue);
      g.beginPath(); g.moveTo(-0.89, 0.02);
      for (let k = 0; k <= 10; k++) { const x = -0.89 + k * 0.178; g.quadraticCurveTo(x + 0.045, 0.3 + (k % 2) * 0.03, x + 0.089, 0.12); }
      g.lineTo(0.89, 0.02); g.closePath(); g.fill();
      // the dark blue lower lip
      g.fillStyle = ink(C.bunnyBlueDeep);
      g.beginPath(); g.moveTo(-0.88, 0.05); g.lineTo(0.88, 0.05); g.lineTo(0.85, 0.12); g.lineTo(-0.85, 0.12); g.closePath(); g.fill();
    }, { shadow: 0.55, lip: 0.7, shade: 0.5 });
    // a thin blue outline just inside the cut, as on the model
    P.draw((g) => { g.strokeStyle = P2.rgba(C.bunnyOutline, 0.42); g.lineWidth = 0.028; g.beginPath(); bodyPts.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, x * 0.985, y * 0.985 + 0.02)); g.closePath(); g.stroke(); });
    P.innerShade(P2.shade(C.bunnyOutline, 0.15), { alpha: 0.16, blurPx: 8 });
  }, { y: 0, z: 0, parent: rig, seed: S + 2, pxPerUnit: px, back: (P) => { P.fill('#f7f3ea'); P.felt(0.4); P.innerShade(C.bunnyOutline, { alpha: 0.2, blurPx: 8 }); }, name: 'bunny body' });

  // ears: blue cards with a deep-blue edge and an orange inner patch
  const earPts = earBunny(0.48, 1.16);
  const ears = [-1, 1].map((sx, i) => {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.38, 1.58, -0.02); pivot.rotation.z = -sx * 0.14; rig.add(pivot);
    card(earPts, (P) => {
      P.gradient(C.bunnyBlue, C.bunnyBlueDeep, -sx * 0.15); P.felt(0.45);
      P.parts((g, ink) => {
        g.fillStyle = ink(P2.shade(C.bunnyBlueDeep, -0.2));
        g.beginPath(); g.ellipse(0, 0.58, 0.24, 0.55, 0, 0, 7); g.fill();
        g.fillStyle = ink(C.bunnyEarOrange);
        g.beginPath(); g.ellipse(sx * 0.02, 0.48, 0.13, 0.34, 0, 0, 7); g.fill();
      }, { shadow: 0.5, lip: 0.8, shade: 0.5 });
    }, { parent: pivot, seed: S + 10 + i, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.bunnyBlueDeep, 0.08)); P.felt(0.4); }, name: 'bunny ear ' + i });
    return { pivot, card: null };
  });

  // big navy eyes with white highlights, closed-eye lines, and the thick ^ of joy
  const eyes = [], lids = [], highlights = [], happy = [];
  [-1, 1].forEach((sx, i) => {
    const eyePts = P2.shape.radial(P2.rng(S + 20 + i), { cx: 0, cy: 0.2, rx: 0.16, ry: 0.22, lobes: 4, depth: 0.02, n: 40 });
    const open = card(eyePts, (P) => { P.gradient(C.bunnyEye, P2.shade(C.bunnyEye, -0.35), 0.2); P.felt(0.2); },
      { x: sx * 0.36, y: 1.03, z: 0.09, parent: rig, seed: S + 22 + i, pxPerUnit: px, name: 'bunny eye ' + i });
    const hlPts = P2.shape.ngon(10, 0.045);
    const hl = card(hlPts, (P) => { P.fill('#ffffff'); }, { x: sx * 0.36 - 0.055, y: 1.16, z: 0.115, parent: rig, seed: S + 24 + i, pxPerUnit: px, name: 'bunny highlight ' + i });
    const closed = card(eyeOpenPts(0.3, 0.045), (P) => { P.fill(C.bunnyEye); }, { x: sx * 0.36, y: 1.03, z: 0.112, parent: rig, seed: S + 26 + i, pxPerUnit: px, name: 'bunny eye closed ' + i, visible: false });
    const joy = card(eyeHappyPts(0.32, 0.085), (P) => { P.fill(C.bunnyEye); P.felt(0.2); }, { x: sx * 0.36, y: 1.03, z: 0.114, parent: rig, seed: S + 27 + i, pxPerUnit: px, name: 'bunny eye happy ' + i, visible: false });
    eyes.push(open); highlights.push(hl); lids.push(closed); happy.push(joy);
  });

  // cheeks: pink paper ovals
  const cheeks = [-1, 1].map((sx, i) => {
    const pts = P2.shape.radial(P2.rng(S + 30 + i), { cx: 0, cy: 0.09, rx: 0.16, ry: 0.1, lobes: 4, depth: 0.02, n: 36 });
    return card(pts, (P) => { P.gradient(C.bunnyCheek, P2.shade(C.bunnyCheek, -0.15), 0.2); P.felt(0.3); },
      { x: sx * 0.6, y: 0.94, z: 0.095, parent: rig, seed: S + 31 + i, pxPerUnit: px, name: 'bunny cheek ' + i });
  });

  // hands and feet: little blue nubs
  const handPts = capsule(0.25, 0.42);
  const arms = [-1, 1].map((sx, i) => {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.83, 0.82, 0.06); rig.add(pivot);
    card(handPts, (P) => { P.gradient(C.bunnyBlue, C.bunnyBlueDeep, 0.25); P.felt(0.35); }, { parent: pivot, seed: S + 40 + i, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.bunnyBlueDeep, -0.05)); P.felt(0.35); }, name: 'bunny hand ' + i });
    return pivot;
  });
  const footPts = P2.shape.radial(P2.rng(S + 45), { cx: 0, cy: 0.09, rx: 0.22, ry: 0.12, lobes: 5, depth: 0.03, n: 40 });
  const feet = [-1, 1].map((sx, i) => {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.38, 0.18, 0.07); rig.add(pivot);
    card(footPts, (P) => { P.gradient(C.bunnyBlue, C.bunnyBlueDeep, 0.3); P.felt(0.4); }, { parent: pivot, seed: S + 46 + i, pxPerUnit: px, back: (P) => { P.fill(P2.shade(C.bunnyBlueDeep, -0.05)); P.felt(0.35); }, name: 'bunny foot ' + i });
    return pivot;
  });

  // the little bow at the side
  const bow = new THREE.Group(); bow.position.set(0.8, 0.46, 0.06); bow.scale.setScalar(0.8); rig.add(bow);
  card([[-0.2, -0.09], [-0.02, 0], [-0.2, 0.09]], (P) => { P.fill(C.bunnyBow); P.felt(0.3); }, { parent: bow, seed: S + 50, pxPerUnit: px, back: (P) => P.fill(C.bunnyBow), name: 'bow left' });
  card([[0.2, -0.09], [0.02, 0], [0.2, 0.09]], (P) => { P.fill(C.bunnyBow); P.felt(0.3); }, { parent: bow, seed: S + 51, pxPerUnit: px, back: (P) => P.fill(C.bunnyBow), name: 'bow right' });
  card(P2.shape.ngon(12, 0.055), (P) => { P.fill(P2.shade(C.bunnyBow, -0.18)); }, { parent: bow, seed: S + 52, pxPerUnit: px, name: 'bow knot' });

  // a tiny mouth, and a happy open smile that replaces it
  card(eyeOpenPts(0.12, 0.035), (P) => { P.fill(C.bunnyEye); }, { x: 0, y: 0.78, z: 0.1, parent: rig, seed: S + 55, pxPerUnit: px, name: 'bunny mouth' });
  const smile = card(smilePts(0.17, 0.06), (P) => { P.fill(C.bunnyEye); }, { x: 0, y: 0.77, z: 0.104, parent: rig, seed: S + 56, pxPerUnit: px, name: 'bunny smile', visible: false });

  // props: a rolled-paper telescope, a little book, a sheet of paper, a pencil
  const scope = new THREE.Group(); scope.position.set(0.1, 1.02, 0.16); scope.rotation.z = -0.5; scope.visible = false; rig.add(scope);
  card([[0, 0], [1.5, 0.18], [1.5, 0.46], [0, 0.3]], (P) => { P.gradient('#c9a86c', '#9a7742', 0.2); P.felt(0.5); P.marks('stripe', { color: 'rgba(80,50,25,0.35)', size: 0.06, density: 0.5 }); }, { parent: scope, seed: S + 70, pxPerUnit: px, name: 'telescope tube' });
  card([[1.25, 0.1], [1.55, 0.16], [1.58, 0.5], [1.28, 0.44]], (P) => { P.fill('#4a3a2a'); P.felt(0.3); }, { parent: scope, seed: S + 71, pxPerUnit: px, name: 'telescope rim' });
  const book = new THREE.Group(); book.position.set(0, 0.82, 0.14); book.visible = false; rig.add(book);
  card([[-0.55, 0], [0.55, 0], [0.55, 0.7], [-0.55, 0.7]], (P) => { P.gradient('#8f3f35', '#6b2a24', 0.2); P.felt(0.4); P.marks('stripe', { color: 'rgba(247,236,214,0.5)', size: 0.05 }); }, { parent: book, seed: S + 72, z: -0.03, pxPerUnit: px, name: 'book cover' });
  const paper = card(P2.shape.roundedRect(0.55, 0.4, 0.02), (P) => { P.fill('#f6ecd6'); P.felt(0.3); P.draw((q) => { q.strokeStyle = 'rgba(120,90,60,0.5)'; q.lineWidth = 0.02; for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(0.08, 0.12 + k * 0.09); q.lineTo(0.46, 0.12 + k * 0.09); q.stroke(); } }); }, { parent: rig, x: 0.1, y: 0.78, z: 0.17, seed: S + 73, pxPerUnit: px, name: 'paper', visible: false });
  root.scale.setScalar(0.9);
  return { root, rig, body, ears, eyes, hints: highlights, lids, happy, smile, cheeks, arms, feet, scope, book, paper, kind: 'bunny' };
};

// ---- printed ground: the room's boards and the snowfield's drifts ------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, ribbon, drifts, line }) => {
  // the neutral card between the two sets
  g.fillStyle = '#c9bda4'; g.fillRect(0, 0, g.canvas.width / ppu * ppu, g.canvas.height / ppu * ppu);
  // ROOM floor: honey boards, a rug, a worn patch by the desk
  const RX0 = -24, RX1 = 24, RZ0 = -14, RZ1 = 30;
  g.fillStyle = C.roomFloor; g.fillRect(X(RX0), Z(RZ0), (RX1 - RX0) * ppu, (RZ1 - RZ0) * ppu);
  for (let z = RZ0; z < RZ1; z += 1.05) {                        // cross boards
    const v = 0.02 + rnd() * 0.05;
    g.fillStyle = P2.rgba(P2.shade(C.roomFloor, -0.12 - v), 0.5);
    g.fillRect(X(RX0), Z(z), (RX1 - RX0) * ppu, 1.2);
    g.fillStyle = P2.rgba('#f0cf9a', 0.22); g.fillRect(X(RX0), Z(z + 0.92), (RX1 - RX0) * ppu, 0.9);
    for (let k = 0; k < 26; k++) {                                // grain
      const gx = RX0 + rnd() * (RX1 - RX0), gz = z + rnd() * 0.9;
      g.strokeStyle = P2.rgba(P2.shade(C.roomFloor, rnd() < 0.5 ? -0.3 : 0.18), 0.18);
      g.lineWidth = 0.5; g.beginPath(); g.moveTo(X(gx), Z(gz)); g.lineTo(X(gx + 0.8 + rnd()), Z(gz + (rnd() - 0.5) * 0.12)); g.stroke();
    }
  }
  // nails / seams
  for (let z = RZ0 + 1; z < RZ1; z += 3.2) for (let x = RX0 + 2; x < RX1; x += 4.5) {
    g.fillStyle = 'rgba(70,42,20,0.35)'; g.beginPath(); g.arc(X(x + rnd()), Z(z + rnd() * 0.4), 0.035 * ppu, 0, 7); g.fill();
  }
  // the rug: torn-edged woven paper, layered bands
  const rugPts = (k) => [[-5.4 * k, -3.5 * k], [5.4 * k, -3.5 * k], [5.4 * k, 3.5 * k], [-5.4 * k, 3.5 * k]].map(([x, z]) => [x + 1.5, z + 2.5]);
  torn(rugPts(1.06), '#8f3f2f', 'rgba(247,236,214,0.5)');
  torn(rugPts(1.0), C.rug, 'rgba(247,236,214,0.65)');
  g.save(); g.translate(X(1.5), Z(2.5));
  g.strokeStyle = P2.rgba(C.rugCream, 0.55); g.lineWidth = 0.16 * ppu;
  for (let k = -4.6; k <= 4.6; k += 1.15) { g.beginPath(); g.moveTo(k * ppu, -3.2 * ppu); g.lineTo(k * ppu, 3.2 * ppu); g.stroke(); }
  for (let k = -2.8; k <= 2.8; k += 1.15) { g.beginPath(); g.moveTo(-5.1 * ppu, k * ppu); g.lineTo(5.1 * ppu, k * ppu); g.stroke(); }
  g.fillStyle = P2.rgba(C.rugTeal, 0.55);
  for (let k = -3; k <= 3; k++) for (let q = -1; q <= 1; q++) { g.beginPath(); g.arc((k * 1.55 + (q % 2) * 0.75) * ppu, q * 1.75 * ppu, 0.2 * ppu, 0, 7); g.fill(); }
  g.strokeStyle = P2.rgba('#f3dfba', 0.65); g.lineWidth = 0.12 * ppu; g.strokeRect(-4.7 * ppu, -2.85 * ppu, 9.4 * ppu, 5.7 * ppu);
  g.restore();
  // worn pale patch under the desk and the bed
  g.fillStyle = 'rgba(246,228,194,0.12)'; g.beginPath(); g.ellipse(X(-3), Z(-2), 4.2 * ppu, 2.6 * ppu, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(246,228,194,0.1)'; g.beginPath(); g.ellipse(X(7.5), Z(0), 4.8 * ppu, 3.2 * ppu, 0, 0, 7); g.fill();
  // SNOWFIELD: pale layered drifts, blue watercolour shadow, speckles
  const SX0 = 78, SX1 = 152, SZ0 = -52, SZ1 = 30;
  g.fillStyle = C.snow; g.fillRect(X(SX0), Z(SZ0), (SX1 - SX0) * ppu, (SZ1 - SZ0) * ppu);
  washes([C.snowShade, C.snowShade, C.snowDeep], { scales: [[60, 200, 440, 0.11], [220, 55, 150, 0.08], [700, 12, 34, 0.05]] });
  // long blue drift shadow bands, torn edges
  for (let k = 0; k < 8; k++) {
    const z0 = SZ0 + 4 + k * 9.5, h = 2.2 + rnd() * 2.8;
    const pts = [];
    for (let x = SX0; x <= SX1; x += 4) pts.push([x, z0 + Math.sin(x * 0.09 + k) * 1.3 + Math.sin(x * 0.21) * 0.5]);
    for (let x = SX1; x >= SX0; x -= 4) pts.push([x, z0 + h + Math.sin(x * 0.07 + k) * 0.9]);
    torn(pts, P2.rgba(C.snowShade, 0.55), 'rgba(255,255,255,0.5)');
  }
  // sparse blue speckles / crystals
  for (let k = 0; k < 1400; k++) {
    const x = SX0 + rnd() * (SX1 - SX0), z = SZ0 + rnd() * (SZ1 - SZ0);
    g.fillStyle = P2.rgba(rnd() < 0.5 ? '#ffffff' : C.snowDeep, 0.6);
    g.beginPath(); g.arc(X(x), Z(z), (0.02 + rnd() * 0.035) * ppu, 0, 7); g.fill();
  }
  // the snowy path the fox will take: a slightly worn line, only visible up close
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.6 * ppu; g.setLineDash([1.2 * ppu, 1.6 * ppu]);
  g.beginPath(); g.moveTo(X(96), Z(14)); g.bezierCurveTo(X(104), Z(6), X(110), Z(-4), X(118), Z(-12)); g.stroke(); g.setLineDash([]);
});

// ---- the room: a cut-away paper dollhouse, built as pop-up groups --------------------------------------
const woodPaint = (base = C.wood, dark = C.woodDark) => (P) => {
  P.gradient(base, P2.shade(base, -0.22), 0.3); P.felt(0.5);
  P.marks('hatch', { color: P2.rgba(P2.shade(base, -0.4), 0.35), size: 0.06, angle: 0.2, density: 0.6 });
  P.marks('dot', { color: P2.rgba(dark, 0.4), size: 0.02, density: 0.5 });
  P.innerShade(P2.shade(dark, -0.2), { alpha: 0.3, blurPx: 7 });
};

// back wall with a window hole: wallpaper, wainscot, a sky card beyond the pane
const buildBackWall = () => {
  const g = new THREE.Group();
  const WIN = { x0: -6.2, x1: -0.2, y0: 4.4, y1: 9.8 };
  const pts = [[-17, 0], [17, 0], [17, 14], [-17, 14]];
  const hole = [[WIN.x0, WIN.y0], [WIN.x1, WIN.y0], [WIN.x1, WIN.y1], [WIN.x0, WIN.y1]];
  card(pts, (P) => {
    P.fill(C.wall); P.felt(0.5);
    // wallpaper stripes and a quiet motif
    for (let x = -16.5; x < 17; x += 1.55) {
      P.draw((q) => { q.fillStyle = P2.rgba(P2.shade(C.wall, -0.06), 0.6); q.fillRect(x, 0, 0.55, 14); });
      P.draw((q) => { q.fillStyle = P2.rgba(C.rugTeal, 0.18); for (let y = 3.4; y < 12.6; y += 2.1) { q.beginPath(); q.ellipse(x + 1.0, y + (Math.round(x) % 2) * 0.4, 0.12, 0.3, 0.4, 0, 7); q.fill(); } });
    }
    // wainscot + chair rail + baseboard
    P.draw((q) => {
      q.fillStyle = C.wainscot; q.fillRect(-17, 0, 34, 2.3);
      q.fillStyle = P2.shade(C.wainscot, -0.2); q.fillRect(-17, 2.18, 34, 0.16);
      q.fillStyle = C.woodDark; q.fillRect(-17, 0, 34, 0.32);
      for (let x = -16.2; x < 16.5; x += 2.1) { q.strokeStyle = P2.rgba(P2.shade(C.wainscot, -0.35), 0.5); q.lineWidth = 0.035; q.strokeRect(x, 0.48, 1.55, 1.35); }
    });
    P.innerShade(P2.shade(C.wall, -0.3), { alpha: 0.22, blurPx: 12 });
    // the window's cut edge is the frame's job; the print leaves the hole clean
  }, { parent: g, seed: 501, pxPerUnit: 52, thickness: 0.09, edgeWidth: 0.04, holes: [hole], name: 'back wall' });
  // sky beyond the pane: autumn dusk / later snow
  const sky = card([[WIN.x0, WIN.y0], [WIN.x1, WIN.y0], [WIN.x1, WIN.y1], [WIN.x0, WIN.y1]], (P) => {
    P.gradient('#22345a', '#5b6f92', 0.2); P.felt(0.4);
    const r = P2.rng(777);
    P.draw((q) => {
      q.fillStyle = '#f3e3bd'; q.beginPath(); q.arc(-2.0, 3.7, 0.5, 0, 7); q.fill();
      for (let k = 0; k < 70; k++) { q.fillStyle = P2.rgba('#fff4d8', 0.3 + r() * 0.5); q.beginPath(); q.arc(-5.8 + r() * 5.4, 0.3 + r() * 4.8, 0.02 + r() * 0.04, 0, 7); q.fill(); }
      q.fillStyle = '#2a3c5c'; q.beginPath(); q.moveTo(-6, 0); q.lineTo(-6, 1.5); q.quadraticCurveTo(-4, 2.4, -2, 1.2); q.quadraticCurveTo(-0.4, 0.6, 0, 1.0); q.lineTo(0, 0); q.closePath(); q.fill();
    });
  }, { parent: g, seed: 502, pxPerUnit: 52, z: -0.075, name: 'window sky' });
  // frame, sill, mullions, curtains
  const frameCol = '#e8d3ad';
  card([[WIN.x0 - 0.3, WIN.y0 - 0.2], [WIN.x1 + 0.3, WIN.y0 - 0.2], [WIN.x1 + 0.3, WIN.y0 + 0.18], [WIN.x0 - 0.3, WIN.y0 + 0.18]], (P) => { P.fill(frameCol); P.felt(0.4); }, { parent: g, seed: 503, z: 0.07, pxPerUnit: 56, name: 'sill' });
  card([[WIN.x0 - 0.3, WIN.y1 - 0.18], [WIN.x1 + 0.3, WIN.y1 - 0.18], [WIN.x1 + 0.3, WIN.y1 + 0.25], [WIN.x0 - 0.3, WIN.y1 + 0.25]], (P) => { P.fill(frameCol); P.felt(0.4); }, { parent: g, seed: 504, z: 0.07, pxPerUnit: 56, name: 'lintel' });
  for (const [x0, x1] of [[WIN.x0 - 0.3, WIN.x0], [WIN.x1, WIN.x1 + 0.3]]) card([[x0, WIN.y0], [x1, WIN.y0], [x1, WIN.y1], [x0, WIN.y1]], (P) => { P.fill(frameCol); P.felt(0.4); }, { parent: g, seed: 505, z: 0.07, pxPerUnit: 56, name: 'frame post' });
  card([[WIN.x0, WIN.y0], [WIN.x0 + 0.12, WIN.y0], [WIN.x0 + 0.12, WIN.y1], [WIN.x0, WIN.y1]], (P) => { P.fill('#b98c5c'); P.felt(0.4); }, { parent: g, seed: 506, z: 0.075, pxPerUnit: 56, name: 'mullion left' });
  card([[WIN.x1 - 0.12, WIN.y0], [WIN.x1, WIN.y0], [WIN.x1, WIN.y1], [WIN.x1 - 0.12, WIN.y1]], (P) => { P.fill('#b98c5c'); P.felt(0.4); }, { parent: g, seed: 507, z: 0.075, pxPerUnit: 56, name: 'mullion right' });
  // curtains: two soft paper panels tied at the waist
  for (const [sx, name] of [[-1, 'left'], [1, 'right']]) {
    const x = sx < 0 ? WIN.x0 - 0.55 : WIN.x1 + 0.55;
    const pts = [[-0.62, 0], [-0.62, 4.9], [-0.3, 5.15], [0.3, 4.9], [0.62, 5.15], [0.62, 0], [0.3, 0.35], [-0.3, 0.35]];
    card(pts, (P) => {
      P.gradient('#b95a48', '#8f3f35', 0.2); P.felt(0.5);
      P.marks('stripe', { color: P2.rgba('#f0c9a7', 0.35), size: 0.1, density: 0.5 });
      P.innerShade('#5a1e16', { alpha: 0.35, blurPx: 8 });
    }, { parent: g, seed: 510 + sx, x, y: WIN.y0, z: 0.12, pxPerUnit: 56, name: 'curtain ' + name });
  }
  card([[WIN.x0 - 0.9, WIN.y1 + 0.15], [WIN.x1 + 0.9, WIN.y1 + 0.15], [WIN.x1 + 0.9, WIN.y1 + 0.55], [WIN.x0 - 0.9, WIN.y1 + 0.55]], (P) => { P.fill('#a94a3b'); P.felt(0.4); P.marks('scallop', { color: P2.rgba('#f0c9a7', 0.4), size: 0.1 }); }, { parent: g, seed: 512, z: 0.14, pxPerUnit: 56, name: 'valance' });
  // frost card, hidden until winter
  const frost = card([[WIN.x0, WIN.y0], [WIN.x1, WIN.y0], [WIN.x1, WIN.y1], [WIN.x0, WIN.y1]], (P) => {
    P.fill('#f2f7fc'); P.felt(0.4);
    P.draw((q) => {
      q.strokeStyle = 'rgba(124,158,190,0.55)'; q.lineWidth = 0.035;
      const fr = P2.rng(778); for (let k = 0; k < 26; k++) { const x = -6 + fr() * 5.8, y = 4.6 + fr() * 4.9; q.beginPath(); q.moveTo(x, y); for (let j = 0; j < 3; j++) q.lineTo(x + (fr() - 0.5) * 0.8, y + (fr() - 0.5) * 0.8); q.stroke(); }
    });
    P.innerShade('#9fb6ca', { alpha: 0.4, blurPx: 10 });
  }, { parent: g, seed: 513, z: 0.16, pxPerUnit: 52, name: 'frost', visible: false });
  g.userData.frost = frost;
  return g;
};

const buildDesk = () => {
  const g = new THREE.Group();
  const W = 7.2, D = 3.8, TOP = 0.75;
  // top
  card(P2.shape.roundedRect(W, D, 0.28), woodPaint('#a86a3a'), { parent: g, seed: 520, y: TOP, z: D / 2, rx: -Math.PI / 2, pxPerUnit: 64, name: 'desk top' });
  // front apron + legs
  card([[-W / 2, 0], [W / 2, 0], [W / 2, 0.55], [-W / 2, 0.55]], woodPaint('#8f5a32'), { parent: g, seed: 521, y: TOP - 0.3, z: D / 2, pxPerUnit: 56, name: 'desk apron' });
  for (const sx of [-1, 1]) card([[-0.2, 0], [0.2, 0], [0.2, TOP - 0.3], [-0.2, TOP - 0.3]], woodPaint('#7f4e2c'), { parent: g, seed: 522 + sx, x: sx * (W / 2 - 0.3), z: D / 2 - 0.18, pxPerUnit: 48, name: 'desk leg' });
  // a stack of books and a writing pad
  const pad = card(P2.shape.roundedRect(2.4, 1.6, 0.06), (P) => { P.fill(C.paper); P.felt(0.4); P.marks('hatch', { color: 'rgba(120,100,70,0.18)', size: 0.05, angle: 0.2, density: 0.4 }); }, { parent: g, seed: 524, y: TOP + 0.035, x: -0.9, z: 1.1, rx: -Math.PI / 2, pxPerUnit: 64, name: 'writing pad' });
  const bookStack = new THREE.Group(); bookStack.position.set(2.1, TOP + 0.02, 0.9); g.add(bookStack);
  for (let i = 0; i < 3; i++) {
    const cols = ['#8f3f35', '#4f6f78', '#c19a4e'];
    card([[-0.12, 0], [0.12, 0], [0.12, 0.9], [-0.12, 0.9]], (P) => { P.fill(cols[i]); P.felt(0.4); P.marks('stripe', { color: 'rgba(247,236,214,0.6)', size: 0.06, density: 0.4 }); }, { parent: bookStack, seed: 530 + i, y: 0, x: i * 0.3 - 0.3, ry: 0.15 + i * 0.12, pxPerUnit: 48, name: 'book' });
  }
  // a little lamp with a glowing shade
  const lampG = new THREE.Group(); lampG.position.set(-2.6, TOP, -1.1); g.add(lampG);
  card([[-0.07, 0], [0.07, 0], [0.07, 0.7], [-0.07, 0.7]], (P) => { P.fill('#6b4a2f'); P.felt(0.3); }, { parent: lampG, seed: 540, pxPerUnit: 48, name: 'lamp stem' });
  card([[-0.45, 0], [0.45, 0], [0.28, 0.5], [-0.28, 0.5]], (P) => {
    P.fill(C.lamp); P.felt(0.3); P.glow((q) => { q.fillRect(-0.45, 0, 0.9, 0.5); });
    P.marks('stripe', { color: 'rgba(180,120,50,0.25)', size: 0.08, density: 0.6 });
  }, { parent: lampG, seed: 541, y: 0.7, pxPerUnit: 56, name: 'lamp shade' });
  H.glowing(lampG);
  H.lamp(-5.6, 2.2, -6.3, 2.4, 9);
  // the world map: a flat card that can be shown or hidden
  const map = card(P2.shape.roundedRect(5.2, 3.3, 0.1), (P) => {
    P.fill(C.mapSea); P.felt(0.35);
    P.parts((g2, ink) => {
      g2.fillStyle = ink(C.mapLand);
      g2.beginPath(); g2.moveTo(-2.0, 0.3); g2.bezierCurveTo(-2.4, 1.0, -1.7, 2.2, -0.9, 2.8); g2.bezierCurveTo(-0.2, 2.6, 0.2, 1.7, 0.0, 1.0); g2.bezierCurveTo(-0.5, 0.5, -1.2, 0.0, -2.0, 0.3); g2.closePath(); g2.fill();
      g2.fillStyle = ink(C.mapLand2);
      g2.beginPath(); g2.moveTo(0.8, 0.5); g2.bezierCurveTo(0.6, 1.3, 1.2, 2.5, 1.9, 2.7); g2.bezierCurveTo(2.4, 2.1, 2.3, 1.2, 1.8, 0.4); g2.closePath(); g2.fill();
      g2.fillStyle = ink('#7f9c7d');
      g2.beginPath(); g2.ellipse(1.6, 1.5, 0.35, 0.5, -0.2, 0, 7); g2.fill();
    }, { shadow: 0.35, lip: 0.4, shade: 0.4 });
    P.draw((q) => {
      q.strokeStyle = P2.rgba('#5f5340', 0.5); q.lineWidth = 0.025;
      for (let k = -2.2; k < 2.4; k += 0.65) { q.beginPath(); q.moveTo(k, -1.5); q.quadraticCurveTo(k + 0.3, 0, k, 1.55); q.stroke(); }
      for (let k = -1.4; k < 1.5; k += 0.55) { q.beginPath(); q.moveTo(-2.5, k); q.quadraticCurveTo(0, k + 0.2, 2.5, k); q.stroke(); }
      q.fillStyle = '#8f3f35'; q.beginPath(); q.arc(-2.1, 1.3, 0.1, 0, 7); q.fill();
      q.strokeStyle = P2.rgba('#8f3f35', 0.6); q.setLineDash([0.12, 0.1]); q.beginPath(); q.moveTo(-2.1, 1.3); q.bezierCurveTo(-0.7, 2.3, 0.8, 0.8, 1.9, 2.3); q.stroke(); q.setLineDash([]);
    });
  }, { parent: g, seed: 550, y: TOP + 0.045, x: -0.6, z: 1.55, rx: -Math.PI / 2, pxPerUnit: 64, name: 'map', visible: false });
  g.userData.map = map;
  // the marked map, laid over it in the search
  const mapMarked = card(P2.shape.roundedRect(5.2, 3.3, 0.1), (P) => {
    P.fill(C.mapSea); P.felt(0.35);
    P.draw((q) => {
      q.fillStyle = P2.rgba(C.mapLand, 0.9); q.beginPath(); q.ellipse(-1.4, 1.2, 1.1, 1.0, 0.2, 0, 7); q.fill();
      q.fillStyle = P2.rgba(C.mapLand2, 0.9); q.beginPath(); q.ellipse(1.4, 1.5, 0.9, 0.7, -0.2, 0, 7); q.fill();
      q.strokeStyle = P2.rgba('#5f5340', 0.5); q.lineWidth = 0.025;
      for (let k = -2.2; k < 2.4; k += 0.65) { q.beginPath(); q.moveTo(k, -1.5); q.quadraticCurveTo(k + 0.3, 0, k, 1.55); q.stroke(); }
      for (let k = -1.4; k < 1.5; k += 0.55) { q.beginPath(); q.moveTo(-2.5, k); q.quadraticCurveTo(0, k + 0.2, 2.5, k); q.stroke(); }
      q.strokeStyle = C.redString; q.lineWidth = 0.055;
      const pins = [[-2.0, 0.7], [-0.9, 1.8], [0.7, 0.6], [1.9, 1.6], [0.2, 2.4], [-1.8, 1.3]];
      for (let k = 0; k < pins.length - 1; k++) { q.beginPath(); q.moveTo(pins[k][0], pins[k][1]); q.bezierCurveTo(pins[k][0] + 0.5, pins[k][1] + 0.8, pins[k + 1][0] - 0.5, pins[k + 1][1] + 0.6, pins[k + 1][0], pins[k + 1][1]); q.stroke(); }
      for (const [x, y] of pins) { q.fillStyle = '#c9a24a'; q.beginPath(); q.arc(x, y, 0.07, 0, 7); q.fill(); q.fillStyle = '#8f3f35'; q.beginPath(); q.arc(x, y + 0.09, 0.06, 0, 7); q.fill(); }
      q.strokeStyle = P2.rgba(C.redString, 0.7); q.setLineDash([0.12, 0.1]); q.beginPath(); q.moveTo(1.9, 1.6); q.quadraticCurveTo(2.6, 0.2, 2.3, -1.2); q.stroke(); q.setLineDash([]);
    });
  }, { parent: g, seed: 551, y: TOP + 0.05, x: -0.6, z: 1.55, rx: -Math.PI / 2, pxPerUnit: 64, name: 'map marked', visible: false });
  g.userData.mapMarked = mapMarked;
  return g;
};

const buildBed = () => {
  const g = new THREE.Group();
  const W = 7.0, D = 4.4;
  // base and mattress
  card(P2.shape.roundedRect(W, D, 0.2), woodPaint('#8f5a32'), { parent: g, seed: 560, y: 0.55, z: D / 2, rx: -Math.PI / 2, pxPerUnit: 56, name: 'bed base' });
  card(P2.shape.roundedRect(W - 0.3, D - 0.3, 0.2), (P) => { P.fill('#f0e2c8'); P.felt(0.5); P.marks('tick', { color: 'rgba(150,120,80,0.12)', size: 0.04 }); }, { parent: g, seed: 561, y: 1.06, z: (D - 0.3) / 2, rx: -Math.PI / 2, pxPerUnit: 56, name: 'mattress' });
  // the front rail of the bed box, so it reads as a built volume
  card([[-W / 2, 0], [W / 2, 0], [W / 2, 1.05], [-W / 2, 1.05]], woodPaint('#84522e'), { parent: g, seed: 559, y: 0.02, z: D / 2, pxPerUnit: 48, name: 'bed front' });
  // headboard
  card([[-W / 2, 0], [W / 2, 0], [W / 2, 3.0], [W / 2 - 0.4, 3.4], [0, 3.7], [-W / 2 + 0.4, 3.4], [-W / 2, 3.0]], woodPaint('#9a6238'), { parent: g, seed: 562, y: 0.4, z: -D / 2 + 0.1, pxPerUnit: 48, name: 'headboard' });
  // quilt: a patchwork card lying on the mattress, folded back at the head
  card(P2.shape.roundedRect(W - 0.1, D * 0.68, 0.2), (P) => {
    P.fill(C.rugCream); P.felt(0.5);
    P.draw((q) => {
      const cols = ['#c9634c', '#e0b184', '#6f9790', '#a94a3b', '#e8d3ad'];
      const cw = (W - 0.1) / 5, ch = (D * 0.68) / 3;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { q.fillStyle = cols[(i + j * 2) % cols.length]; q.fillRect(-(W - 0.1) / 2 + i * cw + 0.05, -(D * 0.68) / 2 + j * ch + 0.05, cw - 0.1, ch - 0.1); }
      q.strokeStyle = 'rgba(247,236,214,0.55)'; q.lineWidth = 0.035; for (let i = 0; i <= 5; i++) { q.beginPath(); q.moveTo(-(W - 0.1) / 2 + i * cw, -(D * 0.68) / 2); q.lineTo(-(W - 0.1) / 2 + i * cw, (D * 0.68) / 2); q.stroke(); }
    });
    P.innerShade('#5a3a20', { alpha: 0.25, blurPx: 8 });
  }, { parent: g, seed: 563, y: 1.16, z: D * 0.18 + D * 0.34, rx: -Math.PI / 2, pxPerUnit: 56, name: 'quilt' });
  // pillows
  for (const [x, name] of [[-1.5, 'left'], [1.5, 'right']]) {
    card(P2.shape.roundedRect(2.4, 1.3, 0.32), (P) => { P.gradient('#fff8ea', '#ead8b8', 0.2); P.felt(0.5); P.innerShade('#b08a5e', { alpha: 0.25, blurPx: 6 }); }, { parent: g, seed: 564 + x, x, y: 1.28, z: -D / 2 + 1.0 + 0.65, rx: -Math.PI / 2, pxPerUnit: 56, name: 'pillow ' + name });
  }
  // a folded blanket at the foot, and a blue ribbon on the right pillow (revealed later)
  card(P2.shape.roundedRect(W - 0.4, 1.5, 0.15), (P) => { P.gradient('#6f9790', '#4f7f78', 0.2); P.felt(0.5); P.marks('stripe', { color: 'rgba(247,236,214,0.4)', size: 0.07 }); }, { parent: g, seed: 570, y: 1.24, z: D * 0.36 + 0.75, rx: -Math.PI / 2, pxPerUnit: 48, name: 'folded blanket' });
  const ribbon = card([[-0.9, -0.08], [0.35, -0.08], [0.55, 0.05], [0.2, 0.1], [0.5, 0.2], [0.3, 0.28], [-0.9, 0.12]], (P) => { P.fill(C.blueRibbon); P.felt(0.35); P.innerShade('#2a4a70', { alpha: 0.3, blurPx: 4 }); }, { parent: g, seed: 571, x: 1.5, y: 1.31, z: -D / 2 + 1.25, rx: -Math.PI / 2, pxPerUnit: 64, name: 'blue ribbon', visible: false });
  g.userData.ribbon = ribbon;
  return g;
};

const buildShelf = () => {
  const g = new THREE.Group();
  const W = 7.0, Hh = 8.4;
  card([[-W / 2, 0], [W / 2, 0], [W / 2, Hh], [-W / 2, Hh]], (P) => {
    P.fill('#8a5a34'); P.felt(0.5);
    P.draw((q) => {
      q.fillStyle = '#6b4326'; q.fillRect(-W / 2, 0, W, 0.25);
      for (let i = 1; i <= 3; i++) { const y = 0.9 + i * 1.85; q.fillStyle = '#5f3a22'; q.fillRect(-W / 2, y, W, 0.18); q.fillStyle = 'rgba(247,236,214,0.15)'; q.fillRect(-W / 2, y + 0.18, W, 0.06); }
      q.fillStyle = '#4a2e1a'; q.fillRect(-W / 2, 0, 0.25, Hh); q.fillRect(W / 2 - 0.25, 0, 0.25, Hh);
    });
    P.innerShade('#3a2010', { alpha: 0.3, blurPx: 10 });
  }, { parent: g, seed: 580, pxPerUnit: 52, thickness: 0.08, name: 'shelf carcass' });
  // books on the shelves: vertical spines, a few tilts
  const cols = ['#8f3f35', '#4f6f78', '#c19a4e', '#6f7f52', '#a94a3b', '#4a4f70', '#d6b37a'];
  for (let row = 0; row < 3; row++) {
    const y = 0.9 + row * 1.85, x0 = -W / 2 + 0.35;
    let x = x0;
    for (let i = 0; i < 9; i++) {
      const bw = 0.32 + (i * 37 % 5) * 0.07, bh = 1.1 + (i * 13 % 4) * 0.12;
      const tilt = i === 7 ? -0.22 : 0;
      card([[-bw / 2, 0], [bw / 2, 0], [bw / 2, bh], [-bw / 2, bh]], (P) => { P.fill(cols[(row * 3 + i) % cols.length]); P.felt(0.35); P.marks('stripe', { color: 'rgba(247,236,214,0.45)', size: 0.05, density: 0.3 }); }, { parent: g, seed: 590 + row * 10 + i, x: x + bw / 2, y: y + 0.18, z: 0.1, rz: tilt, pxPerUnit: 48, name: 'shelf book' });
      x += bw + 0.05;
    }
  }
  // a globe on top
  card([[-0.55, 0], [0.55, 0], [0.55, 0.55], [0.35, 0.9], [-0.35, 0.9], [-0.55, 0.55]], (P) => { P.fill('#6f9790'); P.felt(0.3); P.marks('dot', { color: 'rgba(247,236,214,0.5)', size: 0.04 }); }, { parent: g, seed: 620, y: Hh, x: 1.8, pxPerUnit: 48, name: 'globe' });
  return g;
};

const buildMonster = () => {
  const g = new THREE.Group();
  // two stacked cardboard boxes, drawn with crayon; the tower is the "monster"
  const pts = [[-1.6, 0], [1.6, 0], [1.6, 1.6], [1.3, 1.85], [1.5, 3.0], [1.2, 3.3], [1.45, 4.4], [1.1, 4.7], [0, 4.85], [-1.1, 4.7], [-1.45, 4.4], [-1.2, 3.3], [-1.5, 3.0], [-1.3, 1.85], [-1.6, 1.6]];
  card(pts, (P) => {
    P.fill(C.kraft); P.felt(0.6);
    P.draw((q) => {
      // box seams, flaps and tape
      q.strokeStyle = 'rgba(90,55,25,0.55)'; q.lineWidth = 0.05;
      q.beginPath(); q.moveTo(-1.55, 1.6); q.lineTo(1.55, 1.6); q.moveTo(-1.4, 3.1); q.lineTo(1.4, 3.1); q.stroke();
      q.fillStyle = 'rgba(240,225,190,0.7)';
      q.save(); q.translate(-1.0, 1.7); q.rotate(-0.2); q.fillRect(-0.08, 0, 0.16, 0.6); q.restore();
      q.save(); q.translate(0.9, 3.2); q.rotate(0.25); q.fillRect(-0.08, 0, 0.16, 0.7); q.restore();
      // eyes and zigzag mouth drawn in crayon
      q.fillStyle = '#f8f0dc'; q.beginPath(); q.ellipse(-0.55, 3.75, 0.42, 0.48, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(0.55, 3.75, 0.42, 0.48, 0, 0, 7); q.fill();
      q.fillStyle = '#2a1a12'; q.beginPath(); q.arc(-0.5, 3.7, 0.17, 0, 7); q.fill(); q.beginPath(); q.arc(0.6, 3.7, 0.17, 0, 7); q.fill();
      q.strokeStyle = '#2a1a12'; q.lineWidth = 0.09; q.beginPath(); q.moveTo(-0.9, 2.8); q.lineTo(-0.55, 3.0); q.lineTo(-0.2, 2.75); q.lineTo(0.15, 3.0); q.lineTo(0.5, 2.75); q.lineTo(0.85, 3.0); q.stroke();
      // eyebrows
      q.strokeStyle = '#5a2a1a'; q.lineWidth = 0.11; q.beginPath(); q.moveTo(-1.0, 4.35); q.lineTo(-0.35, 4.15); q.moveTo(0.35, 4.15); q.lineTo(1.0, 4.35); q.stroke();
      // a little tag
      q.fillStyle = '#e8d3ad'; q.fillRect(0.75, 2.1, 0.5, 0.3); q.fillStyle = '#8f3f35'; q.beginPath(); q.arc(0.9, 2.3, 0.03, 0, 7); q.fill();
    });
    P.innerShade('#4a2a10', { alpha: 0.35, blurPx: 12 });
  }, { parent: g, seed: 630, pxPerUnit: 56, thickness: 0.1, name: 'monster' });
  // side flaps for depth
  card([[-1.6, 0], [1.6, 0], [1.6, 4.7], [-1.6, 4.7]], (P) => { P.fill(P2.shade(C.kraft, -0.12)); P.felt(0.4); P.innerShade('#4a2a10', { alpha: 0.3, blurPx: 10 }); }, { parent: g, seed: 631, x: -1.58, z: -1.6, ry: -Math.PI / 2, pxPerUnit: 40, name: 'monster side' });
  g.position.y = 0;
  return g;
};

// place the room's pop-up groups
const backWall = H.popup(null, null, { node: buildBackWall(), height: 14, x: 0, z: -14, yaw: 0, level: true, res: 0.8 });
const leftWallGroup = (() => {
  const g = new THREE.Group();
  const W = 26; // along z
  // the left wall card, built in its own plane and turned into the room by the popup yaw
  const door = { x0: 4.1, x1: 8.3, y0: 0.02, y1: 8.5 };
  card([[-W / 2, 0], [W / 2, 0], [W / 2, 14], [-W / 2, 14]], (P) => {
    P.fill(P2.shade(C.wall, -0.045)); P.felt(0.5);
    for (let x = -W / 2 + 0.8; x < W / 2; x += 1.55) P.draw((q) => { q.fillStyle = P2.rgba(P2.shade(C.wall, -0.09), 0.55); q.fillRect(x, 0, 0.5, 14); });
    P.draw((q) => { q.fillStyle = C.wainscot; q.fillRect(-W / 2, 0, W, 2.3); q.fillStyle = P2.shade(C.wainscot, -0.2); q.fillRect(-W / 2, 2.18, W, 0.16); q.fillStyle = C.woodDark; q.fillRect(-W / 2, 0, W, 0.32); });
    P.innerShade(P2.shade(C.wall, -0.3), { alpha: 0.24, blurPx: 10 });
  }, { parent: g, seed: 640, pxPerUnit: 48, thickness: 0.09, holes: [[[door.x0, 0], [door.x1, 0], [door.x1, door.y1], [door.x0, door.y1]]], name: 'left wall' });
  // white beyond the door
  card([[door.x0, 0], [door.x1, 0], [door.x1, door.y1], [door.x0, door.y1]], (P) => { P.gradient('#f4f7fb', '#dbe6f0', 0.2); P.felt(0.3); }, { parent: g, seed: 641, z: -0.07, pxPerUnit: 48, name: 'door light' });
  // door frame
  card([[door.x0 - 0.25, 0], [door.x1 + 0.25, 0], [door.x1 + 0.25, 0.25], [door.x0 - 0.25, 0.25]], (P) => { P.fill('#d9bd93'); P.felt(0.3); }, { parent: g, seed: 642, z: 0.06, pxPerUnit: 48, name: 'door sill' });
  card([[door.x0 - 0.25, door.y1 - 0.15], [door.x1 + 0.25, door.y1 - 0.15], [door.x1 + 0.25, door.y1 + 0.3], [door.x0 - 0.25, door.y1 + 0.3]], (P) => { P.fill('#d9bd93'); P.felt(0.3); }, { parent: g, seed: 643, z: 0.06, pxPerUnit: 48, name: 'door lintel' });
  // door card on a vertical hinge
  const hinge = new THREE.Group(); hinge.position.set(door.x0, 0, 0.05); g.add(hinge);
  const leaf = card([[0, 0], [door.x1 - door.x0, 0], [door.x1 - door.x0, door.y1], [0, door.y1]], (P) => {
    P.gradient('#8f5a32', '#6b4326', 0.2); P.felt(0.5);
    P.draw((q) => { q.strokeStyle = 'rgba(60,35,18,0.5)'; q.lineWidth = 0.045; q.strokeRect(0.35, 0.5, door.x1 - door.x0 - 0.7, 3.2); q.strokeRect(0.35, 4.0, door.x1 - door.x0 - 0.7, 4.0); q.fillStyle = '#d9b46a'; q.beginPath(); q.arc(door.x1 - door.x0 - 0.45, 4.2, 0.1, 0, 7); q.fill(); });
    P.innerShade('#3a2010', { alpha: 0.35, blurPx: 8 });
  }, { parent: hinge, seed: 644, pxPerUnit: 48, name: 'door leaf' });
  g.userData.doorHinge = hinge;
  return g;
})();
const leftWall = H.popup(null, null, { node: leftWallGroup, height: 14, x: -17, z: -1, yaw: Math.PI / 2, level: true, res: 0.8 });
const deskGroup = buildDesk();
const desk = H.popup(null, null, { node: deskGroup, height: 2.6, x: -3, z: -5.2, yaw: 0, level: true, res: 1 });
const bedGroup = buildBed();
const bed = H.popup(null, null, { node: bedGroup, height: 3.4, x: 8.2, z: -1.2, yaw: 0, level: true, res: 1 });
const shelfGroup = buildShelf();
const shelf = H.popup(null, null, { node: shelfGroup, height: 8.4, x: 10.3, z: -13.3, yaw: 0, level: true, res: 1 });
const monsterGroup = buildMonster();
monsterGroup.position.set(0.6, 0, 0.2);
monsterGroup.rotation.y = -0.25;
H.scene.add(monsterGroup);

// the book the old drawing was kept in: open on the floor by the shelf, the child's drawing inside
const bookGroup = new THREE.Group();
bookGroup.position.set(8.85, 0.045, -10.15); bookGroup.rotation.y = 0.12; bookGroup.visible = false; H.scene.add(bookGroup);
card(P2.shape.roundedRect(2.4, 1.8, 0.1), (P) => { P.fill('#7a4630'); P.felt(0.4); P.innerShade('#3a2010', { alpha: 0.3, blurPx: 6 }); }, { parent: bookGroup, y: 0.012, rx: -Math.PI / 2, pxPerUnit: 56, name: 'book cover' });
card(P2.shape.roundedRect(2.3, 1.7, 0.06), (P) => {
  P.fill('#efe3ca'); P.felt(0.35);
  P.draw((q) => {
    q.strokeStyle = 'rgba(120,95,60,0.35)'; q.lineWidth = 0.03;
    for (let k = 0; k < 4; k++) { q.beginPath(); q.moveTo(-1.0, -0.55 + k * 0.3); q.lineTo(-0.22, -0.55 + k * 0.3); q.moveTo(0.22, -0.55 + k * 0.3); q.lineTo(1.0, -0.55 + k * 0.3); q.stroke(); }
    q.strokeStyle = 'rgba(90,60,35,0.5)'; q.lineWidth = 0.045; q.beginPath(); q.moveTo(0, -0.8); q.lineTo(0, 0.8); q.stroke();
  });
  P.innerShade('#a5845a', { alpha: 0.22, blurPx: 5 });
}, { parent: bookGroup, y: 0.036, rx: -Math.PI / 2, pxPerUnit: 64, name: 'open book' });
// the old drawing itself: lifted in the film, so it lives in the book's frame until it is picked up
const oldDrawing = (() => {
  const g = new THREE.Group();
  g.position.set(0.1, 0.07, 0.0); g.rotation.set(-Math.PI / 2, 0, 0.05); g.scale.setScalar(0.82); g.visible = false;
  bookGroup.add(g);
  card(P2.shape.roundedRect(1.5, 1.05, 0.03), (P) => {
    P.fill('#f8eeda'); P.felt(0.3);
    P.draw((q) => {
      // a child's crayon drawing of the two of them, holding paws, under a sun
      q.fillStyle = '#c9542b'; q.strokeStyle = '#c9542b'; q.lineWidth = 0.055;
      q.beginPath(); q.ellipse(-0.34, 0.42, 0.2, 0.17, 0, 0, 7); q.fill();
      q.beginPath(); q.moveTo(-0.48, 0.52); q.lineTo(-0.4, 0.76); q.lineTo(-0.31, 0.55); q.closePath(); q.fill();
      q.beginPath(); q.moveTo(-0.22, 0.55); q.lineTo(-0.13, 0.76); q.lineTo(-0.05, 0.53); q.closePath(); q.fill();
      q.fillStyle = '#fcf1e0'; q.beginPath(); q.ellipse(-0.34, 0.35, 0.11, 0.08, 0, 0, 7); q.fill();
      q.fillStyle = '#c9542b'; q.beginPath(); q.moveTo(-0.52, 0.06); q.quadraticCurveTo(-0.34, 0.0, -0.16, 0.06); q.lineTo(-0.2, -0.26); q.lineTo(-0.48, -0.26); q.closePath(); q.fill();
      q.fillStyle = '#618fcf'; q.beginPath(); q.ellipse(0.3, 0.4, 0.17, 0.17, 0, 0, 7); q.fill();
      q.beginPath(); q.ellipse(0.22, 0.63, 0.05, 0.15, -0.2, 0, 7); q.fill();
      q.beginPath(); q.ellipse(0.38, 0.63, 0.05, 0.15, 0.2, 0, 7); q.fill();
      q.beginPath(); q.moveTo(0.12, 0.06); q.quadraticCurveTo(0.3, 0.0, 0.48, 0.06); q.lineTo(0.44, -0.26); q.lineTo(0.16, -0.26); q.closePath(); q.fill();
      q.strokeStyle = '#8f3f35'; q.lineWidth = 0.045; q.beginPath(); q.moveTo(-0.14, 0.02); q.lineTo(0.14, 0.02); q.stroke();
      q.strokeStyle = '#e0a83a'; q.lineWidth = 0.045; q.beginPath(); q.arc(0.55, 0.72, 0.12, 0, 7); q.stroke();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; q.beginPath(); q.moveTo(0.55 + Math.cos(a) * 0.16, 0.72 + Math.sin(a) * 0.16); q.lineTo(0.55 + Math.cos(a) * 0.24, 0.72 + Math.sin(a) * 0.24); q.stroke(); }
      q.strokeStyle = '#6f8090'; q.lineWidth = 0.03; q.beginPath(); q.moveTo(-0.62, -0.3); q.quadraticCurveTo(0, -0.36, 0.62, -0.3); q.stroke();
    });
    P.innerShade('#b08a5e', { alpha: 0.22, blurPx: 4 });
  }, { parent: g, seed: 655, pxPerUnit: 110, thickness: 0.02, edgeWidth: 0.03, name: 'old drawing' });
  return g;
})();


// ---- the snowfield: a second paper diorama, far from the room ----------------------------------------
const SNOW_X = 112;
const snowRng = P2.rng(901);
const snowPaint = (P, shade = '#ffffff') => {
  P.gradient(shade, C.snowShade, 0.15); P.felt(0.45);
  P.innerShade(C.ice, { alpha: 0.28, blurPx: 12 });
};
// distant ridges: nested pale sails across the back
for (let k = 0; k < 3; k++) {
  const w = 58 - k * 8, h = 9.5 - k * 2.3, z = -36 + k * 4;
  const pts = [[-w / 2, 0]];
  for (let i = 0; i <= 26; i++) { const u = i / 26, x = -w / 2 + u * w; pts.push([x, h * (0.35 + 0.5 * Math.sin(u * Math.PI) + 0.12 * Math.sin(u * 9 + k * 2))]); }
  pts.push([w / 2, 0]);
  card(pts, (P) => {
    P.gradient(k === 0 ? '#c9d8e6' : k === 1 ? '#dbe5ef' : '#e8eff6', '#b8c9da', 0.1); P.felt(0.4);
    P.innerShade('#7f93ad', { alpha: 0.3, blurPx: 16 });
    P.marks('dot', { color: 'rgba(255,255,255,0.6)', size: 0.02, density: 0.4 });
  }, { seed: 902 + k, x: SNOW_X, y: 0, z, pxPerUnit: 36, name: 'snow ridge ' + k });
}
// drifts: low scalloped cards, some big and blurred at the bottom edge
for (let k = 0; k < 10; k++) {
  const w = 7 + snowRng() * 10, h = 1.1 + snowRng() * 2.0;
  const x = SNOW_X + (snowRng() - 0.5) * 46, z = -24 + snowRng() * 30;
  const pts = P2.shape.mound(snowRng, { w, h, lobes: 5 + Math.floor(snowRng() * 5), depth: 0.2 });
  card(pts, (P) => snowPaint(P, k % 3 ? '#ffffff' : '#f2f7fc'), { seed: 920 + k, x, y: 0, z, pxPerUnit: 32, name: 'snow drift ' + k });
}
// bare trees on the ridge: two crossed cards each
const makeTree = (x, z, sc, seed) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc);
  const pts = [[-0.22, 0], [0.22, 0], [0.12, 2.8], [0.05, 5.2], [-0.04, 5.2], [-0.1, 2.8]];
  const branch = (dir) => { const p = [[0.02 * dir, 2.1], [1.1 * dir, 3.1], [0.85 * dir, 3.2], [0.02 * dir, 2.55], [0.02 * dir, 3.8], [1.45 * dir, 4.7], [1.2 * dir, 4.85], [0.02 * dir, 4.1]]; return p; };
  for (const rot of [0, Math.PI / 2]) {
    const grp = new THREE.Group(); grp.rotation.y = rot; g.add(grp);
    card(pts.concat(branch(1), branch(-1)), (P) => {
      P.fill('#6f8090'); P.felt(0.5);
      P.parts((gg, ink) => {
        gg.fillStyle = ink('#f4f8fc');
        gg.beginPath(); gg.ellipse(0.25, 3.2, 0.28, 0.12, 0.2, 0, 7); gg.fill();
        gg.beginPath(); gg.ellipse(-0.85, 4.65, 0.3, 0.1, -0.2, 0, 7); gg.fill();
      }, { shadow: 0.4, lip: 0.7, shade: 0.4 });
      P.innerShade('#3f4d5c', { alpha: 0.3, blurPx: 6 });
    }, { parent: grp, seed: seed + rot, pxPerUnit: 36, name: 'bare tree' });
  }
  return g;
};
makeTree(SNOW_X - 17, -25, 1.4, 940); makeTree(SNOW_X + 14, -27, 1.2, 941); makeTree(SNOW_X + 6, -32, 1.0, 942);
// the blue silhouette on the ridge: body and two ears, no face — a small pale shape in the weather
const silhouette = new THREE.Group(); silhouette.position.set(SNOW_X + 5.5, 1.0, -23.5); silhouette.scale.setScalar(0.72); silhouette.visible = false; H.scene.add(silhouette);
card(P2.shape.radial(P2.rng(950), { cx: 0, cy: 0.55, rx: 0.55, ry: 0.58, lobes: 4, depth: 0.02, n: 60 }), (P) => { P.gradient('#a9c2dc', '#86a7c8', 0.2); P.felt(0.3); }, { parent: silhouette, seed: 951, pxPerUnit: 48, name: 'silhouette body' });
for (const sx of [-1, 1]) card(earBunny(0.3, 0.85), (P) => { P.fill('#93adc9'); P.felt(0.3); }, { parent: silhouette, seed: 952 + sx, x: sx * 0.26, y: 0.85, rz: -sx * 0.12, pxPerUnit: 48, name: 'silhouette ear' });
// two trails of footprints, hidden until the coda
const prints = new THREE.Group(); prints.visible = false; H.scene.add(prints);
for (let trail = 0; trail < 2; trail++) {
  for (let k = 0; k < 16; k++) {
    const u = k / 15;
    const x = trail === 0 ? 106 + u * 8 : 120 - u * 7;
    const z = 10 - u * 26;
    const p = card([[-0.27, 0], [0.27, 0], [0.2, 0.08], [-0.2, 0.08]], (P) => {
      const base = trail === 0 ? '#8ea9c4' : '#7f9ab8';
      P.fill(base); P.felt(0.3); P.innerShade(P2.shade(base, -0.45), { alpha: 0.55, blurPx: 2 });
    }, { parent: prints, seed: 960 + trail * 20 + k, x: x + (k % 2 ? 0.34 : -0.34), y: 0.025, z, rx: -Math.PI / 2, rz: (k % 2 ? 0.2 : -0.2), pxPerUnit: 40, name: 'footprint' });
  }
}
// a few big foreground drifts for the lens
for (let k = 0; k < 3; k++) {
  const pts = P2.shape.mound(snowRng, { w: 12 + k * 3, h: 2.4 + k * 0.7, lobes: 6, depth: 0.16 });
  card(pts, (P) => snowPaint(P, '#ffffff'), { seed: 980 + k, x: SNOW_X - 12 + k * 13, y: 0, z: 16 + k * 2.5, pxPerUnit: 28, name: 'foreground drift' });
}
// snowfall, and the blizzard it becomes
const snowLife = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.4, seed: 991, wind: [0.95, 0.22], box: { w: 46, d: 56, h: 18 } });
snowLife.fallers({ count: 90, colors: ['#ffffff', '#edf4fb', '#e2ecf6'], cut: 'flake', size: [0.05, 0.12], fall: [0.28, 0.55], sway: 0.9, tumble: 0.8, land: 18, ground: 0 });
// the storm: fast streaking flakes and sheets of blowing snow, all the way up through the air
snowLife.fallers({ count: 360, colors: ['#ffffff', '#e6f0f9', '#c9d9e8'], cut: 'flake', size: [0.04, 0.09], fall: [1.8, 3.2], sway: 0.35, tumble: 1.4, wind: 4.2, streak: true, land: 9, ground: 0 });
snowLife.fallers({ count: 170, colors: ['#ffffff', '#eef5fb', '#d3e3f0'], cut: 'flake', size: [0.08, 0.18], fall: [1.0, 1.7], sway: 0.5, tumble: 1.1, wind: 2.8, streak: true, land: 12, ground: 0 });
snowLife.mist({ count: 14, size: [5, 9], y: 2.0, alpha: 0.22, drift: 1.1, color: '#eef4fa' });
snowLife.mist({ count: 8, size: [9, 14], y: 3.4, alpha: 0.14, drift: 1.6, color: '#e6eff8' });
snowLife.group.visible = false;
// a draft of snow through the open door (its own little storm around the doorway)
const doorSnowCentre = new THREE.Vector3(-15.2, 1.6, -7.2);
const doorSnow = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.4, seed: 992, wind: [1, 0.12], box: { w: 9, d: 9, h: 7 } });
doorSnow.fallers({ count: 160, colors: ['#ffffff', '#dfeaf4', '#c2d4e4'], cut: 'flake', size: [0.06, 0.16], fall: [0.9, 1.8], sway: 0.35, tumble: 1.0, wind: 3.2, streak: true, land: 7, ground: 0 });
doorSnow.mist({ count: 4, size: [2.5, 4.5], y: 0.6, alpha: 0.18, drift: 1.2, color: '#dfeaf4' });
doorSnow.group.visible = false;
// a gust that lives around the lens: the blizzard you can feel, not just see in the distance
const gustCentre = new THREE.Vector3();
const gustLife = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.4, seed: 993, wind: [0.95, 0.22], box: { w: 16, d: 16, h: 26 } });
gustLife.fallers({ count: 140, colors: ['#ffffff', '#dfeaf4', '#c2d4e4'], cut: 'flake', size: [0.15, 0.35], fall: [1.6, 3.0], sway: 0.3, tumble: 1.3, wind: 5.0, streak: true, land: 8, ground: 0 });
gustLife.mist({ count: 4, size: [3, 6], y: 6, alpha: 0.10, drift: 1.4, color: '#e6eff8' });
gustLife.group.visible = false;
// the fox in the snow, with his scarf
const snowFox = makeFox(211);
snowFox.root.position.set(108, 0, 8);
snowFox.root.rotation.y = 0;
snowFox.scarf.visible = true;
snowFox.wrist.visible = true;
H.scene.add(snowFox.root);

// characters (a test arrangement; the film places them per shot)
const fox = makeFox();
fox.root.position.set(-1.5, 0, 2.0);
fox.root.rotation.y = -0.15;
H.scene.add(fox.root);
const bunny = makeBunny();
bunny.root.position.set(1.25, 0, 1.9);
bunny.root.rotation.y = 0.12;
H.scene.add(bunny.root);


// ---- staging: the stool under the window, paper planes, and the film's clock -------------------------
const stoolGroup = (() => {
  const g = new THREE.Group();
  const W = 3.0, D = 2.1, TOP = 2.35;
  card(P2.shape.roundedRect(W, D, 0.16), woodPaint('#a86a3a'), { parent: g, y: TOP, z: D / 2, rx: -Math.PI / 2, seed: 700, pxPerUnit: 48, name: 'stool top' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) card([[-0.14, 0], [0.14, 0], [0.14, TOP], [-0.14, TOP]], woodPaint('#7f4e2c'), { parent: g, x: sx * (W / 2 - 0.22), y: 0, z: D / 2 + sz * (D / 2 - 0.2), seed: 701 + sx + sz, pxPerUnit: 40, name: 'stool leg' });
  card(P2.shape.roundedRect(W - 0.4, 0.9, 0.1), woodPaint('#9a6238'), { parent: g, y: 1.0, z: D / 2, rx: -Math.PI / 2, seed: 704, pxPerUnit: 40, name: 'stool step' });
  return g;
})();
const stool = H.popup(null, null, { node: stoolGroup, height: 2.4, x: -3.2, z: -12.8, yaw: 0, level: true, res: 0.8 });

// paper planes: a folded dart card on a little carrier group
const planeShape = [[-0.55, 0], [-0.1, 0.16], [0.6, 0.02], [0.15, -0.05], [0.5, -0.24], [-0.12, -0.08]];
const makePlane = (seed) => {
  const g = new THREE.Group(); g.visible = false; H.scene.add(g);
  card(planeShape, (P) => {
    P.gradient('#fbf5e7', '#d9cbb2', 0.3); P.felt(0.35);
    P.draw((q) => { q.strokeStyle = 'rgba(120,100,75,0.45)'; q.lineWidth = 0.02; q.beginPath(); q.moveTo(-0.5, 0.02); q.lineTo(0.45, 0.0); q.moveTo(-0.1, 0.05); q.lineTo(0.15, -0.05); q.stroke(); });
  }, { parent: g, seed, pxPerUnit: 64, thickness: 0.02, name: 'paper plane' });
  return g;
};
const planes = [makePlane(710), makePlane(711), makePlane(712)];

function planeAt(plane, t, t0, dur, p0, p1, p2, spin = 0) {
  const u = (t - t0) / dur;
  if (u < 0.12 || u > 1) { plane.visible = false; return; }
  plane.visible = true;
  const a = Math.max(0, Math.min(1, u));
  const x = (1 - a) * (1 - a) * p0[0] + 2 * (1 - a) * a * p1[0] + a * a * p2[0];
  const y = (1 - a) * (1 - a) * p0[1] + 2 * (1 - a) * a * p1[1] + a * a * p2[1];
  const z = (1 - a) * (1 - a) * p0[2] + 2 * (1 - a) * a * p1[2] + a * a * p2[2];
  plane.position.set(x, y, z);
  plane.rotation.set(-0.2 + Math.sin(u * 9) * 0.2 + spin, 0.25 * Math.sin(u * 7), u * 1.4);
  plane.scale.setScalar(0.95);
}

// ---- a pose vocabulary for the two paper dolls ---------------------------------------------------------
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const blinkAt = (t, period = 3.3, phase = 0) => ((t + phase) % period) < 0.11;
const closedAt = (t, period = 3.3, phase = 0, force = false) => force || blinkAt(t, period, phase);
function setEyes(ch, closed) {
  for (let i = 0; i < ch.eyes.length; i++) { ch.eyes[i].visible = !closed; ch.lids[i].visible = closed; }
  if (ch.hints) for (const h of ch.hints) h.visible = !closed;
  if (ch.happy) for (const h of ch.happy) h.visible = false;
  if (ch.smile) ch.smile.visible = false;
}
// the joy beat: thick ^ eyes and a smile, overriding whatever the pose just set
function setHappy(ch, on = true) {
  for (let i = 0; i < ch.eyes.length; i++) { ch.eyes[i].visible = !on; ch.lids[i].visible = false; }
  if (ch.hints) for (const h of ch.hints) h.visible = !on;
  if (ch.happy) for (const h of ch.happy) h.visible = on;
  if (ch.smile) ch.smile.visible = on;
}
function baseFox(f) {
  f.rig.position.set(0, 0, 0); f.rig.rotation.set(0, 0, 0);
  for (const [i, e] of f.ears.entries()) e.pivot.rotation.set(0, 0, -e.side * 0.09);
  for (const a of f.arms) a.rotation.set(0, 0, 0);
  for (const ft of f.feet) ft.rotation.set(0, 0, 0);
  f.tail.rotation.set(0, 0, 0.05);
  setEyes(f, false);
}
function baseBunny(b) {
  b.rig.position.set(0, 0, 0); b.rig.rotation.set(0, 0, 0);
  for (const [i, e] of b.ears.entries()) e.pivot.rotation.set(0, 0, -e.side * 0.14);
  for (const a of b.arms) a.rotation.set(0, 0, 0);
  for (const ft of b.feet) ft.rotation.set(0, 0, 0);
  setEyes(b, false);
}
// attach side signs to the ear handles (set after creation)
fox.ears[0].side = -1; fox.ears[1].side = 1;
bunny.ears[0].side = -1; bunny.ears[1].side = 1;

function foxPose(f, o = {}) {
  baseFox(f);
  const t = o.t || 0;
  const leanX = o.leanX ?? 0, leanZ = o.leanZ ?? 0, bob = o.bob ?? 0;
  f.rig.rotation.x = leanX; f.rig.rotation.z = leanZ; f.rig.position.y = bob + Math.sin(t * 2.1) * 0.012;
  const eL = o.earL ?? [0, 0.09], eR = o.earR ?? [0, -0.09];
  f.ears[0].pivot.rotation.set(eL[0], 0, eL[1] + Math.sin(t * 1.1) * 0.015);
  f.ears[1].pivot.rotation.set(eR[0], 0, eR[1] - Math.sin(t * 1.1 + 0.7) * 0.015);
  if (o.arms) { for (let i = 0; i < 2; i++) { const a = o.arms[i] || [0, 0]; f.arms[i].rotation.x = a[0]; f.arms[i].rotation.z = a[1]; } }
  if (o.feet) { f.feet[0].rotation.x = o.feet[0]; f.feet[1].rotation.x = o.feet[1]; }
  f.tail.rotation.z = 0.05 + (o.tail ?? 0) + Math.sin(t * 0.9) * 0.035;
  setEyes(f, closedAt(t, o.period || 3.3, o.blinkPhase || 0.3, o.closed));
  if (o.drawing) f.drawing.position.y = o.drawing;
}
function bunnyPose(b, o = {}) {
  baseBunny(b);
  const t = o.t || 0;
  b.rig.rotation.x = o.leanX ?? 0; b.rig.rotation.z = o.leanZ ?? 0; b.rig.position.y = (o.bob ?? 0) + Math.sin(t * 2.3 + 1) * 0.014;
  const eL = o.earL ?? [0, 0.14], eR = o.earR ?? [0, -0.14];
  b.ears[0].pivot.rotation.set(eL[0], 0, eL[1] + Math.sin(t * 1.3) * 0.02);
  b.ears[1].pivot.rotation.set(eR[0], 0, eR[1] - Math.sin(t * 1.3 + 0.8) * 0.02);
  if (o.arms) { for (let i = 0; i < 2; i++) { const a = o.arms[i] || [0, 0]; b.arms[i].rotation.x = a[0]; b.arms[i].rotation.z = a[1]; } }
  if (o.feet) { b.feet[0].rotation.x = o.feet[0]; b.feet[1].rotation.x = o.feet[1]; }
  setEyes(b, closedAt(t, o.period || 3.8, o.blinkPhase || 1.1, o.closed));
}

// place a doll at a world spot, optionally in a stand-up fold
function placeDoll(ch, x, z, y = 0, yaw = 0, stand = 0) {
  ch.root.position.set(x, y, z);
  ch.root.rotation.set(0, yaw, 0);
  ch.root.rotation.x = -(1 - stand) * 1.25;
  ch.root.visible = stand > 0.01;
}

// ---- the director's cut: story time is stretched into film time ---------------------------------------
// The acting below was authored against a 63 s story clock; the cut gives the turning point, the search and
// the storm more room (and the chase less) by playing the same acting on a stretched clock. Shots, cues and
// the score live on the 85 s film clock.
const CUT = [ // [story time, film time]
  [0, 0], [5, 6.5], [10, 12], [14, 16], [19, 22.5], [24, 31.5], [30, 39], [35, 44.5],
  [39, 49], [43, 54.5], [44.4, 56.8], [49, 63], [55, 72], [58.5, 77.5], [60, 80], [63, 85],
];
const STORY_AT = (T) => {
  for (let i = 1; i < CUT.length; i++) {
    const [s0, f0] = CUT[i - 1], [s1, f1] = CUT[i];
    if (T <= f1 || i === CUT.length - 1) {
      const k = Math.min(1, Math.max(0, (T - f0) / (f1 - f0)));
      return s0 + (s1 - s0) * k;
    }
  }
  return CUT[CUT.length - 1][0];
};

// ---- camera shots: one committed move per shot, cut on the story's beats ------------------------------
const SHOT = (t0, t1, a, b = a) => ({ t0, t1, a, b });
const lerp = (a, b, u) => a + (b - a) * u;
const shots = [
  // 0-6.5: the room, the two friends at the desk — the bond first, unhurried
  SHOT(0, 6.5,
    { tgt: [-2.7, 2.15, -7.0], yaw: 0.03, pitch: 31, dist: 16.5, focus: [-3.3, 2.2, -7.4] },
    { tgt: [-2.55, 2.05, -7.0], yaw: 0.09, pitch: 25, dist: 10.5, focus: [-3.1, 2.15, -7.4] }),
  // 6.5-12: the map is unfolded on the desk; the telescope; the paper
  SHOT(6.5, 12,
    { tgt: [-3.35, 1.95, -6.8], yaw: 0.14, pitch: 40, dist: 11.5, focus: [-3.5, 1.5, -6.9] },
    { tgt: [-2.5, 1.7, -6.8], yaw: -0.07, pitch: 32, dist: 9.0, focus: [-2.4, 1.8, -6.9] }),
  // 12-16: the paper plane loops; the chase over the rug
  SHOT(12, 16,
    { tgt: [0.4, 1.75, 1.9], yaw: 0.22, pitch: 26, dist: 13.5, focus: [0.2, 2.4, 2.0] },
    { tgt: [1.0, 1.65, 2.1], yaw: 0.02, pitch: 24, dist: 11.8, focus: [0.8, 2.5, 2.2] }),
  // 16-19.6: night; the cardboard monster rises; the fight from behind
  SHOT(16, 19.6,
    { tgt: [1.5, 2.0, 2.0], yaw: -0.2, pitch: 26, dist: 13, focus: [1.5, 2.9, 0.6] },
    { tgt: [1.5, 1.9, 2.0], yaw: -0.06, pitch: 23, dist: 11.5, focus: [1.5, 2.3, 1.6] }),
  // 19.6-21: it falls; they turn back
  SHOT(19.6, 21,
    { tgt: [1.6, 1.7, 2.6], yaw: -0.08, pitch: 23, dist: 10, focus: [1.5, 1.85, 2.4] },
    { tgt: [1.6, 1.65, 2.7], yaw: 0.04, pitch: 21, dist: 9, focus: [1.6, 1.8, 2.5] }),
  // 21-22.5: the happy close two-shot — the last time they are together
  SHOT(21, 22.5,
    { tgt: [2.3, 2.25, 3.0], yaw: -0.02, pitch: 15, dist: 7.6, focus: [2.3, 2.2, 3.0] },
    { tgt: [2.35, 2.2, 3.1], yaw: 0.03, pitch: 14, dist: 7.0, focus: [2.35, 2.15, 3.1] }),
  // 22.5-25: morning; the empty pillow and the blue ribbon
  SHOT(22.5, 25,
    { tgt: [9.5, 1.55, -2.0], yaw: 0.12, pitch: 35, dist: 5.4, focus: [9.65, 1.35, -2.1] },
    { tgt: [9.45, 1.5, -2.0], yaw: 0.16, pitch: 33, dist: 5.0, focus: [9.65, 1.35, -2.1] }),
  // 25-27.6: he wakes and reaches across the empty half
  SHOT(25, 27.6,
    { tgt: [7.9, 2.4, -1.05], yaw: 0.22, pitch: 22, dist: 8.0, focus: [7.7, 2.2, -0.95] },
    { tgt: [8.05, 2.35, -1.1], yaw: 0.25, pitch: 21, dist: 7.4, focus: [7.85, 2.15, -1.0] }),
  // 27.6-30.4: he slides across the bed, lifts the ribbon
  SHOT(27.6, 30.4,
    { tgt: [8.9, 2.35, -1.4], yaw: 0.20, pitch: 22, dist: 8.0, focus: [9.0, 1.8, -1.4] },
    { tgt: [9.0, 2.3, -1.45], yaw: 0.23, pitch: 21, dist: 7.4, focus: [9.1, 1.8, -1.45] }),
  // 30.4-31.5: close on his face as he ties it; the ribbon stays there for the rest of the film
  SHOT(30.4, 31.5,
    { tgt: [9.05, 2.5, -1.5], yaw: 0.20, pitch: 24, dist: 6.0, focus: [9.05, 2.7, -1.5] },
    { tgt: [9.05, 2.52, -1.52], yaw: 0.21, pitch: 23, dist: 5.5, focus: [9.05, 2.72, -1.52] }),
  // 31.5-33.63: the search — under the bed
  SHOT(31.5, 33.63,
    { tgt: [4.6, 1.1, 1.0], yaw: -0.18, pitch: 28, dist: 8.4, focus: [3.5, 1.2, 1.9] },
    { tgt: [4.5, 1.0, 0.9], yaw: -0.12, pitch: 27, dist: 7.8, focus: [3.5, 1.1, 1.8] }),
  // 33.63-36.13: the shelf
  SHOT(33.63, 36.13,
    { tgt: [8.8, 2.3, -11.2], yaw: -0.4, pitch: 40, dist: 10, focus: [8.8, 1.8, -11.4] },
    { tgt: [8.6, 2.0, -11.0], yaw: -0.25, pitch: 38, dist: 8.8, focus: [8.6, 1.5, -11.1] }),
  // 36.13-39: the door — the ribbon on his wrist, no one on the other side
  SHOT(36.13, 39,
    { tgt: [-13.0, 3.1, -6.6], yaw: 0.30, pitch: 22, dist: 10.5, focus: [-15.2, 2.8, -7.1] },
    { tgt: [-13.35, 3.0, -6.8], yaw: 0.33, pitch: 21, dist: 9.2, focus: [-15.2, 2.6, -7.1] }),
  // 39-44.5: the marked map is unfolded again; the red threads of the journey
  SHOT(39, 44.5,
    { tgt: [-3.4, 1.75, -6.8], yaw: 0.06, pitch: 45, dist: 9.5, focus: [-3.35, 1.35, -6.9] },
    { tgt: [-3.5, 1.65, -6.9], yaw: -0.02, pitch: 42, dist: 8.2, focus: [-3.4, 1.3, -7.0] }),
  // 44.5-49: the letters folded into planes, thrown at the closed window
  SHOT(44.5, 49,
    { tgt: [-3.2, 5.2, -12.7], yaw: 0.04, pitch: 34, dist: 12, focus: [-3.2, 5.0, -13.2] },
    { tgt: [-3.2, 4.8, -12.9], yaw: 0.1, pitch: 32, dist: 10.5, focus: [-3.2, 4.4, -13.4] }),
  // 49-51.6: the old drawing, between the pages of a book on the floor
  SHOT(49, 51.6,
    { tgt: [8.9, 1.2, -10.2], yaw: -0.22, pitch: 31, dist: 7.6, focus: [9.0, 1.0, -10.25] },
    { tgt: [8.95, 1.28, -10.3], yaw: -0.18, pitch: 27, dist: 6.7, focus: [9.0, 1.15, -10.35] }),
  // 51.6-53: the drawing itself, held at his chest
  SHOT(51.6, 53.0,
    { tgt: [8.95, 0.95, -10.35], yaw: -0.13, pitch: 12, dist: 4.4, focus: [8.95, 0.9, -10.3] },
    { tgt: [8.95, 0.98, -10.35], yaw: -0.11, pitch: 11, dist: 4.1, focus: [8.95, 0.93, -10.3] }),
  // 53-54.5: his face as he holds it
  SHOT(53.0, 54.5,
    { tgt: [9.0, 1.7, -10.5], yaw: -0.08, pitch: 6, dist: 4.4, focus: [9.0, 1.7, -10.5] },
    { tgt: [9.0, 1.72, -10.5], yaw: -0.07, pitch: 5, dist: 4.0, focus: [9.0, 1.72, -10.5] }),
  // 54.5-56.8: frost on the pane; time passes
  SHOT(54.5, 56.8,
    { tgt: [-3.2, 6.8, -13.4], yaw: 0.02, pitch: 26, dist: 8, focus: [-3.2, 6.8, -14] },
    { tgt: [-3.2, 6.8, -13.5], yaw: 0.02, pitch: 25, dist: 7.2, focus: [-3.2, 6.8, -14] }),
  // 56.8-59.6: the scarf, the ribbon, the door
  SHOT(56.8, 59.6,
    { tgt: [-14.6, 2.4, -7.25], yaw: 0.355, pitch: 8.0, dist: 9.6, focus: [-14.9, 2.5, -7.1] },
    { tgt: [-14.9, 2.4, -7.35], yaw: 0.365, pitch: 7.6, dist: 9.0, focus: [-15.5, 2.3, -7.1] }),
  // 59.6-63: into the blizzard; the doorway holds on the white
  SHOT(59.6, 63,
    { tgt: [-15.2, 2.6, -7.2], yaw: 0.36, pitch: 6.5, dist: 8.4, focus: [-16.2, 2.4, -7.2] },
    { tgt: [-15.6, 2.5, -7.1], yaw: 0.37, pitch: 5.5, dist: 7.8, focus: [-16.4, 2.3, -7.2] }),
  // 63-68: into the snow, the long walk
  SHOT(63, 68,
    { tgt: [108, 1.2, 6], yaw: 0.06, pitch: 34, dist: 34, focus: [108, 2.2, 6] },
    { tgt: [111, 1.1, -1], yaw: 0.1, pitch: 35, dist: 30, focus: [112, 2.2, -4] }),
  // 68-72: the storm close; he leans into it and falls
  SHOT(68, 72,
    { tgt: [111.8, 1.4, -3.2], yaw: 0.1, pitch: 22, dist: 15, focus: [111.8, 1.8, -4.6] },
    { tgt: [113.2, 1.2, -8.0], yaw: 0.08, pitch: 20, dist: 12.5, focus: [113.2, 1.8, -9.4] }),
  // 72-75.2: a shape on the ridge — the moment holds
  SHOT(72, 75.2,
    { tgt: [114.4, 1.9, -12.4], yaw: -0.16, pitch: 6.6, dist: 15.6, focus: [114.0, 1.9, -10.9] },
    { tgt: [114.45, 1.9, -12.5], yaw: -0.158, pitch: 6.4, dist: 15.2, focus: [114.0, 1.9, -10.9] }),
  // 75.2-77.5: the slow push; it is still there
  SHOT(75.2, 77.5,
    { tgt: [115.2, 1.9, -12.9], yaw: -0.15, pitch: 6.0, dist: 14.0, focus: [114.0, 1.9, -10.9] },
    { tgt: [115.6, 1.9, -13.2], yaw: -0.145, pitch: 5.8, dist: 13.2, focus: [114.0, 1.9, -10.9] }),
  // 77.5-80: over the shoulder, one step, white
  SHOT(77.5, 80,
    { tgt: [115.9, 1.5, -15.0], yaw: -0.078, pitch: 3.5, dist: 11.0, focus: [114.0, 1.9, -11.2] },
    { tgt: [116.1, 1.6, -15.6], yaw: -0.06, pitch: 3.2, dist: 10.2, focus: [114.0, 1.9, -11.6] }),
  // 80-81.3: white
  SHOT(80, 81.3,
    { tgt: [112, 1.0, -4], yaw: 0.06, pitch: 44, dist: 36, focus: [112, 0.5, -6] },
    { tgt: [112, 1.0, -4], yaw: 0.06, pitch: 44, dist: 36, focus: [112, 0.5, -6] }),
  // 81.3-85: the two trails of prints
  SHOT(81.3, 85,
    { tgt: [112, 0.6, -4], yaw: 0.03, pitch: 48, dist: 42, focus: [112, 0.3, -8] },
    { tgt: [112, 0.7, -5], yaw: 0.0, pitch: 50, dist: 36, focus: [112, 0.3, -9] }),
];
function shotAt(t) {
  let s = shots[0];
  for (const q of shots) if (t >= q.t0 && t < q.t1) { s = q; break; }
  if (t >= shots[shots.length - 1].t1) s = shots[shots.length - 1];
  const u = smooth((t - s.t0) / Math.max(1e-6, s.t1 - s.t0));
  const a = s.a, b = s.b;
  return {
    tgt: [lerp(a.tgt[0], b.tgt[0], u), lerp(a.tgt[1], b.tgt[1], u), lerp(a.tgt[2], b.tgt[2], u)],
    yaw: lerp(a.yaw, b.yaw, u), pitch: lerp(a.pitch, b.pitch, u), dist: lerp(a.dist, b.dist, u),
    focus: [lerp(a.focus[0], b.focus[0], u), lerp(a.focus[1], b.focus[1], u), lerp(a.focus[2], b.focus[2], u)],
    time: t,
  };
}
H.setCameraController((t, dt, ctx) => {
  const c = shotAt(t);
  ctx.target.set(c.tgt[0], c.tgt[1], c.tgt[2]);
  const yaw = c.yaw * Math.PI, pitch = c.pitch * Math.PI / 180;
  ctx.camera.position.set(
    c.tgt[0] + Math.sin(yaw) * Math.cos(pitch) * c.dist,
    c.tgt[1] + Math.sin(pitch) * c.dist,
    c.tgt[2] + Math.cos(yaw) * Math.cos(pitch) * c.dist
  );
  // the storm pushes the camera: a small, slow sway that dies when the blue shape appears
  let shake = 0;
  if (t >= 63 && t < 72) shake = 1;
  else if (t >= 72 && t < 77.5) shake = 0.15;
  else if (t >= 77.5 && t < 80) shake = 0.7;
  if (shake) {
    const gx = (Math.sin(t * 1.9) * 0.10 + Math.sin(t * 3.7 + 1.2) * 0.05) * shake;
    const gy = Math.sin(t * 2.6 + 0.6) * 0.06 * shake;
    ctx.camera.position.x += gx; ctx.camera.position.y += gy;
    ctx.target.x += gx * 0.5; ctx.target.y += gy * 0.5;
  }
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.focus[0], c.focus[1], c.focus[2]);
  ctx.fitShadow(ctx.lights, ctx.target);
});


// ---- the film's acting: every frame is a function of the fixed clock ---------------------------------
const frostCard = H.scene.getObjectByName('frost');
const pillowRibbon = H.scene.getObjectByName('blue ribbon');
const mapClean = deskGroup.userData.map, mapPinned = deskGroup.userData.mapMarked;
fox.root.visible = false; bunny.root.visible = false; snowFox.root.visible = false;
silhouette.visible = false; prints.visible = false;
const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, toneMapped: false });
const whiteOut = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), whiteMat);
whiteOut.position.set(0, 0, -1); whiteOut.scale.set(6, 4, 1); whiteOut.renderOrder = 999; whiteOut.frustumCulled = false; whiteOut.visible = false;
H.camera.add(whiteOut); H.scene.add(H.camera);
const snowCentre = new THREE.Vector3(SNOW_X + 2, 0, -8);
let snowWalked = 0, lastSnowStep = -1, monsterThud = false, doorFlap = false, planeLand = false;
let mapOpenFlap = false, mapFlipFlap = false;
H.onRestart(() => { monsterThud = false; doorFlap = false; planeLand = false; mapOpenFlap = false; mapFlipFlap = false; });

H.onStep((T, dt) => {
  const t = STORY_AT(T);
  // reset the transient props
  for (const p of planes) p.visible = false;
  fox.root.visible = false; bunny.root.visible = false; snowFox.root.visible = false; fox.tail.visible = true;
  fox.sword.visible = false; fox.scarf.visible = false; fox.drawing.visible = false;
  fox.wrist.visible = t >= 23.05; fox.wrist.scale.setScalar(t < 23.05 ? 1 : smooth((t - 23.05) / 0.28));
  bookGroup.visible = false; oldDrawing.visible = false;
  bunny.scope.visible = false; bunny.book.visible = false; bunny.paper.visible = false;
  mapClean.visible = false; mapPinned.visible = false;
  frostCard.visible = t >= 43;
  pillowRibbon.visible = t >= 19 && t < 23.05;
  if (t >= 19 && t < 22.75) { pillowRibbon.position.y = 1.31; pillowRibbon.rotation.x = -Math.PI / 2; }
  silhouette.visible = t >= 55; prints.visible = t >= 60.8;
  if (silhouette.visible) { silhouette.position.y = 1.0 + Math.sin(t * 1.1) * 0.02; silhouette.rotation.y = Math.sin(t * 0.6) * 0.05; }
  snowLife.group.visible = t >= 49;
  if (t >= 49) snowLife.update(dt, snowCentre);
  doorSnow.group.visible = t >= 45.2 && t < 49.6;
  if (doorSnow.group.visible) doorSnow.update(dt, doorSnowCentre);
  gustLife.group.visible = t >= 49 && t < 60.5;
  if (gustLife.group.visible) { gustCentre.set(H.camera.position.x, 0, H.camera.position.z); gustLife.update(dt, gustCentre); }

  monsterGroup.visible = t >= 14.0;
  monsterGroup.position.y = -5.4 * (1 - smooth((t - 14.0) / 0.55)); // the pop-up monster rises with the cut
  bedGroup.visible = t < 14 || t >= 19;
  // the monster stays where it fell
  if (t >= 16.5) {
    const k = smooth((t - 16.5) / 0.85);
    monsterGroup.rotation.x = -1.35 * k;
    monsterGroup.rotation.z = 0;
    if (!monsterThud && t > 17.3) { monsterThud = true; H.recordFlap({ size: 1, up: false, pan: 0.15 }); }
  } else { monsterGroup.rotation.x = 0; monsterGroup.rotation.z = 0; }

  // the door's vertical hinge
  const doorH = leftWallGroup.userData.doorHinge;
  doorH.rotation.y = t < 45.3 ? 0 : -1.72 * smooth((t - 45.3) / 0.75);
  if (t >= 45.3 && !doorFlap) { doorFlap = true; H.recordFlap({ size: 0.7, up: false, pan: -0.5 }); }

  if (t < 5) {
    // S1 — the room opens; the two friends at the desk
    fox.root.visible = true; bunny.root.visible = true;
    {
      const turn = smooth((t - 3.6) / 0.5);
      fox.root.position.set(-4.2, 0, -7.9);
      fox.root.rotation.set(0, 0.06 + turn * 0.16, 0);
      foxPose(fox, { t, leanX: 0.16 + turn * 0.05, earL: [-0.03, 0.12], earR: [0.02, -0.1], blinkPhase: 0.2,
        arms: [[-1.45, 0.1], [-1.6 + Math.sin(t * 7.2) * 0.1, -0.12]], tail: Math.sin(t * 2) * 0.04 });
    }
    {
      bunny.root.position.set(-1.55, 0, -7.35);
      bunny.root.rotation.set(0, -0.05, 0);
      bunnyPose(bunny, { t, leanX: 0.14, earL: [0.02, 0.18], earR: [-0.03, -0.14], blinkPhase: 1.1,
        arms: [[-1.05, -0.12], [-1.05, 0.12]] });
      bunny.book.visible = false;
      bunny.paper.visible = t >= 2.4 && t < 4.7; if (bunny.paper.visible) bunny.paper.position.y = 1.02;
      if (t >= 2.4) { bunny.arms[0].rotation.x = -1.25; bunny.arms[1].rotation.x = -1.25; bunny.arms[1].rotation.z = 0.28; }
    }
  } else if (t < 10) {
    // S2 — the world map, the rolled-paper telescope, the little drawing
    fox.root.visible = bunny.root.visible = true;
    fox.root.position.set(-4.0, 0, -8.1); fox.root.rotation.set(0, 0.05, 0);
    bunny.root.position.set(-1.45, 0, -7.8); bunny.root.rotation.set(0, -0.1, 0);
    const showPaper = t >= 8.55;
    foxPose(fox, { t, leanX: 0.3, earL: [-0.02, 0.14], earR: [0.03, -0.12], blinkPhase: 0.6,
      arms: showPaper ? [[-1.55, 0.15], [-1.55, -0.15]] : [[-1.1, 0.1], [-1.35, -0.32]], tail: Math.sin(t * 1.7) * 0.04 });
    bunnyPose(bunny, { t, leanX: showPaper ? 0.05 : 0.18, leanZ: showPaper ? 0.12 : 0, earL: [0.03, 0.18], earR: [-0.02, -0.12], blinkPhase: 1.4,
      arms: showPaper ? [[-1.15, 0.2], [-1.15, -0.2]] : [[-1.5, 0.08], [-1.55, -0.1]] });
    mapClean.visible = t >= 5.0 && t < 10;
    if (mapClean.visible) {
      const openK = smooth((t - 5.0) / 0.55);
      mapClean.scale.set(Math.max(0.03, openK), 1, 1);
      mapClean.rotation.z = (1 - openK) * -0.45;
      if (!mapOpenFlap && t >= 5.02) { mapOpenFlap = true; H.recordFlap({ size: 0.5, up: true, pan: -0.15 }); }
    }
    bunny.scope.visible = t >= 5.4 && t < 8.55;
    bunny.paper.visible = t >= 8.55 && t < 10;
  } else if (t < 14) {
    // S3 — a paper plane loops; a chase over the rug
    fox.root.visible = bunny.root.visible = true;
    const flight = t >= 10.45 && t < 13.5;
    const u = clamp01((t - 10.45) / 3.05);
    const px = flight ? (1 - u) * (1 - u) * -1.6 + 2 * (1 - u) * u * 1.6 + u * u * 2.0 : 2.0;
    const pz = flight ? (1 - u) * (1 - u) * -5.5 + 2 * (1 - u) * u * -0.5 + u * u * 3.2 : 3.2;
    const fx = lerp(-0.9, 0.8, smooth((t - 10.4) / 3.2)), bx = lerp(2.7, 2.8, smooth((t - 10.4) / 3.2));
    fox.root.position.set(fx, 0, 2.35); bunny.root.position.set(bx, 0, 2.0);
    const fYaw = 0.06;
    const bYaw = -0.06;
    fox.root.rotation.set(0, fYaw, 0); bunny.root.rotation.set(0, bYaw, 0);
    const gait = flight ? Math.sin(t * 13) * 0.38 : 0;
    foxPose(fox, { t, leanX: flight ? 0.08 : 0.03, earL: [0.04, 0.2], earR: [-0.04, -0.16], blinkPhase: 0.1, arms: [[-0.55, 0.3], [-0.6, -0.3]], feet: [gait, -gait], tail: 0.2 });
    bunnyPose(bunny, { t, leanX: flight ? 0.06 : 0.03, earL: [0.05, 0.28], earR: [-0.03, -0.2], blinkPhase: 1.9, arms: [[-0.5, 0.35], [-0.5, -0.35]], feet: [-gait, gait] });
    try { planeAt(planes[0], t, 10.2, 3.5, [-1.5, 1.9, -3.2], [-2.2, 3.2, 0.4], [-2.6, 0.25, 4.4]); } catch (e) {}
  } else if (t < 19) {
    // S4 — the cardboard monster; they face it together
    fox.root.visible = bunny.root.visible = true;
    const push = smooth((t - 15.0) / 1.2), turnBack = smooth((t - 17.15) / 0.55);
    fox.root.position.set(1.1, 0, 4.0 - push * 1.0);
    bunny.root.position.set(3.5, 0, 4.15 - push * 1.0);
    fox.root.rotation.set(0, lerp(Math.PI, 0.18, turnBack), 0);
    bunny.root.rotation.set(0, lerp(Math.PI, 0.42, turnBack), 0);
    const fight = smooth((t - 14.4) / 1.2);
    fox.tail.visible = false;
    foxPose(fox, { t, leanX: 0.26 + push * 0.2 - turnBack * 0.32, leanZ: -0.04, earL: [0.1, 0.2], earR: [0.06, -0.2], blinkPhase: 0.5,
      arms: turnBack > 0.5 ? [[-0.4, 0.3], [-0.5, -0.3]] : [[-2.1 * fight, 0.35], [-1.2, -0.45]], tail: 0.35 });
    bunnyPose(bunny, { t, leanX: 0.18 - turnBack * 0.24, leanZ: 0.08, earL: [0.16, 0.32], earR: [0.16, -0.3], blinkPhase: 1.6,
      arms: turnBack > 0.5 ? [[-0.5, 0.2], [-0.5, -0.2]] : [[-1.1, 0.45], [-1.1, -0.45]] });
    fox.sword.visible = t < 17.2;
    if (turnBack > 0.55) { setHappy(fox, true); setHappy(bunny, true); }
    if (t >= 17.6) {
      fox.rig.rotation.z = -0.06; bunny.rig.rotation.z = 0.12; bunny.rig.position.x = 0.18;
      const hop = Math.abs(Math.sin((t - 17.6) * 4.6));
      fox.rig.position.y += hop * 0.07; bunny.rig.position.y += hop * 0.09;
      fox.rig.rotation.x = -0.05 * hop; bunny.rig.rotation.x = -0.04 * hop;
    }
  } else if (t < 24) {
    // S5 — morning; the empty half of the bed, the ribbon, the wrist
    fox.root.visible = true; fox.root.rotation.set(0, 0.1, 0);
    const wake = smooth((t - 20.35) / 0.55);                 // a breath, then his eyes open
    const look = smooth((t - 20.9) / 0.7);                   // he turns to the empty side
    const pat = smooth((t - 20.6) / 0.4) * (1 - smooth((t - 21.35) / 0.35)); // his paw searches the quilt
    const slide = smooth((t - 21.75) / 0.85);                // he moves along the bed to the ribbon
    const tie = smooth((t - 23.05) / 0.3);                   // the ribbon goes onto his wrist
    const grief = smooth((t - 23.45) / 0.45);                // the ears come down; he holds the wrist
    fox.root.position.set(lerp(6.95, 9.05, slide), 1.26, lerp(-0.9, -1.55, slide));
    const turnY = look * 0.6 * (1 - smooth((t - 23.0) / 0.35)) + 0.12 * smooth((t - 23.0) / 0.35);
    const arms = t < 20.55 ? [[-0.2, 0.05], [-0.2, -0.05]]
      : t < 21.4 ? [[-0.35, 0.1], [-1.3, 0.9]]
      : t < 22.6 ? [[-0.3, 0.1], [-0.7, 0.25]]
      : t < 23.05 ? [[-0.9, 0.7], [-1.0, 0.7]]
      : [[-0.35, 0.05], [-1.25, 0.5]];
    foxPose(fox, { t, leanX: -0.06 + wake * 0.05 - grief * 0.1, leanZ: -0.09 * pat - 0.04 * slide,
      earL: [0.02, 0.12 + look * 0.22 - grief * 0.35], earR: [0.02, -0.1 - look * 0.2 + grief * 0.3],
      blinkPhase: 0.4, arms, tail: -0.3 - look * 0.25 - grief * 0.2, closed: t < 20.35 });
    fox.rig.rotation.y = turnY;
    if (pat > 0.01) { fox.arms[1].rotation.x = -1.25; fox.arms[1].rotation.z = 0.95 * pat; }
    if (t >= 22.6 && t < 23.05) {
      const k = smooth((t - 22.6) / 0.45);
      pillowRibbon.position.y = 1.31 + k * 0.42;
      pillowRibbon.rotation.x = -Math.PI / 2 + k * 1.25;
      fox.arms[0].rotation.x = -1.4; fox.arms[0].rotation.z = -0.3;
      fox.arms[1].rotation.x = -1.6; fox.arms[1].rotation.z = 0.35;
    }
    if (t >= 23.05) {
      fox.arms[0].rotation.x = -0.35; fox.arms[0].rotation.z = 0.05;
      fox.arms[1].rotation.x = -1.25; fox.arms[1].rotation.z = 0.5;
      setEyes(fox, grief > 0.6 ? false : closedAt(t, 3.3, 0.4));
    }
  } else if (t < 30) {
    // S6 — the search: under the bed, the shelf, the door
    if (t < 25.7) {
      fox.root.visible = true; fox.root.position.set(3.4, 0, 1.9); fox.root.rotation.set(0, Math.PI - 0.15, 0);
      foxPose(fox, { t, leanX: 0.12, earL: [0.2, 0.22], earR: [0.2, -0.22], blinkPhase: 0.8, arms: [[-0.9, 0.2], [-0.9, -0.2]], tail: -0.4 });
    } else if (t < 27.7) {
      fox.root.visible = true; fox.root.position.set(8.6, 0, -11.2); fox.root.rotation.set(0, Math.PI - 0.1, 0);
      foxPose(fox, { t, leanX: 0.2, earL: [0.16, 0.2], earR: [0.16, -0.2], blinkPhase: 1.3, arms: [[-2.0, 0.3], [-2.0, -0.3]], tail: -0.25 });
    } else {
      fox.root.visible = true; fox.root.position.set(-15.2, 0, -7.1);
      const w = smooth((t - 29.15) / 0.45);   // at the closed door he holds up the wrist with her ribbon
      fox.root.rotation.set(0, -Math.PI / 2 + w * 0.55, 0);
      foxPose(fox, { t, leanX: 0.2 - w * 0.06, earL: [0.1, 0.5 - w * 0.2], earR: [0.1, -0.5 + w * 0.2], blinkPhase: 0.2,
        arms: w < 0.04 ? [[-1.15, 0.25], [-1.15, -0.25]] : [[-1.4, 0.3], [-1.95, 0.5 + w * 0.15]], tail: -0.45 });
      if (w > 0.02) fox.rig.rotation.x = -0.06 * w;
    }
    mapClean.visible = false;
  } else if (t < 35) {
    // S7 — the map with red threads
    fox.root.visible = true; fox.root.position.set(-4.1, 0, -8.3); fox.root.rotation.set(0, 0.05, 0);
    const lift = smooth((t - 34.3) / 0.7);
    foxPose(fox, { t, leanX: 0.4 - lift * 0.28, earL: [0.05, 0.2 + lift * 0.1], earR: [0.05, -0.18 - lift * 0.08], blinkPhase: 0.9,
      arms: [[-1.75, 0.15], [-1.75, -0.15]], tail: -0.3 });
    mapPinned.visible = true;
    const flipK = smooth((t - 30.0) / 0.45);
    mapPinned.scale.set(Math.max(0.03, flipK), 1, 1);
    mapPinned.rotation.z = (1 - flipK) * 0.35;
    if (!mapFlipFlap && t >= 30.02) { mapFlipFlap = true; H.recordFlap({ size: 0.5, up: true, pan: 0.1 }); }
  } else if (t < 39) {
    // S8 — letters folded into planes, thrown at the closed window
    fox.root.visible = true; fox.root.position.set(-3.2, 2.47, -12.15); fox.root.rotation.set(0, Math.PI - 0.06, 0);
    const throwK = (t % 1.0) < 0.28 ? smooth(((t - 35.25) % 1.0) / 0.28) : 0;
    foxPose(fox, { t, leanX: 0.15 + throwK * 0.15, earL: [0.15, 0.24], earR: [0.15, -0.24], blinkPhase: 0.3,
      arms: [[-1.2, 0.2], [-0.5 - throwK * 1.6, -0.3]], tail: -0.35 });
    try { planeAt(planes[0], t, 35.35, 2.0, [-2.0, 5.9, -12.15], [-1.7, 7.7, -13.7], [-1.2, 0.28, -8.6]); } catch (e) {}
    try { planeAt(planes[1], t, 36.35, 2.0, [-5.3, 5.9, -12.15], [-5.8, 7.6, -13.8], [-6.0, 0.28, -9.2]); } catch (e) {}
    try { planeAt(planes[2], t, 37.35, 2.0, [-2.0, 5.9, -12.15], [-1.3, 7.5, -13.8], [-0.9, 0.28, -10.4]); } catch (e) {}
    if (t >= 38.2) { fox.rig.rotation.x = 0.32; fox.rig.position.y = -0.04; }
  } else if (t < 43) {
    // S9 — the old drawing between the pages of a book on the floor
    fox.root.visible = true; fox.root.position.set(8.55, 0, -10.8); fox.root.rotation.set(0, 0.12, 0);
    bookGroup.visible = true; oldDrawing.visible = true;
    const reach = smooth((t - 39.3) / 0.7);      // he kneels to the book
    const lift = smooth((t - 40.7) / 1.0);       // the page comes up in his paws
    const hug = smooth((t - 41.9) / 0.7);        // and he holds it to his chest
    foxPose(fox, { t, leanX: 0.46 - reach * 0.06 - lift * 0.26 - hug * 0.08, leanZ: 0.02,
      earL: [0.02, 0.16 - lift * 0.12 - hug * 0.1], earR: [0.02, -0.14 + lift * 0.1 + hug * 0.08], blinkPhase: 0.7,
      arms: lift < 0.15 ? [[-1.55, 0.3], [-1.55, -0.34]] : [[-1.25, 0.45], [-1.25, -0.45]], tail: -0.2 });
    oldDrawing.position.set(0.1 - lift * 0.02, 0.07 + lift * 0.72 + hug * 0.02, 0.0 - lift * 0.3 + hug * 0.05);
    oldDrawing.rotation.set(-Math.PI / 2 + lift * 1.38 + hug * 0.1, 0, 0.05 - lift * 0.02);
    if (hug > 0.35) { setEyes(fox, true); fox.rig.rotation.x = 0.1; fox.arms[0].rotation.x = -1.25; fox.arms[0].rotation.z = 0.5; fox.arms[1].rotation.x = -1.25; fox.arms[1].rotation.z = -0.5; }
  } else if (t < 44.4) {
    // S10a — frost on the pane; time passes
    fox.root.visible = false; bunny.root.visible = false;
  } else if (t < 49) {
    // S10b — scarf, wrist ribbon, the door into the snow
    if (t < 47.7) {
      fox.root.visible = true;
      const step = smooth((t - 46.2) / 1.9);
      fox.root.position.set(-12.3 - step * 3.7, 0, -7.1); fox.root.rotation.set(0, -Math.PI / 2, 0);
      const tie = smooth((t - 44.6) / 0.7);
      const windK = smooth((t - 45.3) / 0.8);   // the blizzard hits him as the door opens
      foxPose(fox, { t, leanX: 0.1 + step * 0.08 + windK * 0.16, leanZ: Math.sin(t * 7.7) * 0.02 * windK,
        earL: [0.05 + windK * 0.25, 0.12], earR: [0.05 + windK * 0.25, -0.12], blinkPhase: 0.6,
        arms: tie < 0.9 ? [[-1.8, 0.35], [-1.8, -0.35]] : [[-0.4, 0.15], [-0.7, -0.15]], tail: 0.1 + windK * 0.2 });
      fox.scarf.visible = true; fox.scarf.rotation.z = Math.sin(t * 8.4) * 0.06 * windK;
    }
  } else if (t < 55) {
    // S11 — into the snow, the long walk
    snowFox.root.visible = true;
    const walkT = Math.min(t, 52.3), fall = t >= 52.3 && t < 53.3;
    const dist = (walkT - 49) * 3.0;
    snowWalked = Math.max(0, dist);
    const fallK = t >= 52.3 && t < 53.3 ? Math.sin(clamp01((t - 52.3) / 1.0) * Math.PI) : 0;
    const x = 108 + (walkT - 49) * 0.9;
    const z = 8 - dist * 0.98;
    snowFox.root.position.set(x, 0.03 + fallK * 0.05, z);
    snowFox.root.rotation.set(fallK * 1.15, Math.PI, 0);
    const gait = Math.sin(snowWalked * 3.6 * Math.PI) * 0.5;
    const gust = 0.5 + 0.5 * Math.sin(t * 0.9) * Math.sin(t * 2.3 + 0.7);
    const lean = 0.24 + fallK * 0.3 + gust * 0.05;
    snowFox.scarf.visible = true; snowFox.wrist.visible = true;
    foxPose(snowFox, { t, leanX: lean, leanZ: Math.sin(t * 1.7) * 0.03, earL: [0.42, 0.18], earR: [0.42, -0.18], blinkPhase: 0.2,
      arms: [[0.45, 0.1], [-0.45, -0.1]], feet: [gait, -gait], tail: 0.32 });
    snowFox.tail.rotation.x = -0.5;
    snowFox.scarf.rotation.z = Math.sin(t * 7.3) * 0.05 + Math.sin(t * 12.1) * 0.02;
    const n = Math.floor(snowWalked / 1.05);
    if (n !== lastSnowStep && t < 52.3) { lastSnowStep = n; H.recordStep({ surface: 'path', foot: n & 1, pan: 0.1 }); }
    if (!planeLand && t > 53.4) planeLand = true;
  } else if (t < 58.5) {
    // S12 — a blue shape on the ridge
    snowFox.root.visible = true;
    const x = 113.8, z = -10.4;
    snowFox.root.position.set(x + (t > 57.4 ? 0.1 : 0), 0.02, z - Math.max(0, t - 57.4) * 0.6);
    snowFox.root.rotation.set(0, Math.PI - 0.06, 0);
    snowFox.scarf.visible = true; snowFox.wrist.visible = true;
    const see = smooth((t - 55.4) / 0.8);
    foxPose(snowFox, { t, leanX: 0.02 + see * 0.06, earL: [0.06 * see, 0.04], earR: [0.06 * see, -0.04], blinkPhase: 0.4, arms: [[-0.2, 0.08], [-0.2, -0.08]], tail: 0.15 });
    for (const e of snowFox.ears) e.pivot.rotation.x = 0.06 * see;
    snowFox.rig.rotation.y = 0.08 + see * 0.05;
    snowFox.scarf.rotation.z = Math.sin(t * 4.1) * 0.02;
  } else if (t < 60) {
    // S13 — over the shoulder, one step, white
    snowFox.root.visible = t < 59.95;
    const run = smooth((t - 58.8) / 1.0);
    snowFox.root.position.set(113.9 + run * 0.3, 0.02, -10.4 - run * 2.4);
    snowFox.root.rotation.set(0, Math.PI, 0);
    snowFox.scarf.visible = true; snowFox.wrist.visible = true;
    const gait = Math.sin((t - 58.8) * 9) * 0.5;
    foxPose(snowFox, { t, leanX: 0.3, earL: [0.35, 0.08], earR: [0.35, -0.08], blinkPhase: 0.8, arms: [[0.7, 0.15], [-0.7, -0.15]], feet: [gait, -gait], tail: 0.4 });
    snowFox.tail.rotation.x = -0.55;
    snowFox.scarf.rotation.z = Math.sin(t * 10.5) * 0.05;
    if (t >= 60) { snowFox.root.visible = false; silhouette.visible = false; }
  } else {
    // S14 — white, then the two trails
    fox.root.visible = false; bunny.root.visible = false; snowFox.root.visible = false; fox.tail.visible = true; silhouette.visible = false;
    prints.visible = true; snowLife.group.visible = true;
  }

  if (t >= 43) frostCard.visible = true;
  whiteOut.visible = t >= 60 && t < 60.8;
  if (t >= 60.8) { prints.visible = true; }
});

// the light and the score's cue points (film time)
H.cue(16.0, () => H.mixMood('room', 'night', 0.95));
H.cue(22.5, () => H.mixMood('night', 'morning', 1));
H.cue(54.5, () => H.mixMood('morning', 'snow', 0.55));
H.cue(63.0, () => H.mixMood('snow', 'snow', 1));
H.cue(77.5, () => H.mixMood('snow', 'dawn', 0.35));
H.cue(80.0, () => H.mixMood('snow', 'dawn', 0.8));

// ---- the score: a friendship motif (C5–A4–F4) that breaks at the disappearance and comes home at the end ----
// [t, midi, vel, kind?, pan?] in film time
const NOTE_TABLE = [
  // the two friends at the desk — F major, the motif said whole, slowly
  [0.10, 41, .12], [0.10, 48, .07], [0.10, 53, .06], [0.10, 57, .05], [0.10, 60, .04],
  [1.10, 72, .16], [1.90, 69, .14], [2.70, 65, .13],
  [3.60, 69, .12], [4.20, 72, .13], [5.00, 69, .11],
  [4.20, 46, .07], [4.20, 58, .05], [4.20, 62, .04],
  // the map of the journey they planned
  [6.60, 53, .07], [6.60, 57, .06], [6.60, 60, .05], [6.60, 65, .04],
  [7.00, 72, .15], [7.80, 69, .13], [8.60, 65, .12],
  [9.40, 67, .10], [10.20, 69, .11], [11.30, 72, .10], [11.70, 74, .09],
  [10.40, 41, .07], [11.20, 48, .05],
  // the paper plane / the chase — playful
  [12.20, 72, .14], [12.45, 76, .14], [12.70, 79, .13], [12.95, 81, .12],
  [13.25, 79, .11], [13.80, 76, .11], [14.30, 74, .10], [14.80, 72, .10],
  [12.30, 41, .08], [13.10, 48, .06], [13.90, 43, .06], [14.70, 50, .05],
  // the monster at night — D minor, a minor second in the bass
  [16.00, 38, .17], [16.00, 45, .09], [16.00, 50, .08], [16.00, 53, .06],
  [16.90, 40, .08],
  [17.20, 41, .10], [17.20, 53, .06], [17.20, 56, .05],
  [18.20, 43, .10], [18.20, 50, .06], [18.20, 55, .05],
  [19.30, 39, .12],
  [20.00, 38, .28],
  // it falls; they laugh — the motif whole again, the last time
  [20.80, 41, .08], [20.80, 45, .06], [20.80, 48, .05], [20.80, 52, .04],
  [21.10, 72, .17], [21.45, 69, .16], [21.80, 65, .15],
  [22.10, 72, .13], [22.35, 69, .12],
  // morning: the motif loses its middle note, then falls into minor
  [22.60, 41, .08],
  [23.40, 72, .07],
  [25.30, 45, .08], [25.30, 52, .06],
  [26.20, 76, .09],
  [27.90, 81, .04],
  [28.40, 46, .06], [28.40, 50, .05], [28.40, 53, .04],
  [29.30, 72, .08], [29.70, 68, .08], [30.10, 65, .08],
  [30.20, 45, .06],
  // the search — a heartbeat of one repeated note
  [31.60, 50, .06],
  [31.90, 65, .05], [32.30, 65, .05], [32.70, 65, .04], [33.10, 65, .04],
  [33.70, 50, .07], [34.30, 53, .05], [34.90, 57, .04],
  [36.20, 45, .07], [36.90, 52, .05],
  [38.30, 72, .07],
  // the marked map — the journey they never took
  [39.10, 41, .08], [39.10, 48, .06], [39.10, 53, .05],
  [39.50, 69, .11], [40.30, 72, .12], [41.10, 74, .11], [41.90, 72, .10],
  [42.70, 69, .09], [43.40, 65, .09],
  [42.00, 58, .05], [42.00, 62, .04],
  [43.90, 46, .06], [43.90, 58, .04],
  // the letters — three tries that fall back unanswered
  [44.60, 53, .06], [44.60, 57, .05], [44.60, 60, .04],
  [44.90, 72, .13], [46.00, 74, .13], [47.10, 76, .13],
  [45.60, 72, .07], [46.80, 69, .07], [48.00, 65, .06],
  [48.40, 38, .12],
  // the old drawing — the warmest music, with the bunny's bell
  [49.10, 46, .06], [49.10, 53, .05], [49.10, 58, .04],
  [50.20, 72, .14], [50.90, 69, .13], [51.60, 65, .12],
  [52.60, 53, .06], [52.60, 57, .05], [52.60, 60, .04],
  [53.20, 77, .08], [53.80, 74, .07], [54.20, 72, .06],
  // frost — three icy harp notes
  [54.80, 77, .05, 'harp'], [55.60, 72, .045, 'harp'], [56.20, 69, .04, 'harp'],
  // the scarf, the door — the storm enters on a low D
  [56.90, 41, .08], [57.50, 48, .06],
  [58.10, 38, .12],
  [58.60, 50, .06], [59.30, 53, .06], [60.00, 57, .06], [60.70, 60, .05],
  [61.20, 72, .09], [62.00, 69, .08], [62.60, 65, .07],
  // the long walk — low, brave, sparse under the wind
  [63.30, 41, .08], [66.20, 38, .08], [69.00, 46, .07], [71.00, 48, .06],
  [64.20, 53, .07], [66.20, 57, .06], [68.00, 60, .05],
  [68.00, 38, .18],
  [70.40, 65, .05],
  // the blue shape — almost silence; one faint bell
  [72.60, 81, .035],
  [73.40, 72, .06], [74.40, 69, .05],
  [76.00, 77, .04],
  // the run — the motif driven hard
  [77.60, 72, .12], [77.90, 69, .11], [78.20, 65, .11],
  [78.50, 72, .12], [78.80, 69, .11], [79.10, 65, .10],
  [77.60, 41, .09],
  [80.20, 77, .07],
  // white, then the two trails — the motif comes home
  [81.50, 41, .09], [81.50, 48, .06], [81.50, 53, .05], [81.50, 57, .04], [81.50, 60, .04],
  [82.00, 72, .14], [82.80, 69, .13], [83.20, 65, .12],
  [83.40, 41, .08],
];
const SCORE = {
  bpm: 72, seed: 23, gain: 0.5, dry: 0.86, wet: 0.3, fadeIn: 0.15, fadeOut: 1.2,
  notes: NOTE_TABLE.map(([t, midi, vel, kind = 'piano', pan = 0]) => ({ t, midi, vel, kind, pan })),
  flourishes: [
    { t: 6.70, notes: [60, 65, 69, 72], step: 0.06, vel: 0.07, pan: -0.1 },
    { t: 11.40, notes: [65, 69, 72, 77], step: 0.055, vel: 0.06, pan: 0.15 },
    { t: 21.00, notes: [65, 69, 72, 77], step: 0.05, vel: 0.075, pan: 0.1 },
    { t: 42.00, notes: [65, 69, 72, 77], step: 0.055, vel: 0.06, pan: -0.1 },
    { t: 44.90, notes: [72, 76, 79], step: 0.05, vel: 0.07, pan: 0.15 },
    { t: 46.00, notes: [74, 77, 81], step: 0.05, vel: 0.07, pan: 0.1 },
    { t: 47.10, notes: [76, 79, 84], step: 0.05, vel: 0.07, pan: 0.05 },
    { t: 82.60, notes: [65, 69, 72, 77], step: 0.07, vel: 0.07, pan: 0 },
  ],
  bells: [
    { t: 6.70, midi: 84, vel: 0.05, pan: 0.2, dur: 2.4 },
    { t: 10.60, midi: 81, vel: 0.045, pan: 0.15, dur: 2.6 },
    { t: 21.90, midi: 84, vel: 0.05, pan: 0, dur: 2.2 },
    { t: 25.60, midi: 79, vel: 0.04, pan: -0.1, dur: 2.8 },
    { t: 30.60, midi: 81, vel: 0.035, pan: 0.2, dur: 2.6 },
    { t: 37.80, midi: 81, vel: 0.03, pan: 0.1, dur: 2.8 },
    { t: 52.20, midi: 81, vel: 0.035, pan: 0.05, dur: 3.0 },
    { t: 72.60, midi: 81, vel: 0.03, pan: 0, dur: 3.2 },
    { t: 83.60, midi: 81, vel: 0.04, pan: 0, dur: 3.4 },
  ],
};
H.setMusicRenderer((dur, sampleRate, from) => renderScoreOffline(SCORE, dur, { sampleRate, from }));


// ---- debug: ray probes and cross-object box checks (only for reviewing the film) ----------------------
window.__filmDebug = {
  H, fox, bunny, snowFox, bedGroup, deskGroup, shelfGroup, monsterGroup, leftWallGroup, stoolGroup, backWall,
  probe(nx, ny) {
    const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(nx, ny), H.camera);
    return rc.intersectObjects(H.scene.children, true).slice(0, 8).map((h) => ({ name: h.object.name || h.object.type, dist: +h.distance.toFixed(2), parent: h.object.parent && h.object.parent.name }));
  },
  checkNow() {
    H.scene.updateMatrixWorld(true);
    const chars = { fox: fox.root, bunny: bunny.root, snowFox: snowFox.root };
    const props = { bed: bedGroup, desk: deskGroup, shelf: shelfGroup, monster: monsterGroup, stool: stoolGroup, leftWall: leftWallGroup, backWall: backWall.group, silhouette, plane0: planes[0], plane1: planes[1], plane2: planes[2] };
    const boxes = (root) => {
      const out = []; root.traverse((o) => {
        if (!o.isMesh) return;
        let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false;
        if (!vis) return;
        const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return;
        b.min.addScalar(0.02); b.max.addScalar(-0.02); // shrink: touching is not clipping
        out.push({ name: o.name || o.type, box: b });
      });
      return out;
    };
    const cb = {}, pb = {};
    for (const k in chars) cb[k] = boxes(chars[k]);
    for (const k in props) pb[k] = boxes(props[k]);
    const hits = [];
    for (const akey in cb) for (const bkey in cb) if (akey < bkey) for (const a of cb[akey]) for (const b of cb[bkey]) {
      const i = a.box.clone().intersect(b.box); if (i.isEmpty()) continue; const size = i.getSize(new THREE.Vector3()); const vol = size.x * size.y * size.z;
      if (vol > 0.0008) hits.push({ char: akey, card: a.name, prop: bkey, part: b.name, vol: +vol.toFixed(3), center: i.getCenter(new THREE.Vector3()).toArray().map((v) => +v.toFixed(1)) });
    }
    for (const ck in cb) for (const pk in pb) for (const a of cb[ck]) for (const b of pb[pk]) {
      const i = a.box.clone().intersect(b.box); if (i.isEmpty()) continue;
      const size = i.getSize(new THREE.Vector3()); const vol = size.x * size.y * size.z;
      if (vol > 0.0008) hits.push({ char: ck, card: a.name, prop: pk, part: b.name, vol: +vol.toFixed(3), center: i.getCenter(new THREE.Vector3()).toArray().map((v) => +v.toFixed(1)) });
    }
    return hits;
  },
  checkAt(t) { window.__papercraft.restart(); window.__papercraft.step(t, 30); return this.checkNow(); },
  sweep(step = 0.5) {
    window.__papercraft.restart();
    const out = [];
    for (let t = step; t <= 85.01; t += step) {
      window.__papercraft.step(step, 30);
      const hits = this.checkNow();
      if (hits.length) out.push({ t: +t.toFixed(2), hits });
    }
    return out;
  }
};

H.cue(0.0, () => H.hinges.forEach(h => h.reset(1)));
H.start();
