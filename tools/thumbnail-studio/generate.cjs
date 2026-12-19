const fs = require("fs");
const path = require("path");
const { createSVGWindow } = require("svgdom");
const { SVG, registerWindow } = require("@svgdotjs/svg.js");
const rough = require("roughjs");
const { optimize } = require("svgo");

const NS = "http://www.w3.org/2000/svg";
const INK = "#101010";
const CHARCOAL = "#242323";
const PAPER = "#F0E6D2";
const PAPER_DIM = "#E3D8C2";
const PAPER_INK = "#181613";
const PAPER_MUTED = "#5D5547";
const BONE = "#F0E6D2";
const BONE_DIM = "#D8CBB2";
const MUTED = "#A99E8B";
const RED = "#9F252D";
const RED_BRIGHT = "#C03540";
const PAPER_RED = "#8D292D";
const GOLD = "#B99A63";
const MONO = "'Courier New', 'Liberation Mono', monospace";
const DISPLAY = "Impact, 'Arial Narrow', sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

const gen = rough.generator();
const rnd = (() => {
  let seed = 20261219;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
})();

function newCanvas(w, h, title, desc) {
  const window = createSVGWindow();
  const document = window.document;
  registerWindow(window, document);
  const canvas = SVG(document.documentElement);
  canvas.viewbox(0, 0, w, h);
  canvas.node.setAttribute("role", "img");
  canvas.node.setAttribute("aria-labelledby", "title desc");

  const defs = canvas.element("defs");
  const make = (name, attrs, children = []) => {
    const el = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    children.forEach((child) => el.appendChild(child));
    return el;
  };
  const shape = (name, attrs) => make(name, attrs);

  defs.node.appendChild(
    make("pattern", { id: "dotsInk", width: 7, height: 7, patternUnits: "userSpaceOnUse" }, [
      shape("circle", { cx: 1.7, cy: 1.7, r: 1.25, fill: INK }),
    ]),
  );
  defs.node.appendChild(
    make("pattern", { id: "dotsRed", width: 8, height: 8, patternUnits: "userSpaceOnUse" }, [
      shape("circle", { cx: 2, cy: 2, r: 1.3, fill: RED }),
    ]),
  );
  defs.node.appendChild(
    make("pattern", { id: "dotsGold", width: 8, height: 8, patternUnits: "userSpaceOnUse" }, [
      shape("circle", { cx: 2, cy: 2, r: 1.25, fill: GOLD }),
    ]),
  );
  defs.node.appendChild(
    make("pattern", { id: "dotsBone", width: 7, height: 7, patternUnits: "userSpaceOnUse" }, [
      shape("circle", { cx: 1.7, cy: 1.7, r: 1.3, fill: BONE }),
    ]),
  );
  defs.node.appendChild(
    make(
      "pattern",
      {
        id: "hatchInk",
        width: 9,
        height: 9,
        patternUnits: "userSpaceOnUse",
        patternTransform: "rotate(35)",
      },
      [shape("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: INK, "stroke-width": 1.2 })],
    ),
  );
  defs.node.appendChild(
    make(
      "pattern",
      {
        id: "hatchBone",
        width: 9,
        height: 9,
        patternUnits: "userSpaceOnUse",
        patternTransform: "rotate(35)",
      },
      [shape("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: BONE, "stroke-width": 1.2 })],
    ),
  );
  defs.node.appendChild(
    make("pattern", { id: "paperGrain", width: 46, height: 39, patternUnits: "userSpaceOnUse" }, [
      shape("path", {
        d: "M6 9h4M24 4h6M38 17h3M13 26h5M31 32h4M2 33h2M19 18h2M42 5h2M9 19h1M27 24h1",
        stroke: INK,
        "stroke-width": 0.8,
        opacity: 0.28,
      }),
    ]),
  );

  const titleEl = document.createElementNS(NS, "title");
  titleEl.setAttribute("id", "title");
  titleEl.textContent = title;
  canvas.node.appendChild(titleEl);
  const descEl = document.createElementNS(NS, "desc");
  descEl.setAttribute("id", "desc");
  descEl.textContent = desc;
  canvas.node.appendChild(descEl);

  return canvas;
}

function addRough(container, drawable) {
  const g = container.group();
  gen.toPaths(drawable).forEach((p) => {
    const el = g.path(p.d);
    el.fill(p.fill && p.fill !== "none" ? p.fill : "none");
    if (p.stroke && p.stroke !== "none") {
      el.stroke({ color: p.stroke, width: p.strokeWidth || 1 });
    } else {
      el.stroke("none");
    }
  });
  return g;
}

function txt(container, str, x, y, opts = {}) {
  const {
    size = 14,
    fill = INK,
    family = MONO,
    weight = 700,
    anchor = "middle",
    spacing = 1.2,
    opacity = 1,
    transform = null,
  } = opts;
  const t = container
    .text(str)
    .font({ family, size, weight })
    .fill(fill)
    .attr({ x, y, "text-anchor": anchor, "letter-spacing": spacing });
  if (opacity !== 1) t.opacity(opacity);
  if (transform) t.attr("transform", transform);
  return t;
}

function paper(container, x, y, w, h, opts = {}) {
  const {
    fill = PAPER,
    stroke = INK,
    sw = 4,
    shadow = true,
    shadowX = 7,
    shadowY = 7,
    shadowFill = INK,
    shadowOpacity = 0.24,
    inner = false,
    rx = 0,
    transform = null,
  } = opts;
  const g = transform ? container.group().attr("transform", transform) : container.group();
  if (shadow) {
    const s = g.rect(w, h).move(x + shadowX, y + shadowY).fill(shadowFill);
    if (rx) s.radius(rx);
    s.opacity(shadowOpacity);
  }
  const r = g.rect(w, h).move(x, y).fill(fill).stroke({ color: stroke, width: sw });
  if (rx) r.radius(rx);
  if (inner) {
    const i = g.rect(w - 12, h - 12).move(x + 6, y + 6).fill("none").stroke({ color: stroke, width: 1 });
    i.opacity(0.55);
    if (rx) i.radius(Math.max(0, rx - 3));
  }
  return g;
}

function dots(container, x, y, w, h, pattern = "dotsInk", opacity = 0.16) {
  return container.rect(w, h).move(x, y).fill(`url(#${pattern})`).opacity(opacity);
}

function cornerMarks(c, w, h) {
  const g = c.group();
  g.path(`M26 48h16M42 26v16M${w - 26} 48h-16M${w - 42} 26v16M26 ${h - 48}h16M42 ${h - 26}v-16M${w - 26} ${h - 48}h-16M${w - 42} ${h - 26}v-16`)
    .fill("none")
    .stroke({ color: INK, width: 2 });
  g.path(`M28 ${h - 36}v8h8M${w - 28} ${h - 36}v8h-8`).fill("none").stroke({ color: RED, width: 3 });
  return g;
}

function seal(c, cx, cy, number, opts = {}) {
  const { r = 42, rot = -9, label = "CASE" } = opts;
  const g = c.group().attr("transform", `rotate(${rot} ${cx} ${cy})`);
  addRough(g, gen.circle(cx, cy, r * 2, { roughness: 0.9, stroke: RED, strokeWidth: 3 }));
  addRough(g, gen.circle(cx, cy, r * 2 - 11, { roughness: 0.8, stroke: RED, strokeWidth: 1.2 }));
  txt(g, label, cx, cy - 5, { size: 9.5, fill: RED, spacing: 1.8 });
  txt(g, String(number), cx, cy + 19, { size: 21, fill: RED, family: DISPLAY, spacing: 1 });
  return g;
}

function stampBox(c, cx, cy, label, opts = {}) {
  const { rot = -6, size = 11.5, padX = 12, h = 30 } = opts;
  const w = label.length * (size * 0.62 + 1.2) + padX * 2;
  const g = c.group().attr("transform", `rotate(${rot} ${cx} ${cy})`);
  g.rect(w, h).move(cx - w / 2, cy - h / 2).fill("none").stroke({ color: RED, width: 2.4 });
  g.rect(w - 7, h - 7).move(cx - w / 2 + 3.5, cy - h / 2 + 3.5).fill("none").stroke({ color: RED, width: 1 });
  txt(g, label, cx, cy + size * 0.38, { size, fill: RED, spacing: 1.2 });
  return g;
}

function arrowHead(c, x, y, angle, size = 10, color = INK, width = 3) {
  const g = c.group().attr("transform", `translate(${x} ${y}) rotate(${angle})`);
  g.path(`M0 0L${-size} ${-size * 0.58}M0 0L${-size} ${size * 0.58}`)
    .fill("none")
    .stroke({ color, width, linecap: "round", linejoin: "round" });
  return g;
}

function tape(c, cx, cy, w, rot = 0, fill = BONE_DIM) {
  const g = c.group().attr("transform", `rotate(${rot} ${cx} ${cy})`);
  g.rect(w, 22).move(cx - w / 2, cy - 11).fill(fill).opacity(0.9).stroke({ color: INK, width: 1.2 });
  g.path(`M${cx - w / 2 + 5} ${cy - 5}h${w - 10}M${cx - w / 2 + 8} ${cy + 3}h${w - 16}`)
    .fill("none")
    .stroke({ color: INK, width: 0.8 })
    .opacity(0.35);
  return g;
}

function cube(c, cx, cy, s, fill = BONE, accent = GOLD) {
  const g = c.group();
  const top = `${cx},${cy - s} ${cx + s},${cy - s * 0.45} ${cx},${cy + s * 0.08} ${cx - s},${cy - s * 0.45}`;
  const left = `${cx - s},${cy - s * 0.45} ${cx},${cy + s * 0.08} ${cx},${cy + s} ${cx - s},${cy + s * 0.48}`;
  const right = `${cx + s},${cy - s * 0.45} ${cx},${cy + s * 0.08} ${cx},${cy + s} ${cx + s},${cy + s * 0.48}`;
  g.polygon(top).fill(fill).stroke({ color: INK, width: 3.5, linejoin: "round" });
  g.polygon(left).fill(accent).stroke({ color: INK, width: 3.5, linejoin: "round" });
  g.polygon(right).fill(RED).stroke({ color: INK, width: 3.5, linejoin: "round" });
  g.path(`M${cx - s * 0.5} ${cy - s * 0.25}l${s * 0.5} ${s * 0.28}M${cx + s * 0.48} ${cy - s * 0.5}v${s * 0.42}`)
    .fill("none")
    .stroke({ color: INK, width: 1.3 })
    .opacity(0.45);
  return g;
}

function bookTab(c, number) {
  const g = c.group();
  g.rect(58, 162).move(48, 140).fill(RED).stroke({ color: INK, width: 3 });
  g.rect(42, 34).move(56, 148).fill("none").stroke({ color: BONE, width: 1 });
  txt(g, String(number), 77, 176, { size: 27, fill: BONE, family: DISPLAY, spacing: 1 });
  txt(g, "CASE FILE", 76, 238, {
    size: 10,
    fill: BONE,
    spacing: 1.6,
    transform: "rotate(-90 76 238)",
  });
  g.circle(8).center(77, 282).fill(GOLD);
  return g;
}

function dossierFrame(c, { caseNo, header, footer = "ORIGINAL ILLUSTRATION · NOT A SCREENSHOT" }) {
  const g = c.group();
  // outer frame and inner rule
  g.rect(776, 576).move(12, 12).fill("none").stroke({ color: INK, width: 5 });
  g.rect(750, 550).move(25, 25).fill("none").stroke({ color: INK, width: 1.2 });
  cornerMarks(c, 800, 600);

  // top strip
  g.rect(704, 42).move(48, 44).fill(INK);
  g.rect(10, 42).move(48, 44).fill(RED);
  g.path("M48 88h704").fill("none").stroke({ color: RED, width: 2 });
  txt(g, header, 406, 71.5, { size: 13.5, fill: GOLD, spacing: 1.3 });

  // footer
  g.path("M76 540h648").fill("none").stroke({ color: INK, width: 1.3 });
  g.path("M76 540h90").fill("none").stroke({ color: RED, width: 3 });
  txt(g, footer, 400, 565, { size: 10.2, fill: PAPER_MUTED, spacing: 1.05 });
  return g;
}

function addClipPath(canvas, id, d) {
  const doc = canvas.node.ownerDocument;
  const defs = canvas.node.querySelector("defs");
  const cp = doc.createElementNS(NS, "clipPath");
  cp.setAttribute("id", id);
  const p = doc.createElementNS(NS, "path");
  p.setAttribute("d", d);
  cp.appendChild(p);
  defs.appendChild(cp);
}

function basePlate({ caseNo, header, title, desc, draw, footer }) {
  const c = newCanvas(800, 600, title, desc);
  // paper and grain
  c.rect(800, 600).fill(PAPER);
  c.rect(800, 600).fill("url(#paperGrain)").opacity(0.55);
  // paper edge shading
  c.rect(800, 600).fill("none").stroke({ color: "#D8CBB2", width: 2 }).opacity(0.6);

  bookTab(c, caseNo);

  // marginal notes / side texture
  dots(c, 640, 112, 108, 106, "dotsInk", 0.15);
  dots(c, 640, 418, 108, 110, "dotsGold", 0.32);
  txt(c, "EVIDENCE PLATE", 730, 322, {
    size: 9.5,
    fill: PAPER_MUTED,
    spacing: 1.8,
    transform: "rotate(90 730 322)",
    opacity: 0.85,
  });
  // rough pencil registration strokes in margins
  addRough(c, gen.line(54, 506, 126, 518, { roughness: 1.6, stroke: MUTED, strokeWidth: 1.2 }));
  addRough(c, gen.line(670, 500, 744, 488, { roughness: 1.6, stroke: MUTED, strokeWidth: 1.2 }));

  draw(c);

  dossierFrame(c, { caseNo, header, footer });
  return c;
}

const plates = {};

// ---------------------------------------------------------------- POS 01
plates["project-pos.svg"] = () => {
  const c = basePlate({
    caseNo: 1,
    header: "CASE 01 · POS TAHU MOROJOYO",
    title: "POS Tahu Morojoyo: case-file exhibit plate",
    desc: "Original ink illustration of a cash terminal with a face-check screen, a long receipt, tofu cubes, and branch nodes arranged as a dossier exhibit plate.",
    draw(c) {
      // background red sun and halftone
      const halo = c.group();
      halo.circle(248).center(505, 268).fill(RED).stroke({ color: INK, width: 5 });
      halo.circle(248).fill("url(#dotsInk)").center(505, 268).opacity(0.2);
      halo.circle(274).center(505, 268).fill("none").stroke({ color: INK, width: 1.2 }).attr("stroke-dasharray", "3 7");

      // receipt with shadow and red index tab
      const receiptX = 248;
      const receiptY = 152;
      const receiptW = 185;
      const receiptH = 356;
      paper(c, receiptX, receiptY, receiptW, receiptH, { fill: PAPER, sw: 4.5, shadowX: 8, shadowY: 8, inner: false });
      // zigzag bottom overlay
      const zig = c.path(
        `M${receiptX} ${receiptY + receiptH - 20}l15 18 15-18 15 18 15-18 16 18 15-18 15 18 15-18 16 18 15-18 15 18 8-10v20H${receiptX}Z`,
      );
      zig.fill(PAPER).stroke({ color: INK, width: 4.5, linejoin: "round" });
      c.rect(receiptW, 34).move(receiptX, receiptY).fill(INK);
      txt(c, "TOFU POS · RECEIPT", receiptX + receiptW / 2, receiptY + 22, { size: 10.5, fill: GOLD, spacing: 1.2 });
      // red top index tab
      c.rect(70, 28).move(receiptX + 16, receiptY - 16).fill(RED).stroke({ color: INK, width: 3 });
      txt(c, "FILE 01", receiptX + 51, receiptY + 5, { size: 10.5, fill: BONE, spacing: 1.5 });
      // receipt lines, no invented amounts
      const lx = receiptX + 20;
      const ly = receiptY + 66;
      c.path(`M${lx} ${ly}h${receiptW - 40}`).stroke({ color: INK, width: 4 });
      c.path(`M${lx} ${ly + 24}h106M${lx} ${ly + 46}h142M${lx} ${ly + 68}h88`).fill("none").stroke({ color: INK, width: 3 });
      c.path(`M${lx} ${ly + 100}h76M${lx} ${ly + 122}h118M${lx} ${ly + 144}h62M${lx} ${ly + 166}h98`)
        .fill("none")
        .stroke({ color: INK, width: 1.8 })
        .opacity(0.65);
      c.path(`M${lx} ${ly + 198}h${receiptW - 40}`).fill("none").stroke({ color: INK, width: 2 }).attr("stroke-dasharray", "7 6");
      c.rect(receiptW - 40, 34).move(lx, ly + 216).fill(RED).stroke({ color: INK, width: 2.5 });
      c.path(`M${lx + 14} ${ly + 233}h74M${lx + 118} ${ly + 233}h32`).fill("none").stroke({ color: BONE, width: 3 });
      // barcode dots
      for (let i = 0; i < 9; i++) c.circle(10).center(lx + 5 + i * 17.5, ly + 278).fill(INK);

      // terminal body
      paper(c, 430, 212, 178, 270, { fill: INK, stroke: INK, sw: 4.5, shadow: true, shadowX: 9, shadowY: 9, shadowFill: RED, shadowOpacity: 0.85 });
      // rough edge highlight
      addRough(c, gen.line(440, 478, 598, 478, { roughness: 0.8, stroke: GOLD, strokeWidth: 2 }));
      // screen
      c.rect(152, 104).move(443, 228).fill(GOLD).stroke({ color: BONE, width: 2 });
      c.rect(152, 27).move(443, 228).fill(RED);
      txt(c, "SHIFT · CHECK-IN", 519, 246, { size: 10.5, fill: BONE, spacing: 1 });
      // face-scan frame inside screen
      const fx = 474;
      const fy = 270;
      const fs = 90;
      c.rect(fs, 50).move(fx + 14, fy + 8).fill("none").stroke({ color: INK, width: 2 });
      c.path(`M${fx} ${fy + 22}V${fy}h22M${fx + fs + 14 - 22} ${fy}h22v22M${fx} ${fy + 44}v22h22M${fx + fs + 14 - 22} ${fy + 66}h22V${fy + 44}`)
        .fill("none")
        .stroke({ color: INK, width: 3.2, linejoin: "round" });
      // simple face
      c.circle(17).center(fx + 59, fy + 30).fill("none").stroke({ color: INK, width: 2.4 });
      c.circle(2.8).center(fx + 52, fy + 27).fill(INK);
      c.circle(2.8).center(fx + 66, fy + 27).fill(INK);
      c.path(`M${fx + 50} ${fy + 39}c6 5 12 5 18 0`).fill("none").stroke({ color: INK, width: 2.2, linecap: "round" });
      c.path(`M${fx + 59} ${fy + 44}v12`).fill("none").stroke({ color: RED, width: 2 });
      // scan line
      c.path(`M${fx + 16} ${fy + 22}h${fs - 4}`).fill("none").stroke({ color: RED, width: 2 }).opacity(0.8);
      txt(c, "FACE MATCH", fx + 57, fy + 78, { size: 8.8, fill: INK, spacing: 1 });
      // keypad
      const keys = [];
      for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) keys.push([448 + col * 39, 352 + r * 30]);
      keys.forEach(([x, y]) => c.rect(31, 22).move(x, y).fill(BONE).opacity(0.92));
      c.rect(109, 24).move(448, 444).fill(RED).stroke({ color: BONE, width: 1.5 });
      txt(c, "OPEN TILL", 502, 460, { size: 9, fill: BONE, spacing: 1 });
      c.rect(31, 24).move(565, 444).fill("none").stroke({ color: BONE, width: 1.5 });
      c.path("M576 456h10").fill("none").stroke({ color: BONE, width: 2.4 });

      // tofu cubes
      cube(c, 248, 508, 31, BONE, GOLD);
      cube(c, 296, 490, 21, PAPER, GOLD);
      cube(c, 244, 466, 16, GOLD, RED);

      // branch nodes
      addRough(c, gen.line(474, 512, 620, 512, { roughness: 1.2, stroke: INK, strokeWidth: 2.4 }));
      [512, 558, 604].forEach((x, i) => {
        c.circle(44).center(x, 512).fill(i === 0 ? RED : PAPER).stroke({ color: INK, width: 3 });
        c.circle(13).center(x, 512).fill(i === 0 ? GOLD : RED);
        c.path(`M${x} 488v-12`).fill("none").stroke({ color: INK, width: 2.2 });
      });
      txt(c, "BRANCH NODES", 558, 490, { size: 8.5, fill: PAPER_MUTED, spacing: 1.2 });

      // seal and stamps
      seal(c, 648, 172, "01", { r: 46, rot: 8 });
      stampBox(c, 136, 472, "FACE CHECK", { rot: -7, size: 10 });
      tape(c, 366, 154, 58, -6, BONE_DIM);
      // loose rough hatching at left
      addRough(c, gen.rectangle(124, 244, 66, 110, { roughness: 1.5, stroke: RED, strokeWidth: 1.6, fill: RED, fillStyle: "hachure", hachureGap: 8, fillWeight: 1.2 }));
    },
  });
  return c;
};

// ---------------------------------------------------------------- Sera-Z 02
plates["project-sera-z.svg"] = () => {
  const c = basePlate({
    caseNo: 2,
    header: "CASE 02 · SERA-Z",
    title: "Sera-Z: case-file exhibit plate",
    desc: "Original ink illustration of a phone framing a shirt, colour swatches, a neural path, and a v1.0.0 tag arranged as a dossier exhibit plate.",
    draw(c) {
      // red halftone disc
      c.circle(292).center(446, 310).fill(RED).stroke({ color: INK, width: 5 });
      c.circle(292).fill("url(#dotsInk)").center(446, 310).opacity(0.18);
      c.circle(314).center(446, 310).fill("none").stroke({ color: INK, width: 1.2 }).attr("stroke-dasharray", "3 7");

      // phone body
      paper(c, 308, 136, 184, 384, { fill: INK, stroke: INK, sw: 4.5, rx: 24, shadow: true, shadowX: 8, shadowY: 8, shadowFill: RED, shadowOpacity: 0.8 });
      const scr = c.group();
      scr.rect(154, 354).move(323, 150).fill(PAPER).stroke({ color: GOLD, width: 2 }).radius(10);
      scr.rect(40, 10).move(378, 154).fill(INK).radius(5);
      scr.circle(6).center(444, 159).fill(RED);
      // screen top bar
      scr.rect(150, 30).move(325, 170).fill(INK);
      txt(scr, "SERA-Z · CAMERA", 400, 189, { size: 8.8, fill: GOLD, spacing: 1.1 });
      // camera viewport
      scr.rect(128, 176).move(336, 212).fill(PAPER).stroke({ color: INK, width: 2 });
      scr.rect(128, 176).move(336, 212).fill("url(#dotsGold)").opacity(0.14);
      scr.path("M350 240v-14h14M450 240v-14h-14M350 360v14h14M450 360v14h-14")
        .fill("none")
        .stroke({ color: RED, width: 2.4, linejoin: "round" });
      // shirt
      const shirt = scr.group();
      shirt.path("M366 264l22-12h24l22 12 14 36-22 12-6-16v76h-40v-76l-6 16-22-12Z")
        .fill(BONE)
        .stroke({ color: INK, width: 4, linejoin: "round" });
      shirt.path("M388 252c8 10 18 10 26 0").fill("none").stroke({ color: INK, width: 3 });
      shirt.rect(34, 44).move(383, 296).fill(RED).stroke({ color: INK, width: 2.2 });
      shirt.path("M392 308l16 16M408 308l-16 16").fill("none").stroke({ color: BONE, width: 2.8 });
      // scan line and corners
      scr.path("M340 286h120").fill("none").stroke({ color: RED, width: 1.6 }).opacity(0.75);
      // palette strips
      const sw = [RED, GOLD, INK, BONE];
      sw.forEach((col, i) => {
        scr.rect(28, 21).move(337 + i * 32, 402).fill(col).stroke({ color: INK, width: 1.6 });
      });
      scr.path("M337 436h58M405 436h58").fill("none").stroke({ color: INK, width: 2.2 }).opacity(0.55);
      scr.rect(128, 26).move(336, 472).fill(RED).stroke({ color: INK, width: 2 });
      txt(scr, "SCAN GARMENT", 400, 489, { size: 8.4, fill: BONE, spacing: 1 });
      // v1.0.0 tag overlapping phone top-right
      const tag = c.group().attr("transform", "rotate(6 496 142)");
      tag.rect(72, 28).move(462, 128).fill(RED).stroke({ color: INK, width: 2.5 });
      tag.circle(7).center(472, 142).fill(BONE);
      txt(tag, "v1.0.0", 501, 147, { size: 10.5, fill: BONE, spacing: 1.3 });

      // hanger and outfit tag at left
      const hanger = c.group();
      hanger.path("M152 214c0-20 26-30 38-14 8 10 2 22-10 24M142 228l38 24 38-24M180 252v22")
        .fill("none")
        .stroke({ color: INK, width: 3.2, linecap: "round" });
      paper(c, 132, 284, 94, 54, { fill: BONE, sw: 3, shadowX: 4, shadowY: 4, transform: "rotate(-5 179 311)" });
      txt(c, "OUTFIT", 179, 307, { size: 9, spacing: 1.4, transform: "rotate(-5 179 311)" });
      txt(c, "EVIDENCE", 179, 323, { size: 8, fill: RED, spacing: 1.1, transform: "rotate(-5 179 311)" });
      addRough(c, gen.line(180, 261, 180, 282, { roughness: 0.4, stroke: INK, strokeWidth: 2 }));

      // swatch card at right
      const card = c.group().attr("transform", "rotate(5 570 414)");
      paper(card, 510, 360, 122, 112, { fill: PAPER, sw: 3.5, shadowX: 5, shadowY: 5 });
      txt(card, "COLOUR SWATCHES", 571, 382, { size: 8, spacing: 0.8 });
      card.path("M522 390h98").stroke({ color: INK, width: 1.2 });
      const chips = [RED, GOLD, BONE, INK, "#8A8A80", CHARCOAL];
      chips.forEach((col, i) => {
        const colX = 532 + (i % 3) * 38;
        const colY = 410 + Math.floor(i / 3) * 30;
        card.circle(22).center(colX, colY).fill(col).stroke({ color: INK, width: 2 });
      });
      tape(c, 572, 357, 56, 3, BONE_DIM);

      // neural path nodes
      const neural = c.group();
      const nodes = [
        [550, 182],
        [608, 212],
        [592, 300],
      ];
      neural.path("M492 200L542 182M562 188L598 208M600 222L592 290").fill("none").stroke({ color: INK, width: 2.2 }).attr("stroke-dasharray", "6 6");
      nodes.forEach(([x, y], i) => {
        neural.circle(24).center(x, y).fill(INK).stroke({ color: GOLD, width: 2.4 });
        neural.circle(7).center(x, y).fill(i === 2 ? RED : GOLD);
      });
      addRough(neural, gen.circle(530, 170, 15, { roughness: 1.3, stroke: RED, strokeWidth: 1.6 }));
      txt(c, "ON-DEVICE", 568, 336, { size: 8.4, fill: PAPER_MUTED, spacing: 1.2 });

      // rough ink arcs and stamps
      seal(c, 150, 392, "02", { r: 38, rot: -8 });
      addRough(c, gen.line(173, 418, 173, 502, { roughness: 1.3, stroke: INK, strokeWidth: 2.4 }));
      addRough(c, gen.line(191, 430, 191, 488, { roughness: 1.2, stroke: RED, strokeWidth: 2 }));
      tape(c, 398, 138, 58, -3, BONE_DIM);
      dots(c, 172, 444, 96, 58, "dotsGold", 0.35);
    },
  });
  return c;
};

// ---------------------------------------------------------------- Flutter Architecture Lab 03
plates["project-mobile-lab.svg"] = () => {
  const c = basePlate({
    caseNo: 3,
    header: "CASE 03 · FLUTTER ARCH. LAB",
    title: "Flutter Architecture Lab: case-file exhibit plate",
    desc: "Original ink illustration of three stacked layers labelled UI, Domain, and Data beside a phone, a test flask, and checkmarks arranged as a dossier exhibit plate.",
    draw(c) {
      // background wash & halftone
      c.circle(230).center(302, 320).fill(RED).stroke({ color: INK, width: 4 }).opacity(0.9);
      c.circle(230).fill("url(#dotsInk)").center(302, 320).opacity(0.16);
      dots(c, 168, 476, 120, 50, "dotsGold", 0.4);

      // stacked architecture sheets
      const sheetDefs = [
        { x: 190, y: 160, w: 225, h: 100, rot: -1.6, fill: PAPER, title: "UI · NOTES", accent: RED, lines: [0, 1, 2] },
        { x: 208, y: 282, w: 225, h: 100, rot: 1.0, fill: BONE, title: "DOMAIN · USE CASES", accent: GOLD, lines: [0, 1] },
        { x: 190, y: 404, w: 225, h: 100, rot: -0.8, fill: PAPER, title: "DATA · REPOSITORIES", accent: INK, lines: [0, 1] },
      ];
      sheetDefs.forEach((s, idx) => {
        const g = c.group().attr("transform", `rotate(${s.rot} ${s.x + s.w / 2} ${s.y + s.h / 2})`);
        paper(g, s.x, s.y, s.w, s.h, {
          fill: s.fill,
          sw: 3.4,
          shadowX: 6,
          shadowY: 6,
          shadowFill: idx === 0 ? RED : INK,
          shadowOpacity: idx === 0 ? 0.8 : 0.22,
        });
        g.rect(s.w, 26).move(s.x, s.y).fill(INK);
        g.rect(8, 26).move(s.x, s.y).fill(s.accent === INK ? GOLD : s.accent);
        txt(g, s.title, s.x + 18 + (s.title.length * 3.3), s.y + 18, { size: 9.4, fill: BONE, anchor: "start", spacing: 1 });
        if (idx === 0) {
          // notes rows
          [0, 1, 2].forEach((r) => {
            g.rect(18, 14).move(s.x + 16, s.y + 38 + r * 18).fill(r === 1 ? RED : PAPER).stroke({ color: INK, width: 1.5 });
            g.path(`M${s.x + 44} ${s.y + 45 + r * 18}h${r === 1 ? 118 : 86}`).fill("none").stroke({ color: INK, width: 2.4 });
          });
        } else if (idx === 1) {
          // domain use-case nodes
          ["NOTE", "SETTINGS"].forEach((label, r) => {
            const bx = s.x + 16 + r * 100;
            g.rect(86, 22).move(bx, s.y + 52).fill(r === 0 ? GOLD : RED).stroke({ color: INK, width: 1.8 });
            txt(g, label, bx + 43, s.y + 67, { size: 8, fill: r === 0 ? INK : BONE, spacing: 0.8 });
          });
          g.path(`M${s.x + 109} ${s.y + 52}v-10h84v10`).fill("none").stroke({ color: INK, width: 1.6 });
        } else {
          // repository contracts
          ["FAKE REPO", "TESTS"].forEach((label, r) => {
            g.rect(22, 22).move(s.x + 16, s.y + 42 + r * 24).fill(r === 0 ? RED : INK).stroke({ color: INK, width: 1.5 });
            if (r === 1) g.path(`M${s.x + 21} ${s.y + 55}l4 4 8-9`).fill("none").stroke({ color: GOLD, width: 2 });
            g.path(`M${s.x + 48} ${s.y + 56 + r * 24}h${r === 0 ? 128 : 102}`).fill("none").stroke({ color: INK, width: 2.4 });
          });
        }
      });

      // layer connectors
      const connectors = c.group();
      [274, 396].forEach((y, i) => {
        connectors.path(`M318 ${y}h18`).fill("none").stroke({ color: INK, width: 2.6 });
        arrowHead(connectors, 340, y, 0, 7, i === 0 ? RED : INK, 2.4);
      });
      addRough(connectors, gen.line(256, 262, 256, 280, { roughness: 0.8, stroke: RED, strokeWidth: 2.4 }));
      arrowHead(connectors, 256, 284, 90, 7, RED, 2.4);
      addRough(connectors, gen.line(256, 384, 256, 402, { roughness: 0.8, stroke: RED, strokeWidth: 2.4 }));
      arrowHead(connectors, 256, 406, 90, 7, RED, 2.4);

      // flask between layers and phone
      const flask = c.group();
      flask.path("M420 424h24v34l22 42h-68l22-42Z").fill(PAPER).stroke({ color: INK, width: 3.2, linejoin: "round" });
      flask.path("M415 424h34").fill("none").stroke({ color: INK, width: 5, linecap: "round" });
      flask.path("M409 478h46l13 24h-72Z").fill(RED).stroke({ color: INK, width: 2.2 });
      flask.path("M420 450c7-6 15-6 22 0M414 466c10-7 22-7 32 0").fill("none").stroke({ color: INK, width: 1.6 });
      flask.circle(5).center(426, 456).fill(GOLD);
      flask.circle(4).center(442, 444).fill(GOLD);
      // check circle beside flask
      flask.circle(36).center(442, 414).fill(INK).stroke({ color: GOLD, width: 2.2 });
      flask.path("M429 414l8 8 17-19").fill("none").stroke({ color: GOLD, width: 3.2, linecap: "round", linejoin: "round" });

      // phone on right
      paper(c, 462, 150, 120, 356, { fill: INK, stroke: INK, sw: 4, rx: 20, shadow: true, shadowX: 7, shadowY: 7, shadowFill: RED, shadowOpacity: 0.8 });
      const scr = c.group();
      scr.rect(100, 326).move(472, 162).fill(PAPER).stroke({ color: GOLD, width: 2 }).radius(8);
      scr.rect(32, 8).move(506, 165).fill(INK).radius(4);
      scr.rect(96, 26).move(474, 178).fill(INK);
      txt(scr, "LAB · WEEK 07", 522, 195, { size: 7.8, fill: GOLD, spacing: 0.9 });
      scr.rect(84, 42).move(480, 216).fill(PAPER).stroke({ color: INK, width: 2 });
      scr.rect(84, 42).move(480, 266).fill(GOLD).stroke({ color: INK, width: 2 });
      scr.rect(84, 42).move(480, 316).fill(RED).stroke({ color: INK, width: 2 });
      [0, 1, 2].forEach((r) => {
        scr.circle(8).center(492, 237 + r * 50).fill(r === 2 ? BONE : INK);
        scr.path(`M504 ${237 + r * 50}h${r === 0 ? 42 : 30}`).fill("none").stroke({ color: r === 2 ? BONE : INK, width: 2.4 });
      });
      scr.path("M480 376h72M480 394h48").fill("none").stroke({ color: INK, width: 2 }).opacity(0.55);
      scr.rect(86, 28).move(479, 428).fill(INK);
      txt(scr, "PASS", 522, 446, { size: 9.2, fill: GOLD, spacing: 1.4 });
      scr.circle(7).center(522, 476).fill(GOLD).stroke({ color: INK, width: 1.5 });

      // arrows / connectors to phone
      addRough(c, gen.line(426, 236, 458, 236, { roughness: 0.8, stroke: INK, strokeWidth: 2.2 }));
      arrowHead(c, 458, 236, 0, 6, RED, 2.2);
      addRough(c, gen.line(426, 440, 458, 440, { roughness: 0.8, stroke: INK, strokeWidth: 2.2 }));
      arrowHead(c, 458, 440, 0, 6, RED, 2.2);

      // tape and stamps
      tape(c, 512, 152, 54, -3, BONE_DIM);
      stampBox(c, 512, 136, "WEEK 07", { rot: -4, size: 9.6 });
      seal(c, 646, 190, "03", { r: 40, rot: 8 });
      addRough(c, gen.line(620, 380, 634, 456, { roughness: 1.2, stroke: MUTED, strokeWidth: 1.4 }));
    },
  });
  return c;
};

// ---------------------------------------------------------------- Machine Learning Practicals 04
plates["project-ml.svg"] = () => {
  const c = basePlate({
    caseNo: 4,
    header: "CASE 04 · MACHINE LEARNING",
    title: "Machine Learning Practicals: case-file exhibit plate",
    desc: "Original ink illustration of a scatter plot with a labelled HDBSCAN cluster, a confusion matrix card, and a ruled notebook page arranged as a dossier exhibit plate.",
    draw(c) {
      // background rough blocks
      addRough(c, gen.rectangle(160, 146, 96, 104, { roughness: 1.4, stroke: RED, strokeWidth: 1.6, fill: RED, fillStyle: "hachure", hachureGap: 9, fillWeight: 1.1 }));
      dots(c, 168, 454, 130, 70, "dotsGold", 0.38);

      // scatter plot card
      const plot = c.group().attr("transform", "rotate(-0.7 340 290)");
      paper(plot, 185, 148, 312, 286, { fill: PAPER, sw: 3.8, shadowX: 7, shadowY: 7 });
      plot.rect(312, 28).move(185, 148).fill(INK);
      txt(plot, "SCATTER · FEATURE SPACE", 341, 166.5, { size: 9.2, fill: GOLD, spacing: 1.1 });
      // axes
      const ax = { l: 218, r: 472, t: 198, b: 400 };
      plot.path(`M${ax.l} ${ax.t}V${ax.b}H${ax.r}`).fill("none").stroke({ color: INK, width: 3.4, linejoin: "round" });
      // grid
      for (let i = 1; i <= 4; i++) {
        const y = ax.t + ((ax.b - ax.t) / 5) * i;
        const x = ax.l + ((ax.r - ax.l) / 5) * i;
        plot.path(`M${ax.l} ${y}H${ax.r}`).fill("none").stroke({ color: INK, width: 1 }).opacity(0.18);
        plot.path(`M${x} ${ax.t}V${ax.b}`).fill("none").stroke({ color: INK, width: 1 }).opacity(0.18);
      }
      // tick marks
      for (let i = 0; i <= 5; i++) {
        const x = ax.l + ((ax.r - ax.l) / 5) * i;
        const y = ax.t + ((ax.b - ax.t) / 5) * i;
        plot.path(`M${x} ${ax.b}v6M${ax.l - 6} ${y}h6`).fill("none").stroke({ color: INK, width: 2 });
      }
      // regression line
      plot.path("M234 386L452 222").fill("none").stroke({ color: RED, width: 3.6, linecap: "round" });
      // ink dots
      const inkDots = [[246, 368], [262, 354], [278, 376], [296, 330], [312, 342], [334, 312], [350, 326], [368, 294], [386, 282], [402, 260], [420, 244], [442, 232], [336, 366], [312, 382]];
      inkDots.forEach(([x, y]) => plot.circle(12).center(x, y).fill(INK));
      // red cluster
      const redDots = [[262, 392], [292, 388], [318, 398], [340, 382], [364, 372], [386, 390], [408, 368], [278, 364], [396, 344]];
      redDots.forEach(([x, y]) => plot.circle(12).center(x, y).fill(RED).stroke({ color: INK, width: 1.2 }));
      // cluster boundary
      addRough(plot, gen.ellipse(326, 384, 190, 72, { roughness: 1.5, stroke: RED, strokeWidth: 2.4 }));
      // HDBSCAN tag
      const tag = plot.group().attr("transform", "rotate(-5 414 428)");
      tag.rect(94, 26).move(367, 415).fill(RED).stroke({ color: INK, width: 2 });
      txt(tag, "HDBSCAN", 414, 432.5, { size: 9.2, fill: BONE, spacing: 1.3 });
      plot.path("M398 415l-12-18").fill("none").stroke({ color: RED, width: 1.8 });
      // gold corner tape / small label
      plot.rect(74, 22).move(200, 186).fill(INK);
      txt(plot, "DATASET", 237, 202, { size: 8, fill: GOLD, spacing: 1 });
      tape(c, 274, 147, 58, -4, BONE_DIM);

      // confusion matrix card
      const mat = c.group().attr("transform", "rotate(1.6 570 198)");
      paper(mat, 505, 140, 124, 116, { fill: INK, stroke: INK, sw: 3.5, shadowX: 5, shadowY: 5, shadowFill: RED, shadowOpacity: 0.8 });
      txt(mat, "MATRIX", 567, 158, { size: 8.8, fill: GOLD, spacing: 1.2 });
      const mx = 519;
      const my = 168;
      const mw = 96;
      const cells = [
        [0, 0, RED],
        [1, 1, GOLD],
        [2, 2, RED],
        [2, 0, BONE],
        [0, 2, "#3A3535"],
      ];
      mat.rect(mw, 72).move(mx, my).fill(CHARCOAL).stroke({ color: BONE, width: 1.5 });
      mat.path(`M${mx + 32} ${my}v72M${mx + 64} ${my}v72M${mx} ${my + 24}h96M${mx} ${my + 48}h96`).fill("none").stroke({ color: BONE, width: 1.2 }).opacity(0.55);
      cells.forEach(([col, row, fill]) => {
        mat.rect(26, 19).move(mx + col * 32 + 3, my + row * 24 + 2.5).fill(fill);
      });

      // notebook card
      const nb = c.group().attr("transform", "rotate(1.9 562 396)");
      paper(nb, 494, 282, 140, 228, { fill: PAPER, sw: 3.5, shadowX: 6, shadowY: 6 });
      nb.rect(140, 30).move(494, 282).fill(RED).stroke({ color: INK, width: 2 });
      txt(nb, "NOTEBOOK · RUN", 564, 301.5, { size: 8.8, fill: BONE, spacing: 1.1 });
      // ruled code lines
      [0, 1, 2, 3, 4, 5, 6].forEach((r) => {
        nb.path(`M${510} ${330 + r * 23}h${r % 3 === 1 ? 82 : r % 3 === 2 ? 62 : 104}`).fill("none").stroke({ color: INK, width: 2.2 }).opacity(r === 6 ? 0.35 : 0.75);
        if (r < 5) nb.circle(5).center(507, 326 + r * 23).fill(r === 2 || r === 4 ? RED : INK);
      });
      nb.rect(104, 22).move(510, 468).fill(INK);
      txt(nb, "SCORE LOGGED", 562, 483.5, { size: 7.8, fill: GOLD, spacing: 0.9 });
      nb.circle(9).center(614, 488).fill(RED);
      tape(c, 504, 283, 50, -4, BONE_DIM);

      // stamps
      seal(c, 150, 186, "04", { r: 40, rot: 8 });
      stampBox(c, 160, 408, "READ HONESTLY", { rot: -7, size: 9.2 });
      addRough(c, gen.line(636, 310, 640, 452, { roughness: 1.2, stroke: MUTED, strokeWidth: 1.4 }));
    },
  });
  return c;
};

// ---------------------------------------------------------------- Java Data Structures Lab 05
plates["project-asd.svg"] = () => {
  const c = basePlate({
    caseNo: 5,
    header: "CASE 05 · JAVA DATA STRUCTURES",
    title: "Java Data Structures Lab: case-file exhibit plate",
    desc: "Original ink illustration of linked-list nodes with a removed middle node, a binary tree, a LIFO stack, and a FIFO queue arranged as a lab exhibit plate.",
    draw(c) {
      // background grid paper hint and halftone
      const grid = c.group();
      for (let x = 170; x <= 630; x += 26) grid.path(`M${x} 116V526`).stroke({ color: INK, width: 0.7 }).opacity(0.09);
      for (let y = 116; y <= 526; y += 26) grid.path(`M170 ${y}H630`).stroke({ color: INK, width: 0.7 }).opacity(0.09);
      dots(c, 172, 434, 118, 70, "dotsGold", 0.34);

      // linked list nodes
      const nodes = [238, 324, 410, 496];
      const ny = 158;
      const nw = 70;
      const nh = 50;
      nodes.forEach((x, i) => {
        const removed = i === 1;
        const g = c.group();
        g.rect(nw, nh).move(x, ny).fill(removed ? BONE_DIM : PAPER).stroke({ color: removed ? RED : INK, width: 3.2 });
        if (removed) g.attr("stroke-dasharray", "5 4");
        g.path(`M${x + 44} ${ny}v${nh}`).stroke({ color: INK, width: 2.2 });
        if (removed) {
          g.rect(42, nh).move(x, ny).fill("url(#hatchInk)").opacity(0.18);
          addRough(g, gen.line(x + 8, ny + 9, x + 38, ny + 41, { roughness: 1.1, stroke: RED, strokeWidth: 2.6 }));
          addRough(g, gen.line(x + 38, ny + 9, x + 8, ny + 41, { roughness: 1.1, stroke: RED, strokeWidth: 2.6 }));
        } else {
          g.circle(15).center(x + 22, ny + 25).fill(INK);
          g.circle(9).center(x + 22, ny + 25).fill(i === 0 ? RED : GOLD);
        }
        g.circle(11).center(x + 57, ny + 25).fill(removed ? RED : PAPER).stroke({ color: INK, width: 2 });
        if (!removed && i < nodes.length - 1) {
          g.path(`M${x + 63} ${ny + 25}h${i === 0 ? 15 : 15}`).fill("none").stroke({ color: INK, width: 2.4 });
          arrowHead(g, x + nw + 13, ny + 25, 0, 5.5, INK, 2.2);
        } else if (!removed && i === nodes.length - 1) {
          g.path(`M${x + 63} ${ny + 25}h18`).fill("none").stroke({ color: INK, width: 2.4 });
          g.rect(20, 24).move(x + nw + 19, ny + 13).fill("none").stroke({ color: INK, width: 2.2 });
          g.path(`M${x + nw + 25} ${ny + 19}l10 12M${x + nw + 35} ${ny + 19}l-10 12`).fill("none").stroke({ color: RED, width: 2 });
        }
      });
      // bypass arc for removed node
      c.path("M296 158C314 116 386 116 410 156").fill("none").stroke({ color: RED, width: 2.6 }).attr("stroke-dasharray", "6 5");
      arrowHead(c, 412, 158, 42, 7, RED, 2.4);
      txt(c, "REMOVE MIDDLE NODE", 358, 126, { size: 9.2, fill: RED, spacing: 1.1 });

      // binary tree
      const tree = c.group();
      const tr = { x: 328, y: 282, r: 24 };
      const tl = { x: 268, y: 350, r: 21 };
      const rr = { x: 388, y: 350, r: 21 };
      const ll = { x: 244, y: 410, r: 16 };
      const lr = { x: 302, y: 410, r: 16 };
      const rl = { x: 362, y: 410, r: 16 };
      const rrg = { x: 416, y: 410, r: 16 };
      tree.path(`M${tr.x} ${tr.y + tr.r}L${tl.x} ${tl.y - tl.r}M${tr.x} ${tr.y + tr.r}L${rr.x} ${rr.y - rr.r}M${tl.x} ${tl.y + tl.r}L${ll.x} ${ll.y - ll.r}M${tl.x} ${tl.y + tl.r}L${lr.x} ${lr.y - lr.r}M${rr.x} ${rr.y + rr.r}L${rl.x} ${rl.y - rl.r}M${rr.x} ${rr.y + rr.r}L${rrg.x} ${rrg.y - rrg.r}`)
        .fill("none")
        .stroke({ color: INK, width: 3.2, linecap: "round" });
      [
        [tr, RED, BONE],
        [tl, PAPER, INK],
        [rr, PAPER, INK],
        [ll, PAPER, INK],
        [lr, GOLD, INK],
        [rl, PAPER, INK],
        [rrg, PAPER, INK],
      ].forEach(([n, fill, inner]) => {
        tree.circle(n.r * 2).center(n.x, n.y).fill(fill).stroke({ color: INK, width: 3.2 });
        tree.circle(n.r > 20 ? 9 : 7).center(n.x, n.y).fill(inner);
      });
      txt(c, "TREE", 328, 448, { size: 9, fill: PAPER_MUTED, spacing: 1.5 });

      // LIFO stack
      const stack = c.group();
      stack.path("M450 284v174M554 284v174M442 460h120").fill("none").stroke({ color: INK, width: 3.2 });
      const stackCols = [
        [312, RED],
        [344, GOLD],
        [376, PAPER],
        [408, INK],
      ];
      stackCols.forEach(([y, fill]) => {
        stack.rect(88, 29).move(458, y).fill(fill).stroke({ color: INK, width: 2.8 });
        stack.path(`M468 ${y + 14.5}h58`).fill("none").stroke({ color: fill === INK ? GOLD : INK, width: 1.6 }).opacity(0.55);
      });
      stack.path("M502 302v-22").fill("none").stroke({ color: INK, width: 2.6 });
      arrowHead(stack, 502, 276, -90, 7, RED, 2.6);
      txt(c, "LIFO", 502, 478, { size: 9, fill: PAPER_MUTED, spacing: 1.5 });

      // FIFO queue
      const queue = c.group();
      queue.path("M238 494h296").fill("none").stroke({ color: INK, width: 3.2 });
      [270, 322, 374, 426].forEach((x, i) => {
        queue.circle(40).center(x, 494).fill(i === 1 ? GOLD : PAPER).stroke({ color: INK, width: 3.2 });
        queue.circle(9).center(x, 494).fill(i === 1 ? INK : RED);
      });
      queue.path("M466 494h56").fill("none").stroke({ color: INK, width: 2.6 }).attr("stroke-dasharray", "6 5");
      arrowHead(queue, 526, 494, 0, 7, RED, 2.6);
      txt(c, "FIFO", 330, 468, { size: 9, fill: PAPER_MUTED, spacing: 1.5 });

      // stamps / rough accents
      seal(c, 158, 178, "05", { r: 40, rot: -8 });
      stampBox(c, 178, 386, "LAB 05", { rot: 6, size: 9.6 });
      tape(c, 276, 156, 52, -4, BONE_DIM);
      addRough(c, gen.line(582, 180, 614, 438, { roughness: 1.5, stroke: RED, strokeWidth: 1.8, fill: RED, fillStyle: "hachure", hachureGap: 10, fillWeight: 1.1 }));
    },
  });
  return c;
};

// ---------------------------------------------------------------- placeholder
plates["project-placeholder.svg"] = () => {
  const c = basePlate({
    caseNo: "?",
    header: "CASE FILE · AWAITING EVIDENCE",
    title: "Unfiled case: placeholder exhibit plate",
    desc: "Original ink placeholder illustration of a blank case folder, loose sheets, paper clip, and question-mark stamp.",
    footer: "PLACEHOLDER · ORIGINAL ILLUSTRATION",
    draw(c) {
      dots(c, 176, 468, 104, 56, "dotsGold", 0.35);
      // back sheets
      paper(c, 286, 176, 222, 286, { fill: BONE, sw: 3.5, shadowX: 6, shadowY: 6, transform: "rotate(-4 397 319)" });
      paper(c, 302, 168, 218, 286, { fill: PAPER, sw: 3.5, shadowX: 7, shadowY: 7, transform: "rotate(3 411 311)" });
      // folder
      const folder = c.group();
      folder.rect(156, 38).move(256, 190).fill(GOLD).stroke({ color: INK, width: 4 });
      folder.rect(42, 22).move(272, 203).fill(GOLD).stroke({ color: INK, width: 3 });
      paper(folder, 238, 226, 248, 248, { fill: PAPER, sw: 4.5, shadowX: 8, shadowY: 8 });
      folder.path("M256 250h212M256 270h132").fill("none").stroke({ color: INK, width: 2 }).opacity(0.5);
      // paper clip at top left of folder
      folder.path("M284 252v-38c0-16 22-16 22 0v48c0 22-32 22-32 0v-40").fill("none").stroke({ color: INK, width: 2.8, linecap: "round" });
      txt(folder, "UNFILED", 364, 336, { size: 34, fill: INK, family: DISPLAY, spacing: 4 });
      folder.path("M288 354h152").fill("none").stroke({ color: RED, width: 3 });
      txt(folder, "AWAITING ARTWORK", 364, 382, { size: 10.5, fill: PAPER_MUTED, spacing: 1.6 });
      txt(folder, "REPLACE IN STUDIO", 364, 400, { size: 9.5, fill: PAPER_MUTED, spacing: 1.4 });
      // big question stamp
      const q = c.group().attr("transform", "rotate(-7 560 200)");
      addRough(q, gen.circle(560, 200, 102, { roughness: 1, stroke: RED, strokeWidth: 3.2 }));
      addRough(q, gen.circle(560, 200, 86, { roughness: 0.9, stroke: RED, strokeWidth: 1.3 }));
      txt(q, "?", 560, 232, { size: 86, fill: RED, family: DISPLAY, spacing: 0 });
      // red tab
      const tab = c.group().attr("transform", "rotate(-4 284 164)");
      tab.rect(98, 30).move(235, 149).fill(RED).stroke({ color: INK, width: 2.6 });
      txt(tab, "TO BE FILED", 284, 169, { size: 9.5, fill: BONE, spacing: 1.1 });
      tape(c, 462, 170, 58, 5, BONE_DIM);
    },
  });
  return c;
};

// ---------------------------------------------------------------- profile / hero portrait
plates["hero-portrait.svg"] = () => {
  const c = newCanvas(
    720,
    900,
    "The Archivist: dossier portrait plate",
    "Original ink illustration of a hooded figure beneath a gothic arch with a blood moon and ravens, presented as a printed dossier field-portrait plate.",
  );

  const archOuter = "M84 786V348c0-158 120-232 276-232s276 74 276 232v438";
  const archInner = "M100 786V354c0-146 112-218 260-218s260 72 260 218v432";
  const archClip = "M108 786V360c0-140 108-212 252-212s252 72 252 212v426Z";
  addClipPath(c, "archClip", archClip);

  c.rect(720, 900).fill(PAPER);
  c.rect(720, 900).fill("url(#paperGrain)").opacity(0.55);

  // left index tab
  const tab = c.group();
  tab.rect(58, 164).move(44, 122).fill(RED).stroke({ color: INK, width: 3 });
  tab.rect(42, 34).move(52, 130).fill("none").stroke({ color: BONE, width: 1 });
  txt(tab, "00", 73, 158, { size: 27, fill: BONE, family: DISPLAY, spacing: 1 });
  txt(tab, "PORTRAIT FILE", 72, 226, {
    size: 9.8,
    fill: BONE,
    spacing: 1.5,
    transform: "rotate(-90 72 226)",
  });
  tab.circle(8).center(73, 268).fill(GOLD);

  // margins
  dots(c, 632, 116, 56, 98, "dotsInk", 0.16);
  dots(c, 632, 706, 56, 84, "dotsGold", 0.36);
  txt(c, "ORIGINAL INK", 660, 422, {
    size: 9.5,
    fill: PAPER_MUTED,
    spacing: 1.8,
    transform: "rotate(90 660 422)",
  });
  addRough(c, gen.line(52, 500, 72, 570, { roughness: 1.4, stroke: MUTED, strokeWidth: 1.2 }));
  addRough(c, gen.line(654, 590, 672, 670, { roughness: 1.4, stroke: MUTED, strokeWidth: 1.2 }));

  // outer arch stonework
  c.path(archOuter).fill("none").stroke({ color: INK, width: 12 });
  c.path(archInner).fill("none").stroke({ color: GOLD, width: 2 });

  // interior illustration clipped to arch
  const art = c.group().attr("clip-path", "url(#archClip)");
  art.rect(560, 680).move(84, 106).fill("#171616");
  art.rect(560, 680).move(84, 106).fill("url(#dotsBone)").opacity(0.12);

  // storm bands
  art
    .path("M90 226c70-28 118 10 178-12s92-46 164-30 108 6 138-4M90 260c82-20 118 12 188-8s104-34 162-18 96 4 130-6M90 538c96-26 130 8 206-12s112-30 174-10 80 12 100 4")
    .fill("none")
    .stroke({ color: BONE, width: 2 })
    .opacity(0.18);

  // blood moon
  art.circle(164).center(486, 300).fill(RED).stroke({ color: INK, width: 6 });
  art.circle(164).center(486, 300).fill("url(#dotsInk)").opacity(0.42);
  art.path("M430 244c34 14 66 12 92-2M418 326c44 26 92 28 132 4").fill("none").stroke({ color: INK, width: 3 }).opacity(0.55);
  art.circle(196).center(486, 300).fill("none").stroke({ color: GOLD, width: 1 }).attr("stroke-dasharray", "2 7").opacity(0.75);

  // castle silhouette
  art
    .path("M90 768V592h34v-36h22v36h20v-58h26v58h22v-30h34v30h24v-48h28v48h20v-22h28v22h20v-44h30v44h20v-30h26v30h22v-54h24v54h28v-26h22v26h22v176Z")
    .fill(INK);
  art
    .path("M148 592V548l12-22 12 22v44ZM296 592V530l14-26 14 26v62ZM520 592V542l12-24 12 24v50Z")
    .fill(INK);
  [
    [170, 640, 8, 16],
    [214, 672, 8, 16],
    [348, 648, 8, 16],
    [408, 690, 8, 16],
    [548, 656, 8, 16],
    [586, 700, 8, 16],
  ].forEach(([x, y, w, h]) => art.rect(w, h).move(x, y).fill(GOLD).opacity(0.82));

  // fog
  [
    [186, 722, 150, 26],
    [556, 744, 176, 30],
    [380, 760, 230, 24],
  ].forEach(([cx, cy, rx, ry]) => art.ellipse(rx * 2, ry * 2).center(cx, cy).fill(BONE).opacity(0.1));

  // hooded archivist
  art.path("M154 768c22-104 74-158 140-186l132 1c70 30 122 86 144 185Z").fill("#0A0A0A").stroke({ color: INK, width: 6 });
  art
    .path("M292 586c-48-42-58-122-38-176 18-50 58-82 106-82s88 32 106 82c20 54 10 134-38 176Z")
    .fill("#0A0A0A")
    .stroke({ color: INK, width: 6 });
  art.path("M292 586c58 24 118 24 176 0").fill("none").stroke({ color: GOLD, width: 1.5 }).opacity(0.6);
  art.path("M322 446c14-30 58-44 86-22 18 14 26 40 20 66-6 30-32 52-60 46-30-6-54-52-46-90Z").fill("#141414").stroke({ color: INK, width: 4 });
  art.path("M330 458c-2 40 18 66 42 68 20 2 38-12 46-32-18 10-38 12-58 2-18-10-26-24-30-38Z").fill(BONE).opacity(0.14);
  art.path("M352 478c8 6 18 9 28 9").fill("none").stroke({ color: BONE, width: 2 }).opacity(0.35);
  art.circle(7).center(358, 460).fill(RED_BRIGHT);
  art.circle(5).center(396, 460).fill(RED);
  art.path("M292 586c-58 20-104 68-124 132M468 586c58 20 104 68 124 132").fill("none").stroke({ color: BONE, width: 1 }).opacity(0.12);
  art.path("M320 608c40 26 90 30 132 4M300 668c54 30 108 32 164 2").fill("none").stroke({ color: BONE, width: 1 }).opacity(0.1);
  art.path("M260 768l22-104 38 104ZM500 768l-22-104-38 104Z").fill(INK);
  art.path("M264 628l50 36M492 628l-50 36").stroke({ color: GOLD, width: 1 }).opacity(0.4);

  // ravens
  [
    "M168 246c14-4 26-14 34-28 2 14 10 24 22 30-14 2-26 10-34 22-1-12-9-21-22-24Z",
    "M226 200c10-3 18-10 24-20 2 10 8 17 16 21-10 2-19 8-24 16-1-8-7-15-16-17Z",
    "M544 220c12-3 22-11 28-23 2 11 8 19 18 24-12 2-22 8-28 18-1-10-7-17-18-19Z",
    "M580 410c18-4 30-16 38-34 3 16 12 28 26 36-16 2-30 10-40 24-1-14-10-23-24-26Z",
  ].forEach((d, i) => art.path(d).fill(INK).opacity(i === 3 ? 0.88 : 1));

  // rough sheet marks inside dark area
  addRough(art, gen.line(132, 694, 152, 746, { roughness: 2, stroke: GOLD, strokeWidth: 1.2 }));
  addRough(art, gen.line(578, 596, 598, 640, { roughness: 2, stroke: BONE, strokeWidth: 1 }));

  // keystone
  c.path("M342 112h36l10 34h-56Z").fill(GOLD).stroke({ color: INK, width: 3 });
  c.path("M350 122h20M346 132h28").fill("none").stroke({ color: INK, width: 2 });

  // side ornaments
  [64, 632].forEach((x, i) => {
    const g = c.group().attr("transform", `translate(${x} 0)`);
    g.path("M0 300c-12 22-12 42 0 64M0 382c-10 18-10 34 0 52").fill("none").stroke({ color: INK, width: 2 });
    g.path("M0 332l7 10-7 10-7-10ZM0 456l6 9-6 9-6-9Z").fill(RED);
  });

  // lower plaque, signature overlay sits over the right half
  c.rect(578, 56).move(74, 796).fill(INK).stroke({ color: INK, width: 2 });
  c.rect(566, 44).move(80, 802).fill("none").stroke({ color: GOLD, width: 1 });
  txt(c, "THE ARCHIVIST", 100, 825, { size: 11.5, fill: GOLD, anchor: "start", spacing: 2 });
  txt(c, "ORIGINAL INK · NOT A PHOTOGRAPH", 100, 841, { size: 8.2, fill: BONE_DIM, anchor: "start", spacing: 1 });
  c.path("M358 820l8 8-8 8-8-8Z").fill(RED).stroke({ color: GOLD, width: 1 });
  c.path("M378 824h256").fill("none").stroke({ color: BONE, width: 1 }).opacity(0.28);

  // header strip
  c.rect(632, 44).move(44, 44).fill(INK);
  c.rect(10, 44).move(44, 44).fill(RED);
  c.path("M44 88h632").fill("none").stroke({ color: RED, width: 2 });
  txt(c, "FIELD PORTRAIT · FILE 00", 364, 71.5, { size: 13.5, fill: GOLD, spacing: 1.5 });

  // frame and registration marks
  c.rect(692, 872).move(14, 14).fill("none").stroke({ color: INK, width: 5 });
  c.rect(664, 844).move(28, 28).fill("none").stroke({ color: INK, width: 1.2 });
  c.path("M28 62h20M48 28v20M692 62h-20M672 28v20M28 838h20M48 872v-20M692 838h-20M672 872v-20")
    .fill("none")
    .stroke({ color: INK, width: 2 });
  c.path("M30 856v8h8M690 856v8h-8").fill("none").stroke({ color: RED, width: 3 });
  return c;
};

// ---------------------------------------------------------------- OG cover
plates["og-cover.svg"] = () => {
  const c = newCanvas(
    1200,
    630,
    "Bisma Adhiaksa: printed dossier portfolio cover",
    "Ink and bone paper portfolio cover with the name Bisma Adhiaksa, Mobile and Web Developer, field tags, and a field-portrait exhibit card.",
  );
  addClipPath(c, "ogArch", "M884 478V300c0-92 42-134 96-134s96 42 96 134v178Z");

  c.rect(1200, 630).fill(INK);
  c.rect(1200, 630).fill("url(#dotsBone)").opacity(0.05);
  c.rect(1200, 630).fill("url(#paperGrain)").opacity(0.3);

  // halftone fields
  c.rect(660, 42, 360, 260).fill("url(#dotsBone)").opacity(0.1);
  c.rect(1138, 44, 58, 580).fill("url(#dotsGold)").opacity(0.18);
  c.rect(40, 430, 180, 170).fill("url(#dotsGold)").opacity(0.15);

  // frame
  c.rect(1152, 582).move(24, 24).fill("none").stroke({ color: GOLD, width: 2 });
  c.rect(1124, 554).move(38, 38).fill("none").stroke({ color: BONE, width: 1 }).opacity(0.28);
  c.path("M24 150V24h126M1050 606h126V480").fill("none").stroke({ color: RED, width: 4 });

  // left paper index tab peeking from edge
  c.rect(34, 138).move(24, 116).fill(RED).stroke({ color: INK, width: 2 });
  txt(c, "CASE FILES", 42, 186, { size: 10.5, fill: BONE, spacing: 1.4, transform: "rotate(-90 42 186)" });

  // meta
  c.path("M74 96h46").fill("none").stroke({ color: RED, width: 4 });
  txt(c, "CASE FILES · 2026 · INDONESIA", 136, 102, { size: 14, fill: GOLD, anchor: "start", spacing: 3.2 });

  // title
  txt(c, "BISMA", 74, 224, { size: 122, fill: RED, family: "Anton, Impact, 'Arial Narrow', sans-serif", anchor: "start", spacing: 1 });
  txt(c, "BISMA", 66, 216, { size: 122, fill: BONE, family: "Anton, Impact, 'Arial Narrow', sans-serif", anchor: "start", spacing: 1 });
  txt(c, "ADHIAKSA", 74, 342, { size: 122, fill: RED, family: "Anton, Impact, 'Arial Narrow', sans-serif", anchor: "start", spacing: 1 });
  txt(c, "ADHIAKSA", 66, 334, { size: 122, fill: BONE, family: "Anton, Impact, 'Arial Narrow', sans-serif", anchor: "start", spacing: 1 });

  // role bar
  c.rect(390, 44).move(68, 356).fill(RED).stroke({ color: RED_BRIGHT, width: 1 });
  txt(c, "MOBILE & WEB DEVELOPER", 86, 384, { size: 15.5, fill: BONE, anchor: "start", spacing: 3 });

  // field tags
  const tags = [
    ["IoT", RED, BONE],
    ["C", GOLD, INK],
    ["C++", GOLD, INK],
    ["Flutter", "none", BONE],
    ["Laravel", "none", BONE],
    ["PHP", "none", BONE],
    ["Dart", "none", BONE],
  ];
  let tx = 70;
  tags.forEach(([label, bg, fg]) => {
    const w = label.length * 9.2 + 24;
    const rect = c.rect(w, 32).move(tx, 418).fill(bg).stroke({ color: bg === "none" ? GOLD : bg, width: 1.6 });
    if (bg === "none") rect.opacity(0.85);
    txt(c, label, tx + w / 2, 439, { size: 13, fill: fg, spacing: 1.4 });
    tx += w + 9;
  });

  // tagline
  txt(c, "Flutter interfaces, Laravel back offices,", 72, 502, { size: 22, fill: BONE_DIM, family: "Lora, Georgia, serif", weight: 400, anchor: "start", spacing: 0 });
  txt(c, "and the data layers that keep both honest.", 72, 532, { size: 22, fill: BONE_DIM, family: "Lora, Georgia, serif", weight: 400, anchor: "start", spacing: 0 });

  // footer
  c.path("M72 558h664").fill("none").stroke({ color: GOLD, width: 1 }).opacity(0.45);
  txt(c, "github.com/Bisminee", 72, 582, { size: 14, fill: GOLD, anchor: "start", spacing: 1.8 });
  txt(c, "ORIGINAL INK · CASE FILES 01–05", 440, 582, { size: 11.5, fill: MUTED, anchor: "start", spacing: 1.4 });

  // right field-portrait card
  const card = c.group().attr("transform", "rotate(2.4 980 314)");
  paper(card, 836, 80, 288, 476, { fill: PAPER, sw: 4, shadowX: 11, shadowY: 11, shadowFill: RED, shadowOpacity: 0.85 });
  card.rect(288, 44).move(836, 80).fill(INK);
  card.rect(10, 44).move(836, 80).fill(RED);
  txt(card, "FIELD PORTRAIT · FILE 00", 986, 107, { size: 12, fill: GOLD, spacing: 1.4 });

  // portrait panel clipped to arch
  const art = card.group().attr("clip-path", "url(#ogArch)");
  art.rect(192, 320).move(884, 166).fill("#171616");
  art.rect(192, 320).move(884, 166).fill("url(#dotsBone)").opacity(0.14);
  art.path("M884 232c34-12 54 6 84-2s44-22 72-12 28 4 38-2M884 286c40-10 58 6 92-4s50-14 80-4").fill("none").stroke({ color: BONE, width: 1.4 }).opacity(0.18);
  art.circle(70).center(1020, 250).fill(RED).stroke({ color: INK, width: 4 });
  art.circle(70).center(1020, 250).fill("url(#dotsInk)").opacity(0.45);
  art.circle(84).center(1020, 250).fill("none").stroke({ color: GOLD, width: 1 }).attr("stroke-dasharray", "2 6");
  // castle
  art.path("M884 478V396h18v-16h12v16h14v-26h14v26h16v-14h12v14h18v-22h16v22h16v14h14v-20h16v20h16v82Z").fill(INK);
  art.rect(6, 10).move(912, 420).fill(GOLD).opacity(0.7);
  art.rect(6, 10).move(1006, 430).fill(GOLD).opacity(0.7);
  // archivist
  art.path("M914 478c12-54 38-82 74-96l68 1c36 16 60 44 72 95Z").fill("#0A0A0A").stroke({ color: INK, width: 3.5 });
  art.path("M982 384c-26-22-30-64-20-92 10-26 30-42 54-42s44 16 54 42c10 28 6 70-20 92Z").fill("#0A0A0A").stroke({ color: INK, width: 3.5 });
  art.path("M994 302c8-14 28-22 42-10 10 8 14 22 10 36-4 16-16 26-30 24-16-4-28-28-22-50Z").fill("#141414").stroke({ color: INK, width: 2 });
  art.circle(4).center(1010, 314).fill(RED_BRIGHT);
  art.circle(3).center(1030, 314).fill(RED);
  art.path("M914 478c-30 10-52 36-62 68M1076 478c30 10 52 36 62 68").fill("none").stroke({ color: BONE, width: 1 }).opacity(0.12);
  // ravens
  art.path("M916 218c8-2 15-8 20-16 1 8 5 13 12 17-8 1-15 6-20 13 0-7-5-12-12-14ZM1062 204c7-2 13-7 17-14 1 7 5 11 11 15-7 1-13 5-18 11 0-6-4-10-10-12Z").fill(INK);
  art.path("M902 314c10-2 17-9 22-19 2 9 7 16 15 20-9 1-17 6-23 14-1-8-6-13-14-15Z").fill(INK).opacity(0.85);
  card.path("M884 478V300c0-92 42-134 96-134s96 42 96 134v178").fill("none").stroke({ color: INK, width: 5 });
  card.path("M894 478V302c0-84 38-126 86-126s86 42 86 126v176").fill("none").stroke({ color: GOLD, width: 1.5 });
  card.path("M966 160h28l8 26h-44Z").fill(GOLD).stroke({ color: INK, width: 2.2 });

  // card caption, stamp and tape
  txt(card, "THE ARCHIVIST", 912, 506, { size: 11.5, fill: INK, anchor: "start", spacing: 1.8 });
  txt(card, "ORIGINAL INK", 912, 524, { size: 8.4, fill: PAPER_MUTED, anchor: "start", spacing: 1.2 });
  seal(card, 1080, 520, "00", { r: 24, rot: 8, label: "FILE" });
  tape(card, 1092, 82, 66, 8, BONE_DIM);

  // rough ink accents
  addRough(c, gen.line(640, 190, 690, 254, { roughness: 2, stroke: GOLD, strokeWidth: 1.3 }));
  addRough(c, gen.line(640, 394, 682, 438, { roughness: 1.8, stroke: MUTED, strokeWidth: 1.2 }));
  return c;
};

// ---------------------------------------------------------------- output helper
function optimizeSvg(svg) {
  const result = optimize(svg, {
    multipass: true,
    floatPrecision: 2,
    plugins: [
      {
        name: "preset-default",
        params: {
          overrides: {
            cleanupNumericValues: { floatPrecision: 2 },
            convertPathData: { floatPrecision: 2 },
          },
        },
      },
    ],
  });
  return result.data;
}

async function main() {
  const only = process.argv[2];
  for (const [name, factory] of Object.entries(plates)) {
    if (only && !name.includes(only)) continue;
    const raw = factory().svg();
    const svg = optimizeSvg(raw);
    fs.writeFileSync(path.join(OUT, name), svg);
    console.log(name, svg.length, "bytes");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
