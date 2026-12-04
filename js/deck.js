// Interactive 3D deck: one WebGL canvas behind HTML slides. Each slide names a 3D shot from stage.js;
// the camera flies into it, idles gently, and labels track 3D anchors live.
import * as THREE from "three";
import { makeRenderer, buildShot } from "./stage.js?v=11";
import { Exploder } from "../lib/explode.js";
import { buildSlides } from "./slides.js?v=11";

const SW = 1920, SH = 1080, IN = 144;
const stage = document.getElementById("stage"), canvas = document.getElementById("gl");
const slidesEl = document.getElementById("slides"), linesEl = document.getElementById("lines");
const dimEl = document.getElementById("dim"), scrimEl = document.getElementById("scrim");
const SL = buildSlides();
const params = new URLSearchParams(location.search);
const STILL = params.has("still"); // for screenshots: no flight, no idle motion, no entrance animation
if (STILL) document.body.classList.add("still");

// ---------- slide DOM ----------
SL.forEach((s, i) => {
  const el = document.createElement("section");
  el.className = "slide"; el.setAttribute("aria-label", `Slide ${i + 1}`);
  const chrome = s.chrome === false ? "" : `<div class="logo"><img src="assets/logo_piemr.png" alt="PIEMR logo"><img src="assets/logo_prestige.png" alt="Prestige logo"></div><div class="foot">Edge-AI Smart Agriculture · PIEMR Indore</div><div class="num">${i + 1}</div>`;
  el.innerHTML = s.html + chrome + (s.pins || []).map((p, j) => `<div class="chip pin solid" data-pin="${j}" style="color:${p[2]};height:44px;padding:0 22px;font-size:21px;opacity:0">${p[1]}</div>`).join("");
  slidesEl.appendChild(el); s.el = el;
});

// ---------- renderer + shots ----------
const renderer = makeRenderer(canvas, { w: SW, h: SH });
const cache = new Map();
function getShot(name, opts = {}) {
  const key = name + (opts.explode != null ? ":x" : "");
  if (!cache.has(key)) {
    const scene = new THREE.Scene();
    const shot = buildShot(name, scene, renderer, opts);
    const cam = new THREE.PerspectiveCamera(shot.fov || 32, SW / SH, 0.1, 2000);
    const rec = { scene, shot, cam, ex: null };
    if (opts.explode != null) { rec.ex = new Exploder(shot.obj); rec.ex.set(0); }
    renderer.compile(scene, cam);
    cache.set(key, rec);
  }
  return cache.get(key);
}
const shotFor = (s) => getShot(s.shot, s.explode ? { explode: 0 } : {});

