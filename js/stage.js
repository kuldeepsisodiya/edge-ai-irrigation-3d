// Renderer, studio lighting and shot builder shared by the web deck and the 4K render harness.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import * as M from "./models.js?v=11";

export function makeRenderer(canvas, { alpha = false, w = 1920, h = 1080, dpr = 1 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  r.setPixelRatio(dpr); r.setSize(w, h, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  if (alpha) r.setClearColor(0x000000, 0);
  return r;
}

// Studio: environment reflections + warm key + cool rim + soft fill, shadow catcher floor
export function studio(scene, renderer, { key = [14, 26, 18], keyI = 2.6, rim = [-20, 12, -18], rimI = 1.6, env = 0.55, shadowSize = 40, floor = true, floorY = 0, floorOpacity = 0.38, warm = 0xfff1df } = {}) {
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  const k = new THREE.DirectionalLight(warm, keyI); k.position.set(...key); k.castShadow = true;
  k.shadow.mapSize.set(4096, 4096); k.shadow.radius = 6; k.shadow.bias = -0.0002; k.shadow.normalBias = 0.02;
  const c = k.shadow.camera; c.left = c.bottom = -shadowSize; c.right = c.top = shadowSize; c.near = 1; c.far = 200;
  scene.add(k, k.target);
  const r = new THREE.DirectionalLight(0x9cc8ff, rimI); r.position.set(...rim); scene.add(r);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x1a2230, 0.35));
  if (floor) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ opacity: floorOpacity }));
    f.rotation.x = -Math.PI / 2; f.position.y = floorY; f.receiveShadow = true; scene.add(f);
  }
  return { key: k, rim: r };
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Each shot: build(scene) → { cam:[x,y,z], target:[x,y,z], fov, offset (film offset, -1..1 of width), animate(t) }
export const SHOTS = {
  hero: {
    build(s, r) {
      const f = M.fieldIsland({ moisture: [0.25, 0.55, 0.9, 0.3] }); s.add(f);
      studio(s, r, { key: [30, 40, 22], keyI: 3.0, shadowSize: 55, floorY: -5.2, floorOpacity: 0.45 });
      return { cam: [78, 58, 80], target: [5, -3, 2], fov: 30, offset: -0.15, obj: f };
    },
  },
  heroNight: {
    build(s, r) {
      const f = M.fieldIsland({ moisture: [0.25, 0.55, 0.9, 0.3], night: 1, rings: true }); s.add(f);
      studio(s, r, { key: [30, 40, 22], keyI: 1.0, rimI: 2.2, env: 0.25, shadowSize: 55, floorY: -5.2, warm: 0xaecbff });
      return { cam: [0, 64, 96], target: [0, -2, -4], fov: 30, offset: 0, night: true };
    },
  },
  zones: {
    build(s, r) {
      const f = M.fieldIsland({ moisture: [0.1, 0.5, 0.95, 0.12], showPump: false }); s.add(f);
      studio(s, r, { key: [20, 50, 30], keyI: 3.0, shadowSize: 55, floorY: -5.2 });
      return { cam: [58, 84, 64], target: [3, -2, 0], fov: 30, offset: -0.15, anchors: { z1: [-9.5, 1, -9.5], z2: [9.5, 1, -9.5], z3: [-9.5, 1, 9.5], z4: [9.5, 1, 9.5], gw: [0, 13, -21.5] } };
    },
  },
  lora: {
    build(s, r) {
      const f = M.fieldIsland({ moisture: [0.35, 0.55, 0.8, 0.4], rings: true, night: 0.4 }); s.add(f);
      studio(s, r, { key: [30, 40, 22], keyI: 2.2, env: 0.4, shadowSize: 60, floorY: -5.2 });
      return { cam: [78, 72, 90], target: [2, 0, -8], fov: 32, offset: -0.15 };
    },
  },
  layers: {
    build(s, r) {
      const g = new THREE.Group(); s.add(g);
      const items = [
        () => { const n = new THREE.Group(); const e = M.esp32(); e.scale.setScalar(0.9); n.add(e); const p = M.soilProbe(); p.rotation.x = -Math.PI / 2; p.position.set(-4.2, 0.6, 0); p.scale.setScalar(0.55); n.add(p); return n; },
        () => { const l = M.loraModule(); l.scale.setScalar(1.1); return l; },
        () => { const p = M.raspberryPi(); p.scale.setScalar(0.85); return p; },
        () => { const n = new THREE.Group(); const v = M.solenoidValve(); v.scale.setScalar(0.7); v.position.x = -2.5; n.add(v); const p = M.pump(); p.scale.setScalar(0.42); p.position.x = 2.8; n.add(p); return n; },
      ];
      const tints = [M.PAL.green, M.PAL.water, 0x7aa7ff, M.PAL.amber];
      items.forEach((fn, i) => {
        const slab = M.glassSlab(11, 9, 0.45, 0xeaf4ff, tints[i]);
        slab.position.set(-18 + i * 12, i * 1.4, 0); g.add(slab);
        const o = fn(); o.position.set(-18 + i * 12, i * 1.4 + 0.5, 0); g.add(o);
      });
      for (let i = 0; i < 3; i++) g.add(M.beam(V(-18 + i * 12 + 3.5, i * 1.4 + 2, 0), V(-18 + (i + 1) * 12 - 3.5, (i + 1) * 1.4 + 2, 0), 3, tints[i + 1], 0.09));
      studio(s, r, { key: [10, 40, 30], keyI: 2.6, shadowSize: 40, floorY: -0.01 });
      return { cam: [-4, 30, 52], target: [0, 1.5, 0], fov: 34, offset: 0, anchors: { l0: [-18, 0.3, 4.5], l1: [-6, 1.7, 4.5], l2: [6, 3.1, 4.5], l3: [18, 4.5, 4.5], t0: [-18, 7, -4.5], t1: [-6, 8.4, -4.5], t2: [6, 9.8, -4.5], t3: [18, 11.2, -4.5] } };
    },
  },
  pipeline: {
    build(s, r) {
      const pi = M.raspberryPi(); pi.position.set(-11, 0, 0); pi.rotation.y = 0.35; s.add(pi);
      const e = M.esp32(); e.position.set(11, 0.9, 1); e.rotation.y = -0.3; e.scale.setScalar(1.25); s.add(e);
      const p1 = M.pedestal(7, 0.8); p1.position.set(-11, -0.8, 0); s.add(p1);
      const p2 = M.pedestal(6, 0.8); p2.position.set(11, -0.8, 1); s.add(p2);
      const nn = M.neuralNet({ layers: [3, 5, 5, 2], spread: 2.2, h: 1.3 }); nn.position.set(-11, 7.5, 0); nn.rotation.y = 0.35; s.add(nn);
      s.add(M.beam(V(-8, 6, 0), V(9, 2.5, 1), 7, M.PAL.green, 0.12));
      studio(s, r, { key: [10, 30, 25], keyI: 2.8, shadowSize: 30, floorY: -0.8 });
      return { cam: [0, 16, 40], target: [0, 3, 0], fov: 32, offset: 0 };
    },
  },
  compare: {
    build(s, r) {
      const e = M.esp32(); e.scale.setScalar(1.35); e.position.set(-8, 0.9, 0); e.rotation.y = 0.5; s.add(e);
      const pi = M.raspberryPi(); pi.position.set(8, 0, 0); pi.rotation.y = -0.5; s.add(pi);
      const p1 = M.pedestal(6, 0.8); p1.position.set(-8, -0.8, 0); s.add(p1);
      const p2 = M.pedestal(7, 0.8); p2.position.set(8, -0.8, 0); s.add(p2);
      studio(s, r, { key: [6, 30, 25], keyI: 2.8, shadowSize: 25, floorY: -0.8 });
      return { cam: [0, 15, 30], target: [0, 0.5, 0], fov: 32, offset: 0, anchors: { esp: [-8, -0.8, 6], pi: [8, -0.8, 7] } };
    },
  },
  node: {
    build(s, r, { explode = 1 } = {}) {
      const n = M.sensorNode(); s.add(n);
      n.children.forEach((p) => { const e = p.userData.explode || [0, 0, 0]; p.position.set(e[0] * explode, e[1] * explode, e[2] * explode); });
      studio(s, r, { key: [12, 30, 20], keyI: 2.8, shadowSize: 22, floorY: -9.5 });
      const an = {}; n.children.forEach((p) => { const b = new THREE.Box3().setFromObject(p); const c = b.getCenter(new THREE.Vector3()); an[p.name] = [b.max.x, c.y, c.z]; });
      return { cam: [38, 19, 43], target: [1, 3.9, 0], fov: 30, offset: 0.2, obj: n, anchors: an };
    },
  },
  chip: {
    build(s, r) {
      const c = M.aiChip(); s.add(c);
      const nn = M.neuralNet({ layers: [3, 4, 4, 2], spread: 2.4, h: 1.4 }); nn.position.set(0, 7.5, 0); s.add(nn);
      studio(s, r, { key: [10, 30, 15], keyI: 2.2, env: 0.4, shadowSize: 25, floor: false });
      return { cam: [16, 18, 22], target: [0, 2.5, 0], fov: 32, offset: 0.24 };
    },
  },
  shield: {
    build(s, r) {
      const c = M.aiChip(); s.add(c);
      const sh = M.shield(); sh.position.set(0, 7.5, 0); sh.rotation.y = -0.35; sh.scale.setScalar(0.95); s.add(sh);
      studio(s, r, { key: [10, 30, 15], keyI: 2.2, env: 0.45, shadowSize: 25, floor: false });
      return { cam: [14, 12, 30], target: [0, 5, 0], fov: 32, offset: 0.24 };
    },
  },
  hydraulics: {
    build(s, r) {
      const h = M.hydraulics(); s.add(h);
      studio(s, r, { key: [12, 40, 26], keyI: 2.8, shadowSize: 35, floorY: 0 });
      return { cam: [0, 32, 46], target: [-4, 1, 0], fov: 32, offset: 0, anchors: { tank: [-22, 11, 0], pump: [-12.5, 6, 0], flow: [-7.6, 3.5, 0], valves: [1.9, 5, -9], zones: [12, 2, -9] } };
    },
  },
  stack: {
    build(s, r) {
      const tints = [0x9aa3ad, 0x7aa7ff, M.PAL.water];
      for (let i = 0; i < 3; i++) { const sl = M.glassSlab(16, 11, 0.6, 0xeaf4ff, tints[i]); sl.position.y = i * 3.2; s.add(sl); }
      const pi = M.raspberryPi(); pi.position.set(0, 0.62, 0); s.add(pi);
      const cols = [M.PAL.water, M.PAL.green, 0x7aa7ff, M.PAL.amber];
      cols.forEach((c, i) => { const cube = M.containerCube(c, 3.0); cube.position.set(-5.4 + i * 3.6, 7.0, 0); s.add(cube); });
      studio(s, r, { key: [12, 35, 22], keyI: 2.6, shadowSize: 25, floorY: -0.01 });
      return { cam: [20, 20, 28], target: [0, 4, 0], fov: 32, offset: 0.24, anchors: { hw: [8, 0.3, 0], os: [8, 3.5, 0], docker: [8, 6.7, 0], ctr: [6, 10, 0] } };
    },
  },
  // --- single objects (transparent renders for cards) ---
  ...Object.fromEntries([
    ["o_pi", () => M.raspberryPi(), [7, 8, 9], 1],
    ["o_esp32", () => M.esp32(), [5, 6, 7], 1],
    ["o_lora", () => M.loraModule(), [5, 6, 7], 1],
    ["o_relay", () => M.relayBoard(), [6, 7, 8], 1],
    ["o_probe", () => { const p = M.soilProbe(); p.rotation.z = 0.25; p.position.y = 8.6; return p; }, [7, 5, 9], 1],
    ["o_dht", () => M.dht11(), [3.2, 3.6, 4.2], 1],
    ["o_rain", () => M.rainSensor(), [5.5, 6.5, 7], 1],
    ["o_level", () => { const p = M.waterLevel(); p.position.y = 6.3; p.rotation.y = -0.5; return p; }, [5, 4, 7], 1],
    ["o_valve", () => M.solenoidValve(), [6, 6, 8], 1],
    ["o_pump", () => M.pump(), [8, 7, 10], 1],
    ["o_battery", () => { const b = M.battery18650(); b.rotation.z = Math.PI / 2; b.position.set(3.2, 0.9, 0); return b; }, [5, 5, 7], 1],
    ["o_flow", () => M.flowSensor(), [5, 4.5, 6.5], 1],
    ["o_tank", () => M.tank({ h: 9, r: 3.6 }), [12, 10, 15], 1],
  ].map(([name, fn, cam]) => [name, {
    alpha: true,
    build(s, r) {
      const o = fn(); s.add(o);
      const box = new THREE.Box3().setFromObject(o); const c = box.getCenter(new THREE.Vector3()); const sz = box.getSize(new THREE.Vector3()).length();
      studio(s, r, { key: [6, 14, 10], keyI: 2.8, shadowSize: 12, floorY: box.min.y - 0.001, floorOpacity: 0.3 });
      const dir = new THREE.Vector3(...cam).normalize().multiplyScalar(sz * 1.75);
      return { cam: [c.x + dir.x, c.y + dir.y, c.z + dir.z], target: [c.x, c.y, c.z], fov: 30, offset: 0 };
    },
  }])),
};

export function buildShot(name, scene, renderer, opts = {}) {
  const def = SHOTS[name];
  if (!def) throw new Error("unknown shot " + name);
  const res = def.build(scene, renderer, opts);
  if (!def.alpha && !opts.alpha) scene.background = res.night ? M.gradientBg("#0d1b30", "#02050a") : M.gradientBg();
  return Object.assign({ alpha: !!def.alpha }, res);
}

export function makeCamera(shot, aspect) {
  const cam = new THREE.PerspectiveCamera(shot.fov || 32, aspect, 0.1, 2000);
  cam.position.set(...shot.cam); cam.lookAt(...shot.target);
  // film offset in mm; filmGauge 35mm => offset fraction of frame width
  cam.filmGauge = 35; cam.filmOffset = (shot.offset || 0) * 35; cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return cam;
}

export function projectAnchors(shot, cam) {
  const out = {};
  for (const [k, v] of Object.entries(shot.anchors || {})) {
    const p = new THREE.Vector3(...v).project(cam);
    out[k] = [(p.x + 1) / 2, (1 - p.y) / 2];
  }
  return out;
}
