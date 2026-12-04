// Procedural 3D models for the Edge-AI Smart Irrigation presentation.
// Everything is built from code: no downloaded models, no logos.
// Units: 1 unit ≈ 1 cm for electronics; the field island uses its own scale.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// ---------- palette ----------
export const PAL = {
  bgInner: "#16304a", bgOuter: "#050b13",
  green: 0x34d399, water: 0x38bdf8, amber: 0xf59e0b, red: 0xef4444, navy: 0x0f253e,
};

// ---------- seeded rng ----------
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---------- materials ----------
const std = (color, roughness = 0.5, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, extra));
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
export const MAT = {
  silver: () => std(0xd5d9de, 0.28, 1),
  steel: () => std(0xb8bec6, 0.35, 1),
  gold: () => std(0xd8ad55, 0.3, 1),
  brass: () => std(0xc39545, 0.32, 0.95),
  copper: () => std(0xc77a48, 0.35, 1),
  blackPlastic: () => std(0x141618, 0.55),
  darkPlastic: () => std(0x24282d, 0.5),
  whitePlastic: () => std(0xeef1f4, 0.45),
  greyPlastic: () => std(0x9aa3ad, 0.5),
  bluePlastic: () => std(0x2a62c9, 0.4),
  chip: () => std(0x1a1c1f, 0.42),
  glass: (tint = 0xffffff, op = 1) => phys({ color: tint, metalness: 0, roughness: 0.06, transmission: 0.92, thickness: 0.6, ior: 1.45, transparent: true, opacity: op, clearcoat: 1, clearcoatRoughness: 0.05 }),
  frosted: (tint = 0xdfe9f5) => phys({ color: tint, metalness: 0, roughness: 0.35, transmission: 0.85, thickness: 1.2, ior: 1.4, transparent: true, clearcoat: 1, clearcoatRoughness: 0.2 }),
  emissive: (c, i = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: i }),
  pvc: () => std(0xe9edf1, 0.35),
  pipeBlue: () => std(0x2f7fd6, 0.35, 0.05),
};

// ---------- canvas textures ----------
export function canvasTex(w, h, draw, { srgb = true, repeat = null } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export function gradientBg(inner = PAL.bgInner, outer = PAL.bgOuter, cx = 0.62, cy = 0.42) {
  return canvasTex(1920, 1080, (g, w, h) => {
    const r = g.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, w * 0.85);
    r.addColorStop(0, inner); r.addColorStop(1, outer);
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}
// PCB: solder mask colour with copper traces, pads and silkscreen
function pcbTex(base, trace, seed = 3, silk = "#e9e9e9", label = "") {
  return canvasTex(1024, 1024, (g, w, h) => {
    const R = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = trace; g.lineWidth = 5; g.lineCap = "round"; g.globalAlpha = 0.55;
    for (let i = 0; i < 70; i++) {
      let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) {
        if (R() < 0.5) x += (R() - 0.5) * 360; else y += (R() - 0.5) * 360;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 0.9; g.fillStyle = "#c9a45a";
    for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(R() * w, R() * h, 4 + R() * 4, 0, 7); g.fill(); }
    if (label) { g.globalAlpha = 0.85; g.fillStyle = silk; g.font = "bold 54px Helvetica, Arial"; g.fillText(label, 60, h - 70); }
  });
}
function chipTex(label, sub = "") {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#1b1d20"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#9aa0a6"; g.font = "bold 64px Helvetica, Arial"; g.fillText(label, 40, 120);
    g.font = "40px Helvetica, Arial"; g.fillText(sub, 40, 180);
    g.beginPath(); g.arc(70, h - 70, 18, 0, 7); g.fillStyle = "#2c2f33"; g.fill();
  });
}

// ---------- geometry helpers ----------
const rbox = (w, h, d, r = 0.05, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
function mesh(geo, mat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true, receive = true, name = "" } = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = cast; m.receiveShadow = receive; if (name) m.name = name; return m;
}
function instanced(geo, mat, positions, { cast = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, positions.length);
  const m4 = new THREE.Matrix4();
  positions.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); });
  im.castShadow = cast; im.receiveShadow = true; return im;
}
// pin header: rows x cols of gold pins in a black plastic strip
function header(cols, rows = 1, pitch = 0.254, up = true) {
  const g = new THREE.Group();
  const strip = mesh(rbox(cols * pitch, 0.25, rows * pitch, 0.02, 2), MAT.blackPlastic(), { y: 0.125 });
  g.add(strip);
  const pins = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
    pins.push([(c - (cols - 1) / 2) * pitch, up ? 0.45 : -0.3, (r - (rows - 1) / 2) * pitch]);
  g.add(instanced(new THREE.BoxGeometry(0.064, 0.6, 0.064), MAT.gold(), pins, { cast: false }));
  return g;
}
function board(w, d, color, trace, seed, label = "", t = 0.16) {
  const tex = pcbTex(color, trace, seed, "#e8e8e8", label);
  const mats = [std(color, 0.6), std(color, 0.6), std(0xffffff, 0.45, 0, { map: tex }), std(color, 0.6), std(color, 0.6), std(color, 0.6)];
  return mesh(new THREE.BoxGeometry(w, t, d), mats, { y: t / 2 });
}
function smd(g, R, w, d, n, area, y = 0.16) {
  const ps = [];
  for (let i = 0; i < n; i++) ps.push([(R() - 0.5) * area[0], y + 0.03, (R() - 0.5) * area[1]]);
  g.add(instanced(new THREE.BoxGeometry(w, 0.06, d), MAT.darkPlastic(), ps, { cast: false }));
}

