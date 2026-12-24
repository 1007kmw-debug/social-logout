import { inventory } from "./items.js";
import { pack, commute, studying, occupied } from "./departure.js";
import { script, slips, interrupt } from "./disruption.js";
import { sandbox } from "./sandbox.js";
import { incidents, nonsense } from "./incidents.js";
import { react, outbox } from "./reactions.js";
export const noises = [
  ["유리문 개폐", "door", 71],
  ["에어컨 강풍", "fan", 66],
  ["옆자리 폭풍 타이핑", "keys", 64],
  ["오토바이 통과", "bike", 79],
];
export const endings = [
  "전설의 완식 퇴실 (양심 사망)",
  "눈치 박살 완식 (출입금지 예정)",
  "야반도주 성공",
  "즉시 강제 퇴실 (당일권 환불 불가)",
];
import { seats, students, distance, move, route } from "./world.js";
export const notes = [
  "조금만 조용히 부탁드립니다.",
  "여기 열람실입니다.",
  "매너 모드 부탁드려요.",
  "사장님께 말씀드릴게요.",
  ...slips,
];
export function game(sound = () => {}, random = Math.random) {
  let next = 2,
    step = 0,
    path = [],
    repath = 0,
    previous = -1,
    last = "",
    lastTime = -1,
    messageIndex = 0,
    stickyIndex = -1,
    nextSigh = 0;
  const messages = outbox(random),
    stickies = outbox(random);
  const g = {
    time: 0,
    closed: 0,
    departed: 0,
    food: 0,
    dry: 0,
    risk: 0,
    peak: 40,
    lucky: 0,
    chats: 0,
    ending: null,
    reason: "",
    title: "",
    noise: null,
    until: 0,
    db: 40,
    hit: -10,
    kick: 0,
    notice: "",
    noticeEnd: 0,
    chat: [],
    unread: 0,
    reading: false,
    best: null,
    achievements: new Set(),
    prank: null,
    sticky: null,
    nearStudent,
    chatEnd: 0,
    combo: 0,
    typing: 0,
    typos: 0,
    player: { ...seats[0], seat: 0, yaw: 0, pitch: -0.126 },
    manager: { x: -0.76, z: -7.46, chasing: false },
    crowd: students.map((p, i) => ({
      ...p,
      id: "B-0" + (i + 1),
      originalSeat: "B-0" + (i + 1),
      line: "",
      heat: 0,
      reaction: null,
      focus: random(),
      earbuds: random() < 0.55,
      phones: false,
    })),
    counts: { snack: 0, cough: 0, ice: 0, defend: 0 },
    action,
    tick,
    toggleSeat,
    nearestSeat,
  };
  const p = g.player,
    m = g.manager;
  g.events = incidents(g, random, sound, note, post, deliver);
  g.inventory = inventory(g, { alert: disturb, note, addRisk, sound });
  g.sandbox = sandbox(g, {
    random,
    sound,
    note,
    post,
    deliver,
    addRisk,
    alert: disturb,
  });
  function disturb(key, combo = 0) {
    const nearby = g.crowd
      .filter((a) => studying(g, a))
      .map((a) => ({ a, d: distance(p, a) }))
      .sort((a, b) => a.d - b.d);
    const story = script(key);
    const target = g.sandbox.target();
    const aimed = nearby.findIndex(({ a }) => a === target);
    if (aimed > 0) nearby.unshift(...nearby.splice(aimed, 1));
    react(g, nearby, combo, random, story.lines);
    if (aimed >= 0) interrupt(g, target, key);
    if (key === "cough")
      for (const { a, d } of nearby)
        if (d < 2.6 && a.reaction) a.maskUntil = a.reaction.reply + 5;
    if (key === "alarm")
      for (const { a } of nearby.slice(0, 3))
        if (a.reaction) a.checkPhone = a.reaction.reply;

    if (nearby.length && (nearby[0].a.heat >= 6 || g.risk >= 33)) {
      const i = messageIndex++ % 3;
      post(
        nearby[0].a.id,
        [
          story.message,
          "아까부터 " + story.name + " 때문에 집중이 안 돼요.",
          "총무님, " + story.name + " 관련해서 확인 부탁드려요.",
        ][i],
        2,
      );
    }
  }
  g.directPrank = (n) => {
    if (g.prank || n === g.gathering) return action("prank");
    prank(n);
  };
  function note(msg) {
    g.notice = msg;
    g.noticeEnd = g.time + 1.35;
  }
  function post(sender, text, rank = 1) {
    messages.send(g.time, { sender, text, rank });
  }
  function deliver(message) {
    const entry = { ...message, time: g.time };
    const { rank } = entry;
    g.chat.push(entry);
    if (!entry.mine) g.chats++;
    if (!entry.mine && rank >= 2) g.life.complaints++;
    if (!g.reading) g.unread++;
    if (!entry.mine && (!g.best || rank >= g.best.rank)) g.best = entry;
    if (g.chats >= 8) g.achievements.add("오픈채팅 박제왕");
    g.chatEnd = g.time + 3;
    sound("ping");
  }
  function nearStudent() {
    if (p.seat >= 0) return null;
    let nearest = null,
      d = 1.45;
    for (const a of g.crowd) {
      if (!studying(g, a)) continue;
      const r = distance(a, p);
      if (r < d) {
        nearest = a;
        d = r;
      }
    }
    return nearest;
  }
  function prank(victim = nearStudent()) {
    if (g.prank) {
      if (g.time < g.prank.start + 4)
        return note(
          "봉지 회수까지 " + Math.ceil(g.prank.start + 4 - g.time) + "초",
        );
      note(
        victim === g.prank.victim ? "봉지 회수 완료" : "새 봉지를 꺼냈습니다",
      );
      g.prank = null;
      sound("crinkle");
      return;
    }
    if (victim?.closeAt) return note("이미 짐을 싸고 있습니다.");
    if (!victim) return note("카공족 옆에서 F를 누르세요");
    g.prank = { victim, start: g.time, framed: false };
    g.typing = 0;
    sound("crinkle");
    g.prank.reply = g.time + 0.2 + random() * 0.4;
    note(victim.id + " · C-14로 돌아가 타이핑하세요");
    addRisk(6);
  }
  function nearestSeat() {
    return seats.findIndex(
      (s, i) => !occupied(g, i) && distance(s, p) < 1.2 && p.z > 1.55,
    );
  }
  function toggleSeat() {
    if (g.ending !== null) return;
    g.typing = 0;
    g.sandbox.stop();
    if (p.seat >= 0) {
      p.x += p.x > 0 ? -1.15 : 1.15;
      p.seat = -1;
      p.z = 2.05;
      p.pitch = -0.16;
      note("통로로 이동 · 드래그로 둘러보기");
    } else {
      const i = nearestSeat();
      if (i < 0) return note("C-13 ~ C-15 의자 쪽으로 다가가세요");
      Object.assign(p, seats[i], { seat: i, yaw: 0, pitch: -0.126 });
      note(p.id + " 착석");
    }
  }
  function finish(n, msg) {
    if (n === 3 && g.time <= 420) g.achievements.add("당일권 7분 사용");
    g.ending = n;
    g.reason =
      g.departed === 6 && n === 2
        ? "이용자 전원이 귀가했습니다. 이제 공부하세요."
        : n === 2 && g.closed >= 3
          ? "세 명의 공부를 끝내고 유유히 퇴실했습니다."
          : msg;
    g.title =
      g.departed === 6 && n === 2
        ? "정숙한 스터디카페"
        : n === 2 && g.closed >= 3
          ? "열람실 조기 종강"
          : n === 2
            ? "야반도주 성공"
            : n === 0 && g.risk < 40
              ? "무음 닌자 완식"
              : n === 3 && g.time < 12
                ? "스카 최단기 컷"
                : g.chats >= 10
                  ? "오픈채팅 전설"
                  : g.counts.ice > g.counts.snack
                    ? "인간 마라카스"
                    : g.counts.cough > g.counts.snack
                      ? "재채기 장인"
                      : g.counts.defend > g.counts.snack
                        ? "과제 위장왕"
                        : "과자 빌런";
    sound("stop");
    if (n === 3) sound("excuse_me");
  }
  function addRisk(cost, cause) {
    if (cost > 0) g.life.disturbances++;
    g.risk = Math.min(100, g.risk + cost);
    const index = Math.floor(g.risk / 20) - 1;
    if (index >= 0 && index < 4 && index > stickyIndex) {
      const from = g.crowd
        .filter((n) => studying(g, n))
        .reduce(
          (a, b) => (!a || distance(p, a) > distance(p, b) ? b : a),
          null,
        );
      stickyIndex = index;
      if (from)
        stickies.send(g.time, {
          index: cause ? notes.indexOf(script(cause).message) : index,
          from: from.id,
          seat: p.id,
        });
    }
    if (g.risk >= 100) finish(3, "눈치 100% · 민원이 접수됐습니다.");
    else if (g.risk >= 62) m.chasing = true;
  }
  function action(key) {
    g.sandbox.stop();
    if (g.ending !== null) return;
    if (["callout", "stern", "point", "slap"].includes(key)) {
      g.events.respond(key);
      return;
    }
    if (key === "prank") {
      if (g.events.respond(key)) {
        repath = 0;
        return;
      }
      if (g.events.aim() && g.gathering.bag)
        return note("이미 봉지를 쓰고 있습니다");
      return prank();
    }
    if (key === "snack" && g.prank) {
      if (g.time - g.prank.start < 4)
        return note("봉지가 " + g.prank.victim.id + "에 있어요");
      g.prank = null;
    }
    if (key === "run") {
      const r = random(),
        accident = r < 0.18 ? "cup" : r < 0.45 ? "chair" : "";
      if (accident) {
        g.peak = Math.max(g.peak, r < 0.18 ? 96 : 83);
        addRisk(r < 0.18 ? 30 : 16);
      }
      if (g.ending === null)
        finish(
          2,
          accident === "cup"
            ? "텀블러를 떨어뜨리고 뛰어나왔습니다."
            : accident
              ? "의자가 드르륵… 일단 나왔습니다."
              : "아무도 모르게 짐을 챙겼습니다.",
        );
      sound(accident || "step");
      return;
    }
    const t = g.time,
      forced = key === "forced";
    if (forced) key = "cough";
    const intervention = !forced && g.events.respond(key);
    g.counts[key]++;
    g.combo = key === last && t - lastTime < 1 ? g.combo + 1 : 1;
    last = key;
    lastTime = t;
    const combo = Math.min(6, g.combo - 1);
    if (key === "defend") {
      g.typing = t + 2.5;
      g.typos = Math.min(3, combo + Math.floor(g.risk / 30));
      if (p.seat >= 0 && g.typos === 3) g.achievements.add("타이핑 붕괴");
      sound("keys", 0, 0.36);
      note(
        p.seat < 0
          ? "공중 타이핑… 다들 봤다"
          : g.typos
            ? nonsense[g.typos - 1]
            : "search.py · 과제 중입니다",
      );
      if (p.seat === 0 && g.prank && !g.prank.framed) {
        const id = g.prank.victim.id;
        g.prank.framed = true;
        g.achievements.add("누명 씌우기 성공");
        post("고시생1", "아니 " + id + "님 왜 과자 봉지 쓰고 계세요", 5);
        post("익명", "범인 " + id + " 확정?", 4);
        note("누명 씌우기 성공 · " + id);
      }
      if (!combo && p.seat >= 0) return;
    }
    if (key === "snack") {
      g.typing = 0;
      const partner = g.crowd.find(
        (n) => n.role === "먹방 공범" && studying(g, n),
      );
      if (partner) {
        partner.perform = t + 2;
        g.sandbox.say(partner, "저도 한 입만요.", 2);
      }
    }
    const [label, clip, db, cost] = {
      snack: ["바스락", "crinkle", 66, 4],
      cough: [
        forced ? "강제 기침" : combo ? "에취!" : "헛기침",
        "cough",
        79,
        forced ? 14 : 6,
      ],
      ice:
        p.seat < 0
          ? ["얼음 달그락", "ice", 75, 5]
          : ["의자 삐걱", "chair", 71, 5],
      defend: ["아망함ㅋㅋㅋ", "", 48, 1],
    }[key];
    if (clip) sound(clip);
    g.lastAction = key;
    g.hit = t;
    g.kick = key === "snack" ? -1 : key === "cough" ? 1 : 0.45;
    g.db = (forced ? 95 : db) + combo * 3;
    g.peak = Math.max(g.db, g.peak);
    if (key === "cough") {
      g.dry = 0;
      if (distance(p, m) < 1.35) g.achievements.add("사장님 코앞 기침");
    }
    const nearby = g.crowd
      .filter((n) => studying(g, n))
      .map((a) => ({ a, d: distance(p, a) }))
      .sort((a, b) => a.d - b.d);
    const close =
      p.seat < 0 && Math.min(nearby[0]?.d ?? Infinity, distance(m, p)) < 1.35;
    const quiet = p.z < -7 || Math.abs(p.x) > 3.1 || p.z > 3.45;
    const factor = close ? 2 : quiet ? 0.5 : 1;
    const amount = intervention
      ? 3
      : Math.max(
          1,
          Math.round((cost + combo * 0.65) * factor * (g.noise ? 0.3 : 1)),
        );
    if (g.noise) g.lucky++;
    const cause = key === "ice" && p.seat >= 0 ? "chair" : key;
    disturb(cause, combo);
    note(
      (g.noise ? "꿀! " : "") +
        label +
        (combo ? " ×" + g.combo : "") +
        " · 눈치 +" +
        amount +
        "%" +
        (close ? " (2배)" : quiet ? " (구석)" : ""),
    );
    addRisk(amount, cause);
    if (g.ending !== null) return;
    if (key === "snack") {
      g.food += 5;
      g.dry += 19;
      if (g.food === 100)
        return finish(
          g.risk < 70 ? 0 : 1,
          "부스러기까지 완식하고 퇴실했습니다.",
        );
      if (g.dry >= 100) action("forced");
    }
  }
  function tick(dt) {
    if (g.ending !== null) return;
    g.time += dt;
    const t = g.time;
    if (g.prank && t - g.prank.start >= 25) {
      g.prank = null;
      note("새 감자칩 봉지를 꺼냈습니다");
    }
    if (g.prank && t >= g.prank.reply) {
      sound("sigh");
      nextSigh = t + 1.42;
      g.prank.reply = Infinity;
    }
    for (const a of g.crowd) {
      if (t >= a.putOn) a.phones = true;
      if (!a.closed && t >= a.closeAt) {
        pack(g, a, post);
        sound("pen");
        note(a.id + " · 노트북 닫음 " + g.closed + "/3");

        if (g.closed === 3) g.achievements.add("열람실 조기 종강");
      }
      commute(g, a, sound, note);
      const r = a.reaction;
      if (!r) continue;
      if (!r.answered && t >= r.reply) {
        r.answered = true;
        if (a !== g.prank?.victim && t >= nextSigh && t < r.release) {
          sound("sigh");
          nextSigh = t + 1.42;
        }
      }
      if (t >= r.release && a.heat >= 3 && !a.beat) a.phones = true;
      if (t >= r.end) a.reaction = null;
    }
    const message = messages.take(t);
    if (message) deliver(message);
    const sticky = stickies.take(t);
    if (sticky) g.life.complaints++;
    if (sticky) g.sticky = { ...sticky, until: t + 4 };
    if (t >= g.until) g.noise = null;
    if (t >= next) {
      previous =
        (previous + 1 + Math.floor(random() * (previous < 0 ? 4 : 3))) % 4;
      g.noise = noises[previous];
      g.length = 1.5 + random() * 1.5;
      g.until = t + g.length;
      next = g.until + 3 + random() * 2;
      g.peak = Math.max(g.peak, g.noise[2]);
      sound(g.noise[1], 0, g.length);
    }
    if (g.food) {
      g.dry += dt * 0.45;
      if (g.dry >= 100) action("forced");
    }
    if (g.ending !== null) return;
    g.events.tick(dt);
    g.sandbox.tick(dt);
    if (g.ending !== null || g.life.duel || (!m.diversion && t < m.rest))
      return;
    if (m.diversion && t >= m.diversion.until) {
      m.diversion = null;
      repath = 0;
    }
    const target = m.diversion || p;
    if (!m.chasing && !m.diversion) return;
    if (m.diversion && distance(target, m) < 0.72) {
      if (!m.diversion.checked) {
        m.diversion.checked = true;
        note("사장님 · 1인석은 한 분만요.");
        post("총무", "해당 좌석 확인했습니다.", 3);
      }
      return;
    }
    if (!m.diversion && m.rolling && !m.parked && distance(p, m) < 1.18) {
      m.parked = true;
      m.waitUntil = t + 2.4;
      note("사장님 · 잠깐 얘기 좀 하시죠.");
      sound("chair");
    }
    if (!m.diversion && t < m.waitUntil) return;
    if (!m.diversion)
      if (distance(p, m) < 0.78)
        return finish(3, "사장님이 직접 자리까지 찾아왔습니다.");
    if (t >= repath) {
      path = route(m, target);
      repath = t + 0.45;
    }
    if (t >= step) {
      sound(m.rolling ? "chair" : "step");
      step = t + (m.rolling ? 1.55 : 0.47);
    }
    let remaining = dt * (m.rolling ? 1.32 : 1.05);
    while (path.length && remaining > 0) {
      const n = path[0],
        d = distance(n, m);
      if (d < 0.001) {
        path.shift();
        continue;
      }
      const k = Math.min(d, remaining) / d;
      move(m, (n.x - m.x) * k, (n.z - m.z) * k);
      remaining -= k * d;
      if (k === 1) path.shift();
    }
  }
  return g;
}
