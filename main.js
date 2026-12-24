import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { play, toggle } from "./audio.js";
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(65, 1, 0.025, 45),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
scene.background = new T.Color(0xe7e6df);
const group = (parent, x, y, z) => {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
};
const materials = new Map(),
  cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(0.5, 24, 16),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 32);
function mesh(p, geo, m, x, y, z, w, h, d) {
  if (!m.isMaterial) {
    if (!materials.has(m))
      materials.set(m, new T.MeshStandardMaterial({ color: m }));
    m = materials.get(m);
  }
  let o = new T.Mesh(geo, m);
  p.add(o);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  return o;
}
const box = (p, ...a) => mesh(p, cube, ...a),
  ball = (p, ...a) => mesh(p, sphere, ...a),
  cyl = (p, ...a) => mesh(p, tube, ...a);
const bright = (color) => new T.MeshBasicMaterial({ color });
function paint(w, h, draw, lit = false) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  let map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return lit
    ? new T.MeshBasicMaterial({ map })
    : new T.MeshStandardMaterial({ map });
}
const wood = paint(1024, 512, (c, w, h) => {
  c.fillStyle = "#d6ae82";
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 3800; i++) {
    c.fillStyle = Math.random() < 0.5 ? "#73411d12" : "#fff3cb22";
    c.fillRect(
      Math.random() * w - 150,
      Math.random() * h,
      Math.random() * 480,
      Math.random() * 2,
    );
  }
});
const dark = 0x282b2b,
  white = 0xf7f4ed;