// ================= ELECTRONICS =================
export function esp32() {
  const g = new THREE.Group(); g.name = "ESP32";
  const R = rng(11);
  g.add(board(5.4, 2.8, "#15171a", "#3a3f46", 5, "ESP32 DEVKIT"));
  // module + RF shield
  g.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 2.5), std(0x1c1f23, 0.5), { x: 1.55, y: 0.21 }));
  const shield = mesh(rbox(1.6, 0.32, 1.75, 0.03), MAT.silver(), { x: 1.3, y: 0.42 });
  g.add(shield);
  g.add(mesh(new THREE.PlaneGeometry(1.4, 0.7), std(0xffffff, 0.4, 0.6, { map: chipTex("ESP32-WROOM", "Wi-Fi · BT") }), { x: 1.3, y: 0.585, rx: -Math.PI / 2, cast: false }));
  // PCB antenna meander
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.02, 2.2), std(0xc9a45a, 0.4, 1), { x: 2.35, y: 0.27 }));
  // usb + buttons + regulator
  g.add(mesh(rbox(0.75, 0.32, 0.6, 0.04), MAT.silver(), { x: -2.45, y: 0.32 }));
  g.add(mesh(rbox(0.4, 0.25, 0.3, 0.03), MAT.darkPlastic(), { x: -1.8, y: 0.28, z: 0.9 }));
  g.add(mesh(rbox(0.4, 0.25, 0.3, 0.03), MAT.darkPlastic(), { x: -1.8, y: 0.28, z: -0.9 }));
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.2, 0.45), MAT.chip(), { x: -0.9, y: 0.26 }));
  g.add(mesh(new THREE.BoxGeometry(0.45, 0.12, 0.45), MAT.chip(), { x: -0.1, y: 0.22, z: 0.4 }));
  g.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.08), MAT.emissive(0xff3b30, 3), { x: -1.2, y: 0.2, z: -0.6, cast: false }));
  smd(g, R, 0.16, 0.08, 18, [2.4, 2.0]);
  // headers on both long edges, pins downward
  const h1 = header(19, 1, 0.254, false); h1.position.set(-0.2, 0, 1.25); g.add(h1);
  const h2 = header(19, 1, 0.254, false); h2.position.set(-0.2, 0, -1.25); g.add(h2);
  return g;
}

export function raspberryPi() {
  const g = new THREE.Group(); g.name = "Raspberry Pi 4";
  const R = rng(21);
  g.add(board(8.5, 5.6, "#1f7a43", "#38a861", 9, "QUAD-CORE SBC"));
  // SoC with metal lid, RAM, USB controller
  g.add(mesh(rbox(1.5, 0.2, 1.5, 0.04), MAT.silver(), { x: -1.4, y: 0.26, z: 0.1 }));
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.12, 1.0), MAT.chip(), { x: 0.6, y: 0.22, z: 0.2 }));
  g.add(mesh(new THREE.PlaneGeometry(1.3, 0.8), std(0xffffff, 0.45, 0, { map: chipTex("LPDDR4", "4 GB") }), { x: 0.6, y: 0.285, z: 0.2, rx: -Math.PI / 2, cast: false }));
  g.add(mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), MAT.chip(), { x: 1.9, y: 0.21, z: -1.2 }));
  // ethernet + 2 stacked usb on the right edge
  g.add(mesh(rbox(2.1, 1.35, 1.6, 0.04), MAT.silver(), { x: 3.55, y: 0.83, z: -1.75 }));
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.85, 1.1), MAT.blackPlastic(), { x: 4.62, y: 0.85, z: -1.75, cast: false }));
  [0.05, 1.85].forEach((z) => {
    g.add(mesh(rbox(1.75, 1.55, 1.35, 0.04), MAT.silver(), { x: 3.75, y: 0.93, z }));
    g.add(mesh(new THREE.BoxGeometry(0.05, 0.4, 1.05), MAT.bluePlastic(), { x: 4.64, y: 0.6, z, cast: false }));
    g.add(mesh(new THREE.BoxGeometry(0.05, 0.4, 1.05), MAT.blackPlastic(), { x: 4.64, y: 1.25, z, cast: false }));
  });
  // GPIO 2x20
  const gp = header(20, 2); gp.position.set(-0.5, 0.16, -2.45); g.add(gp);
  // micro HDMI, usb-c, audio along front edge
  [[-3.3, 0.55], [-2.2, 0.45], [-1.4, 0.45], [0.2, 0.55]].forEach(([x, w]) => g.add(mesh(rbox(w, 0.3, 0.75, 0.03), MAT.silver(), { x, y: 0.31, z: 2.45 })));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 24), MAT.blackPlastic(), { x: 1.3, y: 0.45, z: 2.4, rx: Math.PI / 2 }));
  // wifi shield can
  g.add(mesh(rbox(1.0, 0.12, 0.8, 0.02), MAT.silver(), { x: -3.4, y: 0.22, z: -1.1 }));
  smd(g, R, 0.18, 0.09, 40, [7, 4.6]);
  // mounting holes (gold rings)
  [[-3.85, -2.4], [-3.85, 2.4], [2.0, -2.4], [2.0, 2.4]].forEach(([x, z]) => g.add(mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 24), MAT.gold(), { x, y: 0.165, z, rx: Math.PI / 2, cast: false })));
  return g;
}

