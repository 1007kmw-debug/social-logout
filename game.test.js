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
  assert.ok(g.crowd[0].reaction && !g.crowd[4].reaction);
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
  assert.ok(!close.crowd[1].phones);
  close.tick(6);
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
    assert.ok(g.manager.chasing && g.chats === 0);
    for (let i = 0; i < 400; i++) {
      g.tick(0.05);
      assert.ok(clear(g.manager.x, g.manager.z));
    }
    assert.equal(g.ending, 3);
    assert.match(g.reason, /사장님/);
    assert.ok(g.chats >= 3);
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

test("F는 가까운 학생만 지정하고 C-14 타이핑으로 한 번만 누명 성립", () => {
  const g = game();
  g.action("prank");
  assert.equal(g.prank, null);
  g.toggleSeat();
  Object.assign(g.player, { x: -0.22, z: -4.16 });
  g.action("prank");
  assert.equal(g.prank.victim.id, "B-03");
  g.action("prank");
  assert.ok(g.prank);
  g.action("defend");
  assert.equal(g.chats, 0);
  Object.assign(g.player, { x: 2.6, z: 2 });
  g.toggleSeat();
  g.action("defend");
  assert.equal(g.achievements.size, 0);
  g.toggleSeat();
  Object.assign(g.player, { x: 0, z: 2 });
  g.toggleSeat();
  g.tick(2);
  g.action("defend");
  assert.equal(g.chats, 0);
  for (let i = 0; i < 140; i++) g.tick(0.05);
  assert.equal(g.chats, 2);
  assert.equal(g.unread, 2);
  assert.match(g.best.text, /B-03/);
  assert.ok(g.achievements.has("누명 씌우기 성공"));
  g.action("defend");
  assert.equal(g.chat.filter((m) => m.text.includes("B-03")).length, 2);
  g.tick(4);
  assert.ok(g.chatEnd <= g.time);
  g.action("prank");
  assert.equal(g.prank, null);
});
test("쪽지, 전체 대화 기록과 업적을 유지하고 새 판에서 초기화", () => {
  const g = game();
  g.toggleSeat();
  Object.assign(g.player, { x: 0, z: -7.45 });
  g.action("cough");
  assert.ok(g.achievements.has("사장님 코앞 기침"));
  g.reading = true;
  Object.assign(g.player, { x: 0, z: -2.35 });
  g.tick(2);
  for (let i = 0; i < 14; i++) g.action("defend");
  assert.equal(g.sticky, null);
  for (let i = 0; i < 500; i++) g.tick(0.05);
  assert.equal(g.unread, 0);
  assert.ok(g.sticky);
  assert.ok(g.chat.length >= 8);
  assert.equal(g.chats, g.chat.length);
  assert.ok(g.achievements.has("오픈채팅 박제왕"));
  const fresh = game();
  assert.equal(fresh.chat.length, 0);
  assert.equal(fresh.achievements.size, 0);
});
test("봉지 자동 복구 및 음향 이벤트", () => {
  const sounds = [];
  const g = game((key) => sounds.push(key));
  g.toggleSeat();
  Object.assign(g.player, { x: 0, z: -2.35 });
  g.action("prank");
  g.tick(1);
  g.tick(24);
  assert.equal(g.prank, null);
  g.action("ice");
  g.action("cough");
  for (const effect of ["crinkle", "sigh", "ice", "cough"])
    assert.ok(sounds.includes(effect));
});