function sign(str, bg, fg, size = 72) {
  return paint(
    768,
    160,
    (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 768, 160);
      c.fillStyle = fg;
      c.textAlign = "center";
      c.font = "bold " + size + "px sans-serif";
      c.fillText(str, 384, 106);
    },
    true,
  );
}
const shade = paint(
  128,
  128,
  (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#29180b99");
    g.addColorStop(1, "#29180b00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  },
  true,
);
shade.transparent = true;
shade.depthWrite = false;
function shadow(p, x, y, z, w, d) {
  mesh(p, new T.PlaneGeometry(), shade, x, y + 0.002, z, w, d, 1).rotation.x =
    -Math.PI / 2;
}
scene.add(new T.HemisphereLight(0xfffcf6, 0xe3c5ac, 1.65));
let sun = new T.DirectionalLight(0xfff5e4, 1.52);
sun.position.set(-5, 8, 3);
scene.add(sun);
for (let z of [-1, -5, -9]) {
  let l = new T.PointLight(0xfff5e7, 6, 6);
  scene.add(l);
  l.position.set(0, 2.55, z);
}
box(scene, 0xaaa399, 0, -0.06, -4, 10, 0.12, 18);
box(scene, 0xdad8d1, 0, 3.23, -4, 10, 0.1, 18);
for (let i = -6; i <= 6; i++) {
  box(scene, 0xbcbab3, i * 1.2, 3.174, -4, 0.014, 0.01, 16);
  box(scene, 0xbcbab3, 0, 3.174, i * 1.2 - 4, 10, 0.01, 0.014);
  box(scene, 0x908c83, i * 0.8, 0.001, -4, 0.006, 0.002, 16);
  box(scene, 0x908c83, 0, 0.001, i * 0.8 - 4, 10, 0.002, 0.006);
}
for (let x of [-3.6, -1.2, 1.2, 3.6])
  for (let z = -1.6; z > -10; z -= 2.4) {
    box(scene, 0xb5b5b1, x, 3.15, z, 0.42, 0.06, 1.86);
    box(scene, bright(0xffffff), x, 3.11, z, 0.38, 0.03, 1.82);
  }
box(scene, 0xdcd6ca, 0, 1.6, -10, 10, 3.2, 0.1);
box(scene, wood, 0, 1.6, -8.3, 10, 3.2, 0.1);
box(scene, 0xdce5df, 0, 1.2, -8.22, 3.25, 2.4, 0.1);
const glass = paint(
  512,
  512,
  (c, w, h) => {
    let g = c.createLinearGradient(0, 0, w, h);
    ["#91a4a8", "#d3dfdc", "#eff6f0", "#acbdbc", "#dbe3dc"].forEach((v, i) =>
      g.addColorStop(i / 4, v),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffffff88";
    c.fillRect(0, 240, w, 56);
  },
  true,
);
box(scene, glass, 0, 1.2, -8.13, 3.2, 2.4, 0.03);
for (let x of [-1.62, -0.58, 0.58, 1.62])
  box(scene, dark, x, 1.2, -8.08, 0.05, 2.4, 0.08);
for (let y of [0.04, 2.4]) box(scene, dark, 0, y, -8.08, 3.3, 0.08, 0.08);
box(scene, dark, 0.44, 1.12, -8, 0.035, 0.54, 0.055);
box(
  scene,
  sign("온  스터디카페", "#373b36", "#fff8df"),
  0,
  2.74,
  -8.1,
  2.1,
  0.44,
  0.08,
);
for (let s of [-1, 1]) {
  box(scene, 0xebe7df, s * 4, 1.6, -4, 0.12, 3.2, 10);
  for (let i = 0; i < 24; i++)
    box(scene, 0x987453, s * (1.76 + i * 0.098), 1.6, -8.229, 0.024, 3.2, 0.04);
  for (let z of [-2.6, -5.3, -7.4]) {
    box(scene, dark, s * 3.91, 1.81, z, 0.06, 1.94, 2.02);
    for (let k = 0; k < 24; k++)
      box(
        scene,
        k % 2 ? 0xe7e3d9 : bright(0xfffdf2),
        s * 3.86,
        0.94 + k * 0.076,
        z,
        0.06,
        0.077,
        1.92,
      );
  }
  let plant = group(scene, s * 2.02, 0, -7.5);
  cyl(plant, white, 0, 0.25, 0, 0.46, 0.5, 0.46);
  shadow(plant, 0, 0, 0, 1, 1);
  for (let i = 0; i < 32; i++) {
    let stem = group(plant, 0, 0.44, 0);
    stem.rotation.y = i * 2.4;
    stem.rotation.z = 0.15 + i * 0.03;
    ball(
      stem,
      [0x456334, 0x637b40, 0x304931][i % 3],
      0,
      0.51,
      0,
      0.15,
      1.2 - i * 0.016,
      0.09,
    );
  }
}
let cctv = group(scene, 0.05, 3.1, -4.1);
cyl(cctv, white, 0, -0.05, 0, 0.32, 0.1, 0.32);
ball(cctv, dark, 0, -0.11, 0, 0.28, 0.26, 0.28);
ball(cctv, 0x080909, 0, -0.17, 0.105, 0.11, 0.1, 0.08);
let led = ball(
  cctv,
  bright(0xff2418),
  0.092,
  -0.125,
  0.108,
  0.054,
  0.054,
  0.054,
);
const screen = paint(
  1024,
  620,
  (c, w, h) => {
    let g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#7ba1b4");
    g.addColorStop(0.53, "#fbe0ba");
    g.addColorStop(1, "#77939e");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 6; j++) {
      c.fillStyle = [
        "#9ea5a6",
        "#80939b",
        "#577483",
        "#385861",
        "#21434e",
        "#102f39",
      ][j];
      for (let i = 0; i < w; i++)
        c.fillRect(
          i,
          305 +
            j * 53 +
            48 * Math.sin(i * 0.007 + j * 2) +
            10 * Math.sin(i * 0.039 + j) +
            Math.random() * 6,
          1,
          h,
        );
    }
    c.fillStyle = "white";
    c.textAlign = "center";
    c.font = "86px Arial";
    c.fillText("10:24", 512, 180);
    c.font = "24px sans-serif";
    c.fillText("월요일   6월 15일", 512, 228);
  },
  true,
);
const keys = paint(600, 240, (c) => {
  c.fillStyle = "#aaa";
  c.fillRect(0, 0, 600, 240);
  c.fillStyle = "#252525";
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 6; j++) c.fillRect(4 + i * 42, 4 + j * 40, 38, 36);
});
function laptop(p, x, z, k) {
  let a = group(p, x, 0.804, z);
  a.scale.setScalar(k);
  box(a, 0xb9bbbd, 0, 0, 0.168, 0.56, 0.023, 0.36);
  box(a, keys, 0, 0.014, 0.134, 0.51, 0.004, 0.2);
  box(a, 0x999b9d, 0, 0.014, 0.29, 0.18, 0.002, 0.095);
  let lid = group(a, 0, 0, 0);
  lid.rotation.x = -0.15;
  box(lid, 0x202224, 0, 0.18, 0, 0.56, 0.36, 0.018);
  const display = box(lid, screen, 0, 0.185, 0.01, 0.535, 0.322, 0.003);
  shadow(a, 0, -0.014, 0.15, 0.9, 0.64);
  return display;
}
function mug(p, x, z, m, k = 1) {
  let a = group(p, x, 0.79, z);
  a.scale.setScalar(k);
  shadow(a, 0, 0, 0, 0.31, 0.26);
  cyl(a, m, 0, 0.135, 0, 0.125, 0.27, 0.125);
  cyl(a, dark, 0, 0.278, 0, 0.135, 0.025, 0.135);
  cyl(a, 0x969893, 0, 0.258, 0, 0.127, 0.012, 0.127);
  cyl(a, dark, 0, 0.297, 0, 0.105, 0.017, 0.105);
}
function lamp(p, x, z, dir) {
  cyl(p, white, x, 0.81, z, 0.22, 0.035, 0.22);
  cyl(p, white, x, 1.205, z, 0.028, 0.79, 0.028);
  box(p, white, x + dir * 0.21, 1.61, z, 0.47, 0.044, 0.074);
  box(p, bright(0xffffed), x + dir * 0.21, 1.584, z, 0.44, 0.01, 0.064);
  if (p !== desk) return;
  let l = new T.PointLight(0xffe7bb, 0.48, 1.05);
  p.add(l);
  l.position.set(x + dir * 0.21, 1.43, z);
}
let desk = group(scene, 0, 0, 0);
box(desk, wood, 0, 0.75, -0.8, 3.8, 0.08, 1.36);
const display = laptop(desk, 0, -1.22, 1.2);
const homework = paint(
  1024,
  620,
  (c, w, h) => {
    c.fillStyle = "#1c2634";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#35465b";
    c.fillRect(0, 0, w, 77);
    c.fillStyle = "#fff";
    c.font = "bold 38px sans-serif";
    c.fillText("자료구조 과제   /   search.py", 38, 53);
    c.font = "35px monospace";
    [
      "def search(items, key):",
      "    lo, hi = 0, len(items)",
      "    while lo < hi:",
      "        mid = (lo + hi) // 2",
      "        if items[mid] < key:",
      "            lo = mid + 1",
      "        else:",
      "            hi = mid",
      "    return lo  ▎",
    ].forEach((line, i) => {
      c.fillStyle = "#94a0ae";
      c.fillText(i + 1, 30, 138 + i * 54);
      c.fillStyle = ["#f5b98e", "#d8e5eb", "#94d3b0"][i % 3];
      c.fillText(line, 94, 138 + i * 54);
    });
  },
  true,
);
mug(desk, 0.61, -0.97, 0x49605d, 1.24);
lamp(desk, -0.98, -1.24, 1);
const paper = paint(512, 512, (c) => {
  c.fillStyle = "#fffef6";
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#c2c8cb";
  for (let i = 1; i < 24; i++) c.fillRect(0, i * 21, 512, 1);
});
let book = group(desk, -0.59, 0.81, -0.87);
book.rotation.y = 0.19;
box(book, paper, 0, 0, 0, 0.43, 0.033, 0.46);
box(book, dark, 0, 0.019, 0, 0.009, 0.005, 0.46);
cyl(book, 0x303947, 0.11, 0.031, 0, 0.018, 0.28, 0.018).rotation.set(
  1.57,
  0,
  0.29,
);
const bag = group(desk, -0.58, 0.835, -0.995);
const wrapper = paint(384, 512, (c, w, h) => {
  let grad = c.createLinearGradient(0, 0, w, 0);
  ["#bf421a", "#ff933c", "#ffd179", "#ef762c", "#bd351c"].forEach((v, i) =>
    grad.addColorStop(i / 4, v),
  );
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#ffde98";
  for (let i = 0; i < 4; i++)
    for (let y of [12, 468]) c.fillRect(0, y + i * 8, w, 3);
  c.fillStyle = "#8e2d13";
  c.font = "bold 36px sans-serif";
  c.textAlign = "center";
  c.fillText("오리지널", 192, 117);
  c.font = "900 86px sans-serif";
  c.fillStyle = "#fff7df";
  c.fillText("감자칩", 192, 221);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(
      140 + i * 55,
      325 + i * 23,
      83,
      51,
      -0.43 + i * 0.4,
      0,
      Math.PI * 2,
    );
    c.fillStyle = ["#f4ad2a", "#fff2ab", "#ffcc55"][i];
    c.fill();
    c.strokeStyle = "#ce771b";
    c.lineWidth = 5;
    c.stroke();
  }
});
const foil = new T.PlaneGeometry(0.238, 0.305, 20, 20);
let pts = foil.attributes.position;
for (let i = 0; i < pts.count; i++)
  pts.setZ(
    i,
    0.064 * Math.cos(pts.getX(i) * 13) * Math.cos(pts.getY(i) * 10) +
      Math.random() * 0.004,
  );
