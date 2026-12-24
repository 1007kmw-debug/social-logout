import { distance, route, seats } from "./world.js";

export function occupied(g, index) {
  return g.crowd.some(
    (n) => !n.gone && (n.desk === index || n.destination === index),
  );
}
export function studying(g, n) {
  return (
    !n.gone && !n.trip && !n.closed && !(n.away > g.time) && n !== g.visit?.npc
  );
}

export function pack(g, n, post) {
  n.closed = true;
  n.reaction = null;
  n.putOn = undefined;
  n.phones = false;
  n.speaking = g.time + 1.45;
  n.speech = n.desk ? "집에 갈게요." : "제가 접을게요.";
  n.destination = n.desk
    ? -1
    : seats.findIndex(
        (seat, i) =>
          i > 0 &&
          !occupied(g, i) &&
          i !== g.player.seat &&
          distance(seat, g.player) > 1,
      );
  if (!n.desk) g.closed++;
  post(
    n.id,
    n.destination < 0
      ? "오늘 공부는 여기까지 할게요."
      : seats[n.destination].id + "로 옮길게요. 여기까지는 안 오시겠죠?",
    3,
  );
}
export function commute(g, n, sound, note) {
  if (!n.closed || n.gone) return;
  const age = g.time - n.closeAt;
  if (age < 1.65) return;
  if (!n.trip) {
    const start = n.desk
      ? { x: n.x, z: 2.25 }
      : { x: Math.sign(n.x) * 0.4, z: n.z };
    const end =
      n.destination < 0
        ? { x: 0, z: -7.8 }
        : { x: seats[n.destination].x, z: 2.25 };
    n.trip = { ...start, yaw: 0, path: route(start, end) };
    sound("chair");
  }
  const v = n.trip;
  let step = Math.max(0, age - 1.65 - (v.elapsed || 0)) * 1.55;
  v.elapsed = age - 1.65;
  while (v.path.length && step > 0) {
    const point = v.path[0],
      d = distance(v, point);
    if (d < 0.001) {
      v.path.shift();
      continue;
    }
    v.yaw = Math.atan2(point.x - v.x, point.z - v.z);
    const scale = Math.min(step / d, 1);
    v.x += (point.x - v.x) * scale;
    v.z += (point.z - v.z) * scale;
    step -= scale * d;
    if (scale === 1) v.path.shift();
  }
  if (v.path.length) return;
  n.trip = null;
  if (n.destination < 0) {
    n.gone = true;
    g.departed++;
    sound("door", 0, 1.5);
    note(n.id + " 이용 종료 · 퇴실 " + g.departed + "/6");
    if (g.departed === 6) {
      g.achievements.add("정숙한 스터디카페");
      g.sandbox.say(g.manager, "이제 조용하죠? 공부하세요.", 8);
    }
    return;
  }
  const desk = n.destination;
  Object.assign(n, seats[desk], {
    desk,
    closed: false,
    closeAt: undefined,
    beat: 0,
    heat: 0,
    nextBeat: g.time + 0.6,
  });
  g.sandbox.say(n, "이제 좀 조용하겠지…");
}