import { glance, outbox } from "./reactions.js";
test("조용한 한입에서 연타로 번져도 먼저 반응한 학생의 동작은 이어진다", () => {
  const g = game(
    () => {},
    () => 0.8,
  );
  g.action("snack");
  const initial = g.crowd.filter((a) => a.reaction);
  assert.ok(initial.length >= 1 && initial.length <= 2);
  const first = initial[0].reaction;
  for (let i = 0; i < 5; i++) g.action("snack");
  const listeners = g.crowd.filter((a) => a.reaction);
  assert.ok(listeners.length > initial.length);
  assert.equal(initial[0].reaction, first);
  const starts = listeners.map((a) => a.reaction.start);
  assert.equal(new Set(starts).size, starts.length);
  for (const a of listeners) {
    const r = a.reaction;
    assert.ok(r.start >= 0.25 && r.start <= 1.6);
    assert.ok(r.turn - r.start >= 0.2 && r.turn - r.start <= 0.4);
    assert.ok(r.release - r.arrive >= 1.5 && r.release - r.arrive <= 3);
    assert.ok(r.reply - r.arrive >= 0.2 && r.reply - r.arrive <= 0.6);
  }
});
test("멈칫, 회전, 한숨과 말풍선, 시선 복귀 순서", () => {
  const sounds = [];
  const g = game(
    (key) => sounds.push(key),
    () => 0,
  );
  g.action("snack");
  const a = g.crowd[0],
    r = a.reaction;
  assert.equal(glance(a, 0).typing, 1);
  assert.equal(glance(a, r.turn).typing, 0);
  assert.equal(glance(a, r.turn).yaw, 0);
  assert.ok(
    Math.abs(glance(a, (r.turn + r.arrive) / 2).yaw - r.angle / 2) < 1e-9,
  );
  g.tick(r.arrive);
  assert.ok(!sounds.includes("sigh") && !glance(a, g.time).speak);
  g.player.x = 3;
  g.player.z = -7;
  g.tick(0.21);
  assert.equal(glance(a, g.time).yaw, r.angle);
  assert.ok(glance(a, g.time).speak && sounds.includes("sigh"));
  assert.equal(glance(a, r.release).speak, false);
  assert.ok(
    Math.abs(glance(a, (r.release + r.end) / 2).yaw - r.angle / 2) < 1e-9,
  );
  g.tick(5);
  assert.equal(a.reaction, null);
  assert.equal(glance(a, g.time).yaw, 0);
});
test("첫 알림은 1.5~4초, 밀린 알림은 1.2~2.5초 간격으로 전달", () => {
  for (const random of [() => 0, () => 0.5, () => 0.9999]) {
    const box = outbox(random);
    for (let i = 0; i < 4; i++) box.send(0, i);
    const times = [];
    for (let i = 0; i < 1300; i++) {
      const event = box.take(i / 100);
      if (event === undefined) continue;
      assert.equal(event, times.length);
      times.push(i / 100);
    }
    assert.equal(times.length, 4);
    assert.ok(times[0] >= 1.5 && times[0] <= 4);
    for (let i = 1; i < 4; i++)
      assert.ok(
        times[i] - times[i - 1] >= 1.199 && times[i] - times[i - 1] <= 2.501,
      );
  }
});

import { incidentReason } from "./incidents.js";
function advanceSeconds(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 20); i++) g.tick(0.05);
}
function gathering() {
  const g = game(
    () => {},
    () => 0.25,
  );
  advanceSeconds(g, 14);
  assert.equal(g.gathering.phase, "talk");
  return g;
}
test("집결 무리의 뒤에서만 시선 압박이 오르고 해산하면 업적을 남긴다", () => {
  const g = gathering(),
    a = g.gathering;
  g.toggleSeat();
  Object.assign(g.player, {
    x: -a.x,
    z: a.z,
    yaw: (Math.sign(a.x) * Math.PI) / 2,
  });
  advanceSeconds(g, 1);
  assert.equal(a.pressure, 0);
  g.player.yaw *= -1;
  advanceSeconds(g, 7);
  assert.equal(a.phase, "leave");
  assert.ok(g.achievements.has("스카 자경단"));
  assert.match(incidentReason(g), /1인석/);
  advanceSeconds(g, 7);
  assert.equal(g.gathering, null);
});
test("익명 저격, 얼음, 헛기침과 봉지로 사장님 시선을 분산한다", () => {
  const g = gathering(),
    a = g.gathering;
  g.action("callout");
  g.action("callout");
  assert.equal(a.pressure, 38);
  g.toggleSeat();
  Object.assign(g.player, {
    x: -a.x,
    z: a.z,
    yaw: (-Math.sign(a.x) * Math.PI) / 2,
  });
  g.action("ice");
  g.action("cough");
  assert.equal(g.risk, 6);
  g.action("prank");
  assert.equal(g.manager.diversion.z, a.z);
  assert.equal(a.phase, "leave");
  advanceSeconds(g, 9);
  assert.ok(g.chat.some((m) => m.sender === "익명"));
  assert.ok(g.manager.diversion.checked);
});
test("옆자리 방문, 한 개만 먹고 복귀와 귀마개 투하", () => {
  const g = game(
    () => {},
    () => 0.25,
  );
  g.action("snack");
  g.risk = 46;
  g.player.yaw = 1.4;
  advanceSeconds(g, 32);
  assert.ok(g.earplugs);
  assert.equal(g.visit, null);
  assert.ok(g.achievements.has("배신자 목격"));
  assert.ok(g.chat.some((m) => m.text.includes("저분도")));
  const unseen = game(
    () => {},
    () => 0.25,
  );
  unseen.risk = 20;
  advanceSeconds(unseen, 15);
  assert.ok(!unseen.achievements.has("배신자 목격"));
});
test("연타로 코드가 무너지고 의자 순찰은 코앞에서 정차", () => {
  const g = game(
    () => {},
    () => 0.25,
  );
  g.action("defend");
  assert.equal(g.typos, 0);
  for (let i = 0; i < 3; i++) g.action("defend");
  assert.ok(g.achievements.has("타이핑 붕괴"));
  g.risk = 65;
  g.action("cough");
  for (let i = 0; i < 300 && !g.manager.parked; i++) g.tick(0.05);
  assert.ok(g.manager.rolling && g.manager.parked);
  const x = g.manager.x,
    z = g.manager.z;
  advanceSeconds(g, 1);
  assert.equal(g.manager.x, x);
  assert.equal(g.manager.z, z);
  assert.equal(g.ending, null);
  g.action("cough");
  assert.ok(g.achievements.has("사장님 코앞 기침"));
});