// ---------- camera ----------
const _o = new THREE.Vector3(), _t = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
function pose(rec, s, k, time) {
  const { shot, cam } = rec;
  _t.set(...shot.target); _o.set(...shot.cam).sub(_t);
  const e = 1 - Math.pow(1 - k, 3);
  const yaw = (STILL ? 0 : 0.03 * Math.sin(time * 0.22)) + (1 - e) * 0.32;
  const pitch = (STILL ? 0 : 0.012 * Math.sin(time * 0.17 + 1)) ;
  _o.applyAxisAngle(_y, yaw).multiplyScalar(1 + (1 - e) * 0.2);
  _o.y += pitch * _o.length();
  cam.position.copy(_t).add(_o); cam.lookAt(_t);
  cam.fov = shot.fov || 32; cam.filmGauge = 35; cam.filmOffset = (shot.offset || 0) * 35;
  if (s.view) {
    const [cx, cy, cw, ch] = s.view.crop, [X, Y, W, H] = s.view.rect;
    const FW = (W * IN) / cw, FH = (H * IN) / ch;
    cam.aspect = FW / FH;
    cam.setViewOffset(FW, FH, cx * FW - X * IN, cy * FH - Y * IN, SW, SH);
  } else { cam.aspect = SW / SH; cam.clearViewOffset(); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const _p = new THREE.Vector3();
const project = (v, cam) => { _p.copy(v).project(cam); return [(_p.x + 1) / 2 * SW, (1 - _p.y) / 2 * SH, _p.z]; };

// ---------- state ----------
let cur = -1, prevIdx = -1, rec = null, t0 = 0, explodeT = 0, explodeTarget = 1, explodeStart = 0;
const clock = new THREE.Clock();
function go(n, instant = false) {
  n = Math.max(0, Math.min(SL.length - 1, n));
  if (n === cur) return;
  const prev = cur >= 0 ? SL[cur] : null, s = SL[n];
  if (prev) prev.el.classList.remove("on");
  prevIdx = cur;
  cur = n; s.el.classList.add("on");
  history.replaceState(null, "", "#" + (n + 1));
  document.getElementById("bar").style.width = ((n + 1) / SL.length) * 100 + "%";
  document.getElementById("notes").textContent = s.notes || "";
  dimEl.style.opacity = s.dim || 0;
  scrimEl.className = s.scrim || ""; scrimEl.style.opacity = s.scrim ? 1 : 0;
  linesEl.innerHTML = "";
  const next = shotFor(s);
  const sameScene = rec && next === rec;
  const swap = () => {
    rec = next; t0 = clock.getElapsedTime() - (instant || STILL ? 10 : sameScene ? 0.9 : 0);
    if (rec.ex) { explodeT = 0; explodeTarget = 1; explodeStart = clock.getElapsedTime() + (STILL ? -10 : 0.9); rec.ex.set(STILL ? 1 : 0); setExplodeBtn(); }
    canvas.style.opacity = 1;
  };
  if (!rec || sameScene || instant || STILL) swap();
  else { canvas.style.opacity = 0; setTimeout(swap, 380); }
  // warm the next slide's scene in the background
  const nx = SL[n + 1]; if (nx) setTimeout(() => shotFor(nx), 1200);
}

// ---------- exploded node ----------
function setExplodeBtn() { const b = document.getElementById("explodeBtn"); if (b) b.textContent = explodeTarget ? "Assemble" : "Explode"; }
document.addEventListener("click", (e) => { if (e.target.id === "explodeBtn") toggleExplode(); });
function toggleExplode() { if (!rec || !rec.ex) return; explodeTarget = explodeTarget ? 0 : 1; explodeStart = clock.getElapsedTime(); setExplodeBtn(); }
const NODE_LABELS = { Lid: "IP65 lid", "LoRa SX1278": "LoRa SX1278 + antenna", ESP32: "ESP32 DevKit", "Li-ion 18650": "Li-ion 18650 → 3.3 V", "Enclosure (IP65)": "Weatherproof enclosure", "Soil sensor": "Capacitive soil sensor" };
const ORDER = ["Lid", "LoRa SX1278", "ESP32", "Li-ion 18650", "Enclosure (IP65)", "Soil sensor"];
let nodeLabelEls = null;
const _b = new THREE.Box3(), _c = new THREE.Vector3();
function nodeFrame(s) {
  const box = s.el.querySelector("#nodeLabels");
  if (!nodeLabelEls) {
    nodeLabelEls = ORDER.map((k, i) => { const d = document.createElement("div"); d.className = "label3d"; d.setAttribute("data-edit", ""); d.textContent = NODE_LABELS[k]; d.style.left = 5.95 * IN + "px"; d.style.top = (1.85 + i * 0.75) * IN + "px"; box.appendChild(d); return d; });
  }
  const parts = Object.fromEntries(rec.shot.obj.children.map((p) => [p.name, p]));
  let svg = "";
  ORDER.forEach((k, i) => {
    const p = parts[k]; if (!p) return;
    _b.setFromObject(p); _b.getCenter(_c); _c.x = _b.max.x;
    const [x, y] = project(_c, rec.cam), lx = 5.95 * IN - 12, ly = (1.85 + i * 0.75) * IN + 20;
    svg += `<path d="M${lx},${ly} L${x + 10},${y}" stroke="#38bdf8" stroke-width="1.6" fill="none" opacity=".9"/><circle cx="${x + 10}" cy="${y}" r="7" fill="#38bdf8"/>`;
  });
  linesEl.innerHTML = svg;
}

// ---------- frame ----------
function frame() {
  requestAnimationFrame(frame);
  if (!rec) return;
  const time = clock.getElapsedTime(), s = SL[cur];
  const k = Math.min(1, (time - t0) / 1.9);
  if (rec.ex) {
    const u = Math.min(1, Math.max(0, (time - explodeStart) / 2.2));
    const from = explodeTarget ? 0 : 1; rec.ex.set(STILL ? explodeTarget : from + (explodeTarget - from) * u);
  }
  pose(rec, rec === shotFor(s) ? s : SL[prevIdx] || s, k, time);
  renderer.render(rec.scene, rec.cam);
  if (rec !== shotFor(s)) return; // still fading from the previous slide's scene
  if (s.pins && rec.shot.anchors) s.pins.forEach((p, j) => {
    const a = rec.shot.anchors[p[0]]; if (!a) return;
    let [x, y] = project(_c.set(...a), rec.cam); y += p[3] || 0; if (p[4]) y = Math.max(y, p[4]);
    const el = s.el.querySelector(`[data-pin="${j}"]`); el.style.left = x + "px"; el.style.top = y + "px"; el.style.opacity = k > 0.5 ? 1 : 0;
    el.style.transition = "opacity .5s";
  });
  if (s.leaders && rec.shot.anchors) {
    linesEl.innerHTML = s.leaders.map((l) => { const [x, y] = project(_c.set(...rec.shot.anchors[l.key]), rec.cam); const yy = y + (l.dy || 0); return `<path d="M${l.from[0]},${l.from[1]} L${x},${yy}" stroke="${l.color}" stroke-width="2" opacity="${k}"/><circle cx="${x}" cy="${yy}" r="7" fill="${l.color}" opacity="${k}"/>`; }).join("");
  }
  if (s.explode) nodeFrame(s);
}

// ---------- fit + input ----------
function fit() {
  const sc = Math.min(innerWidth / SW, innerHeight / SH);
  stage.style.transform = `translate(-50%, -50%) scale(${sc})`;
  renderer.setPixelRatio(Math.min(2, Math.max(0.5, sc * devicePixelRatio)));
  renderer.setSize(SW, SH, false);
}
addEventListener("resize", fit);
addEventListener("keydown", (e) => {
  if (document.body.classList.contains("editing")) { if (e.key === "Escape") toggleEdit(); return; }
  const k = e.key;
  if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); go(cur + 1); }
  else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); go(cur - 1); }
  else if (k === "Home") go(0); else if (k === "End") go(SL.length - 1);
  else if (k === "f" || k === "F") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (k === "n" || k === "N") document.getElementById("notes").classList.toggle("on");
  else if (k === "x" || k === "X") toggleExplode();
  else if (k === "e" || k === "E") toggleEdit();
});
function toggleEdit() {
  const on = document.body.classList.toggle("editing");
  document.querySelectorAll("[data-edit]").forEach((el) => el.setAttribute("contenteditable", on ? "true" : "false"));
}
let tx0 = null;
addEventListener("touchstart", (e) => { tx0 = e.touches[0].clientX; }, { passive: true });
addEventListener("touchend", (e) => { if (tx0 == null) return; const d = e.changedTouches[0].clientX - tx0; if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1)); tx0 = null; });
document.getElementById("prev").onclick = () => go(cur - 1);
document.getElementById("next").onclick = () => go(cur + 1);
document.getElementById("full").onclick = () => document.documentElement.requestFullscreen();

fit();
const start = Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1);
go(start, true);
frame();
requestAnimationFrame(() => { const l = document.getElementById("loading"); l.style.opacity = 0; setTimeout(() => l.remove(), 700); window.__ready = true; });
window.deck = { go, get n() { return SL.length; }, get cur() { return cur; } };