export function loraModule({ antenna = true } = {}) {
  const g = new THREE.Group(); g.name = "LoRa SX1278";
  g.add(board(2.6, 2.6, "#1d4fa8", "#4a7fd8", 31, "LoRa 433"));
  g.add(mesh(rbox(1.5, 0.25, 1.5, 0.03), MAT.silver(), { x: -0.3, y: 0.3 }));
  const h = header(8, 1, 0.254, false); h.position.set(-0.3, 0, -1.1); g.add(h);
  // SMA connector + antenna
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 6), MAT.gold(), { x: 1.0, y: 0.5, z: 0.7 }));
  if (antenna) {
    g.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 20), MAT.blackPlastic(), { x: 1.0, y: 1.1, z: 0.7 }));
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.22, 4.6, 20), MAT.blackPlastic(), { x: 1.0, y: 3.6, z: 0.7, name: "antenna" }));
    g.add(mesh(new THREE.SphereGeometry(0.17, 16, 12), MAT.blackPlastic(), { x: 1.0, y: 5.9, z: 0.7 }));
  }
  return g;
}

export function relayBoard() {
  const g = new THREE.Group(); g.name = "Relay module";
  g.add(board(5.6, 3.2, "#1d4fa8", "#4a7fd8", 41, "4-CH RELAY"));
  for (let i = 0; i < 4; i++) {
    const x = -2.05 + i * 1.37;
    g.add(mesh(rbox(1.15, 1.3, 1.7, 0.05), std(0x1f5fd0, 0.35), { x, y: 0.81, z: 0.2 }));
    g.add(mesh(new THREE.PlaneGeometry(0.9, 1.2), std(0xffffff, 0.5, 0, { map: chipTex("SRD-05V", "10A 250V") }), { x, y: 1.465, z: 0.2, rx: -Math.PI / 2, cast: false }));
    g.add(mesh(rbox(1.15, 0.8, 0.75, 0.03), std(0x2e8b57, 0.5), { x, y: 0.56, z: 1.3 }));
    [-0.35, 0, 0.35].forEach((dx) => g.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), MAT.silver(), { x: x + dx, y: 0.98, z: 1.3, cast: false })));
    g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), MAT.emissive(0xff3b30, 3), { x, y: 0.22, z: -1.2, cast: false }));
  }
  const h = header(6, 1, 0.254); h.position.set(0, 0.16, -1.35); g.add(h);
  return g;
}

export function soilProbe() {
  const g = new THREE.Group(); g.name = "Capacitive soil sensor";
  const shape = new THREE.Shape();
  shape.moveTo(-1.1, 0); shape.lineTo(1.1, 0); shape.lineTo(1.1, -7.2); shape.lineTo(0, -8.4); shape.lineTo(-1.1, -7.2); shape.lineTo(-1.1, 0);
  const tex = canvasTex(512, 1024, (c, w, h) => {
    c.fillStyle = "#111315"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#c9a45a"; c.globalAlpha = 0.35; c.lineWidth = 26; c.strokeRect(70, 260, w - 140, h - 360);
    c.globalAlpha = 0.9; c.fillStyle = "#e8e8e8"; c.font = "bold 40px Helvetica, Arial"; c.fillText("CAPACITIVE v2.0", 70, 200);
    c.globalAlpha = 0.3; c.fillRect(70, h - 70, w - 140, 6);
  });
  tex.repeat.set(1 / 2.2, 1 / 8.4); tex.offset.set(0.5, 1);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false }), std(0xffffff, 0.55, 0, { map: tex }));
  blade.rotation.x = 0; blade.castShadow = blade.receiveShadow = true; g.add(blade);
  g.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.15), MAT.chip(), { y: -1.0, z: 0.22 }));
  g.add(mesh(rbox(1.2, 0.6, 0.55, 0.04), std(0xf2f2f2, 0.5), { y: -0.35, z: 0.4 }));
  g.add(mesh(new THREE.BoxGeometry(2.2, 1.6, 0.04), std(0x2a2d31, 0.5), { y: -1.1, z: 0.18, cast: false }));
  return g;
}

export function dht11() {
  const g = new THREE.Group(); g.name = "DHT11";
  g.add(board(2.8, 2.0, "#1d4fa8", "#4a7fd8", 51));
  const grille = canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = "#4aa3e0"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a4f7a";
    for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) c.fillRect(24 + x * 56, 22 + y * 50, 36, 30);
  });
  const mats = [std(0x4aa3e0, 0.5), std(0x4aa3e0, 0.5), std(0xffffff, 0.5, 0, { map: grille }), std(0x4aa3e0, 0.5), std(0x4aa3e0, 0.5), std(0x4aa3e0, 0.5)];
  g.add(mesh(new THREE.BoxGeometry(1.55, 0.6, 1.9), mats, { x: -0.3, y: 0.46 }));
  const h = header(3, 1, 0.254); h.position.set(1.1, 0.16, 0); h.rotation.y = Math.PI / 2; g.add(h);
  return g;
}