test("퇴장 완료 후 70~90초 뒤 다른 좌석에 한 번만 재집결한다", () => {
  const g = gathering(),
    first = g.gathering;
  advanceSeconds(g, 50);
  assert.equal(g.gathering, null);
  assert.ok(!g.achievements.has("스카 자경단"));
  advanceSeconds(g, 65);
  assert.equal(g.gathering, null);
  advanceSeconds(g, 20);
  assert.notEqual(g.gathering.seat, first.seat);
  advanceSeconds(g, 155);
  assert.equal(g.gathering, null);
});
test("근거리에서만 정색, CCTV 지목, 포스트잇으로 해산시키고 즉시 채팅을 받는다", () => {
  const g = gathering(),
    a = g.gathering;
  g.toggleSeat();
  Object.assign(g.player, { x: a.x, z: a.z + 2.51 });
  for (const key of ["stern", "point", "slap"]) g.action(key);
  assert.equal(a.pressure, 0);
  g.player.z = a.z + 2.5;
  g.action("stern");
  assert.equal(a.pressure, 42);
  assert.ok(a.silentUntil > g.time);
  advanceSeconds(g, 2.3);
  g.action("stern");
  assert.equal(a.pressure, 42);
  g.action("point");
  assert.equal(a.pressure, 75);
  advanceSeconds(g, 2.3);
  g.action("slap");
  assert.match(g.chat.at(-1).text, /포스트잇/);
  assert.equal(a.phase, "leave");
  assert.ok(g.achievements.has("스카 자경단"));
});

test("행동 메뉴 8종과 실제 공부 시간, 착석 해제", () => {
  const g = game();
  assert.equal(new Set(g.crowd.map((n) => n.role)).size, 6);
  g.dry = 50;
  for (let i = 0; i < 8; i++) g.sandbox.doAction(i);
  assert.equal(g.life.height, 1);
  assert.equal(g.dry, 20);
  assert.equal(g.peak, 93);
  assert.equal(g.life.bags, 1);
  const student = game();
  student.sandbox.doAction(7);
  advanceSeconds(student, 31);
  assert.ok(student.achievements.has("본말전도"));
  student.toggleSeat();
  const study = student.life.study;
  advanceSeconds(student, 1);
  assert.equal(student.life.study, study);
});
test("눈싸움은 시선을 유지할 때만 승리한다", () => {
  const g = game();
  g.toggleSeat();
  Object.assign(g.player, { x: 0, z: 0, yaw: 0 });
  Object.assign(g.manager, { x: 0, z: -2 });
  assert.equal(g.sandbox.target(), g.manager);
  g.sandbox.interact(g.manager, 0);
  g.player.yaw = 1.5;
  g.tick(0.1);
  assert.equal(g.life.losses, 1);
  g.player.yaw = 0;
  g.sandbox.interact(g.manager, 0);
  advanceSeconds(g, 5.2);
  assert.equal(g.life.wins, 1);
  assert.ok(g.achievements.has("기싸움 합격"));
});
test("전 좌석에 한 개씩 배급, 중복 배급은 무효", () => {
  const g = game();
  g.toggleSeat();
  for (const n of g.crowd) {
    Object.assign(g.player, {
      x: 0,
      z: n.z,
      yaw: (-Math.sign(n.x) * Math.PI) / 2,
    });
    assert.equal(g.sandbox.target(), n);
    g.sandbox.interact(n, 0);
    g.sandbox.interact(n, 0);
  }
  assert.equal(g.life.shared.size, 6);
  assert.ok(g.achievements.has("공동정범"));
});
test("전체방은 익명 좌석 노출, 본인 글만 삭제, 투표 중복 방지", () => {
  const g = game();
  g.risk = 44;
  g.sandbox.chat("expose");
  assert.match(g.chat[0].sender, /C-14/);
  g.sandbox.chat("erase");
  assert.ok(g.chat[0].deleted);
  g.tick(0.1);
  g.sandbox.chat("vote");
  g.sandbox.chat("vote");
  assert.equal(g.life.vote.yes, 1);
  advanceSeconds(g, 15);
  assert.ok(g.life.vote.done);
  assert.ok(g.chat.some((m) => m.text.includes("님이잖아요")));
});
test("무리에 합류한 뒤 기출문제로 해산", () => {
  const g = gathering(),
    a = g.gathering;
  g.toggleSeat();
  Object.assign(g.player, { x: a.x, z: a.z + 1, yaw: 0 });
  g.sandbox.interact(a, 0);
  assert.match(a.retort, /누구세요/);
  advanceSeconds(g, 2.1);
  g.sandbox.interact(a, 2);
  assert.equal(g.life.dispersals, 1);
});