foil.computeVertexNormals();
const packet = new T.Mesh(foil, wrapper);
bag.add(packet);
packet.rotation.x = -Math.PI / 2;
shadow(bag, 0, 0, 0, 0.39, 0.46);
bag.rotation.y = -0.2;
const people = [];
function person(x, z, s, i, manager = false) {
  let root = group(scene, x, 0, z),
    body = group(root, 0, 0, 0),
    base = manager ? 0.93 : 0.54;
  let skin = 0xe2b493,
    hair = [0x211f20, 0x36251d, 0x19181a][i % 3],
    shirt = [
      0x536477, 0xb99579, 0x697763, 0xded7c9, 0x363b46, 0x927364, 0x414a47,
    ][i];
  function limb(a, b, r, m) {
    let v = new T.Vector3(...a),
      u = new T.Vector3(...b),
      mid = v.clone().lerp(u, 0.5);
    let o = mesh(
      body,
      new T.CapsuleGeometry(r, v.distanceTo(u), 6, 12),
      m,
      ...mid.toArray(),
      1,
      1,
      1,
    );
    o.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      u.sub(v).normalize(),
    );
  }
  const padded = [1, 3, 5].includes(i);
  ball(body, shirt, 0, base + 0.29, 0, 0.46, 0.68, 0.32);
  if (padded) {
    for (let j = 0; j < 5; j++)
      ball(body, shirt, 0, base + 0.07 + j * 0.108, 0, 0.495, 0.185, 0.37);
    cyl(body, shirt, 0, base + 0.56, 0, 0.32, 0.115, 0.3);
    box(body, dark, 0, base + 0.3, 0.18, 0.013, 0.49, 0.012);
  } else if (!manager) {
    ball(body, shirt, 0, base + 0.477, -0.133, 0.46, 0.288, 0.24);
    const collar = mesh(
      body,
      new T.TorusGeometry(0.146, 0.047, 8, 22),
      shirt,
      0,
      base + 0.526,
      0,
      1,
      1,
      1,
    );
    collar.rotation.x = 1.38;
    for (let side of [-1, 1])
      cyl(body, white, side * 0.07, base + 0.432, 0.154, 0.009, 0.184, 0.009);
  }
  cyl(body, skin, 0, base + 0.58, 0, 0.14, 0.19, 0.14);
  let head = group(body, 0, base + 0.735, 0.035);
  head.scale.set(0.68, 0.76, 0.74);
  if (i % 2 === 0) box(head, dark, 0, -0.026, 0.182, 0.045, 0.009, 0.012);
  ball(head, skin, 0, 0, 0, 0.34, 0.393, 0.337);
  ball(head, hair, 0, 0.092, -0.018, 0.372, 0.28, 0.37);
  ball(head, hair, 0, 0.026, -0.076, 0.37, 0.335, 0.25);
  if (i === 1 || i === 4) ball(head, hair, 0, -0.11, -0.128, 0.39, 0.6, 0.24);
  if (i === 3) ball(head, hair, 0, 0.196, -0.13, 0.2, 0.19, 0.19);
  for (let side of [-1, 1]) {
    ball(head, skin, 0.162 * side, -0.025, 0, 0.053, 0.095, 0.059);
    ball(head, dark, 0.067 * side, -0.024, 0.153, 0.024, 0.015, 0.012);
    box(head, hair, 0.068 * side, 0.003, 0.155, 0.076, 0.013, 0.009);
    if (i % 2 === 0) {
      mesh(
        head,
        new T.TorusGeometry(0.059, 0.006, 6, 24),
        dark,
        side * 0.077,
        -0.031,
        0.182,
        1,
        0.81,
        1,
      );
      box(head, dark, side * 0.14, -0.019, 0.083, 0.012, 0.011, 0.206);
    }
    if (!manager && i !== 2) {
      ball(head, white, side * 0.186, -0.026, 0.019, 0.046, 0.051, 0.048);
      cyl(head, white, side * 0.194, -0.069, 0.02, 0.022, 0.08, 0.022);
    }
    let a = side * 0.208;
    if (padded)
      for (let j = 0; j < 3; j++)
        ball(
          body,
          shirt,
          a,
          base + 0.44 - j * 0.084,
          0.03 * j,
          0.193,
          0.154,
          0.19,
        );
    limb([a, base + 0.44, 0], [a, base + 0.235, 0.08], 0.085, shirt);
    limb(
      [a, base + 0.235, 0.08],
      [a * 0.77, manager ? 0.94 : 0.847, manager ? 0.16 : 0.43],
      0.064,
      shirt,
    );
    ball(
      body,
      skin,
      a * 0.77,
      manager ? 0.918 : 0.85,
      manager ? 0.17 : 0.49,
      0.099,
      0.08,
      0.16,
    );
    limb(
      [a * 0.54, base, 0],
      [a * 0.54, manager ? 0.49 : base, manager ? 0 : 0.37],
      0.103,
      dark,
    );
    limb(
      [a * 0.54, manager ? 0.49 : base, manager ? 0 : 0.37],
      [a * 0.54, 0.135, manager ? 0 : 0.38],
      0.086,
      dark,
    );
    ball(body, dark, a * 0.54, 0.08, manager ? 0.04 : 0.42, 0.18, 0.16, 0.29);
  }
  box(head, 0x83574a, 0, -0.099, 0.145, 0.064, 0.007, 0.01);
  ball(head, skin, 0, -0.058, 0.161, 0.038, 0.05, 0.036);
  if (manager) box(body, white, 0.105, 1.29, 0.16, 0.124, 0.055, 0.018);
  let bubble = document.createElement("aside");
  bubble.hidden = true;
  bubble.textContent = i % 2 ? "?" : "……";
  document.body.append(bubble);
  people.push({ root, body, head, bubble, s, manager });
  shadow(scene, x, 0, z, 1.3, 1.1);
}
for (let row = 0; row < 3; row++)
  for (let s of [-1, 1]) {
    let z = -2.35 - row * 1.81,
      i = row * 2 + (s + 1) / 2;
    let p = group(scene, s * 1.06, 0, z);
    p.rotation.y = (s * Math.PI) / 2;
    box(p, wood, 0, 0.75, 1.54, 1.8, 0.08, 2.59);
    box(p, wood, 0, 0.7, 1.48, 0.048, 1.4, 2.59).position.x = -s * 0.89;
    box(p, wood, 0, 0.67, 1.25, 1.8, 1.34, 0.054);
    box(p, 0x474949, 0, 0.479, 0, 0.56, 0.105, 0.52);
    box(p, 0x343738, 0, 0.811, -0.24, 0.545, 0.66, 0.088).rotation.x = -0.11;
    cyl(p, dark, 0, 0.225, 0, 0.09, 0.45, 0.09);
    for (let j = 0; j < 5; j++) {
      let leg = group(p, 0, 0.1, 0);
      leg.rotation.y = j * 1.257;
      box(leg, dark, 0, 0, 0.17, 0.048, 0.05, 0.34);
      ball(leg, dark, 0, -0.04, 0.31, 0.074, 0.1, 0.074);
    }
    person(s * 1.06, z, s, i);
    let pc = group(p, 0, 0, 0);
    pc.rotation.y = Math.PI;
    laptop(pc, 0, -0.91, 0.91);
    mug(p, s * 0.49, 0.57, i % 3 ? white : dark, 0.82);
    lamp(p, -s * 0.64, 0.97, s);
    for (let j = 0; j < 3; j++)
      box(
        p,
        [0x686058, white, 0xb07650][j],
        s * 0.58,
        0.81 + j * 0.036,
        1,
        0.36,
        0.034,
        0.26,
      );
  }
