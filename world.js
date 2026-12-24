export const seats = [0, -2.6, 2.6].map((x, i) => ({
  x,
  z: 1.85,
  id: ["C-14", "C-13", "C-15"][i],
}));
export const students = Array.from({ length: 6 }, (_, i) => ({
  x: i % 2 ? 1.06 : -1.06,
  z: -2.35 - Math.floor(i / 2) * 1.81,
}));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function clear(x, z) {
  if (Math.abs(x) > 3.65 || z < -7.8 || z > 4.25) return false;
  if (z < -1.23 && z > -7.1 && Math.abs(x) > 1.05) return false;
  if (z < -7 && Math.abs(Math.abs(x) - 2.02) < 0.51) return false;
  if (
    students.some((p) => Math.abs(x - p.x) < 0.55 && Math.abs(z - p.z) < 0.53)
  )
    return false;
  return !seats.some((p) => Math.abs(p.x - x) < 1.1 && z > -0.15 && z < 1.68);
}
export function move(p, dx, dz, avoid) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.06);
  const ok = (x, z) =>
    clear(x, z) && (!avoid || distance({ x, z }, avoid) > 0.44);
  for (let i = 0; i < steps; i++) {
    if (ok(p.x + dx / steps, p.z)) p.x += dx / steps;
    if (ok(p.x, p.z + dz / steps)) p.z += dz / steps;
  }
}
// Follow a collision-free grid path around the desks.
export function route(from, to) {
  const grid = (p) => ({
    x: Math.round(p.x * 5) / 5,
    z: Math.round(p.z * 5) / 5,
  });
  const q = [grid(from)],
    seen = new Set();
  let best = q[0];
  for (let i = 0; i < q.length; i++) {
    let p = q[i];
    if (distance(p, to) < distance(best, to)) best = p;
    if (distance(best, to) < 0.22) break;
    for (let [dx, dz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      let n = grid({ x: p.x + dx * 0.2, z: p.z + dz * 0.2 }),
        key = n.x + "," + n.z;
      if (!seen.has(key) && clear(n.x, n.z)) {
        seen.add(key);
        n.parent = p;
        q.push(n);
      }
    }
  }
  let path = [];
  while (best.parent) {
    path.unshift(best);
    best = best.parent;
  }
  return path;
}