export function rainSensor() {
  const g = new THREE.Group(); g.name = "Rain sensor";
  const tex = canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#121416"; c.fillRect(0, 0, w, h); c.fillStyle = "#cfd3d8";
    for (let i = 0; i < 15; i++) {
      const y = 70 + i * 60; c.fillRect(70 + (i % 2 ? 60 : 0), y, w - 200, 18);
    }
    c.fillRect(70, 70, 22, h - 160); c.fillRect(w - 92, 70, 22, h - 160);
  });
  const mats = [std(0x121416, 0.5), std(0x121416, 0.5), std(0xffffff, 0.3, 0.4, { map: tex }), std(0x121416, 0.5), std(0x121416, 0.5), std(0x121416, 0.5)];
  g.add(mesh(new THREE.BoxGeometry(5.4, 0.16, 4.0), mats, { y: 0.08 }));
  // water droplets
  const R = rng(5);
  for (let i = 0; i < 9; i++) {
    const d = mesh(new THREE.SphereGeometry(0.18 + R() * 0.16, 20, 14), MAT.glass(0xd8f0ff), { x: (R() - 0.5) * 4.4, y: 0.2, z: (R() - 0.5) * 3.2, cast: false });
    d.scale.y = 0.45; g.add(d);
  }
  return g;
}

export function waterLevel() {
  const g = new THREE.Group(); g.name = "Water-level sensor";
  g.add(mesh(new THREE.BoxGeometry(2.0, 6.2, 0.14), std(0xd83a3a, 0.55), { y: -3.1 }));
  for (let i = 0; i < 10; i++) g.add(mesh(new THREE.BoxGeometry(0.12, 4.4, 0.02), MAT.silver(), { x: -0.8 + i * 0.18, y: -4.0, z: 0.08, cast: false }));
  return g;
}

export function solenoidValve() {
  const g = new THREE.Group(); g.name = "Solenoid valve";
  g.add(mesh(rbox(3.2, 2.0, 2.2, 0.25), MAT.brass(), { y: 1.0 }));
  [-1, 1].forEach((s) => {
    g.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.0, 6), MAT.brass(), { x: s * 2.05, y: 1.0, rz: Math.PI / 2 }));
    g.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 32), std(0x6b4d1f, 0.5, 0.6), { x: s * 2.56, y: 1.0, rz: Math.PI / 2, cast: false }));
  });
  g.add(mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.6, 32), MAT.brass(), { y: 2.3 }));
  g.add(mesh(rbox(2.4, 2.4, 2.4, 0.3), MAT.blackPlastic(), { y: 3.75 }));
  g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 24), MAT.steel(), { y: 5.2 }));
  g.add(mesh(rbox(1.0, 0.9, 1.0, 0.1), MAT.darkPlastic(), { x: 1.55, y: 3.9 }));
  return g;
}

export function pump() {
  const g = new THREE.Group(); g.name = "12 V pump";
  g.add(mesh(new THREE.CylinderGeometry(1.9, 1.9, 6.0, 48), MAT.blackPlastic(), { y: 2.1, rz: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.4, 48), MAT.darkPlastic(), { x: -2.5, y: 2.1, rz: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(1.6, 1.9, 1.2, 48), MAT.darkPlastic(), { x: 3.4, y: 2.1, rz: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.0, 24), MAT.blackPlastic(), { x: 4.6, y: 2.1, rz: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.4, 24), MAT.blackPlastic(), { x: 3.2, y: 4.3 }));
  g.add(mesh(rbox(5.0, 0.4, 3.0, 0.1), MAT.darkPlastic(), { y: 0.2 }));
  g.add(mesh(new THREE.PlaneGeometry(2.4, 1.0), std(0xffffff, 0.5, 0, { map: chipTex("DC 12V", "BRUSHLESS") }), { x: 0, y: 2.1, z: 1.91, cast: false }));
  return g;
}

export function tank({ level = 0.65, h = 9, r = 3.6 } = {}) {
  const g = new THREE.Group(); g.name = "Tank";
  g.add(mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), MAT.glass(0xe6f3ff, 0.98), { y: h / 2, cast: false }));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, h * level, 64), phys({ color: 0x2aa7e8, roughness: 0.1, transmission: 0.6, thickness: 4, transparent: true, opacity: 0.92 }), { y: (h * level) / 2 + 0.05, cast: false }));
  g.add(mesh(new THREE.CylinderGeometry(r + 0.1, r + 0.1, 0.4, 64), MAT.greyPlastic(), { y: 0.2 }));
  g.add(mesh(new THREE.CylinderGeometry(r + 0.15, r + 0.15, 0.5, 64), MAT.greyPlastic(), { y: h + 0.25 }));
  return g;
}