person(-0.76, -7.46, 0, 6, true);
for (let manager of [true, false]) {
  let path = "/models/npc_" + (manager ? "manager" : "student") + ".glb";
  new GLTFLoader().load(
    path,
    ({ scene: model }) => {
      let bounds = new T.Box3().setFromObject(model),
        center = bounds.getCenter(new T.Vector3());
      let k = (manager ? 1.9 : 1.51) / (bounds.max.y - bounds.min.y);
      if (!Number.isFinite(k)) return;
      for (let a of people.filter((a) => a.manager === manager)) {
        let pivot = group(a.root, 0, 0, 0);
        pivot.scale.setScalar(k);
        let obj = clone(model);
        pivot.add(obj);
        obj.position.sub(center.set(center.x, bounds.min.y, center.z));
        a.body.visible = false;
        a.custom = true;
        ready = false;
      }
    },
    undefined,
    () => {},
  );
}
const $ = (id) => document.getElementById(id);
import { game } from "./game.js";
import { report } from "./report.js";
import { pauseAudio } from "./audio.js";
let ready = false,
  mobile,
  g = game(play),
  prev = performance.now(),
  moving = false;
const set = (node, value) => {
  if (node.textContent !== value) node.textContent = value;
};
function hud() {
  let t = g.time,
    wait = Math.max(0, g.lock - t);
  for (let key of ["food", "dry", "risk"]) {
    let value = Math.floor(g[key]) + "%";
    if ($(key).textContent !== value) {
      set($(key), value);
      $(key).nextElementSibling.style.setProperty("--value", value);
    }
  }
  set($("act"), g.act + "막");
  set($("db"), (g.noise?.[2] ?? 40) + " dB");
  set(
    $("event"),
    g.noise ? g.noise[0] + " · 지금!" : "정적 · 소음 찬스를 기다리세요",
  );
  set($("seconds"), g.noise ? (g.until - t).toFixed(1) + "초" : "");
  $("ambient").classList.toggle("chance", !!g.noise);
  if (g.noise)
    $("ambient").style.setProperty(
      "--left",
      (100 * (g.until - t)) / g.length + "%",
    );
  set($("notice"), g.noticeEnd > t ? g.notice : "");
  set(
    $("warning"),
    g.watch
      ? "옆자리 시선! 타이핑하세요 · " + (g.watch - t).toFixed(1) + "초"
      : g.hidden
        ? "숨기는 중 · " + (g.near - t).toFixed(1) + "초"
        : g.near
          ? "바로 앞! 과자 숨기기 · " +
            Math.max(0, g.near - t - 1).toFixed(1) +
            "초"
          : g.approach > 0
            ? "사장님 순찰 · " + (7.46 - g.approach * 5.6).toFixed(1) + "m"
            : g.dry >= 80
              ? "기침 임박 · 다음 찬스에 기침을 빼세요"
              : "",
  );
  $("chat").hidden = g.chatEnd <= t;
  set($("chat").lastElementChild, g.chat);
  $("defend").disabled = g.hidden;
  $("defend").classList.toggle("urgent", !!(g.watch || g.near));
  set(
    $("defend").firstElementChild,
    g.hidden ? "숨기는 중" : g.near ? "과자 숨기기" : "타이핑 위장",
  );
  $("bite").classList.toggle("final", g.food === 95);
  set(
    $("bite"),
    g.food === 95
      ? "봉지 밑바닥 부스러기 털기"
      : g.food
        ? "과자 먹기"
        : "과자 뜯기",
  );
  for (let id of ["snack", "cough"]) {
    $(id).disabled = !!wait || !!g.near;
    $(id).style.setProperty("--wait", (wait / 3.05) * 100 + "%");
  }
}
let wasTyping = false,
  started = false,
  typingUntil = 0,
  biteTime = -10;