test("입구 양쪽 관리실과 키오스크를 시선으로 선택한다", () => {
  const g = game();
  g.toggleSeat();
  Object.assign(g.player, { x: -1.35, z: -7.3, yaw: 0 });
  const office = g.sandbox.target();
  assert.equal(office.id, "관리실");
  g.sandbox.interact(office, 0);
  assert.ok(g.life.caught > 0);
  g.player.x = 1.35;
  const kiosk = g.sandbox.target();
  assert.equal(kiosk.id, "키오스크");
  assert.equal(g.sandbox.interact(kiosk, 0), "reset");
  assert.ok(g.achievements.has("퇴실 후 재입실"));
});

test("기침과 의자 소리만 낸 판에서 감자칩 민원이나 배신자가 생기지 않는다", () => {
  const g = game(
    () => {},
    () => 0.25,
  );
  for (const key of [
    "cough",
    "ice",
    "cough",
    "ice",
    "cough",
    "ice",
    "cough",
    "ice",
  ]) {
    g.action(key);
    for (const n of g.crowd) assert.doesNotMatch(n.line, /감자칩|과자|봉지/);
  }
  advanceSeconds(g, 32);
  assert.doesNotMatch(JSON.stringify(g.chat), /감자칩|과자|봉지|드셨는데요/);
  assert.ok(!g.achievements.has("배신자 목격"));
  assert.ok(g.earplugs);
});
test("가까운 학생 세 명에게 볼펜 장난, 반응과 노트북 닫기 후 퇴실", () => {
  const g = game(
    () => {},
    () => 0.65,
  );
  g.toggleSeat();
  for (const n of [g.crowd[0], g.crowd[1], g.crowd[5]]) {
    Object.assign(g.player, {
      x: 0,
      z: n.z,
      yaw: (-Math.sign(n.x) * Math.PI) / 2,
    });
    for (let i = 1; i <= 3; i++) {
      g.sandbox.interact(n, 2);
      assert.equal(n.beat, i);
      advanceSeconds(g, 2.8);
      if (i === 2) assert.ok(n.phones);
    }
    assert.ok(n.closed);
  }
  assert.equal(g.closed, 3);
  g.action("run");
  assert.equal(g.title, "열람실 조기 종강");
});

test("이동한 학생은 이전 장난을 기억하고 다시 방해받으면 출입문으로 나간다", () => {
  const g = game(
    () => {},
    () => 0.65,
  );
  g.toggleSeat();
  const n = g.crowd[0];
  Object.assign(g.player, { x: 0, z: n.z, yaw: Math.PI / 2 });
  for (let i = 0; i < 3; i++) {
    g.inventory.use();
    advanceSeconds(g, 2.85);
  }
  assert.equal(g.closed, 1);
  advanceSeconds(g, 1.5);
  assert.ok(n.trip);
  const reserved = n.destination;
  advanceSeconds(g, 9);
  assert.equal(n.desk, reserved);
  assert.equal(n.memory.length, 3);
  Object.assign(g.player, { x: n.x, z: n.z + 0.6, yaw: 0 });
  assert.equal(g.nearestSeat(), -1);
  g.inventory.select(3);
  g.inventory.use(true);
  assert.match(n.line, /따라오세요/);
  advanceSeconds(g, 3);
  g.inventory.use();
  advanceSeconds(g, 15);
  assert.equal(n.gone, true);
  assert.equal(g.departed, 1);
  assert.equal(g.closed, 1);
  assert.equal(g.nearestSeat(), reserved);
  assert.equal(n.memory.length, 5);
});
test("물건 기본·보조 동작이 각기 다른 원인을 남긴다", () => {
  for (const [i, pair] of [
    ["pen", "tap"],
    ["snack", "rustle"],
    ["ice", "straw"],
    ["buzz", "alarm"],
    ["page", "slam"],
  ].entries()) {
    for (const [alt, key] of pair.entries()) {
      const g = game();
      g.toggleSeat();
      Object.assign(g.player, { x: 0, z: -2.35, yaw: Math.PI / 2 });
      g.inventory.select(i);
      g.inventory.use(!!alt);
      assert.equal(g.crowd[0].cause, key);
    }
  }
});