export function battery18650() {
  const g = new THREE.Group(); g.name = "Li-ion 18650";
  g.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 6.3, 40), std(0x18a6c9, 0.32, 0.1), { y: 3.25 }));
  g.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 40), MAT.steel(), { y: 6.45 }));
  g.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.14, 24), MAT.steel(), { y: 6.55 }));
  g.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 40), MAT.steel(), { y: 0.06 }));
  return g;
}

export function flowSensor() {
  const g = new THREE.Group(); g.name = "Flow sensor";
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 4.2, 40), MAT.blackPlastic(), { y: 1.0, rz: Math.PI / 2 }));
  [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.2, 40), MAT.darkPlastic(), { x: s * 2.6, y: 1.0, rz: Math.PI / 2 })));
  g.add(mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.2, 40), MAT.blackPlastic(), { y: 2.0 }));
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 40), MAT.glass(0xcfe8ff), { y: 2.65, cast: false }));
  return g;
}

export function enclosure({ color = 0xe8ecf0, w = 7.2, h = 2.6, d = 5.0 } = {}) {
  const g = new THREE.Group();
  const base = mesh(rbox(w, h, d, 0.35), std(color, 0.42), { y: h / 2, name: "base" });
  g.add(base);
  return g;
}

// ================= COMPOSITES =================
// Sensor node assembly (exploded-view ready): parts are direct children with userData.explode
export function sensorNode() {
  const a = new THREE.Group(); a.name = "Sensor node";
  const part = (obj, name, explode, stage, { shell = false } = {}) => {
    const p = new THREE.Group(); p.name = name; p.add(obj); p.userData = { explode, stage, shell }; a.add(p); return p;
  };
  // enclosure base (open box)
  const baseG = new THREE.Group();
  const shellMat = MAT.frosted(0xeaf2fb);
  baseG.add(mesh(rbox(8.0, 0.4, 5.6, 0.18), std(0xe9eef3, 0.45), { y: 0.2 }));
  [[0, 2.65, 8.0, 0.3], [0, -2.65, 8.0, 0.3]].forEach(([x, z, w, d]) => baseG.add(mesh(rbox(w, 3.0, d, 0.12), shellMat, { x, y: 1.7, z })));
  [[3.85, 0], [-3.85, 0]].forEach(([x, z]) => baseG.add(mesh(rbox(0.3, 3.0, 5.6, 0.12), shellMat, { x, y: 1.7, z })));
  part(baseG, "Enclosure (IP65)", [0, 0, 0], 3, { shell: true });
  // lid
  const lidG = new THREE.Group();
  lidG.add(mesh(rbox(8.2, 0.5, 5.8, 0.22), MAT.frosted(0xf3f7fb), { y: 3.45 }));
  part(lidG, "Lid", [0, 8.5, 0], 0, { shell: true });
  // ESP32
  const e = esp32(); e.position.set(-0.9, 1.25, 0.3); part(e, "ESP32", [0, 4.2, 0], 2);
  // LoRa + antenna
  const l = loraModule(); l.position.set(2.4, 1.2, -1.0); part(l, "LoRa SX1278", [3.6, 5.2, -1.2], 1);
  // battery lying down
  const b = battery18650(); b.rotation.z = Math.PI / 2; b.position.set(2.2, 0.95, 1.4); b.scale.setScalar(0.85); part(b, "Li-ion 18650", [2.5, 2.2, 2.2], 2);
  // soil probe under
  const s = soilProbe(); s.position.set(-1.5, -0.2, 0); s.scale.setScalar(0.9); part(s, "Soil sensor", [0, -1.5, 0], 2);
  return a;
}

// Crop sprout (instanced)
function sproutGeo() {
  const g = new THREE.ConeGeometry(0.18, 1.0, 6); g.translate(0, 0.5, 0); return g;
}