$("intro").showModal();
$("intro").oncancel = (e) => e.preventDefault();
$("start").onclick = () => {
  play("unlock");
  $("intro").close();
  prev = performance.now();
  started = true;
  hud();
};
function crumbs() {
  const v = bag.getWorldPosition(new T.Vector3()).project(cam);
  const x = Math.max(54, ((1 + v.x) * innerWidth) / 2),
    y = Math.min(innerHeight * 0.72, ((1 - v.y) * innerHeight) / 2);
  for (let j = 0; j < 15; j++) {
    const item = document.createElement("div");
    item.className = j ? "crumb" : "gain";
    if (!j) item.textContent = "+5%";
    item.style.left = x + "px";
    item.style.top = y + "px";
    document.body.append(item);
    const dx = (Math.random() - 0.35) * 180,
      dy = 40 + Math.random() * 105;
    item.animate(
      j
        ? [
            { translate: "0 0" },
            { translate: dx * 0.5 + "px -" + dy + "px", offset: 0.42 },
            { translate: dx + "px 45px", rotate: "330deg", opacity: 0 },
          ]
        : [
            { translate: "0 0" },
            { translate: "0 -64px", offset: 0.7 },
            { translate: "0 -82px", opacity: 0 },
          ],
      { duration: j ? 660 + Math.random() * 200 : 1100, easing: "ease-out" },
    ).onfinish = () => item.remove();
  }
}
function advance() {
  if (!started) return;
  let now = performance.now();
  let dt = (now - prev) / 1000;
  prev = now;
  while (dt > 0 && g.ending === null) {
    let step = Math.min(dt, 0.1);
    g.tick(step);
    dt -= step;
  }
}
function finish() {
  if (g.ending === null || !$("result").hidden) return;
  report(g);
  play("stamp", 0.42);
  document.querySelector("header").inert = true;
  document.querySelector("footer").inert = true;
  $("reset").focus({ preventScroll: true });
}
for (let key of ["snack", "cough", "run", "defend"])
  $(key).onclick = () => {
    play("unlock");
    advance();
    const before = g.food,
      watch = g.watch;
    g.action(key);
    if (key === "defend" && !g.near) {
      if (!watch && g.time >= typingUntil) play("keys", 0, 0.65);
      typingUntil = g.time + 2.5;
    }
    if (g.food > before) {
      typingUntil = 0;
      biteTime = g.time;
      crumbs();
    }
    ready = false;
    hud();
    finish();
  };
