// All deadlines use the game's clock so pauses and restarts need no timer cleanup.
const smooth = (x) => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

export function glance(npc, now) {
  const r = npc.reaction;
  if (!r || now < r.start || now >= r.end)
    return { yaw: 0, torso: 0, lift: 0, typing: 1, speak: false };
  const turn = smooth((now - r.turn) / (r.arrive - r.turn));
  const back = smooth((now - r.release) / (r.end - r.release));
  const lift = turn * (1 - back);
  const shoulders =
    smooth((now - r.turn - 0.13) / (r.arrive - r.turn - 0.13)) *
    (1 - smooth((now - r.release) / (r.end - r.release - 0.12)));
  const torso =
    Math.sign(r.angle) * Math.max(0, Math.abs(r.angle) - 1.05) * shoulders;
  return {
    yaw: r.angle * lift,
    torso,
    lift,
    typing:
      1 - smooth((now - r.start) / 0.12) + smooth((now - r.end + 0.22) / 0.22),
    speak: now >= r.reply && now < r.release,
  };
}

export function react(g, nearby, combo, random, lines) {
  const level = g.db + combo * 3 - (g.noise ? 14 : 0);
  const count = Math.min(6, 1 + Math.max(0, Math.floor((level - 58) / 6)));
  const used = g.crowd.flatMap((a) => (a.reaction ? [a.reaction.start] : []));
  for (const [i, { a, d }] of nearby.slice(0, count).entries()) {
    if (g.prank?.victim === a) continue;
    if (
      i > 0 &&
      (d > 4.6 + Math.max(0, level - 66) * 0.21 ||
        random() <
          (0.08 +
            a.focus * 0.22 +
            (a.earbuds ? 0.12 : 0) +
            (a.phones ? 0.18 : 0)) /
            (1 + combo * 0.35))
    )
      continue;
    a.heat += (((1 + combo * 0.14) * 4) / (1 + d)) * (g.noise ? 0.55 : 1);
    // Another sound may draw additional listeners but never restarts an ongoing glance.
    if (a.reaction) continue;
    const lag =
      0.25 +
      Math.min(d, 10) * 0.054 +
      a.focus * 0.23 +
      (a.earbuds ? 0.12 : 0) +
      random() * 0.28 +
      i * 0.032;
    let start = g.time + lag;
    while (used.some((t) => Math.abs(t - start) < 0.075)) start += 0.085;
    if (start > g.time + 1.6) {
      start = g.time + 1.6;
      while (used.some((t) => Math.abs(t - start) < 0.075)) start -= 0.085;
    }
    used.push(start);
    const turn = start + 0.2 + random() * 0.2;
    const arrive = turn + 0.44 + random() * 0.4;
    const release = arrive + 1.5 + random() * 1.5;
    // Remember where the sound originated. Tracking the live player can flip at ±π.
    const offset =
      Math.atan2(g.player.x - a.x, g.player.z - a.z) -
      (a.desk ? Math.PI : (Math.sign(a.x) * Math.PI) / 2);
    const delta = Math.atan2(Math.sin(offset), Math.cos(offset));
    const angle =
      Math.sign(delta) *
      Math.min(Math.abs(delta), 0.9 + Math.max(0, level - 60) * 0.044, 1.95);
    a.reaction = {
      start,
      turn,
      arrive,
      release,
      angle,
      reply: arrive + 0.2 + random() * 0.4,
      end: release + 0.62 + random() * 0.45,
      answered: false,
    };
    a.line = a.phones ? lines[3] : lines[Math.floor(random() * 3)];
  }
}

// Each channel preserves order. The first message needs time to compose;
// further messages in a burst are spaced from the last actual delivery.
export function outbox(random) {
  const queue = [];
  let next = 0;
  return {
    send(time, entry) {
      const first = time + 1.5 + random() * 2.5;
      const due = queue.length ? time + 1.5 : Math.max(first, next);
      queue.push({ due, entry });
    },
    take(time) {
      if (!queue.length || time < next || time < queue[0].due) return;
      next = time + 1.2 + random() * 1.3;
      return queue.shift().entry;
    },
  };
}