// Field island: 4 zones on a floating slab with nodes, gateway, tank + pump, pipes
export function fieldIsland({ moisture = [0.5, 0.5, 0.5, 0.5], showNodes = true, showPipes = true, showGateway = true, showPump = true, night = 0, rings = false } = {}) {
  const g = new THREE.Group(); g.name = "Field";
  const S = 40, T = 5;
  // slab with soil strata on the sides
  const strata = canvasTex(1024, 256, (c, w, h) => {
    const cols = ["#5b4129", "#6e4e30", "#4a3421", "#7a5a3a", "#3c2b1c"];
    let y = 0; const R = rng(4);
    while (y < h) { const t = 18 + R() * 50; c.fillStyle = cols[Math.floor(R() * cols.length)]; c.fillRect(0, y, w, t); y += t; }
    c.globalAlpha = 0.25; for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? "#2b1f14" : "#a08060"; c.fillRect(R() * w, R() * h, 3, 3); }
  });
  const side = std(0xffffff, 0.95, 0, { map: strata });
  const top = std(0x4b6b3a, 0.9);
  g.add(mesh(new THREE.BoxGeometry(S + 8, T, S), [side, side, top, side, side, side], { x: 4, y: -T / 2 }));
  // grass rim
  g.add(mesh(new THREE.BoxGeometry(S + 8.02, 0.35, S + 0.02), std(0x5e8a3f, 0.9), { x: 4, y: -0.1, cast: false }));
  if (showPump) g.add(mesh(rbox(6.4, 0.3, 16, 0.15), std(0xa7a49c, 0.85), { x: 22.4, y: 0.1, z: 9, cast: false }));
  // four zones
  const zc = [[-9.5, -9.5], [9.5, -9.5], [-9.5, 9.5], [9.5, 9.5]];
  const dry = new THREE.Color(0xc79a5b), wet = new THREE.Color(0x3a2a1c);
  const sprouts = [];
  zc.forEach(([x, z], i) => {
    const m = moisture[i];
    const c = dry.clone().lerp(wet, m);
    const soil = std(c, 0.95 - m * 0.55, 0, {});
    g.add(mesh(rbox(17, 0.6, 17, 0.2), soil, { x, y: 0.05, z, name: "zone" + (i + 1) }));
    // furrows
    for (let r = 0; r < 7; r++) {
      const zz = z - 7 + r * 2.33;
      g.add(mesh(rbox(15.5, 0.35, 0.9, 0.15), std(c.clone().multiplyScalar(0.85), 0.9 - m * 0.5), { x, y: 0.45, z: zz, cast: false }));
      for (let k = 0; k < 11; k++) sprouts.push([x - 7 + k * 1.4 + (r % 2) * 0.5, 0.6, zz, m]);
    }
    if (m > 0.75) g.add(mesh(new THREE.PlaneGeometry(13, 13), phys({ color: 0x6fb7e8, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, clearcoat: 1 }), { x, y: 0.66, z, rx: -Math.PI / 2, cast: false }));
  });
  // sprouts: two crossed leaves via cones scaled; per-instance colour by moisture
  const leaf = new THREE.SphereGeometry(0.42, 8, 6); leaf.scale(1, 1.25, 0.45); leaf.translate(0, 0.55, 0);
  const im = new THREE.InstancedMesh(leaf, std(0xffffff, 0.6), sprouts.length * 2);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), R = rng(77);
  sprouts.forEach((p, i) => {
    const sz = 0.6 + p[3] * 0.7 + R() * 0.2;
    [0.6, -0.6].forEach((tilt, j) => {
      e.set(0, R() * 3, tilt); q.setFromEuler(e); sc.set(sz, sz, sz);
      m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, sc); im.setMatrixAt(i * 2 + j, m4);
      const col = new THREE.Color(0x8a9a3a).lerp(new THREE.Color(0x2f9e44), p[3]);
      im.setColorAt(i * 2 + j, col);
    });
  });
  im.castShadow = true; im.receiveShadow = true; g.add(im);
  // pipes: header along the middle cross, drip lines
  if (showPipes) {
    const pm = MAT.pipeBlue();
    g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 36, 16), pm, { y: 0.6, rz: Math.PI / 2 }));
    g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 36, 16), pm, { y: 0.6, rx: Math.PI / 2 }));
  }
  // sensor node posts
  const nodes = [];
  if (showNodes) zc.forEach(([x, z], i) => {
    const n = new THREE.Group(); n.position.set(x + 5.5, 0.4, z + 5.5);
    n.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.2, 12), MAT.steel(), { y: 2.1 }));
    n.add(mesh(rbox(1.8, 1.3, 1.2, 0.18), std(0xeef2f6, 0.4), { y: 3.6 }));
    n.add(mesh(new THREE.BoxGeometry(1.6, 0.06, 1.1), std(0x16263d, 0.2, 0.5), { y: 4.4, rx: -0.4 }));
    n.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), MAT.blackPlastic(), { x: 0.6, y: 5.2 }));
    n.add(mesh(new THREE.SphereGeometry(0.16, 12, 10), MAT.emissive(PAL.green, 2.5 + night * 4), { x: 0.6, y: 6.35, cast: false }));
    n.userData.zone = i; nodes.push(n); g.add(n);
  });
  // gateway mast with Raspberry Pi box at the far edge centre
  if (showGateway) {
    const gw = new THREE.Group(); gw.position.set(0, 0, -21.5); gw.name = "gateway";
    gw.add(mesh(new THREE.CylinderGeometry(0.3, 0.4, 13, 16), MAT.steel(), { y: 6.5 - T }));
    gw.add(mesh(rbox(3.6, 2.6, 1.8, 0.25), std(0xf2f4f7, 0.4), { y: 4.8 }));
    gw.add(mesh(new THREE.BoxGeometry(3.2, 0.08, 2.2), std(0x16263d, 0.2, 0.6), { y: 6.6, z: 0.5, rx: -0.5 }));
    gw.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.5, 10), MAT.blackPlastic(), { y: 10.3 }));
    gw.add(mesh(new THREE.SphereGeometry(0.28, 14, 10), MAT.emissive(PAL.water, 3 + night * 4), { y: 12.6, cast: false }));
    g.add(gw);
    if (rings) {
      for (let i = 1; i <= 4; i++) {
        const r = mesh(new THREE.TorusGeometry(i * 9, 0.08, 8, 160), MAT.emissive(PAL.water, 1.6 - i * 0.25), { y: 12.6 - i * 2.6, z: -21.5, rx: Math.PI / 2, cast: false });
        g.add(r);
        const dome = mesh(new THREE.SphereGeometry(i * 9, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: PAL.water, transparent: true, opacity: 0.035, depthWrite: false, side: THREE.DoubleSide }), { y: 0.6, z: -21.5, cast: false, receive: false });
        if (i === 3) g.add(dome);
      }
    }
  }
  // tank + pump house at right edge
  if (showPump) {
    const t = tank({ h: 6.5, r: 2.4, level: 0.7 }); t.position.set(22.4, 0.25, 13.5); g.add(t);
    const p = pump(); p.scale.setScalar(0.42); p.position.set(22.4, 0.25, 6.5); p.rotation.y = Math.PI / 2; g.add(p);
    g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 4.6, 16), MAT.pipeBlue(), { x: 20.1, y: 0.6, z: 4.4, rz: Math.PI / 2 }));
    g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 4.4, 16), MAT.pipeBlue(), { x: 17.9, y: 0.6, z: 2.2, rx: Math.PI / 2 }));
  }
  g.userData.nodes = nodes;
  return g;
}