$("reset").onclick = () => {
  play("stop");
  g = game(play);
  typingUntil = 0;
  biteTime = -10;
  document.querySelectorAll(".crumb,.gain").forEach((el) => el.remove());
  prev = performance.now();
  ready = false;
  $("result").hidden = true;
  document.querySelector("header").inert = document.querySelector(
    "footer",
  ).inert = false;
  document
    .querySelector("footer")
    .animate([{ opacity: 0.4 }, { opacity: 1 }], 300);
  hud();
};
onkeydown = (e) => {
  if (!started) return;
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  if (g.ending !== null) {
    if (e.code === "KeyR") $("reset").click();
    return;
  }
  $({ KeyA: "snack", KeyS: "cough", KeyD: "defend" }[e.code])?.click();
};
document.addEventListener("pointerdown", () => play("unlock"));
document.addEventListener("visibilitychange", () => {
  prev = performance.now();
  pauseAudio(document.hidden);
});
$("mute").onclick = () => {
  let muted = toggle();
  $("mute").setAttribute("aria-pressed", muted);
  $("sound").setAttribute(
    "d",
    muted ? "M16 9L22 15M22 9L16 15" : "M16 9Q19 12 16 15M19 6Q25 12 19 18",
  );
};
function resize() {
  cam.aspect = innerWidth / innerHeight;
  mobile = cam.aspect < 0.92;
  desk.position.z = mobile ? 0.29 : 0;
  cam.fov = mobile
    ? Math.min(99, 68 / cam.aspect)
    : Math.max(57, 69 - cam.aspect * 5);
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.setSize(innerWidth, innerHeight);
  ready = false;
}
onresize = resize;
resize();
function frame() {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  if (g.ending === null) {
    advance();
    hud();
    finish();
  }
  let age = g.time - g.hit,
    kick = g.kick;
  const typing = g.time < typingUntil,
    elapsed = g.time - biteTime;
  display.material = typing ? homework : screen;
  bag.visible = !g.hidden && !typing;
  bag.scale.z = 1 - g.food * 0.004;
  bag.position.y =
    typing || g.hidden
      ? 0.45
      : 0.835 +
        0.195 * Math.exp(-elapsed * 3) * Math.abs(Math.sin(elapsed * 12));
  bag.rotation.x = 0.51 * Math.sin(elapsed * 15) * Math.exp(-elapsed * 4);
  bag.position.x = mobile ? -0.47 : -0.58;
  let active =
    g.ending === null &&
    (age < 1 || g.react > g.time || g.approach > 0 || !!g.watch);
  if (typing !== wasTyping) {
    ready = false;
    wasTyping = typing;
  }
  if (ready && !active && !moving) return;
  moving = active;
  let turn = Math.max(0, Math.min(1, (g.react - g.time) * 3, age * 5 + 0.2));
  let shake = kick * Math.sin(age * (kick > 0 ? 27 : 57)) * Math.exp(-age * 6);
  cam.position.set(
    kick < 0 ? shake * 0.05 : 0,
    1.52 + (mobile ? 0.14 : 0),
    mobile ? 0.57 : 0,
  );
  cam.rotation.set(
    -0.126 + (kick > 0 ? 0.069 : 0.016) * shake + 0.055 * turn,
    0,
    shake * 0.024,
  );
  cam.updateMatrixWorld();
  led.visible = g.risk >= 70 || g.react > g.time;
  for (let [index, a] of people.entries()) {
    if (a.manager) {
      let p = g.approach;
      a.root.position.set(
        -0.76 * (1 - p),
        p > 0 ? 0.023 * Math.abs(Math.sin(g.time * 5.7)) : 0,
        -7.46 + p * 5.6,
      );
      a.root.rotation.y = g.retreat ? Math.PI : 0;
      continue;
    }
    let attention =
      g.watch && index === g.student
        ? Math.min(1, (2.65 - g.watch + g.time) / 1.8)
        : 0;
    let gaze = Math.max(attention, turn);
    let angle = a.s * 1.57,
      target = Math.atan2(-a.root.position.x, -a.root.position.z);
    a.root.rotation.y = angle + (target - angle) * gaze * (a.custom ? 1 : 0.49);
    a.head.rotation.y = (target - angle) * gaze * 0.51;
    a.head.rotation.x = 0.11 * (1 - gaze) + 0.18 * Math.sin(gaze * Math.PI);
    a.bubble.hidden = gaze < 0.25;
    if (!a.bubble.hidden) {
      let v = a.root.position.clone();
      v.y = 1.59;
      v.project(cam);
      a.bubble.style.left =
        Math.max(23, Math.min(innerWidth - 23, (1 + v.x) * innerWidth * 0.5)) +
        "px";
      a.bubble.style.top =
        (1 - v.y) * innerHeight * 0.5 -
        (a.root.position.z < -5 ? 36 : 0) +
        "px";
    }
  }
  renderer.render(scene, cam);
  ready = true;
}
requestAnimationFrame(frame);
