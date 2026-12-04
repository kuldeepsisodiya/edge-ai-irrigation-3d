// Slide content for the web deck. Positions are in inches on a 13.333 × 7.5 in slide (144 px per inch
// on the 1920 × 1080 stage), matching pptx/build_pptx.js so both decks share one layout.
// All text is plain HTML: edit it here, or press E in the browser to edit on screen.
import { ICONS } from "./icons.js?v=4";

const I = 144;
let D = 0; // stagger counter for the rise-in animation
const st = (x, y, w, h) => `left:${x * I}px;top:${y * I}px;` + (w != null ? `width:${w * I}px;` : "") + (h != null ? `height:${h * I}px;` : "");
const rise = () => `--d:${D++}`;
export const glass = (x, y, w, h, cls = "") => `<div class="glass ${cls} rise" style="${st(x, y, w, h)}${rise()}"></div>`;
export const tx = (html, x, y, w, h, cls = "t", extra = "") => `<div class="abs ${cls} rise" data-edit style="${st(x, y, w, h)}${extra}${rise()}">${/display:flex/.test(extra) && !/column/.test(extra) ? `<div style="width:100%">${html}</div>` : html}</div>`;
export const chip = (text, x, y, w, color = "var(--green)", { h = 0.34, size = 24, solid = false } = {}) =>
  `<div class="chip rise ${solid ? "solid" : ""}" data-edit style="${st(x, y, w, h)}color:${color};font-size:${size}px;${rise()}">${text}</div>`;