// Glass slab for layered diagrams
export function glassSlab(w = 14, d = 10, t = 0.5, tint = 0xdff0ff, edge = PAL.water) {
  const g = new THREE.Group();
  g.add(mesh(rbox(w, t, d, 0.25), MAT.glass(tint), { y: t / 2, cast: false }));
  const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, t, d));
  const line = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: edge, transparent: true, opacity: 0.8 }));
  line.position.y = t / 2; g.add(line);
  return g;
}

// Neural network constellation
export function neuralNet({ layers = [4, 6, 6, 2], spread = 3, h = 2.2, color = PAL.green } = {}) {
  const g = new THREE.Group(); const pts = [];
  layers.forEach((n, li) => {
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3((li - (layers.length - 1) / 2) * spread, (i - (n - 1) / 2) * h, 0);
      pts.push([li, p]);
      g.add(mesh(new THREE.SphereGeometry(0.32, 20, 14), MAT.emissive(color, 2.2), { x: p.x, y: p.y, z: p.z, cast: false }));
    }
  });
  const pos = [];
  for (const [la, a] of pts) for (const [lb, b] of pts) if (lb === la + 1) pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 })));
  return g;
}

// Glowing curved beam between two points
export function beam(a, b, lift = 6, color = PAL.green, r = 0.12) {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const g = new THREE.Group();
  g.add(mesh(new THREE.TubeGeometry(curve, 80, r, 12), MAT.emissive(color, 3), { cast: false }));
  g.add(mesh(new THREE.TubeGeometry(curve, 80, r * 3.5, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, depthWrite: false }), { cast: false, receive: false }));
  return g;
}

// Big QFN chip on a PCB with glowing traces ("edge AI brain")
export function aiChip() {
  const g = new THREE.Group();
  const traces = canvasTex(2048, 2048, (c, w, h) => {
    c.fillStyle = "#08121c"; c.fillRect(0, 0, w, h);
    const R = rng(9); c.lineCap = "round";
    for (let i = 0; i < 220; i++) {
      const ang = (i / 220) * Math.PI * 2; let x = w / 2 + Math.cos(ang) * 330, y = h / 2 + Math.sin(ang) * 330;
      c.strokeStyle = R() < 0.18 ? "#34d399" : "#1c3a55"; c.lineWidth = R() < 0.18 ? 6 : 4;
      c.beginPath(); c.moveTo(x, y);
      const len = 300 + R() * 700;
      const ex = x + Math.cos(ang) * len * 0.6, ey = y + Math.sin(ang) * len * 0.6;
      if (Math.abs(Math.cos(ang)) > 0.7) c.lineTo(ex, y), c.lineTo(ex + Math.cos(ang) * 200, ey);
      else c.lineTo(x, ey), c.lineTo(ex, ey + Math.sin(ang) * 200);
      c.stroke();
      c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(c.__x || ex, ey, 7, 0, 7); c.fill();
    }
  });
  const glow = canvasTex(2048, 2048, (c, w, h) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
    const R = rng(9); c.lineCap = "round";
    for (let i = 0; i < 220; i++) {
      const ang = (i / 220) * Math.PI * 2; let x = w / 2 + Math.cos(ang) * 330, y = h / 2 + Math.sin(ang) * 330;
      const on = R() < 0.18; c.strokeStyle = on ? "#34d399" : "#000"; c.lineWidth = 6;
      R(); R(); c.beginPath(); c.moveTo(x, y);
      const len = 300 + R() * 700; const ex = x + Math.cos(ang) * len * 0.6, ey = y + Math.sin(ang) * len * 0.6;
      if (Math.abs(Math.cos(ang)) > 0.7) c.lineTo(ex, y), c.lineTo(ex + Math.cos(ang) * 200, ey); else c.lineTo(x, ey), c.lineTo(ex, ey + Math.sin(ang) * 200);
      c.stroke();
    }
  });
  g.add(mesh(new THREE.BoxGeometry(40, 0.4, 40), std(0xffffff, 0.5, 0.2, { map: traces, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 1.4 }), { y: -0.2 }));
  g.add(mesh(rbox(9, 1.0, 9, 0.2), MAT.chip(), { y: 0.5 }));
  g.add(mesh(rbox(6.5, 0.2, 6.5, 0.1), MAT.silver(), { y: 1.05 }));
  g.add(mesh(new THREE.PlaneGeometry(5, 2.2), std(0xffffff, 0.3, 0.5, { map: chipTex("AI MODEL", "on the Pi · in progress") , transparent: true }), { y: 1.16, rx: -Math.PI / 2, cast: false }));
  // pins
  const pins = [];
  for (let i = 0; i < 16; i++) { const o = -3.75 + i * 0.5; pins.push([o, 0.1, 4.7], [o, 0.1, -4.7], [4.7, 0.1, o], [-4.7, 0.1, o]); }
  g.add(instanced(new THREE.BoxGeometry(0.28, 0.12, 0.28), MAT.silver(), pins, { cast: false }));
  return g;
}

