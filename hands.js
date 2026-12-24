import * as T from "three";

const skin = 0xe1a783,
  nail = 0xf0b6a0;
const materials = new Map();
function part(parent, geometry, color, x = 0, y = 0, z = 0) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.82 }),
    );
  const mesh = new T.Mesh(geometry, materials.get(color));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function pivot(parent, x, y, z) {
  const node = new T.Group();
  parent.add(node);
  node.position.set(x, y, z);
  return node;
}
// Cross sections in metres, from the wrist to the knuckles.
function palm(parent) {
  const pos = [],
    indices = [];
  const rows = [
    [-0.037, 0.029, 0.018, 0.002],
    [0.006, 0.031, 0.019, 0],
    [0.029, 0.039, 0.02, -0.003],
    [0.059, 0.043, 0.017, 0],
    [0.078, 0.041, 0.014, 0.001],
    [0.089, 0.032, 0.009, 0],
  ];
  rows.forEach(([y, w, d, offset], j) => {
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      const x = Math.sin(a) * w;
      pos.push(
        x,
        y - (Math.max(0, x) * 0.24 * j) / 5,
        offset + Math.cos(a) * d - x * x * 3,
      );
      const u = j * 16 + k,
        v = j * 16 + ((k + 1) % 16);
      if (j) indices.push(u - 16, v - 16, u, u, v - 16, v);
    }
  });
  for (let k = 1; k < 15; k++) indices.push(80, 80 + k, 81 + k);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  part(parent, geo, skin);
}
function digit(parent, origin, lengths, radius) {
  let base = parent;
  return lengths.map((len, i) => {
    const joint = pivot(base, ...(i ? [0, lengths[i - 1], 0] : origin));
    const r = radius * (1 - 0.093 * i);
    const last = i === lengths.length - 1;
    part(joint, new T.CylinderGeometry(r * 0.89, r, len, 10), skin, 0, len / 2);
    part(joint, new T.SphereGeometry(r, 10, 7), skin);
    if (last) {
      part(joint, new T.SphereGeometry(r * 0.89, 10, 7), skin, 0, len);
      const tip = part(
        joint,
        new T.SphereGeometry(1, 10, 7),
        nail,
        0,
        len * 0.77,
        r * 0.87,
      );
      tip.scale.set(r * 0.67, r * 0.74, r * 0.1);
    }
    base = joint;
    return joint;
  });
}
export function pointingHand(camera) {
  const root = pivot(camera, 0, 0, 0);
  const wrist = pivot(root, 0, 0, 0);
  palm(wrist);
  const fingers = [
    [-0.03, 0.082, 0.037, 0.024, 0.017],
    [-0.009, 0.085, 0.04, 0.025, 0.018],
    [0.012, 0.082, 0.037, 0.024, 0.017],
    [0.031, 0.073, 0.03, 0.018, 0.015],
  ].map(([x, y, ...lengths], i) =>
    digit(wrist, [x, y, -0.002], lengths, i === 3 ? 0.009 : 0.0106),
  );
  part(
    wrist,
    new T.SphereGeometry(1, 12, 9),
    skin,
    -0.021,
    0.029,
    -0.012,
  ).scale.set(0.018, 0.03, 0.015);
  const thumb = digit(
    wrist,
    [-0.024, 0.024, -0.009],
    [0.029, 0.021, 0.019],
    0.013,
  );
  const sleeve = pivot(root, 0, 0, 0);
  part(
    sleeve,
    new T.CylinderGeometry(0.038, 0.063, 0.34, 16),
    0x354453,
    0,
    -0.194,
  );
  part(
    sleeve,
    new T.CylinderGeometry(0.035, 0.04, 0.038, 16),
    0x263442,
    0,
    -0.027,
  );
  part(
    sleeve,
    new T.CylinderGeometry(0.041, 0.041, 0.004, 16),
    0x526171,
    0,
    -0.045,
  );
  const local = new T.Vector3();
  const smooth = (v) => T.MathUtils.smoothstep(v, 0, 1);
  function pose(pointing, age, target) {
    const reach = pointing
      ? smooth(age / 0.34) * smooth((1.9 - age) / 0.37)
      : smooth(age / 0.25) * smooth((1 - age) / 0.3);
    root.visible = true;
    root.position.set(
      Math.min(0.14, camera.aspect * 0.145),
      -0.39 + (camera.aspect > 1 ? 0.37 : 0.405) * reach,
      -0.39,
    );
    local.copy(target).applyMatrix4(camera.matrixWorldInverse);
    if (!pointing) {
      // Keep the hand on the near edge of the note, then pull it back.
      local.y += 0.018;
      local.z += 0.065;
      root.position.lerp(local, reach);
    }
    const direction = local.sub(root.position).normalize();
    const yaw = T.MathUtils.clamp(-direction.x, -0.32, 0.55);
    wrist.rotation.set(
      pointing ? -0.12 + T.MathUtils.clamp(direction.z, -0.25, 0.28) : -0.94,
      pointing ? 1.95 : -0.45,
      pointing ? 0.25 + yaw * 0.73 : 0.18,
      "ZXY",
    );
    sleeve.rotation.set(-0.54, 0, 0.41, "ZXY");
    const curl = pointing ? reach : 0;
    fingers.forEach(([a, b, c], i) => {
      const flex = i === 0 ? 0.06 : curl * (1.22 + i * 0.06);
      a.rotation.x = -flex;
      a.rotation.z = (1.5 - i) * 0.057;
      b.rotation.x = i === 0 ? -0.075 : -1.65 * curl;
      c.rotation.x = i === 0 ? -0.04 : -1.06 * curl;
    });
    thumb[0].rotation.set(-0.55, -0.35, 0.91 - 0.34 * curl);
    thumb[1].rotation.set(-0.38, -0.35, -0.34 * curl);
    thumb[2].rotation.x = -0.42;
  }
  return { root, pose };
}

export function holdingHand(grip) {
  const wrist = pivot(grip, 0.049, -0.065, 0.063);
  palm(wrist);
  wrist.rotation.set(-0.91, -0.26, 0.36, "ZXY");
  const cuff = pivot(wrist, 0, 0, 0);
  part(
    cuff,
    new T.CylinderGeometry(0.034, 0.041, 0.039, 14),
    0x263442,
    0,
    -0.028,
  );
  part(
    cuff,
    new T.CylinderGeometry(0.042, 0.06, 0.18, 14),
    0x354453,
    0,
    -0.135,
  );
  const fingers = [-0.03, -0.009, 0.012, 0.031].map((x, i) =>
    digit(
      wrist,
      [x, 0.083 - Math.max(0, i - 1) * 0.006, 0],
      [0.035 - i * 0.002, 0.022, 0.016],
      0.0105 - i * 0.0005,
    ),
  );
  const thumb = digit(
    wrist,
    [-0.028, 0.027, -0.006],
    [0.033, 0.023, 0.019],
    0.013,
  );
  return (index, swing) => {
    const wide = index === 1 || index === 2;
    wrist.position.x = [0.047, 0.09, 0.072, 0.078, 0.096][index] ?? 0.05;
    wrist.position.z = wide ? 0.092 : 0.064;
    fingers.forEach(([a, b, c], i) => {
      a.rotation.x = -(wide ? 0.64 : 1.01) - i * 0.06;
      b.rotation.x = wide ? -0.65 : -1.15;
      c.rotation.x = -0.76;
    });
    thumb[0].rotation.set(0.1, -0.38, 0.89);
    thumb[1].rotation.set(0.29, -0.12, -0.74);
    thumb[2].rotation.set(-0.2 - 0.6 * swing, 0, -0.34);
  };
}