export const dot = (icon, x, y, d, color = "var(--green)") => `<div class="dot rise" style="${st(x, y, d, d)}color:${color};${rise()}">${ICONS[icon] || ""}</div>`;
const img = (src, x, y, w, h, alt, extra = "") => `<img class="abs rise" src="${src}" alt="${alt}" style="${st(x, y, w, h)}object-fit:contain;${extra}${rise()}">`;
const box = (t, x, y, w, h, color, { kind = "", size = 23 } = {}) => `<div class="box ${kind} rise" data-edit style="${st(x, y, w, h)}color:${color};font-size:${size}px;${rise()}"><span>${t}</span></div>`;
const table = (head, rows, x, y, w, colW, { size = 24, rowH = null, hsize = 25 } = {}) => {
  const cg = colW.map((c) => `<col style="width:${c * I}px">`).join("");
  const th = head.map((h) => `<th style="font-size:${hsize}px">${h}</th>`).join("");
  const tr = rows.map((r, i) => `<tr style="${rowH ? `height:${(Array.isArray(rowH) ? rowH[i + 1] : rowH) * I}px` : ""}">${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
  return `<table class="tb rise" data-edit style="${st(x, y, w)}font-size:${size}px;${rise()}"><colgroup>${cg}</colgroup><thead><tr style="${rowH ? `height:${(Array.isArray(rowH) ? rowH[0] : rowH) * I}px` : ""}">${th}</tr></thead><tbody>${tr}</tbody></table>`;
};
// SVG arrows, collected per slide and drawn in one overlay
let ARW = [];
const arrow = (x1, y1, x2, y2, color = "#38bdf8", width = 2.5, dash = false, head = true) =>
  ARW.push(`<line x1="${x1 * I}" y1="${y1 * I}" x2="${x2 * I}" y2="${y2 * I}" stroke="${color}" stroke-width="${width}" ${dash ? 'stroke-dasharray="9 7"' : ""} ${head ? `marker-end="url(#ah${color.replace("#", "")})"` : ""} style="color:${color}"/>`);
const line = (x1, y1, x2, y2, color, width = 2) => arrow(x1, y1, x2, y2, color, width, false, false);
const svg = () => { const s = `<svg class="abs rise" width="1920" height="1080" style="left:0;top:0;overflow:visible;${rise()}">${ARW.join("")}</svg>`; ARW = []; return s; };
const hbars = (rows, x, y, w, { lw = 170, max, log = false, fmt = (v) => v } = {}) => {
  const f = (v) => (log ? Math.log10(v / 10) / Math.log10(max / 10) : v / max) * 100;
  return `<div class="bars rise" style="${st(x, y, w)}--lw:${lw}px;${rise()}">` + rows.map(([l, v, c]) => `<div class="row"><span>${l}</span><div class="bar" style="width:${f(v)}%;background:${c}"><b>${fmt(v)}</b></div></div>`).join("") + "</div>";
};
const head = (kicker, title) => `<div class="kicker rise" data-edit style="${rise()}">${kicker}</div><h1 class="title rise" data-edit style="${rise()}">${title}</h1>`;

const G = "var(--green)", Wt = "var(--water)", A = "var(--amber)", Rd = "var(--red)", P = "var(--pi)", Vi = "var(--violet)", Mu = "var(--muted)";
const HEX = { G: "#34d399", W: "#38bdf8", A: "#f59e0b", R: "#f87171", P: "#7aa7ff", V: "#a78bfa", M: "#8a9bb0" };

// Each slide: shot (3D scene from stage.js), dim (0..1 darkening), scrim, view (crop → rect, in inches),
// pins (chips tracking 3D anchors), leaders (lines from a fixed point to a 3D anchor), html, notes.
export function buildSlides() {
  const S = [];
  // Original slides 11 (node enclosure), 13 (AI model), 15 (LoRa), 16 (Security), 17 (Virtualization) removed on request.
  // Their content stays below; drop a number from DROP to bring a slide back.
  const DROP = new Set([11, 13, 15, 16, 17]);
  let NUM = 0;
  const add = (o, fn) => { NUM++; if (DROP.has(NUM)) return; D = 0; ARW = []; o.html = fn(); S.push(o); };

  // 1. TITLE
  add({ shot: "hero", scrim: "left", chrome: false, notes: "Introduce the team and guide. One line: each of the four field zones has its own ESP32 sensor node that reads the soil and sends the readings over LoRa to one Raspberry Pi 4. The Pi decides when and where to water." }, () => {
    const team = [["Shourya Singh Sisodiya"], ["Gaurav Pawar"], ["Saiyam Verma"], ["Kuldeep Singh Sisodiya"], ["Tanmay Joshi"]];
    return `<div class="logo rise" style="left:${0.6 * I}px;top:${0.45 * I}px;right:auto;${rise()}"><img src="assets/logo_piemr.png" alt="PIEMR logo"><img src="assets/logo_prestige.png" alt="Prestige logo"></div>` +
      tx("PROJECT PRESENTATION", 0.6, 1.55, 6, 0.3, "cap g", "letter-spacing:.3em;font-size:24px;") +
      tx("Edge-AI Smart Agriculture with Autonomous Irrigation", 0.6, 1.95, 6.3, 2.1, "h", "font:700 80px/1.1 var(--head);") +
      tx("Four-zone precision irrigation with ESP32 nodes, LoRa and a Raspberry Pi 4", 0.6, 4.1, 6.0, 0.7, "t", "font-size:34px;") +
      glass(0.6, 4.95, 6.3, 1.95, "dark") +
      tx(`<span class="cap g" style="font-size:22px">Guide&nbsp;&nbsp;</span><span class="h" style="font-size:30px">Dr. Sadhana Tiwari</span>`, 0.85, 5.08, 5.8, 0.35) +
      team.map((t, i) => tx(`<div class="h" style="font-size:25px">${t[0]}</div>`, 0.85 + (i < 3 ? 0 : 3.0), 5.5 + (i < 3 ? i : i - 3) * 0.45, 2.95, 0.42, "")).join("") +
      tx("www.piemr.edu.in · 0731-4013333, 4013329", 0.6, 7.05, 6, 0.25, "mut", "font-size:18px;");
  });

  // 2. PROBLEM: the core question
  add({ shot: "zones", scrim: "left", kicker: "Problem statement",
    pins: [["z1", "ZONE 1 · DRY", A], ["z2", "ZONE 2 · MODERATE", G], ["z3", "ZONE 3 · WET", Wt], ["z4", "ZONE 4 · DRY", A]],
    notes: "This is the question the whole project answers: which zone needs water, and how do we water only that zone? The render shows one field in four zones with different moisture. We break the problem into three questions: how we measure each zone (sensors and components), how readings reach the controller (LoRa to the Raspberry Pi), and how we decide when to water (the Pi's pipeline and flowchart)." }, () => {
    const qs = [["FaGaugeHigh", "Q1", "How do we measure each zone?", "One ESP32 node with a capacitive soil-moisture sensor in each of the four zones.", G],
      ["FaTowerBroadcast", "Q2", "How do we get those readings to the controller?", "Each node sends its readings over LoRa (433 MHz) to one Raspberry Pi 4.", Wt],
      ["FaCodeBranch", "Q3", "How do we decide when to water?", "The Pi checks each zone against its target and the safety rules, then opens only that zone's valve.", P]];
    return `<div class="kicker rise" data-edit style="${rise()}">Problem statement · the core question</div><h1 class="title rise" data-edit style="font-size:52px;line-height:1.15;max-width:${9.8 * I}px;${rise()}">How can we tell which zone needs water and irrigate only that zone?</h1>` +
      tx("Three questions guide the rest of this presentation:", 0.6, 2.2, 6.2, 0.3, "mut it", "font-size:27px;") +
      qs.map((q, i) => { const y = 2.72 + i * 1.02; return dot(q[0], 0.6, y, 0.62, q[4]) + tx(`<span style="color:${q[4]}">${q[1]}</span>&nbsp; ${q[2]}`, 1.4, y - 0.04, 6.0, 0.34, "h", "font-size:31px;white-space:nowrap;") + tx(q[3], 1.4, y + 0.32, 5.3, 0.6, "t", "font-size:25px;"); }).join("") +
      glass(0.6, 5.85, 6.1, 1.05, "dark") + tx(`<div class="cap a" style="font-size:20px">Why it matters</div><div class="h" style="font-weight:400;font-size:25px;line-height:1.3">Soil, shade and slope make zones dry at different rates. One fixed schedule over-waters wet zones and under-waters dry ones, and walking the field to open valves is slow.</div>`, 0.85, 5.93, 5.7, 0.9, "");
  });

  // 3. OBJECTIVES
  add({ shot: "hero", dim: 0.82, notes: "Five things we wanted the system to do. They follow the chain at the bottom: the sensor and ESP32 only measure and send, LoRa carries the readings, and the Raspberry Pi 4 makes the irrigation decision and drives the relay, pump and the selected valve. Safety checks run on the Pi, so irrigation works without internet." }, () => {
    const ob = [["o_probe", "Measure each zone", "Read soil moisture separately in four zones, one ESP32 node per zone."], ["o_lora", "Send readings over LoRa", "Each node sends its readings by LoRa to one Raspberry Pi 4."], ["o_pi", "Decide on the Pi", "The Pi checks every zone against its target and the safety rules."], ["o_valve", "Water only that zone", "One common pump and four valves; only the selected zone's valve opens."], ["o_tank", "Stay safe without internet", "Tank, rain and stale-data checks run locally on the Pi; no cloud needed."]];
    const steps = ["Soil sensor", "ESP32 reads", "LoRa link", "Pi 4 decides", "Relay driver", "Pump + valve"];
    steps.forEach((t, i) => { const x = 0.6 + i * 2.07; if (i < 5) arrow(x + 1.81, 6.42, x + 2.04, 6.42, HEX.M, 2.5); });
    return head("Objectives", "What we wanted the system to do") +
      ob.map((o, i) => { const x = 0.6 + i * 2.44, y = 1.7; return glass(x, y, 2.32, 4.15) + img(`assets/${o[0]}.webp`, x + 0.21, y + 0.12, 1.9, 1.9, o[1]) + tx("0" + (i + 1), x + 0.22, y + 2.05, 1, 0.3, "g h", "font-size:24px;letter-spacing:.15em;") + tx(o[1], x + 0.22, y + 2.35, 1.92, 0.6, "h", "font-size:32px;line-height:1.15;") + tx(o[2], x + 0.22, y + 2.95, 1.92, 1.15, "s", "font-size:25px;"); }).join("") +
      steps.map((t, i) => chip(t, 0.6 + i * 2.07, 6.2, 1.78, i === 3 ? G : Wt, { h: 0.45, size: 26 })).join("") + svg();
  });

  // 4. LITERATURE
  add({ shot: "chip", dim: 0.86, notes: "Three recent papers are closest to us: Baseca 2025 (LoRaWAN with an LSTM model), Ayat 2026 (ESP32 nodes over LoRa with ET0 and crop-stress rules) and Taueatsoala 2026 (an on-device model with a Raspberry Pi edge server, tested indoors). These describe other teams' systems, not ours." }, () => {
    const rows = [
      ["Baseca et al.", "2025", "Sensors", "Edge controller on LoRaWAN with an LSTM predicting soil moisture for deficit irrigation of almonds (35% ETc reduction).", "Needs LoRaWAN infrastructure and crop history; orchard-specific."],
      ["Ayat et al.", "2026", "IoT (MDPI)", "ESP32 nodes + LoRa; decisions from ET0, soil readings and crop water stress index; tested outdoors in Morocco.", "Index-based rules, not a trained AI model."],
      ["Taueatsoala et al.", "2026", "arXiv preprint", "TinyML on ESP32 with a Raspberry Pi edge server; gradient boosting reached R² = 0.997; MQTT on a LAN.", "Controlled environment only; no long-range radio."],
      ["Kasera &amp; Acharjee", "2024", "Internet of Things", "Comprehensive IoT edge-based smart irrigation system for tomato cultivation.", "Single-crop focus."],
      ["Del-Coco et al.", "2024", "Information", "Survey of machine learning for smart irrigation scheduling: how far the field has come.", "Review; no hardware built."],
      ["Wei et al.", "2024", "Human-Centric Intell. Syst.", "Review of AI in irrigation; argues for human-centred, explainable AI farmers can trust.", "Review; calls for user-facing design."],
    ].map((r) => [r[0], `<div style="text-align:center">${r[1]}</div>`, `<span class="mut it">${r[2]}</span>`, r[3], `<span class="r">${r[4]}</span>`]);
    return head("Literature survey · latest research", "What recent studies have already tried") +
      table(["Study", "Year", "Venue", "What it did", "Limitation for our goal"], rows, 0.6, 1.65, 12.13, [1.85, 0.65, 1.75, 5.05, 2.83], { rowH: [0.4, 0.74, 0.74, 0.74, 0.58, 0.58, 0.58] }) +
      tx("Summaries are drawn from each paper's abstract. Full citations on the References slide.", 0.6, 6.62, 10, 0.28, "mut it", "font-size:21px;");
  });

  // 5. GAP
  add({ shot: "chip", dim: 0.86, notes: "A dash means the abstract does not report it, not that the paper definitely lacks it. In our row, the trained AI model is marked in progress: today the Pi decides with threshold rules and safety checks." }, () => {
    const cols = ["Per-zone sensing", "Long-range LoRa", "Local decision (no cloud)", "Trained AI model", "Safety interlocks + manual override"];
    const rws = [["Baseca et al. 2025", [0, 1, 1, 1, 0]], ["Ayat et al. 2026", [0, 1, 1, 0, 0]], ["Taueatsoala et al. 2026", [0, 0, 1, 1, 0]], ["Our design", [1, 1, 1, 2, 1]]];
    const x0 = 0.6, lw = 3.1, cw = 1.8, y0 = 1.6;
    const yes = `<span style="color:var(--green)">${ICONS.FaCircleCheck}</span>`, no = `<span style="color:#4b6078">${ICONS.FaMinus}</span>`, plan = `<span style="color:var(--amber)">${ICONS.FaHourglassHalf}</span>`;
    const fill = (h) => h.replace("<svg", '<svg width="100%" height="100%" fill="currentColor"');
    return head("Research gap", "What existing work leaves out") +
      cols.map((c, j) => tx(c, x0 + lw + j * cw, y0, cw - 0.1, 0.7, "h", "font-size:25px;color:var(--body);text-align:center;display:flex;align-items:flex-end;justify-content:center;line-height:1.2;")).join("") +
      rws.map(([n, v], i) => { const y = y0 + 0.85 + i * 0.75, ours = i === 3;
        return `<div class="glass rise" style="${st(x0, y, 12.13, 0.62)}${ours ? "background:rgba(52,211,153,.16);border-color:rgba(52,211,153,.7);" : ""}${rise()}"></div>` + tx(n, x0 + 0.25, y, lw, 0.62, "h", "font-size:30px;display:flex;align-items:center;") +
          v.map((b, j) => `<div class="abs rise" style="${st(x0 + lw + j * cw + cw / 2 - 0.17, y + 0.14, 0.34, 0.34)}${rise()}">${fill(b === 2 ? plan : b ? yes : no)}</div>`).join(""); }).join("") +
      tx("✓ reported in the paper's abstract &nbsp;&nbsp; — not reported in the abstract", 0.6, 5.5, 5.6, 0.28, "mut it", "font-size:21px;") +
      `<div class="abs rise" style="${st(6.15, 5.52, 0.22, 0.22)}${rise()}">${fill(plan)}</div>` + tx("in progress in our design", 6.45, 5.5, 3, 0.28, "mut it", "font-size:21px;") +
      glass(0.6, 5.9, 12.13, 0.95, "dark") + dot("FaLightbulb", 0.82, 6.04, 0.66, A) +
      tx(`<b class="h">Gap we address:</b> a low-cost four-zone design. One ESP32 node per zone reads the soil, the readings travel over LoRa to a Raspberry Pi 4 that decides locally, and safety rules plus a manual override guard every valve. A trained AI model on the Pi is in progress.`, 1.7, 5.95, 10.85, 0.85, "t", "font-size:28px;display:flex;align-items:center;");
  });

  // 6. ARCHITECTURE
  const lab = [["l0", "FIELD", "4 × ESP32 + soil sensor: read and send", HEX.G, 1.455], ["l1", "LINK", "LoRa SX1278, 433 MHz readings", HEX.W, 4.13], ["l2", "GATEWAY", "Raspberry Pi 4: checks, decides, dashboard", HEX.P, 6.8], ["l3", "ACTUATION", "Relay → 4 solenoid valves + 1 pump", HEX.A, 9.45]];
  add({ shot: "layers", kicker: "System architecture", leaders: lab.map(([k, , , c, x]) => ({ key: k, from: [(x + 1.275) * I, 2.4 * I], dy: -50, color: c })),
    notes: "Left to right: the field nodes only read and send, LoRa carries the readings, the Raspberry Pi 4 makes every irrigation decision, then the relays drive the valves and the pump." }, () => {
    const desc = [["Sense", "Each node reads its zone's sensors and averages the readings."], ["Send", "The readings travel by LoRa to the Pi every cycle."], ["Decide", "The Pi validates the readings, runs the safety checks and picks the zone."], ["Water", "One valve opens at a time so the single pump keeps pressure."]];
    return head("System architecture", "How readings travel from soil to valve") +
      lab.map(([, a, b, c, x]) => glass(x, 1.55, 2.55, 0.85, "dark") + tx(`<div class="cap" style="color:${c};font-size:21px">${a}</div><div class="h" style="font-weight:500;font-size:24px;line-height:1.25">${b}</div>`, x + 0.15, 1.63, 2.3, 0.72, "")).join("") +
      desc.map((d, i) => { const x = 0.6 + i * 3.08; return glass(x, 5.65, 2.95, 1.2) + tx(`<div class="h" style="font-size:28px">${d[0]}</div>${d[1]}`, x + 0.2, 5.77, 2.6, 1.0, "t", "font-size:25px;"); }).join("");
  });

  // 7. PI PIPELINE (from Saiyam's diagram)
  add({ shot: "layers", dim: 0.9, notes: "This is Saiyam's pipeline diagram, updated to match how the system really works. Each ESP32 node reads its sensors, averages ten readings, builds a small packet with node ID, moisture, battery and a sequence number, sends it over LoRa and sleeps. The Raspberry Pi 4 receives the packet, validates it (right node, new sequence number, fresh), stores and calibrates the readings, runs the safety checks for stale data, low tank and rain, then makes the irrigation decision and sends the relay command. The water-flow sensor reports back so the Pi knows water is moving. Today the decision uses threshold rules; the AI model that learns zone demand from stored readings is in progress and will feed the same decision step." }, () => {
    const group = (t, x, y, w, h, c) => glass(x, y, w, h, "faint") + tx(t, x + 0.15, y + 0.08, w - 0.3, 0.25, "cap", `color:${c};font-size:18px;letter-spacing:.12em;white-space:nowrap;`);
    let h = head("Processing pipeline · Q3: how we decide when to water", "What happens on the Raspberry Pi");
    h += group("Field sensor subsystem", 0.5, 1.55, 12.3, 0.98, G);
    ["Soil moisture", "Rain", "Temp + humidity", "Light intensity", "Tank water level", "Soil pH / EC (optional)"].forEach((t, i) => { h += box(t, 0.68 + i * 2.02, 1.9, 1.9, 0.5, G); });
    h += group("ESP32 node · read + send", 0.5, 2.75, 3.3, 4.1, G);
    ["Read sensors (ADC)", "Average 10 readings", "Build packet: ID, moisture, battery, seq.", "Send over LoRa (433 MHz)", "Deep sleep ~10 min"].forEach((t, i) => { h += box(t, 0.68, 3.15 + i * 0.72, 2.94, 0.52, i === 3 ? G : Wt); if (i < 4) arrow(2.15, 3.67 + i * 0.72, 2.15, 3.87 + i * 0.72, HEX.M, 2); });
    arrow(2.15, 2.53, 2.15, 2.78, HEX.G, 3);
    arrow(3.62, 5.57, 4.48, 3.35, HEX.W, 3, true); h += tx("LoRa", 3.85, 3.0, 0.45, 0.25, "h it", "color:var(--water);font-size:20px;");
    h += group("Raspberry Pi 4 · decides", 4.3, 2.75, 3.8, 4.1, P);
    ["Receive LoRa packet", "Validate: ID, sequence, freshness", "Store + calibrate readings", "Safety checks: stale, tank, rain", "Irrigation decision (rules now, AI planned)", "Send relay command"].forEach((t, i) => { h += box(t, 4.48, 3.12 + i * 0.6, 3.44, 0.46, i === 4 ? G : P); if (i < 5) arrow(6.2, 3.58 + i * 0.6, 6.2, 3.72 + i * 0.6, HEX.M, 2); });
    h += group("Autonomous irrigation", 8.35, 2.75, 4.45, 2.0, A);
    h += box("Relay / MOSFET driver", 8.5, 3.15, 1.4, 0.55, A) + box("Solenoid valve", 10.1, 3.15, 1.15, 0.55, A) + box("Water pump", 11.45, 3.15, 1.2, 0.55, A) + box("Water-flow sensor", 11.0, 4.0, 1.65, 0.55, A);
    arrow(9.9, 3.42, 10.1, 3.42, HEX.A, 2); arrow(11.25, 3.42, 11.45, 3.42, HEX.A, 2); arrow(12.05, 3.7, 12.05, 4.0, HEX.A, 2); arrow(7.92, 6.35, 8.6, 3.7, HEX.A, 3);
    arrow(11.0, 4.28, 7.92, 4.55, HEX.W, 2.5, true); h += tx("flow feedback", 9.2, 4.1, 1.5, 0.25, "it", "color:var(--water);font-size:19px;");
    h += group("On the Pi · monitoring + AI model", 8.35, 4.95, 4.45, 1.9, Vi);
    h += box("Dashboard / database", 8.5, 5.35, 2.05, 0.5, Vi) + box("Alerts + manual override", 10.6, 5.35, 2.05, 0.5, Vi);
    h += box("AI model: train on stored readings, predict zone demand", 8.5, 6.05, 4.15, 0.55, A, { kind: "dash", size: 22 }) + chip("IN PROGRESS", 11.45, 5.9, 1.2, A, { h: 0.22, size: 17, solid: true });
    arrow(7.92, 5.15, 8.5, 5.6, HEX.V, 2.5, true); arrow(8.5, 6.4, 7.92, 5.82, HEX.A, 2.5, true);
    h += tx("Based on Saiyam's pipeline diagram, updated: the ESP32 only reads and sends; every decision is made on the Pi.", 0.6, 6.88, 9.5, 0.2, "mut it", "font-size:18px;");
    return h + svg();
  });

  // 8. FLOWCHART
  add({ shot: "layers", dim: 0.92, notes: "One cycle, drawn from Saiyam's flowchart notes. Each ESP32 reads and averages its sensors and sends the readings over LoRa. Everything inside the blue box runs on the Raspberry Pi 4. If the data is stale the zone is skipped and we get an alert. If the tank is low the pump is locked out. If rain is detected irrigation is postponed. Otherwise the Pi picks the driest zone below its target; today this uses threshold rules, and the AI model is in progress. The Pi sends the command to the relay, which starts the pump and opens only that zone's valve. The Pi keeps reading the zone until the target or the maximum runtime is reached, then stops the pump, closes the valve, rechecks and logs, and moves to the next zone." }, () => {
    let h = head("Flow chart · one irrigation cycle", "How one irrigation cycle runs");
    const L = (t, x, y, c) => tx(t, x, y, 0.5, 0.25, "lbl", `color:${c};font-size:21px;font-weight:700;`);
    const sq = "border-radius:3px;";
    h += box("Sensors in each zone", 0.6, 1.95, 1.75, 0.8, G, { kind: "term", size: 24 }) + box("ESP32: read + average", 2.65, 1.95, 1.9, 0.8, G, { size: 24 });
    arrow(2.35, 2.35, 2.65, 2.35, HEX.M);
    h += tx("The ESP32 only reads and sends. It makes no irrigation decision.", 0.6, 3.0, 3.95, 0.55, "mut it", "font-size:23px;");
    arrow(4.55, 2.35, 5.5, 2.35, HEX.W, 3.5, true); h += tx(`<b>LoRa</b><br>433 MHz`, 4.6, 2.43, 0.85, 0.42, "it", "color:var(--water);font-size:20px;text-align:center;line-height:1.1;");
    h += `<div class="abs rise" style="${st(5.3, 1.5, 7.55, 4.1)}border:2px dashed rgba(122,167,255,.7);background:rgba(122,167,255,.07);border-radius:14px;${rise()}"></div>`;
    h += tx("Raspberry Pi 4 · the irrigation decision happens here", 5.45, 1.57, 7.3, 0.25, "cap", "color:var(--pi);font-size:20px;letter-spacing:.12em;white-space:nowrap;");
    h += box("Receive packet", 5.5, 1.95, 1.5, 0.8, P, { size: 24 });
    h += box("Data fresh?", 7.25, 1.8, 1.6, 1.1, A, { kind: "dec", size: 23 }) + box("Tank level OK?", 9.15, 1.8, 1.6, 1.1, A, { kind: "dec", size: 23 }) + box("Rain detected?", 11.05, 1.8, 1.6, 1.1, A, { kind: "dec", size: 23 });
    arrow(7.0, 2.35, 7.25, 2.35, HEX.M); arrow(8.85, 2.35, 9.15, 2.35, HEX.M); arrow(10.75, 2.35, 11.05, 2.35, HEX.M);
    h += L("yes", 8.83, 2.0, G) + L("yes", 10.73, 2.0, G);
    h += box("Skip zone, alert: stale data", 7.15, 3.3, 1.8, 0.62, Rd, { size: 22 }) + box("Pump lockout, alert: tank low", 9.05, 3.3, 1.8, 0.62, Rd, { size: 22 }) + box("Postpone irrigation", 10.95, 3.3, 1.6, 0.62, Wt, { size: 22 });
    arrow(8.05, 2.9, 8.05, 3.3, HEX.R); h += L("no", 8.12, 2.95, Rd);
    arrow(9.95, 2.9, 9.95, 3.3, HEX.R); h += L("no", 10.02, 2.95, Rd);
    arrow(11.85, 2.9, 11.85, 3.3, HEX.W); h += L("yes", 11.92, 2.95, Wt);
    line(12.65, 2.35, 12.75, 2.35, HEX.M, 2.5); line(12.75, 2.35, 12.75, 4.65, HEX.M, 2.5); arrow(12.75, 4.65, 12.5, 4.65, HEX.M, 2.5); h += L("no", 12.45, 2.0, G);
    h += box("Irrigation decision: pick the driest zone below its target", 8.8, 4.25, 3.7, 0.8, G, { size: 24 });
    h += tx("threshold rules now · AI model in progress", 8.8, 5.1, 3.7, 0.3, "a it", "font-size:21px;text-align:center;");
    arrow(8.8, 4.5, 3.9, 4.5, HEX.A, 3.5); h += tx("command to relay", 5.5, 4.2, 2.0, 0.26, "a it", "font-size:21px;");
    h += box("Relay → pump on + selected zone valve open", 0.6, 4.25, 3.3, 0.8, A, { size: 24 });
    h += box("Pi: target reached or max runtime?", 0.95, 5.25, 2.6, 0.95, A, { kind: "dec", size: 21 });
    arrow(2.25, 5.05, 2.25, 5.25, HEX.M);
    line(3.55, 5.72, 4.25, 5.72, HEX.M, 2.5); line(4.25, 5.72, 4.25, 4.9, HEX.M, 2.5); arrow(4.25, 4.9, 3.9, 4.9, HEX.M, 2.5);
    h += tx("no: keep watering", 3.6, 5.85, 1.6, 0.26, "mut it", "font-size:21px;");
    h += box("Stop pump, close valve, recheck, log", 0.6, 6.42, 3.3, 0.5, Wt, { size: 23 });
    arrow(2.25, 6.2, 2.25, 6.42, HEX.M); h += L("yes", 2.4, 6.19, G);
    h += tx("then the next zone, then the next cycle", 4.05, 6.55, 3.2, 0.28, "it", "color:var(--water);font-size:21px;");
    h += glass(7.3, 5.85, 5.55, 0.88, "dark") + tx(`<div class="cap g" style="font-size:20px">Fail-safe</div><div class="h" style="font-weight:400;font-size:24px;line-height:1.3">If any check fails, the pump stays off and every valve stays closed. Manual override is available from the dashboard.</div>`, 7.5, 5.92, 5.2, 0.76, "");
    return h + svg();
  });

  // 9. COMPONENTS
  add({ shot: "compare", dim: 0.86, notes: "Every part is off-the-shelf. LoRa count is four nodes plus one at the gateway. All images are 3D renders made for this deck." }, () => {
    const parts = [["o_pi", "Raspberry Pi 4", "1"], ["o_esp32", "ESP32 DevKit", "4"], ["o_lora", "LoRa SX1278 433 MHz", "4 + 1"], ["o_relay", "Relay / MOSFET driver", "1 set"], ["o_probe", "Capacitive soil sensor", "4"], ["o_dht", "DHT11 temp + humidity", "1"], ["o_rain", "Rain sensor", "1"], ["o_level", "Water-level sensor", "1"], ["o_valve", "Solenoid valve", "4"], ["o_pump", "12 V DC pump", "1"], ["o_flow", "Water-flow sensor", "1"], ["o_battery", "Li-ion cells + 12 V supply", "as needed"]];
    const tw = 1.92, th = 2.42;
    return head("Components used", "The parts we used") +
      parts.map((p, i) => { const x = 0.6 + (i % 6) * (tw + 0.122), y = 1.6 + Math.floor(i / 6) * (th + 0.15); return glass(x, y, tw, th) + img(`assets/${p[0]}.webp`, x + 0.24, y + 0.06, 1.44, 1.44, p[1]) + tx(p[1], x + 0.1, y + 1.48, tw - 0.2, 0.48, "h", "font-size:24px;text-align:center;display:flex;align-items:center;justify-content:center;line-height:1.15;") + chip("× " + p[2], x + tw / 2 - 0.55, y + 2.04, 1.1, G, { h: 0.28, size: 21 }); }).join("") +
      tx("Also: light-intensity sensor, optional soil pH / EC probe, voltage regulators, breadboard and jumper wires.", 0.6, 6.68, 12, 0.28, "mut it", "font-size:22px;");
  });

  // 10. ESP32 vs PI
  add({ shot: "compare", view: { crop: [0.08, 0.18, 0.84, 0.66], rect: [6.35, 1.5, 6.5, 3.06] }, notes: "The ESP32 is cheap and sleeps at microamps, so it suits a battery node: it wakes, reads its sensors ten times, sends the readings over LoRa and sleeps about ten minutes. It makes no decisions. The Raspberry Pi runs Linux and Python, so it receives every zone's readings, runs the safety checks, decides which zone to water, sends the pump and valve commands and hosts the dashboard. The AI model will also run on the Pi; it is in progress." }, () => {
    const dc = [["Wake", 0.8], ["Read ×10", 1.05], ["Send readings over LoRa", 2.0], ["Sleep ~10 min", 1.25]];
    let cx = 0.6, chips = "";
    dc.forEach(([t, w], i) => { chips += chip(t, cx, 5.92, w, i === 2 ? G : Wt, { h: 0.38, size: 21 }); if (i < 3) arrow(cx + w + 0.02, 6.11, cx + w + 0.13, 6.11, HEX.M, 2); cx += w + 0.15; });
    return head("ESP32 vs Raspberry Pi comparison", "What the ESP32 does and what the Pi does") +
    chip("ESP32", 7.2, 4.45, 1.3, G, { size: 22, solid: true }) + chip("Raspberry Pi 4", 10.35, 4.45, 1.9, P, { size: 22, solid: true }) +
    table(["", "ESP32", "Raspberry Pi 4"], [["Type", "Microcontroller (SoC)", "Single-board computer"], ["CPU", "Dual-core Xtensa LX6, 240 MHz", "Quad-core Cortex-A72, 1.5–1.8 GHz"], ["Memory", "520 KB SRAM, 4 MB flash", "2–8 GB RAM, microSD"], ["Software", "Arduino / FreeRTOS", "Linux, Python, MQTT, decision logic"], ["Sleep", "Deep sleep ~10 µA", "No true sleep"], ["Our role", '<b class="g">Read sensors, send readings over LoRa (no decisions)</b>', '<b style="color:var(--pi)">Check safety, decide irrigation, send pump/valve commands, dashboard; AI model in progress</b>']], 0.6, 1.6, 5.5, [1.05, 2.15, 2.3], { rowH: [0.4, 0.5, 0.5, 0.5, 0.5, 0.42, 0.95] }) +
    tx("ESP32 duty cycle", 0.6, 5.6, 4, 0.25, "cap g") + chips +
    glass(6.35, 4.9, 3.18, 1.98) + glass(9.67, 4.9, 3.18, 1.98) +
    tx("Typical active power (W)", 6.35, 5.02, 3.18, 0.3, "", "text-align:center;font-size:23px;") + hbars([["Raspberry Pi 4", 4.0, HEX.P], ["ESP32", 0.5, HEX.G]], 6.45, 5.45, 2.45, { lw: 150, max: 5.2, fmt: (v) => v.toFixed(1) }) +
    tx("Approx. board price (₹)", 9.67, 5.02, 3.18, 0.3, "", "text-align:center;font-size:23px;") + hbars([["Raspberry Pi 4", 5500, HEX.P], ["ESP32", 450, HEX.G]], 9.77, 5.45, 2.3, { lw: 150, max: 7500, fmt: (v) => "₹" + v.toLocaleString("en-IN") }) +
    tx("Power and price are typical approximate figures; actual values depend on load, model and seller.", 0.6, 6.45, 5.5, 0.45, "mut it", "font-size:21px;") + svg();
  });

  // 11. NODE EXPLODED (live)
  add({ shot: "node", explode: true, notes: "Exploded view of one node: lid, LoRa radio with antenna, ESP32, battery, enclosure and the capacitive soil sensor. The node wakes, averages ten readings, sends a small LoRa packet and sleeps. Press X to assemble or explode." }, () =>
    head("One module · ESP32 sensor node", "One battery-powered node per zone") +
    `<div id="nodeLabels"></div><button class="btn3d" id="explodeBtn" style="${st(0.6, 6.45)}">Assemble</button>` +
    glass(8.15, 1.55, 4.6, 5.3, "dark") + tx("Example wiring · SX1278 → ESP32", 8.4, 1.72, 4.2, 0.25, "cap g") +
    table(["SX1278", "ESP32"], [["NSS / CS", "GPIO 5"], ["SCK", "GPIO 18"], ["MISO", "GPIO 19"], ["MOSI", "GPIO 23"], ["RST", "GPIO 14"], ["DIO0 (IRQ)", "GPIO 26"], ["Soil sensor", "GPIO 34 (ADC)"]], 8.4, 2.05, 4.1, [2.0, 2.1], { rowH: 0.31, size: 23 }) +
    tx("Duty cycle", 8.4, 4.65, 4.2, 0.25, "cap g") + ["Wake", "Read ×10", "Send readings over LoRa", "Sleep ~10 min"].map((t, i) => chip(t, 8.4 + i * 1.04, 4.98, 0.98, i === 2 ? G : Wt, { h: 0.36, size: 19 })).join("") +
    tx("Packet &amp; units", 8.4, 5.55, 4.2, 0.25, "cap g") +
    tx(`<b class="h">Node ID</b> 1–4 &nbsp; <b class="h">Moisture</b> % &nbsp; <b class="h">Battery</b> V<br><b class="h">Sequence</b> count &nbsp; <b class="h">Signal</b> RSSI dBm`, 8.4, 5.85, 4.2, 0.65, "t", "font-size:25px;") +
    tx("Pin numbers are a common example mapping; final pins follow our board layout.", 8.4, 6.5, 4.2, 0.3, "mut it", "font-size:19px;"));

  // 12. APPROACHES COMPARED
  add({ shot: "chip", scrim: "right", notes: "Three ways to irrigate. Manual depends on someone walking the field. A fixed timer waters on schedule whatever the soil says. Our system decides on the Raspberry Pi from each zone's readings, with tank, rain and stale-data checks, and works without internet. Learning soil and crop patterns is planned: the AI model is in progress, so we do not claim it yet. What we have verified is zone-wise valve control and pump response on the wired bench demo. Manual override stays available." }, () => {
    const cols = [["Manual", Mu], ["Fixed timer / threshold", Wt], ["Our system (Pi decides)", G]];
    const crit = ["Response to a dry zone", "Uses rain and tank status", "Learns soil and crop patterns", "Works without internet", "Labour needed"];
    const vals = [["Hours to days", "Next timer slot", "Next node cycle (~10 min)"], ["Farmer's judgement", "Usually no", "Yes, as safety checks"], ["No", "No", "Planned: AI model in progress"], ["Yes", "Yes", "Yes, runs on the local Pi"], ["High", "Low", "Low"]];
    const x0 = 5.35, lw = 2.25, cw = 1.7;
    crit.forEach((c, i) => line(x0, 2.35 + i * 0.68 - 0.04, x0 + lw + 3 * cw, 2.35 + i * 0.68 - 0.04, "#2a4058", 1));
    return head("Irrigation approaches · manual vs fixed rules vs ours", "How the irrigation approaches compare") + svg() +
      `<div class="glass rise" style="${st(x0 + lw + 2 * cw - 0.05, 1.6, cw + 0.1, 4.2)}background:rgba(52,211,153,.14);border-color:rgba(52,211,153,.7);${rise()}"></div>` +
      cols.map(([t, c], j) => tx(t, x0 + lw + j * cw, 1.68, cw, 0.55, "h", `color:${c};font-size:26px;text-align:center;display:flex;align-items:center;justify-content:center;line-height:1.15;`)).join("") +
      crit.map((c, i) => { const y = 2.35 + i * 0.68; return tx(c, x0, y, lw - 0.1, 0.6, "h", "font-size:27px;display:flex;align-items:center;line-height:1.15;") + vals[i].map((v, j) => tx(v, x0 + lw + j * cw + 0.05, y, cw - 0.1, 0.6, j === 2 ? "h" : "", `font-size:24px;text-align:center;display:flex;align-items:center;justify-content:center;line-height:1.15;${j === 2 && i === 2 ? "color:var(--amber);" : ""}`)).join(""); }).join("") +
      glass(x0, 5.95, 7.35, 0.7, "dark") + tx(`<b class="a">Where the AI model fits (in progress):</b> on the Pi, predicting each zone's demand, spotting faulty sensors and timing irrigation around rain.`, x0 + 0.2, 5.97, 7.0, 0.66, "t", "font-size:25px;display:flex;align-items:center;") +
      glass(x0, 6.68, 7.35, 0.36, "dark") + tx("Verified on the wired bench demo: zone-wise valve control and pump response. ~10 min = node sleep interval.", x0 + 0.15, 6.71, 7.1, 0.3, "it", "font-size:19px;");
  });

  // 13. AI MODEL
  add({ shot: "pipeline", view: { crop: [0.1, 0.14, 0.8, 0.6], rect: [2.4, 1.35, 8.5, 3.4] }, notes: "The model is trained on the Raspberry Pi from historical sensor data, quantised to int8 and deployed as TensorFlow Lite Micro. The ESP32 runs it every cycle. Safety rules always have the final say. We will report accuracy only after training and testing on our own prototype data." }, () => {
    const steps = [["FaDatabase", "Inputs", "Soil moisture, temp, humidity, light, rain, optional pH/EC"], ["FaSliders", "Preprocess", "Filter, calibrate, extract and normalise features"], ["FaBrain", "Model", "Small network trained on the Pi, quantised to int8"], ["FaListCheck", "Output", "Per zone: irrigate or not, with a confidence score"], ["FaShieldHalved", "Safety layer", "Rules veto: tank low, stale data, max runtime, rain"]];
    return head("AI model · decision-making", "TinyML on each ESP32 predicts zone need") +
      chip("Raspberry Pi 4 · train", 2.9, 4.4, 2.4, P, { size: 22, solid: true }) + chip("deploy TFLite Micro", 5.55, 1.62, 2.2, G, { size: 22, solid: true }) + chip("ESP32 · infer", 8.6, 4.4, 1.8, G, { size: 22, solid: true }) +
      steps.map((s, i) => { const x = 0.6 + i * 2.45; return glass(x, 4.95, 2.32, 1.42) + dot(s[0], x + 0.15, 5.07, 0.5, i === 2 ? G : Wt) + tx(s[1], x + 0.75, 5.1, 1.5, 0.4, "h", "font-size:28px;display:flex;align-items:center;") + tx(s[2], x + 0.15, 5.62, 2.05, 0.72, "s", "font-size:23px;"); }).join("") +
      tx(`<b class="h">Modes:</b> <b class="g">Edge AI (default)</b> · threshold fallback if the model is unavailable · <b class="a">manual override</b> from the dashboard.`, 0.6, 6.47, 12.1, 0.3, "t", "font-size:25px;");
  });

  // 14. IRRIGATION
  add({ shot: "hydraulics", view: { crop: [0.06, 0.12, 0.9, 0.72], rect: [0.4, 1.4, 7.4, 3.33] },
    pins: [["tank", "Tank + level", Wt, -118, 223], ["pump", "12 V pump", Wt, -72, 223], ["valves", "Solenoid valves", Wt, -72, 223], ["zones", "Zone beds", Wt, -72, 223]],
    notes: "Hydraulics: tank, one pump, a flow sensor, a manifold and four solenoid valves; one valve opens at a time, on the Pi's command. In the example, zones 1, 4 and 2 are below target and are watered driest first; zone 3 is skipped." }, () => {
    const rules = [["FaArrowDownWideShort", "Priority scheduling", "Zones below target are queued, driest first."], ["FaStopwatch", "Maximum runtime", "Each valve has a time cap even if the target is not reached."], ["FaTriangleExclamation", "Dry-run protection", "Pump is locked out when the tank level is low."], ["FaRotate", "Re-check + flow feedback", "Moisture and water flow are checked before the next zone opens."]];
    const z = [["Zone 1", 18, 30], ["Zone 2", 24, 32], ["Zone 3", 34, 30], ["Zone 4", 21, 28]];
    return head("Irrigation mechanism", "How one pump waters four zones, driest first") +
      rules.map((r, i) => { const x = 0.6 + (i % 2) * 3.65, y = 4.95 + Math.floor(i / 2) * 0.98; return glass(x, y, 3.5, 0.86) + `<div class="abs rise" style="${st(x + 0.15, y + 0.22, 0.4, 0.4)}color:var(--water);${rise()}">${ICONS[r[0]].replace("<svg", '<svg width="100%" height="100%" fill="currentColor"')}</div>` + tx(`<div class="h">${r[1]}</div><div style="font-size:22px">${r[2]}</div>`, x + 0.68, y + 0.08, 2.72, 0.72, "t", "line-height:1.2;"); }).join("") +
      glass(8.1, 1.55, 4.65, 5.3) + tx("Moisture vs target (illustrative)", 8.1, 1.75, 4.65, 0.3, "", "text-align:center;font-size:24px;") +
      `<div class="cols rise" style="${st(8.1, 2.3, 4.65, 2.6)}justify-content:center;gap:34px;${rise()}">` + z.map(([n, m, t]) => `<div class="grp"><div class="c" style="width:42px;height:${m * 9}px;background:var(--amber)"><b>${m}</b></div><div class="c" style="width:42px;height:${t * 9}px;background:#4b6078"><b>${t}</b></div><i>${n}</i></div>`).join("") + "</div>" +
      tx(`<span style="color:var(--amber)">■</span> Measured moisture % &nbsp;&nbsp; <span style="color:#4b6078">■</span> Target %`, 8.1, 5.28, 4.65, 0.3, "mut", "text-align:center;font-size:21px;") +
      tx(`<b class="h">Order, driest first:</b> <b class="a">Z1 → Z4 → Z2</b> &nbsp; (Z3 is wet)`, 8.35, 5.75, 4.3, 0.35, "t", "font-size:28px;") +
      tx("Example values, not field measurements.", 8.35, 6.2, 4.3, 0.3, "mut it", "font-size:21px;");
  });

  // 15. LORA
  add({ shot: "lora", view: { crop: [0.28, 0.08, 0.68, 0.78], rect: [6.55, 1.45, 6.25, 4.0] }, notes: "LoRa trades data rate for range and battery life, which suits a few bytes every ten minutes. Alternatives: ESP-NOW for small plots, Zigbee mesh, NB-IoT with cellular coverage, or RS-485 cables." }, () => {
    const why = [["FaRulerHorizontal", "Long range", "Roughly 2–15 km in open rural areas."], ["FaBatteryFull", "Very low power", "Nodes send a few bytes and sleep."], ["FaSignal", "No SIM, no router", "Licence-free 433 MHz band in India."]];
    return head("LoRa purpose · alternative ways", "LoRa reaches kilometres; Wi-Fi reaches metres") +
      why.map((w, i) => { const y = 1.65 + i * 0.68; return dot(w[0], 0.6, y, 0.52, i ? Wt : G) + tx(`<b class="h">${w[1]}</b>&nbsp; ${w[2]}`, 1.28, y + 0.02, 5.0, 0.5, "t", "font-size:27px;display:flex;align-items:center;"); }).join("") +
      glass(0.6, 3.8, 5.75, 3.05) + tx("Typical outdoor range in metres (log scale)", 0.6, 3.95, 5.75, 0.3, "", "text-align:center;font-size:23px;") +
      hbars([["NB-IoT", 10000, "#4b6078"], ["LoRa", 5000, HEX.G], ["Zigbee", 100, "#4b6078"], ["Wi-Fi", 100, "#4b6078"], ["Bluetooth LE", 50, "#4b6078"]], 0.8, 4.35, 4.6, { lw: 150, max: 100000, log: true, fmt: (v) => v.toLocaleString("en-IN") }) +
      tx("Typical line-of-sight figures; vary with antenna, terrain and settings.", 0.8, 6.5, 5.4, 0.28, "mut it", "font-size:19px;") +
      table(["Alternative", "Strength", "Drawback for our farm"], [["ESP-NOW", "No extra module, peer-to-peer", '<span class="r">A few hundred metres</span>'], ["Zigbee mesh", "Mesh extends coverage", '<span class="r">Many relay nodes needed</span>'], ["NB-IoT / 4G", "Very long range, cloud-ready", '<span class="r">SIM, data fees, coverage</span>'], ["Wired RS-485", "Reliable, up to ~1.2 km", '<span class="r">Cables must be laid</span>']], 6.55, 5.4, 6.2, [1.45, 2.4, 2.35], { size: 22, hsize: 23, rowH: 0.29 });
  });

  // 16. SECURITY
  add({ shot: "shield", scrim: "right", notes: "Each threat is paired with one defence. Missing or suspicious data never opens a valve." }, () => {
    const items = [["FaUserSecret", "Fake sensor packets", "AES-128 encrypted payload + node ID check"], ["FaRepeat", "Replayed old packets", "Sequence counter and timestamp; old packets dropped"], ["FaKey", "Unauthorised MQTT access", "Broker login, LAN-only, TLS where possible"], ["FaMicrochip", "Tampered firmware", "ESP32 secure boot and flash encryption"], ["FaSignal", "Jamming or lost link", "Freshness timeout; no data means no watering"], ["FaUserLock", "Dashboard misuse", "Login required; manual commands are logged"]];
    return head("Security", "Layered security protects every link") +
      items.map((it, i) => { const x = 5.6 + (i % 2) * 3.63, y = 1.6 + Math.floor(i / 2) * 1.54; return glass(x, y, 3.5, 1.42, "dark") + dot(it[0], x + 0.18, y + 0.2, 0.56, i % 2 ? Wt : G) + tx(it[1], x + 0.9, y + 0.18, 2.55, 0.32, "h", "font-size:26px;white-space:nowrap;") + tx(`<b class="g">Defence:</b> ${it[2]}`, x + 0.9, y + 0.55, 2.5, 0.8, "s", "font-size:24px;"); }).join("") +
      glass(5.6, 6.3, 7.13, 0.58, "dark") + tx(`<b class="g">Fail-safe default:</b> <span class="h" style="font-weight:400">if anything is uncertain, the pump stays off and every valve stays closed.</span>`, 5.8, 6.3, 6.85, 0.58, "t", "display:flex;align-items:center;font-size:24px;");
  });

  // 17. VIRTUALIZATION
  add({ shot: "stack", scrim: "right", notes: "Each gateway service runs in its own container. A virtual field simulator lets us replay edge cases like a silent sensor or a low tank." }, () =>
    head("Virtualization model", "Containers and a virtual field make testing safe") +
    ["Containers: Mosquitto · model trainer · dashboard · database", "Docker engine", "Raspberry Pi OS (64-bit Linux)", "Raspberry Pi 4 hardware"].map((t, i) => tx(t, 5.6, 1.75 + i * 0.5, 3.4, 0.4, "h", "font-size:24px;display:flex;align-items:center;line-height:1.2;")).join("") +
    glass(9.15, 1.6, 3.6, 2.3, "dark") + tx(`<div class="g h" style="font-size:28px;margin-bottom:6px">Why containers</div><p style="margin:0 0 8px"><b class="h">Isolated services:</b> a dashboard crash cannot stop irrigation control.</p><p style="margin:0"><b class="h">Quick restore:</b> rebuild the gateway from one compose file.</p>`, 9.35, 1.75, 3.25, 2.05, "t", "font-size:25px;") +
    glass(5.6, 4.1, 7.15, 2.75, "dark") + tx(`<div class="h" style="font-size:32px">Virtual field (digital twin)</div>A small simulator publishes fake zone readings to MQTT, exactly like real nodes, so the decision logic can be tested before hardware is in the field.`, 5.85, 4.25, 6.7, 1.15, "t") +
    ["Zone dries out quickly", "Sensor goes silent", "Tank runs low mid-cycle", "Rain starts during irrigation"].map((t, i) => chip(t, 5.85 + (i % 2) * 3.35, 5.55 + Math.floor(i / 2) * 0.55, 3.2, Wt, { h: 0.4, size: 23 })).join(""));

  // 18. PROTOTYPE
  add({ shot: "hero", dim: 0.86, notes: "Four of six milestones work today, on a wired bench demo: the ESP32 boards and the Pi talk over wires, readings arrive, the right zone gets water and the pump follows zone commands. The AI model on the Pi is in progress. Next is the full four-zone system over LoRa, then field testing." }, () => {
    const s = [["Done", "Wired link between two ESP32 boards and the Raspberry Pi 4", G], ["Done", "Sensor data sent and received between nodes and the Pi", G], ["Done", "Zone-wise control verified: water reaches the right zone", G], ["Done", "Pump responds to zone-specific irrigation commands", G], ["In progress", "AI model on the Pi for irrigation decisions", A], ["Next", "Full four-zone system over LoRa, then field testing", Wt]];
    return head("Prototype status", "What works today and what's next") +
      glass(0.55, 1.55, 6.3, 3.6) + img("assets/prototype.jpg", 0.65, 1.65, 6.1, 3.4, "Bench prototype: ESP32 on a breadboard wired to a Raspberry Pi 4, pump and sensors", "object-fit:cover;border-radius:10px;") +
      tx(`<b class="g">Today:</b> wired bench demo (ESP32, Raspberry Pi 4, pump, sensors). &nbsp; <b style="color:var(--water)">Next:</b> four zones over LoRa, then field tests.`, 0.6, 5.22, 6.3, 0.3, "t", "font-size:21px;") +
      tx("Milestones complete", 0.6, 5.75, 4, 0.25, "cap g") +
      `<div class="abs rise" style="${st(0.6, 6.1, 6.2, 0.4)}border-radius:30px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);overflow:hidden;${rise()}"><div style="height:100%;width:66.7%;background:var(--green);border-radius:30px;display:flex;align-items:center;justify-content:flex-end;padding-right:24px;font-weight:700;color:var(--ink);font-size:26px">4 of 6</div></div>` +
      s.map((r, i) => { const y = 1.6 + i * 0.86; return glass(7.15, y, 5.6, 0.74) + chip(r[0], 7.32, y + 0.2, 1.35, r[2], { size: 22 }) + tx(r[1], 8.85, y, 3.8, 0.74, "h", "font-weight:400;font-size:26px;display:flex;align-items:center;line-height:1.2;"); }).join("");
  });

  // 19. ADVANTAGES
  add({ shot: "heroNight", dim: 0.8, notes: "Advantages come from per-zone sensing and local decisions on the Pi. Future scope adds forecasts, crop-specific models, a mobile app, cameras, solar power and leak detection." }, () => {
    const adv = [["FaDroplet", "Water only where needed"], ["FaBolt", "Fast local decisions"], ["FaPersonDigging", "Less manual work"], ["FaWifi", "Works without internet"], ["FaChartLine", "Data for every zone"], ["FaPuzzlePiece", "Add zones by adding nodes"]];
    const fut = [["FaCloudSunRain", "Weather-forecast input"], ["FaSeedling", "Crop-specific models"], ["FaMobileScreen", "Mobile app alerts"], ["FaCamera", "Camera-based crop health"], ["FaSolarPanel", "Solar-powered nodes"], ["FaMagnifyingGlass", "Leak detection from flow data"]];
    const col = (list, x, hd, c) => glass(x, 1.6, 5.95, 5.25) + tx(hd, x + 0.35, 1.8, 5, 0.45, "h", "font:700 40px var(--head);") + list.map((l, i) => { const xx = x + 0.35 + (i % 2) * 2.8, yy = 2.6 + Math.floor(i / 2) * 1.35; return dot(l[0], xx, yy, 0.7, c) + tx(l[1], xx + 0.85, yy - 0.05, 1.85, 0.8, "h", "font-size:28px;display:flex;align-items:center;line-height:1.2;"); }).join("");
    return head("Advantages &amp; future scope", "What it offers and where it can go") + col(adv, 0.6, "Advantages", G) + col(fut, 6.78, "Future scope", Wt);
  });

  // 20. REFERENCES
  add({ shot: "heroNight", dim: 0.9, notes: "Journal references were checked against Crossref. Reference 3 is a preprint." }, () => {
    const refs = [
      'C. Cambra Baseca et al., "Edge-Computing Smart Irrigation Controller Using LoRaWAN and LSTM for Predictive Controlled Deficit Irrigation," <i>Sensors</i>, vol. 25, 7079, 2025. doi:10.3390/s25227079',
      'Y. Ayat et al., "Design and Experimental Validation of a Low-Power IoT-Based Smart Irrigation System Using LoRa, ET0, and Crop Water Stress Index," <i>IoT</i>, vol. 7, 59, 2026. doi:10.3390/iot7030059',
      'K. Taueatsoala et al., "TinyML-Enabled IoT for Sustainable Precision Irrigation," arXiv:2601.13054, 2026 (preprint).',
      'R. K. Kasera and T. Acharjee, "A Comprehensive IoT Edge Based Smart Irrigation System for Tomato Cultivation," <i>Internet of Things</i>, vol. 28, 101356, 2024. doi:10.1016/j.iot.2024.101356',
      'M. Del-Coco et al., "Machine Learning for Smart Irrigation in Agriculture: How Far along Are We?" <i>Information</i>, vol. 15, 306, 2024. doi:10.3390/info15060306',
      'A. Younes et al., "The Application of Machine Learning Techniques for Smart Irrigation Systems: A Systematic Literature Review," <i>Smart Agricultural Technology</i>, vol. 7, 100425, 2024. doi:10.1016/j.atech.2024.100425',
      'L. Colizzi et al., "Artificial Intelligence and IoT for Water Saving in Agriculture: A Systematic Review," <i>Smart Agricultural Technology</i>, vol. 11, 101008, 2025. doi:10.1016/j.atech.2025.101008',
      'H. Wei et al., "Irrigation with Artificial Intelligence: Problems, Premises, Promises," <i>Human-Centric Intelligent Systems</i>, vol. 4, pp. 187–205, 2024. doi:10.1007/s44230-024-00072-4',
      'K. I. M. Abuzanouneh et al., "Design of Machine Learning Based Smart Irrigation System for Precision Agriculture," <i>Computers, Materials &amp; Continua</i>, vol. 72, pp. 109–124, 2022. doi:10.32604/cmc.2022.022648',
      "Raspberry Pi Ltd., Raspberry Pi Documentation, raspberrypi.com/documentation · Espressif Systems, ESP-IDF Programming Guide (ESP32), docs.espressif.com",
    ];
    return head("Sources", "References") + glass(0.6, 1.55, 12.13, 5.35, "faint") +
      tx(`<ol style="margin:0;padding-left:44px">${refs.map((r) => `<li style="margin-bottom:9px">${r}</li>`).join("")}</ol>`, 0.85, 1.72, 11.7, 5.05, "", "font-size:24px;line-height:1.3;");
  });

  // 21. THANK YOU
  add({ shot: "heroNight", scrim: "bottom", chrome: false, notes: "Close with the three takeaways, then take questions." }, () =>
    tx("Thank you", 0.6, 4.1, 12.13, 1.0, "h", "font:700 108px/1 var(--head);text-align:center;") +
    tx("Questions and suggestions are welcome", 0.6, 5.12, 12.13, 0.45, "t", "font-size:36px;text-align:center;") +
    [["Sense per zone", "ESP32 + soil sensor"], ["Send over LoRa", "433 MHz, no internet"], ["Decide on the Pi", "safety checks first"]].map((t, i) => { const x = 1.95 + i * 3.2; return glass(x, 5.75, 3.0, 0.85, "dark") + tx(`<div class="h" style="font-size:30px">${t[0]}</div><div class="g" style="font-size:24px">${t[1]}</div>`, x, 5.75, 3.0, 0.85, "", "text-align:center;display:flex;flex-direction:column;justify-content:center;"); }).join("") +
    tx("Guide: Dr. Sadhana Tiwari · Shourya Singh Sisodiya · Gaurav Pawar · Saiyam Verma · Kuldeep Singh Sisodiya · Tanmay Joshi", 0.6, 6.85, 12.13, 0.3, "mut", "font-size:22px;text-align:center;"));

  return S;
}