// Shield (security)
export function shield(color = PAL.green) {
  const s = new THREE.Shape();
  s.moveTo(0, 6); s.bezierCurveTo(2.5, 5.2, 4.5, 5.4, 5, 5.5); s.lineTo(5, 1.5); s.bezierCurveTo(5, -2.5, 2.5, -4.5, 0, -6);
  s.bezierCurveTo(-2.5, -4.5, -5, -2.5, -5, 1.5); s.lineTo(-5, 5.5); s.bezierCurveTo(-4.5, 5.4, -2.5, 5.2, 0, 6);
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 6 });
  geo.center();
  g.add(mesh(geo, MAT.glass(0xcff7e6), { cast: false }));
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }));
  g.add(edge);
  // check mark
  const ck = new THREE.Shape(); ck.moveTo(-2.2, 0.2); ck.lineTo(-0.6, -1.4); ck.lineTo(2.4, 1.8); ck.lineTo(1.7, 2.4); ck.lineTo(-0.6, 0.0); ck.lineTo(-1.5, 0.9);
  const cg = new THREE.ExtrudeGeometry(ck, { depth: 0.5, bevelEnabled: false }); cg.translate(0, 0, 0.5);
  g.add(mesh(cg, MAT.emissive(color, 2.5), { cast: false }));
  return g;
}

// Docker-like container cube
export function containerCube(color = PAL.water, w = 3.2) {
  const g = new THREE.Group();
  g.add(mesh(rbox(w, w * 0.75, w, 0.2), MAT.glass(new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.6).getHex()), { y: w * 0.375, cast: false }));
  g.add(mesh(rbox(w * 0.55, w * 0.4, w * 0.55, 0.15), MAT.emissive(color, 1.2), { y: w * 0.375 }));
  const line = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, w * 0.75, w)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 }));
  line.position.y = w * 0.375; g.add(line);
  return g;
}

// Pedestal
export function pedestal(r = 6, h = 0.8, color = 0x1a2a3d) {
  return mesh(new THREE.CylinderGeometry(r, r * 1.02, h, 96), std(color, 0.35, 0.2), { y: h / 2 });
}

// Hydraulic line: tank -> pump -> manifold -> 4 valves -> 4 mini zones
export function hydraulics() {
  const g = new THREE.Group();
  const t = tank({ h: 10, r: 3.4, level: 0.7 }); t.position.set(-22, 0, 0); g.add(t);
  const p = pump(); p.position.set(-12.5, 0, 0); p.scale.setScalar(0.9); g.add(p);
  const pm = MAT.pipeBlue();
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 5, 20), pm, { x: -17, y: 1.9, rz: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 5.2, 20), pm, { x: -5.3, y: 1.9, rz: Math.PI / 2 }));
  // manifold along z
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 21, 20), pm, { x: -2.6, y: 1.9, rx: Math.PI / 2 }));
  const zs = [-9, -3, 3, 9];
  const fs = flowSensor(); fs.position.set(-7.6, 0.9, 0); fs.scale.setScalar(0.75); g.add(fs);
  zs.forEach((z, i) => {
    g.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 3, 20), pm, { x: -1.2, y: 1.9, z, rz: Math.PI / 2 }));
    const v = solenoidValve(); v.position.set(1.9, 0.9, z); v.scale.setScalar(0.62); v.rotation.y = 0; g.add(v);
    g.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 4, 20), pm, { x: 5.4, y: 1.52, z, rz: Math.PI / 2 }));
    // mini zone tile
    const m = [0.2, 0.55, 0.9, 0.35][i];
    const c = new THREE.Color(0xc79a5b).lerp(new THREE.Color(0x3a2a1c), m);
    g.add(mesh(rbox(9, 1.2, 5, 0.2), std(c, 0.9 - m * 0.5), { x: 12, y: 0.6, z }));
    const ps = []; for (let k = 0; k < 8; k++) for (let r = 0; r < 2; r++) ps.push([8.4 + k * 1.05, 1.5, z - 1.1 + r * 2.2]);
    const leaf = new THREE.SphereGeometry(0.42, 8, 6); leaf.scale(1, 1.3, 0.6);
    g.add(instanced(leaf, std(new THREE.Color(0x8a9a3a).lerp(new THREE.Color(0x2f9e44), m), 0.6), ps));
  });
  return g;
}
