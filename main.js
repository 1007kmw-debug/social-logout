import { pointingHand, holdingHand } from "./hands.js";
import { portrait, dress } from "./portraits.js";
import { items } from "./items.js";
import { menus, menuHud, remember } from "./menus.js";
import { actions, stations } from "./sandbox.js";
import { nonsense, whispers } from "./incidents.js";
import { glance } from "./reactions.js";
import { seats, distance } from "./world.js";
import { controls, limitPitch } from "./controls.js";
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
  if (!m.isMaterial && !Array.isArray(m)) {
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
const lens = group(cctv, 0, -0.11, 0);
ball(lens, 0x080909, 0, 0, 0.125, 0.11, 0.1, 0.08);
let led = ball(lens, bright(0xff2418), 0.092, 0, 0.118, 0.054, 0.054, 0.054);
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
  return a;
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
box(scene, 0xe7e3da, 0, 1.6, 4.6, 8, 3.2, 0.1);
for (const side of [-1, 1])
  box(scene, 0xebe7df, side * 4, 1.6, 2.9, 0.12, 3.2, 3.9);
for (let x of [-2.6, 0, 2.6]) {
  box(scene, bright(0xffffff), x, 3.12, 2, 0.38, 0.05, 1.85);
  const label = box(
    scene,
    sign("정숙   ·   SILENCE", "#36463e", "#fdfbee"),
    x,
    1.65,
    4.52,
    1.3,
    0.28,
    0.02,
  );
  label.rotation.y = Math.PI;
}
let desk = group(scene, 0, 0, 1.55);
box(desk, wood, 0, 0.75, -0.8, 1.76, 0.08, 1.36);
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
lamp(desk, -0.8, -1.24, 1);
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
const displays = [display];
for (const [index, seat] of seats.entries()) {
  const table = index ? group(scene, seat.x, 0, 1.55) : desk;
  if (index) {
    box(table, wood, 0, 0.75, -0.8, 1.76, 0.08, 1.36);
    displays.push(laptop(table, 0, -1.22, 1.2));
    mug(table, 0.57, -0.87, white);
    lamp(table, -0.8, -1.24, 1);
  }
  for (const side of [-1, 1]) {
    box(table, wood, side * 0.86, 0.63, -0.8, 0.045, 1.26, 1.36);
  }
  box(
    table,
    sign(seat.id, "#32463d", "#fff8de", 105),
    0.57,
    0.84,
    -0.18,
    0.32,
    0.075,
    0.02,
  );
  box(table, dark, 0, 0.46, 0.32, 0.53, 0.1, 0.5);
  box(table, dark, 0, 0.79, 0.59, 0.51, 0.65, 0.076);
  cyl(table, dark, 0, 0.22, 0.32, 0.07, 0.44, 0.07);
  cyl(table, dark, 0, 0.04, 0.32, 0.46, 0.07, 0.46);
}
scene.add(cam);
const heldMug = mug(cam, 0, 0, 0x49605d, 0.78);
const heldBag = packet.clone();
cam.add(heldBag);
heldBag.scale.setScalar(0.62);
// Crimp the sealed end and bow the two printed faces around the head.
const hoodShape = new T.BoxGeometry(0.395, 0.49, 0.36, 16, 18, 6);
const vertices = hoodShape.attributes.position;
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i),
    y = vertices.getY(i),
    z = vertices.getZ(i);
  const seal = Math.max(0, (-y - 0.147) / 0.098);
  const ripple = 0.007 * Math.sin(105 * x + 18 * y);
  vertices.setZ(i, z * (1 - 0.92 * seal - 0.42 * (x / 0.198) ** 4) + ripple);
  vertices.setX(i, x * (1 + 0.08 * seal + 0.025 * Math.sin(59 * y)));
}
hoodShape.computeVertexNormals();
const sideFoil = new T.MeshStandardMaterial({ color: 0xd96321 });
const hoodMaterials = [
  sideFoil,
  sideFoil,
  sideFoil,
  sideFoil,
  wrapper,
  wrapper,
];
const people = [];
function person(x, z, s, i, manager = false, extra = false, uniform = false) {
  let root = group(scene, x, 0, z),
    body = group(root, 0, 0, 0),
    base = manager ? 0.93 : 0.54;
  const skin = 0xe2b493;
  const legs = [],
    hands = [],
    buds = [],
    lower = [];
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
  const sleevePart = dress(body, i, base, uniform);
  cyl(body, skin, 0, base + 0.58, 0, 0.117, 0.19, 0.117);
  let head = group(body, 0, base + 0.735, 0.035);
  head.scale.set(
    i === 6 ? 0.625 : i === 2 ? 0.615 : 0.59,
    i === 6 ? 0.7 : i === 3 ? 0.655 : 0.68,
    0.67,
  );
  portrait(head, i);
  const glasses = i === 0 || i === 4;
  if (glasses) box(head, dark, 0, -0.023, 0.186, 0.046, 0.006, 0.008);
  for (const side of [-1, 1]) {
    if (glasses) {
      mesh(
        head,
        new T.TorusGeometry(0.054, 0.004, 6, 24),
        dark,
        side * 0.073,
        -0.031,
        0.182,
        1,
        0.7,
        1,
      );
      box(head, dark, side * 0.14, -0.019, 0.083, 0.012, 0.011, 0.206);
    }
    if (!manager) {
      const before = head.children.length;
      ball(head, white, side * 0.186, -0.026, 0.019, 0.046, 0.051, 0.048);
      cyl(head, white, side * 0.194, -0.069, 0.02, 0.022, 0.08, 0.022);
      buds.push(...head.children.slice(before));
    }
    let a = side * 0.198;
    const armStart = body.children.length;
    const elbowPoint = [a, base + 0.235, 0.08];
    sleevePart([a * 0.93, base + 0.422, 0], elbowPoint, false);
    sleevePart(
      elbowPoint,
      [a * 0.77, manager ? 0.956 : 0.847, manager ? 0.16 : 0.43],
      true,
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
    if (manager && extra) {
      const parts = body.children.slice(armStart);
      const joint = group(body, a, base + 0.44, 0);
      for (const part of parts) joint.attach(part);
      hands.push(joint);
    }
    if (!manager) {
      const [sleeve, hand] = body.children.slice(-2);
      const elbow = group(body, a, base + 0.235, 0.08);
      elbow.attach(sleeve);
      elbow.attach(hand);
      hands.push({ elbow, hand });
    }
    const start = body.children.length;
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
    if (!manager) lower.push(...body.children.slice(start));
    if (manager) {
      const parts = body.children.slice(start);
      const pivot = group(body, a * 0.54, base, 0);
      for (const part of parts) pivot.attach(part);
      legs.push(pivot);
    }
  }
  let bubble = document.createElement("aside");
  bubble.hidden = true;
  bubble.textContent = i % 2 ? "?" : "……";
  document.body.append(bubble);
  const phones = group(head, 0, 0, 0);
  mesh(
    phones,
    new T.TorusGeometry(0.214, 0.021, 8, 24, Math.PI),
    dark,
    0,
    0.005,
    0,
    1,
    1.28,
    1,
  );
  for (let side of [-1, 1])
    ball(phones, dark, 0.202 * side, -0.02, 0, 0.109, 0.198, 0.185);
  phones.visible = false;
  const hood = group(root, 0, 1.31, 0.02);
  const cover = mesh(hood, hoodShape, hoodMaterials, 0, 0, 0, 1, 1, 1);
  cover.rotation.z = Math.PI;
  box(hood, 0xd56322, 0, 0.245, 0, 0.43, 0.021, 0.043);
  hood.visible = false;
  const torso = group(body, 0, base, 0);
  if (!manager)
    for (const part of [...body.children]) {
      if (part !== torso && !lower.includes(part)) torso.attach(part);
    }
  const actor = {
    root,
    body,
    head,
    bubble,
    s,
    manager,
    phones,
    legs,
    hood,
    torso,
    hands,
    buds,
  };
  if (!extra) people.push(actor);
  shadow(root, 0, 0, 0, 1.3, 1.1);
  return actor;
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
    people[i].lid = laptop(pc, 0, -0.91, 0.91).parent;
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
const teens = [0, 2, 3].map((i, j) => {
  const kid = person(0, 0, 0, i, true, true, j !== 1);
  kid.root.scale.setScalar(0.87 + j * 0.02);
  return kid;
});
const visitors = [0, 1, 2, 3, 4, 5].map((i) => person(0, 0, 0, i, true, true));
for (const actor of visitors) {
  actor.satchel = group(actor.body, 0, 1.25, -0.185);
  box(actor.satchel, 0x373c3b, 0, 0, 0, 0.36, 0.45, 0.19);
  box(actor.satchel, 0x545953, 0, -0.075, -0.11, 0.3, 0.19, 0.05);
}
const roller = person(0, 0, 0, 6, false, true);
for (const bud of roller.buds) bud.visible = false;
box(roller.root, dark, 0, 0.45, 0, 0.56, 0.1, 0.5);
box(roller.root, dark, 0, 0.82, -0.24, 0.54, 0.73, 0.08);
cyl(roller.root, 0x717575, 0, 0.26, 0, 0.08, 0.34, 0.08);
for (let i = 0; i < 5; i++) {
  const foot = group(roller.root, 0, 0.12, 0);
  foot.rotation.y = i * Math.PI * 0.4;
  box(foot, dark, 0, 0, 0.155, 0.047, 0.046, 0.31);
  ball(foot, dark, 0, -0.064, 0.31, 0.08, 0.11, 0.11);
}
const toss = packet.clone();
scene.add(toss);
const throwOrigin = new T.Vector3();
let launch = null;
const stolen = ball(scene, 0xfcc04b, 0, 0, 0, 0.115, 0.025, 0.083);
const gift = group(scene, 0, 0, 0);
const memo = paint(
  512,
  420,
  (c) => {
    c.fillStyle = "#fff09d";
    c.fillRect(0, 0, 512, 420);
    c.fillStyle = "#48361a";
    c.font = "bold 79px sans-serif";
    c.fillText("조금만", 42, 145);
    c.fillText("조용히^^", 44, 260);
  },
  true,
);
mesh(gift, new T.PlaneGeometry(), memo, 0, 0, 0, 0.245, 0.205, 1).rotation.x =
  -Math.PI / 2;
for (const x of [-0.034, 0.034])
  cyl(gift, 0xff8432, x, 0.016, 0.068, 0.031, 0.053, 0.031).rotation.set(
    1.57,
    0,
    x * 8,
  );
const clamp = (x) => Math.max(0, Math.min(1, x));
function speak(actor, line) {
  const v = actor.root.position.clone();
  v.y = 1.73;
  v.project(cam);
  actor.bubble.hidden =
    !line || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || Math.abs(v.z) > 1;
  if (actor.bubble.hidden) return;
  set(actor.bubble, line);
  actor.bubble.style.left =
    Math.max(92, Math.min(innerWidth - 92, (1 + v.x) * innerWidth * 0.5)) +
    "px";
  actor.bubble.style.top = (1 - v.y) * innerHeight * 0.5 + "px";
}
const warningPaper = paint(
  512,
  420,
  (c) => {
    c.fillStyle = "#ffef85";
    c.fillRect(0, 0, 512, 420);
    c.fillStyle = "#35332c";
    c.textAlign = "center";
    c.font = "bold 60px sans-serif";
    ["조금만 조용히", "부탁드립니다.", "(진지함)"].forEach((line, i) =>
      c.fillText(line, 256, 115 + i * 112),
    );
  },
  true,
);
warningPaper.side = T.DoubleSide;
const groupMemo = mesh(
  scene,
  new T.PlaneGeometry(),
  warningPaper,
  0,
  0,
  0,
  0.32,
  0.265,
  1,
);
const gestureHand = pointingHand(cam);
function gesture(a, t) {
  $("myLine").hidden = !(a && t - a.stern < 1.07);
  groupMemo.visible = gestureHand.root.visible = false;
  if (!a) return;
  const point = t - a.point,
    slap = t - a.slap;
  if (slap >= 0) {
    const f = clamp((slap - 0.23) / 0.37);
    groupMemo.visible = true;
    groupMemo.position
      .set(0.03, -0.025, -0.4)
      .applyMatrix4(cam.matrixWorld)
      .lerp(new T.Vector3(Math.sign(a.x) * 1.52, 0.796, a.z + 0.56), f * f);
    groupMemo.quaternion
      .copy(cam.quaternion)
      .slerp(
        new T.Quaternion().setFromEuler(
          new T.Euler(-Math.PI / 2, 0, (Math.sign(a.x) * Math.PI) / 2),
        ),
        f,
      );
  }
  if (!(point < 1.9 || slap < 1)) return;
  grip.visible = false;
  const pointing = point < 1.9;
  gestureHand.pose(
    pointing,
    pointing ? point : slap,
    pointing ? cctv.position : groupMemo.position,
  );
}
function extras(t) {
  gesture(g.gathering, t);
  const a = g.gathering;
  toss.visible = false;
  if (a?.bag && t - a.thrownAt < 0.4) {
    if (launch !== a) {
      launch = a;
      throwOrigin.set(-0.16, -0.19, -0.35).applyMatrix4(cam.matrixWorld);
    }
    const f = clamp((t - a.thrownAt) / 0.4);
    toss.visible = true;
    toss.position
      .copy(throwOrigin)
      .lerp(new T.Vector3(a.x, 1.48, a.z - (a.size - 1) * 0.235), f);
    toss.position.y += Math.sin(f * Math.PI) * 0.46;
    toss.rotation.set(0.24 + f * 3, cam.rotation.y, f * 0.45);
  }
  teens.forEach((kid, j) => {
    const visible = a && j < a.size;
    kid.root.visible = !!visible;
    kid.bubble.hidden = true;
    if (!visible) return;
    const leaving = a.phase === "leave",
      offset = j - (a.size - 1) / 2;
    const age = leaving ? t - a.exit - 1 - j * 0.3 : t - a.start - j * 0.3;
    const progress = leaving
      ? 1 - clamp(age / a.travel)
      : clamp(age / a.travel);
    if (progress === 0) {
      kid.root.visible = false;
      return;
    }
    const walk = progress < 1,
      side = Math.sign(a.x);
    kid.root.position.set(
      (a.x - side * offset * 0.24) * progress,
      walk ? 0.022 * Math.abs(Math.sin(8 * age)) : 0,
      -8.17 + (a.z + offset * 0.47 + 8.17) * progress,
    );
    kid.root.rotation.y = walk
      ? leaving
        ? Math.PI
        : 0
      : side * 1.57 + side * offset * 0.51;
    kid.legs.forEach(
      (leg, k) =>
        (leg.rotation.x = walk ? 0.25 * Math.sin(age * 8 + k * Math.PI) : 0),
    );
    kid.body.rotation.x = walk ? 0 : 0.115;
    kid.body.rotation.z = walk
      ? 0
      : side * offset * 0.09 + 0.014 * Math.sin(t * 3 + j);
    kid.head.rotation.x = walk ? 0 : 0.19 + 0.05 * Math.sin(t * 4 + j);
    kid.hood.visible = !!a.bag && !toss.visible && j === 0;
    kid.hood.position.y = 1.68;
    const reply = t - a.stern;
    const look = t - a.point - j * 0.18;
    if (!walk && t < a.silentUntil) {
      kid.body.rotation.z = side * offset * 0.09;
      kid.head.rotation.x = 0.16;
      if (look >= 0 && look < 1.85) {
        const f =
          T.MathUtils.smoothstep(look, 0, 0.43) *
          (1 - T.MathUtils.smoothstep(look, 1.47, 1.85));
        const delta = cctv.position
          .clone()
          .sub(kid.head.getWorldPosition(new T.Vector3()));
        const turn = Math.atan2(delta.x, delta.z) - kid.root.rotation.y;
        kid.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * f;
        kid.head.rotation.x -=
          f * (0.275 + Math.atan2(delta.y, Math.hypot(delta.x, delta.z)));
        if (j === 0 && look > 0.6) speak(kid, "어 저기 찍히는 중?");
      } else if (j === 0 && reply > 1.07 && reply < 2.25)
        speak(kid, "아 죄송함다…");
    } else if (a.phase === "talk") {
      const index = Math.floor((t - a.talk) / 1.36);
      if (j === index % a.size) speak(kid, whispers[index % 3]);
    }
    if (j === 0 && t < a.retortEnd) speak(kid, a.retort);
    if (leaving && t >= a.exit) {
      if (j === 0 && t - a.exit < 1.15) speak(kid, "아 여기 분위기 왜 이럼…");
      if (j === 1 && t - a.exit >= 1.15 && t - a.exit < 2.6)
        speak(kid, "딴 데 가자");
    }
  });
  const v = g.visit;
  stolen.visible = false;
  visitors.forEach((actor, i) => {
    const n = g.crowd[i],
      trip = n.trip;
    if (trip) {
      actor.root.visible = true;
      actor.root.position.set(
        trip.x,
        0.025 * Math.abs(Math.sin(t * 7)),
        trip.z,
      );
      actor.root.rotation.y = trip.yaw;
      actor.body.rotation.x = 0.06;
      actor.head.rotation.x = 0.08;
      actor.legs.forEach(
        (leg, k) => (leg.rotation.x = 0.34 * Math.sin(t * 7 + k * Math.PI)),
      );
      actor.hands.forEach(
        (arm, k) => (arm.rotation.x = 0.23 * Math.sin(t * 7 - k * Math.PI)),
      );
      actor.satchel.visible = true;
      return;
    }
    actor.satchel.visible = false;
    actor.root.visible = !!v && g.crowd[i] === v.npc;
    if (!actor.root.visible) return;
    const act = v.phase === "act",
      age = t - v.arrival;
    actor.root.position.set(
      v.x,
      act ? 0 : 0.022 * Math.abs(Math.sin(6 * t)),
      v.z,
    );
    actor.root.rotation.y +=
      Math.atan2(
        Math.sin(v.yaw - actor.root.rotation.y),
        Math.cos(v.yaw - actor.root.rotation.y),
      ) * 0.38;
    actor.legs.forEach(
      (leg, k) =>
        (leg.rotation.x = act ? 0 : 0.24 * Math.sin(6 * t + k * Math.PI)),
    );
    const reach = act ? Math.min(clamp(age * 2), clamp((2.3 - age) * 2)) : 0;
    actor.body.rotation.x = 0.26 * reach;
    actor.head.rotation.x = 0.2 * reach;
    const bite = act && v.kind === "chip" ? clamp((age - 0.55) * 1.6) : 0;
    actor.hands.forEach(
      (arm, k) => (arm.rotation.x = (k === 0 ? -1.05 - 1.3 * bite : 0) * reach),
    );
    if (act && v.kind === "chip" && age > 0.55 && age < 1.45) {
      stolen.visible = true;
      stolen.position.set(
        v.seat.x + v.side * (0.48 + bite * 0.17),
        0.9 + 0.72 * bite,
        1.18 + 0.45 * bite,
      );
      stolen.rotation.z = bite * 1.35;
    }
  });
  gift.visible = !!g.earplugs;
  if (gift.visible)
    gift.position.set(
      g.earplugs.x + 0.435,
      0.808 + Math.max(0, 0.8 - (t - (g.earplugTime ?? 0)) * 4) ** 2 * 0.5,
      1.25,
    );
}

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
import { game, notes } from "./game.js";
import { report } from "./report.js";
import { pauseAudio } from "./audio.js";
for (const station of stations) {
  box(scene, 0x3a403d, station.x, 1, station.z, 0.62, 2, 0.17);
  box(
    scene,
    sign(station.id, "#30483f", "#fff9ea", 105),
    station.x,
    1.8,
    station.z + 0.09,
    0.61,
    0.155,
    0.02,
  );
  box(
    scene,
    sign(
      station.x > 0 ? "당일권 구매" : "직원 전용",
      "#f2eede",
      "#30483f",
      100,
    ),
    station.x,
    1.24,
    station.z + 0.1,
    0.54,
    0.25,
    0.02,
  );
}
const clickPen = group(cam, 0.085, -0.12, -0.35);
cyl(clickPen, 0x344550, 0, 0, 0, 0.016, 0.15, 0.016);
const cap = cyl(clickPen, 0xbec7cb, 0, 0.08, 0, 0.011, 0.019, 0.011);
clickPen.rotation.z = -0.22;
const grip = group(cam, 0, 0, 0);
const poseGrip = holdingHand(grip);
const phone = group(grip, 0, 0, 0);
box(phone, 0x252729, 0, 0, 0, 0.102, 0.194, 0.012);
box(phone, 0x394b48, 0, 0, 0.007, 0.093, 0.177, 0.002);
box(
  phone,
  sign("07 : 00", "#394b48", "#fffbe2", 117),
  0,
  0.038,
  0.01,
  0.09,
  0.029,
  0.002,
);
box(
  phone,
  sign("기상 알람", "#f4deae", "#27362c", 110),
  0,
  -0.033,
  0.01,
  0.085,
  0.024,
  0.002,
);
const exam = group(grip, 0, 0, 0);
box(exam, 0xfffae8, 0, 0, 0, 0.146, 0.197, 0.021);
box(exam, 0x2d5045, 0, 0, 0.012, 0.151, 0.201, 0.003);
box(
  exam,
  sign("기출문제집", "#2d5045", "#ffedc6", 110),
  0,
  0.043,
  0.015,
  0.142,
  0.037,
  0.003,
);
const leaf = group(exam, -0.07, 0, 0.017);
box(leaf, 0xfff8dd, 0.07, 0, 0, 0.14, 0.195, 0.002);
grip.add(clickPen, heldBag, heldMug);
clickPen.position.set(0, 0.034, 0);
heldMug.position.set(0, -0.09, 0);
heldBag.position.set(0, 0.025, 0);
heldBag.scale.setScalar(0.45);
heldBag.rotation.set(-0.18, 0, 0.09);
function hold(p, typing) {
  const { index, used, alt } = g.hand;
  const age = g.time - used;
  const swing = Math.sin(Math.PI * clamp(age / 0.53));
  const wave = Math.sin(age * 39) * Math.exp(-age * 4);
  const shown = index === 1 && (g.prank || g.gathering?.bag) ? -1 : index;
  grip.visible =
    p.seat < 0 &&
    !typing &&
    shown >= 0 &&
    (g.time >= g.life.until ||
      (g.hand.used >= g.life.start && g.lastAction === "straw"));
  [clickPen, heldBag, heldMug, phone, exam].forEach(
    (item, i) => (item.visible = i === shown),
  );
  const lift = index === 0 && alt ? -0.088 : index === 2 && alt ? 0.12 : 0.053;
  grip.position.set(
    Math.min(0.19, 0.126 * cam.aspect) + (index === 3 ? 0.01 : 0.032) * wave,
    -0.135 + lift * swing,
    -0.4 + (index === 0 && alt ? -0.18 : 0.06) * swing,
  );
  grip.rotation.set(
    -0.21 + (index === 0 && alt ? -1.1 : 0.2) * swing,
    -0.21,
    -0.13 + (index === 2 ? 0.69 : 0.2) * wave,
  );
  poseGrip(index, swing);
  cap.position.y = 0.08 - 0.012 * swing;
  leaf.rotation.y = alt ? -2.8 * (1 - swing) : -Math.PI * clamp(age / 0.48);
  leaf.visible = age < 0.48;
}
const props = actions.map(() => group(cam, 0, 0, -0.5));
cyl(props[0], 0x858982, 0, 0, 0, 0.12, 0.24, 0.12);
cyl(props[0], white, 0, 0.19, 0, 0.012, 0.16, 0.012);
const plastics = Array.from({ length: 5 }, (_, i) =>
  box(
    props[1],
    0xf1ece0,
    i * 0.035 - 0.08,
    i * 0.013,
    i * 0.012,
    0.23,
    0.24,
    0.01,
  ),
);
box(
  props[3],
  sign("인강  ▶  스피커", "#222526", "#f8e3b0"),
  0,
  0,
  0,
  0.32,
  0.072,
  0.01,
);
for (const side of [-1, 1]) {
  ball(props[4], 0xdca780, side * 0.14, 0, 0, 0.08, 0.12, 0.08);
  box(props[4], dark, side * 0.14, -0.15, 0, 0.09, 0.24, 0.09);
}
ball(props[5], 0xfffae2, 0, 0, 0, 0.09, 0.13, 0.09);
box(props[6], white, 0, 0, 0, 0.08, 0.06, 0.075);
for (const x of [-0.019, 0.019])
  cyl(props[6], 0x8c8984, x, 0.056, 0, 0.01, 0.055, 0.01);
box(props[7], 0xfdf8e5, 0, 0, 0, 0.34, 0.22, 0.01);
box(
  props[7],
  sign("기출문제   1 / 380", "#fdf8e5", "#353532"),
  0,
  0.05,
  0.01,
  0.3,
  0.065,
  0.01,
);
const page = box(props[7], 0xede8d4, 0, 0, 0, 0.165, 0.215, 0.002);
const staffBag = packet.clone();
scene.add(staffBag);
staffBag.scale.setScalar(0.68);
for (const actor of people.filter((a) => !a.manager)) {
  actor.mobile = box(actor.body, 0x263941, 0.16, 1.05, 0.32, 0.09, 0.16, 0.014);
  actor.mask = box(actor.head, 0xe5eff3, 0, -0.052, 0.118, 0.22, 0.095, 0.06);
  actor.pack = packet.clone();
  actor.body.add(actor.pack);
  actor.pack.scale.setScalar(0.5);
  actor.pack.position.set(0.2, 1, 0.29);
  actor.marker = box(actor.body, 0xe7e05a, 0, 0.811, 0.51, 0.34, 0.006, 0.25);
}
function animateProps() {
  const s = g.life,
    t = g.time,
    u = t - s.start;
  props.forEach((o, i) => {
    o.visible = i === s.effect && (i === 7 ? s.reading : t < s.until);
    if (!o.visible) return;
    o.position.y = -0.15 + 0.018 * Math.sin(u * 9);
    o.rotation.z = 0.07 * Math.sin(u * 8);
  });
  if (s.effect === 1)
    plastics.forEach((o, i) => {
      o.visible = i <= s.bags;
      o.rotation.z = 0.34 * Math.sin(i + u * 16);
    });
  if (s.effect === 4) props[4].scale.x = 1 + Math.sin(u * 1.57) * cam.aspect;
  if (s.reading) {
    page.rotation.y = -Math.PI * ((u * 3) % 1);
    page.position.x = 0.082 * Math.cos(page.rotation.y);
  }
  staffBag.visible = t < s.caught;
  if (staffBag.visible)
    staffBag.position.set(
      g.manager.x + 0.19,
      1.22 - Math.min(0.8, Math.max(0, t - s.caught + 1)),
      g.manager.z + 0.19,
    );
}
let ready = false,
  mobile,
  g = game(play),
  prev = performance.now(),
  moving = false;
const set = (node, value) => {
  if (node.textContent !== value) node.textContent = value;
};
const paperNotes = notes.map((text) =>
  paint(
    512,
    400,
    (c) => {
      c.fillStyle = "#ffed9f";
      c.fillRect(0, 0, 512, 400);
      c.fillStyle = "#e5cd74";
      c.fillRect(0, 0, 512, 55);
      c.fillStyle = "#47351a";
      c.font = "bold 40px sans-serif";
      const lines = [""];
      for (const word of text.split(" ")) {
        if (c.measureText(lines.at(-1) + word).width > 460) lines.push("");
        lines[lines.length - 1] += word + " ";
      }
      lines.forEach((line, i) => c.fillText(line, 22, 145 + i * 75));
    },
    true,
  ),
);
const deskNote = mesh(
  scene,
  new T.PlaneGeometry(),
  paperNotes[0],
  0,
  0.797,
  0.84,
  0.31,
  0.24,
  1,
);
deskNote.rotation.set(-Math.PI / 2, 0, -0.13);
deskNote.visible = false;
const room = $("room"),
  historyList = $("history");
function fillRoom() {
  const bottom =
    historyList.scrollHeight -
      historyList.scrollTop -
      historyList.clientHeight <
    40;
  for (let entry of g.chat.slice(historyList.childElementCount)) {
    const row = document.createElement("div"),
      name = document.createElement("small"),
      msg = document.createElement("p");
    name.textContent =
      entry.sender +
      "  ·  " +
      Math.floor(entry.time / 60) +
      ":" +
      String(Math.floor(entry.time % 60)).padStart(2, "0");
    msg.textContent = entry.text;
    row.append(name, msg);
    historyList.append(row);
  }
  if (bottom) historyList.scrollTop = historyList.scrollHeight;
}
$("messages").onclick = () => {
  if (!started || g.ending !== null) return;
  if (document.pointerLockElement) document.exitPointerLock();
  input.reset();
  g.reading = true;
  g.unread = 0;
  g.chatEnd = 0;
  room.showModal();
  fillRoom();
  historyList.scrollTop = historyList.scrollHeight;
};
room.onkeydown = (e) => {
  if (e.code === "KeyC") {
    e.stopPropagation();
    if (!e.repeat) room.close();
  }
};
room.onclose = () => {
  g.reading = false;
  g.chatEnd = 0;
  input.reset();
};
$("leaveRoom").onclick = () => room.close();
$("callout").onclick = () => {
  g.action("callout");
  hud();
};
const slots = [...items, ["빈손"]].map(([label], i) => {
  const b = document.createElement("button");
  b.textContent = (i === 5 ? "Q" : i + 1) + " " + label;
  if (i === 5) b.id = "empty";
  b.onclick = () => {
    g.inventory.select(i === 5 ? -1 : i);
    hud();
  };
  $("slots").append(b);
  return b;
});
for (const id of ["primary", "secondary"])
  $(id).onclick = () => {
    if (!started || g.ending !== null) return;
    advance();
    const food = g.food;
    g.inventory.use(id === "secondary");
    if (g.food > food) {
      biteTime = g.time;
      crumbs();
    }
    ready = false;
    hud();
    finish();
  };
function hud() {
  const t = g.time,
    p = g.player,
    walking = p.seat < 0;
  document.body.classList.toggle("walking", walking);
  $("stick").hidden = !walking || !started || g.ending !== null;
  const near = g.nearestSeat();
  set(
    $("seat"),
    walking
      ? (near < 0 ? "자리 찾기" : seats[near].id + " 앉기") + " E"
      : "일어서기 E",
  );
  set($("ice").lastElementChild, walking ? "얼음 달그락" : "의자 삐걱");
  document
    .querySelectorAll("footer kbd")
    .forEach((el, i) => set(el, walking ? String(i + 1) : "ASWD"[i]));
  for (let key of ["food", "dry", "risk"]) {
    let value = Math.floor(g[key]) + "%";
    if ($(key).textContent !== value) {
      set($(key), value);
      $(key).nextElementSibling.style.setProperty("--value", value);
    }
  }
  if (walking) {
    const selected = g.hand.index;
    slots.forEach((b, i) =>
      b.setAttribute(
        "aria-pressed",
        String(i === (selected < 0 ? 5 : selected)),
      ),
    );
    set($("primary"), items[selected]?.[1] || "헛기침");
    set($("secondary"), items[selected]?.[2] || "타이핑 위장");
  }
  const focus = g.sandbox.target();
  set(
    $("act"),
    walking
      ? focus?.beat && !focus.closed
        ? focus.id + " · " + focus.beat + (focus.desk ? "/2" : "/3")
        : g.closed >= 3
          ? "퇴실 " + g.departed + "/6"
          : "공부 중단 " + g.closed + "/3"
      : p.id,
  );
  $("recording").hidden = g.risk < 65;
  set(
    $("db"),
    Math.round(
      Math.max(g.noise?.[2] ?? 40, g.db - Math.max(0, t - g.hit - 0.35) * 52),
    ) + " dB",
  );
  set($("event"), g.noise ? g.noise[0] + " · 눈치 할인" : "자유 행동");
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
    g.time < g.manager.rest && !g.manager.diversion
      ? "사장님 · 잠시 정수기 쪽으로"
      : g.manager.diversion
        ? "사장님 · 집결 좌석 확인 중"
        : g.time < g.manager.waitUntil
          ? "사장님 · 잠깐 얘기 좀 하시죠."
          : g.manager.chasing
            ? (g.manager.rolling ? "의자 순찰 · " : "사장님 접근 중 · ") +
              distance(p, g.manager).toFixed(1) +
              "m"
            : g.dry > 80
              ? "기침 임박"
              : "",
  );
  const crowd = g.gathering;
  const talking = crowd?.phase === "talk";
  $("incident").hidden = !crowd || g.reading || g.ending !== null;
  $("responses").hidden = !g.events.nearby();
  if (talking)
    for (const key of ["stern", "point", "slap"]) {
      $(key).disabled = crowd[key] !== undefined || t < crowd.replyUntil;
    }
  $("callout").hidden = !talking;
  if (crowd) {
    const delay = Math.ceil(crowd.nextPost - t);
    $("callout").disabled = delay > 0;
    set(
      $("callout"),
      delay > 0 ? "전송 완료 · " + delay + "초" : "익명 저격 보내기",
    );
    set(
      $("incident").firstElementChild,
      crowd.seat +
        " · " +
        (talking
          ? "1인석 집결　압박 " + Math.floor(crowd.pressure) + "%"
          : crowd.phase === "leave"
            ? "아 여기 분위기 왜 이럼…"
            : "중딩 무리 이동 중"),
    );
    $("incident").querySelector("progress").value = crowd.pressure;
    set(
      $("incident").querySelector("small"),
      talking
        ? crowd.staring
          ? "시선으로 압박 중 · 말없이 유지"
          : g.events.nearby()
            ? "뒤에서 응시 · S 기침 · W 얼음 · F 행동"
            : "2.5m 안에서 응시 또는 C 익명 저격"
        : "",
    );
  }
  const victim = g.nearStudent(),
    prank = g.prank;
  $("prank").hidden = !started || g.ending !== null || !prank;
  if (prank) {
    const wait = Math.ceil(prank.start + 4 - t);
    set(
      $("prank"),
      wait > 0
        ? prank.victim.id + " · " + wait + "초"
        : victim === prank.victim
          ? "봉지 회수 F"
          : "새 봉지 F",
    );
  }
  menuHud(g);
  $("chat").hidden = g.reading || g.chatEnd <= t;
  const latest = g.chat.at(-1);
  if (latest)
    set($("chat").lastElementChild, latest.sender + " · " + latest.text);
  set($("unread"), String(g.unread));
  if (g.reading) fillRoom();
  $("sticky").hidden = !g.sticky || g.sticky.until <= t;
  deskNote.visible = !!g.sticky;
  if (g.sticky) {
    const { index, seat, from } = g.sticky;
    deskNote.material = paperNotes[index];
    deskNote.position.x = seats.find((s) => s.id === seat).x + 0.46;
    set($("sticky").firstElementChild, from + " → " + seat);
    set($("sticky").lastElementChild, notes[index]);
  }
}
let started = false,
  biteTime = -10;
const input = controls(
  renderer.domElement,
  () => g,
  () => started && !room.open && !$("menu").open,
);
$("intro").showModal();
$("intro").oncancel = (e) => e.preventDefault();
$("start").onclick = () => {
  play("unlock");
  g.life.goal = $("goal").value.trim() || g.life.goal;
  $("quick").hidden = false;
  $("intro").close();
  prev = performance.now();
  started = true;
  hud();
};
function crumbs() {
  const v = bag.getWorldPosition(new T.Vector3()).project(cam);
  const inView =
    g.player.seat >= 0 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 1 && v.z < 1;
  const x = inView
      ? Math.max(54, ((1 + v.x) * innerWidth) / 2)
      : innerWidth * 0.43,
    y = inView
      ? Math.min(innerHeight * 0.67, ((1 - v.y) * innerHeight) / 2)
      : innerHeight * 0.54;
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
  if ($("menu").open) return;
  while (dt > 0 && g.ending === null) {
    let step = Math.min(dt, 0.1);
    input.step(step);
    g.tick(step);
    dt -= step;
  }
}
function finish() {
  if (g.ending === null || !$("result").hidden) return;
  input.reset();
  if (document.pointerLockElement === renderer.domElement)
    document.exitPointerLock();
  room.close();
  $("prank").hidden = true;
  $("quick").hidden = true;
  remember(g);
  report(g);
  play("stamp", 0.42);
  document.querySelector("header").inert = true;
  document.querySelector("footer").inert = true;
  $("reset").focus({ preventScroll: true });
}
for (const key of [
  "seat",
  "snack",
  "cough",
  "ice",
  "defend",
  "run",
  "stern",
  "point",
  "slap",
])
  $(key).onclick = () => {
    if (!started || g.ending !== null) return;
    play("unlock");
    advance();
    const before = g.food;
    if (key === "seat") {
      g.toggleSeat();
      input.reset();
    } else g.action(key);
    if (g.food > before) {
      biteTime = g.time;
      crumbs();
    }
    ready = false;
    hud();
    finish();
  };
$("reset").onclick = () => {
  play("stop");
  historyList.replaceChildren();
  g = game(play);
  g.life.goal = $("goal").value.trim() || g.life.goal;
  $("quick").hidden = false;
  input.reset();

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
menus(
  () => g,
  () => input.reset(),
  (n, i) => {
    if (n) {
      if (g.sandbox.interact(n, i) === "reset") {
        remember(g);
        $("reset").click();
        g.achievements.add("퇴실 후 재입실");
      }
    } else if (i < 0) g.action("prank");
    else g.sandbox.doAction(i);
    hud();
    finish();
  },
  (key) => {
    g.sandbox.chat(key);
    if (key === "erase") historyList.replaceChildren();
    fillRoom();
    hud();
    finish();
  },
);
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

  cam.fov = mobile
    ? Math.min(99, 68 / cam.aspect)
    : Math.max(57, 69 - cam.aspect * 5);
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.setSize(innerWidth, innerHeight);
  ready = false;
}
let lastLens = 0,
  drawnTypos = 0,
  lastView = "";
const original = document.createElement("canvas");
original.width = 1024;
original.height = 620;
original.getContext("2d").drawImage(homework.map.image, 0, 0);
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
  const p = g.player,
    typing = g.time < g.typing,
    elapsed = g.time - biteTime;
  displays.forEach((d, i) => {
    d.material = typing && i === p.seat ? homework : screen;
    d.parent.rotation.x = -0.15;
  });
  if (typing && g.typos && drawnTypos !== g.typos) {
    drawnTypos = g.typos;
    const c = homework.map.image.getContext("2d");
    c.fillStyle = "#1c2634";
    c.drawImage(original, 0, 0);
    c.fillRect(78, 620 - 54 * g.typos - 26, 940, 54 * g.typos + 26);
    c.fillStyle = "#ffaf84";
    nonsense
      .slice(0, g.typos)
      .forEach((line, i) =>
        c.fillText(
          "    " + line + (i === g.typos - 1 ? " ▎" : ""),
          94,
          577 - 54 * (g.typos - 1 - i),
        ),
      );
    homework.map.needsUpdate = true;
  } else if (drawnTypos && (!typing || !g.typos)) {
    drawnTypos = 0;
    const c = homework.map.image.getContext("2d");
    c.drawImage(original, 0, 0);
    homework.map.needsUpdate = true;
  }
  bag.visible = p.seat >= 0 && !typing && !g.prank;
  bag.scale.z = 1 - g.food * 0.004;
  bag.position.y = typing
    ? 0.45
    : 0.835 + 0.195 * Math.exp(-elapsed * 3) * Math.abs(Math.sin(elapsed * 12));
  bag.rotation.x = 0.51 * Math.sin(elapsed * 15) * Math.exp(-elapsed * 4);
  bag.position.x = p.x + (mobile ? -0.47 : -0.58);
  const view = [
    g.sticky?.index,
    started && g.ending === null ? Math.floor(g.time * 18) : 0,
    p.x,
    p.z,
    p.yaw,
    p.pitch,
    p.seat,
    typing,
    g.prank?.victim.id,
    Math.floor((g.time - (g.prank?.start ?? g.time)) / 2),
  ].join("/");
  const active =
    g.ending === null &&
    (age < 1 ||
      g.manager.chasing ||
      g.crowd.some((a) => a.reaction && g.time >= a.reaction.start));
  if (ready && lastView === view && !active && !moving) return;
  lastView = view;
  moving = active;
  let shake = kick * Math.sin(age * (kick > 0 ? 27 : 57)) * Math.exp(-age * 6);
  cam.position.set(p.x, p.seat < 0 ? 1.69 : mobile ? 1.61 : 1.49, p.z);
  animateProps();
  hold(p, typing);
  if (p.seat < 0) cam.position.y -= 0.64 * (p.lower || 0);
  if (g.time < g.life.tremor) cam.position.y += 0.006 * Math.sin(g.time * 40);
  cam.rotation.set(
    limitPitch(p, p.pitch + 0.052 * shake),
    p.yaw,
    0.018 * shake,
    "YXZ",
  );
  cam.updateMatrixWorld();
  extras(g.time);
  const tracking = g.risk >= 65;
  const direction = new T.Vector3(
    p.x - cctv.position.x,
    cam.position.y - cctv.position.y,
    p.z - cctv.position.z,
  );
  const desired = tracking
    ? new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 0, 1),
        direction.normalize(),
      )
    : new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), 0.44);
  lens.quaternion.rotateTowards(desired, Math.max(0, g.time - lastLens) * 1.6);
  if (!tracking) lens.quaternion.copy(desired);
  lastLens = g.time;
  led.visible = tracking && Math.floor(g.time * 8) % 2 === 0;
  roller.root.visible = false;
  const bubbleRects = [];
  for (const [index, a] of people.entries()) {
    if (a.manager) {
      const m = g.manager,
        target = g.time < m.rest ? { x: -2, z: -8 } : m.diversion || p;
      speak(a, g.time < m.speaking ? m.speech : "");
      const rolling = m.rolling && (m.chasing || !!m.diversion);
      a.root.visible = !rolling;
      roller.root.visible = rolling;
      roller.root.position.set(m.x, 0, m.z);
      roller.root.rotation.y = Math.atan2(target.x - m.x, target.z - m.z);
      const moving =
        !g.life.duel &&
        !(g.time < m.rest) &&
        (m.chasing || !!m.diversion) &&
        !m.diversion?.checked;
      a.root.position.set(
        m.x,
        moving ? 0.027 * Math.abs(Math.sin(g.time * 6)) : 0,
        m.z,
      );
      a.legs.forEach(
        (leg, i) =>
          (leg.rotation.x = moving
            ? (i ? 1 : -1) * 0.24 * Math.sin(g.time * 6)
            : 0),
      );
      a.root.rotation.y = Math.atan2(target.x - m.x, target.z - m.z);
      continue;
    }
    const npc = g.crowd[index];
    a.root.visible =
      !npc.trip && !npc.gone && g.visit?.npc !== npc && !(g.time < npc.away);
    a.root.position.set(npc.x, 0, npc.z);
    const packing = T.MathUtils.smoothstep(
      g.time - (npc.closeAt ?? Infinity),
      0.45,
      1.55,
    );
    a.lid.parent.visible = !npc.trip && !npc.gone && !npc.desk;
    a.lid.parent.scale.setScalar(0.91 * (1 - packing));
    a.body.rotation.x = 0.2 * Math.sin(Math.PI * packing);
    if (npc.desk && !npc.gone && !npc.trip) {
      displays[npc.desk].parent.rotation.x =
        -0.15 +
        1.66 *
          T.MathUtils.smoothstep(g.time - (npc.closeAt ?? Infinity), 0, 0.52);
    }
    const performing = g.time < npc.perform;
    const checking = g.time >= npc.checkPhone && g.time < npc.checkPhone + 1.45;
    a.mobile.visible = checking;
    a.mask.visible = g.time < npc.maskUntil && g.time > npc.maskUntil - 5;
    a.pack.visible = performing && npc.role === "먹방 공범";
    a.marker.visible = performing && npc.role === "형광펜";
    a.body.position.y =
      performing && npc.role === "다리 떨기"
        ? 0.012 * Math.sin(g.time * 42)
        : 0;
    if (!a.root.visible) {
      a.bubble.hidden = true;
      continue;
    }
    a.lid.rotation.x =
      -0.15 +
      1.66 *
        T.MathUtils.smoothstep(g.time - (npc.closeAt ?? Infinity), 0, 0.52);
    const covered = g.prank?.victim === npc;
    a.hood.visible = covered;
    a.phones.visible = !covered && npc.phones;
    const phrase = covered
      ? ["…앞이 안 보여요", "이거 제 거 아닌데요", "어…?"][
          Math.floor((g.time - g.prank.start) / 2) % 3
        ]
      : g.time < npc.speaking
        ? npc.speech
        : npc.line;
    set(a.bubble, phrase);
    const margin = phrase.length * 8 + 20;
    const motion = glance(npc, g.time);
    const angle = npc.desk ? Math.PI : (a.s * Math.PI) / 2;
    a.root.rotation.y = angle + (a.custom ? motion.yaw * 0.65 : 0);
    a.torso.rotation.y = motion.torso;
    a.head.rotation.y = motion.yaw - motion.torso;
    const phase = index * 1.71 + npc.focus * 4;
    a.head.rotation.x =
      0.11 - motion.lift * 0.22 + 0.012 * Math.sin(g.time * 2 + phase);
    if (checking) a.head.rotation.x += 0.28;
    a.head.rotation.z = motion.lift * 0.052 * a.s;
    for (const bud of a.buds) bud.visible = npc.earbuds && !npc.phones;
    a.hands.forEach(({ elbow, hand }, i) => {
      const beat = g.time * (15 + npc.focus * 9) + phase + i * 2.8;
      const tap =
        npc.closed ||
        covered ||
        (npc.id === g.gathering?.seat && g.time < g.gathering.silentUntil)
          ? 0
          : motion.typing *
            (0.5 + 0.5 * Math.sin(beat)) *
            (0.6 + 0.4 * Math.sin(g.time * 4 + phase));
      const headphones = npc.putOn
        ? Math.max(0, 1 - Math.abs(g.time - npc.putOn) * 2.5)
        : 0;
      elbow.rotation.x =
        -0.025 * tap -
        headphones * 1.3 -
        0.54 * Math.sin(Math.PI * packing) -
        (checking && i === 1 ? 0.58 : 0);
      elbow.rotation.y = -motion.torso * 0.8;
      hand.rotation.x = 0.13 * tap;
    });
    const v = a.root.position.clone();
    v.y = 1.6;
    v.project(cam);
    a.bubble.hidden =
      (!covered && !motion.speak && !(g.time < npc.speaking)) ||
      Math.abs(v.x) > 1 ||
      Math.abs(v.y) > 1 ||
      Math.abs(v.z) > 1;
    if (!a.bubble.hidden) {
      const x = Math.max(
        margin,
        Math.min(innerWidth - margin, ((1 + v.x) * innerWidth) / 2),
      );
      let y = ((1 - v.y) * innerHeight) / 2;
      while (
        bubbleRects.some(
          (b) =>
            Math.abs(x - b.x) < margin + b.margin && Math.abs(y - b.y) < 34,
        )
      )
        y -= 35;
      bubbleRects.push({ x, y, margin });
      a.bubble.style.left = x + "px";
      a.bubble.style.top = y + "px";
    }
  }
  renderer.render(scene, cam);
  ready = true;
}
requestAnimationFrame(frame);
