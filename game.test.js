import test from "node:test";
import assert from "node:assert/strict";
import { game } from "./game.js";
import { clear, move, seats } from "./world.js";
test("같은 프레임에 모든 행동을 연타", () => {
  for (const key of ["snack", "ice", "cough", "defend"]) {
    const g = game();
    for (let i = 0; i < 4; i++) g.action(key);
    assert.equal(g.counts[key], 4);
    assert.equal(g.combo, 4);
    if (key === "defend") assert.equal(g.typos, 3);
    else assert.ok(g.db > 55);
    if (key === "snack") assert.equal(g.food, 20);
  }
});
test("거리, 정적, 소음 보너스 및 반응 전파", () => {
  const g = game();
  g.action("snack");
  assert.equal(g.risk, 4);
  assert.ok(g.crowd[0].until > g.crowd[4].until);
  const n = game();
  n.tick(2);
  n.action("snack");
  assert.ok(n.risk < g.risk);
  const close = game();
  Object.assign(close.player, { seat: -1, x: 0.4, z: -2.35 });
  close.action("snack");
  assert.equal(close.risk, 8);
  assert.ok(close.crowd[1].heat > close.crowd[0].heat);
  close.action("snack");
  assert.ok(close.crowd[1].phones);
  const far = game();
  Object.assign(far.player, { seat: -1, x: 3.3, z: 4 });
  far.action("snack");
  assert.equal(far.risk, 2);
});
test("벽, 파티션, C-14 책상 충돌 및 자리 이동", () => {
  const g = game(),
    p = g.player;
  g.toggleSeat();
  assert.ok(clear(p.x, p.z));
  g.toggleSeat();
  assert.equal(p.seat, 0);
  g.toggleSeat();
  move(p, 1.45, 0);
  g.toggleSeat();
  assert.equal(p.seat, 2);
  g.toggleSeat();
  move(p, -4.05, 0);
  g.toggleSeat();
  assert.equal(p.seat, 1);
  const a = { x: 0, z: 3 };
  move(a, 0, -50);
  assert.ok(a.z >= 1.68);
  const b = { x: 0, z: -3.1 };
  move(b, 12, 0);
  assert.ok(b.x < 1.06);
  move(b, 0, -20);
  assert.ok(b.z >= -7.8);
});
test("채팅 폭주와 사장님 우회 추적", () => {
  for (const seat of seats) {
    const g = game();
    Object.assign(g.player, seat);
    for (let i = 0; i < 9; i++) g.action("snack");
    assert.ok(g.manager.chasing && g.chats >= 3);
    for (let i = 0; i < 400; i++) {
      g.tick(0.05);
      assert.ok(clear(g.manager.x, g.manager.z));
    }
    assert.equal(g.ending, 3);
    assert.match(g.reason, /사장님/);
  }
});
test("완식과 야반도주, 최단기 퇴실", () => {
  const g = game();
  g.tick(2);
  for (let i = 0; i < 20; i++) g.action("snack");
  assert.ok([0, 1].includes(g.ending));
  const r = game();
  r.action("run");
  assert.equal(r.title, "야반도주 성공");
  const f = game();
  for (let i = 0; i < 20; i++) f.action("cough");
  assert.equal(f.title, "스카 최단기 컷");
});

import { rotate, smoothLook, travel } from "./controls.js";
test("착석 ±85°/45°, 기립 연속 회전과 ±75°", () => {
  for (const sign of [-1, 1]) {
    const target = { yaw: 0, pitch: 0 };
    rotate(target, { seat: 0 }, -sign * 10, -sign * 10, 1);
    assert.equal(target.yaw, sign * 85 * (Math.PI / 180));
    assert.equal(target.pitch, (sign * Math.PI) / 4);
    rotate(target, { seat: -1 }, -sign * 20, sign * 10, 1);
    assert.ok(Math.abs(target.yaw) > Math.PI * 6);
    assert.equal(target.pitch, -sign * 75 * (Math.PI / 180));
  }
});
test("감쇠의 프레임 독립성과 시선 기준 전진·게걸음", () => {
  const target = { yaw: 1, pitch: 0.2 },
    p = { yaw: 0, pitch: 0 },
    q = { ...p };
  smoothLook(p, target, 0.1);
  for (let i = 0; i < 10; i++) smoothLook(q, target, 0.01);
  assert.ok(Math.abs(p.yaw - q.yaw) < 1e-10);
  for (const yaw of [0, Math.PI / 2, -Math.PI, Math.PI * 7.25]) {
    const [x, z] = travel(yaw, 0, -1, 1),
      [r, s] = travel(yaw, 1, 0, 1);
    assert.ok(Math.abs(x + Math.sin(yaw) * 2.55) < 1e-10);
    assert.ok(Math.abs(z + Math.cos(yaw) * 2.55) < 1e-10);
    assert.ok(Math.abs(r + z) + Math.abs(s - x) < 1e-10);
    assert.ok(Math.abs(Math.hypot(...travel(yaw, 1, -1, 1)) - 2.55) < 1e-10);
  }
});
