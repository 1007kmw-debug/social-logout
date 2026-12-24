import { seats, distance, route } from "./world.js";

export const nonsense = [
  "아망함ㅋㅋㅋ",
  "사장님 오지마세요",
  "근데 감자칩 진짜 맛있네",
];
export const whispers = ["야 이거 봐봐ㅋㅋ", "속닥속닥", "진짜로??"];
const reasons = {
  "열람실 조기 종강": "본인 외 세 분의 공부 계획까지 마무리해 주셨습니다.",
  "기싸움 합격": "사장님이 먼저 시선을 피했습니다. 물은 안 드셨습니다.",
  공동정범: "전 좌석에 감자칩이 배급되어 최초 개봉자를 찾지 못했습니다.",
  "여론조작 실패": "익명 제보 감사합니다. 좌석 번호도 잘 보입니다.",
  본말전도: "공부하는 척하다가 실제로 과제를 제출하셨습니다.",
  "전 좌석 이용 완료": "좌석 이동 기록만 보면 시설 점검 담당자입니다.",
  "당일권 7분 사용": "이용권 유효 기간이 이용 의지보다 길었습니다.",
  "공부하러 왔는데요": "이용 목적대로 이용하신 점을 이례적으로 기록합니다.",
  "퇴실 후 재입실": "퇴실 처리가 끝나기도 전에 다시 결제하셨습니다.",
  "스카 자경단": "본인도 과자를 드시면서 1인석 질서를 바로잡으셨습니다.",
  "누명 씌우기 성공": "봉지 소유자와 착용자가 달라 확인에 애를 먹었습니다.",
  "배신자 목격": "감자칩 한 개의 소유권 이전을 현장에서 목격하셨습니다.",
  "타이핑 붕괴": "제출하신 과제에서 감자칩 시식 후기가 발견됐습니다.",
  "사장님 코앞 기침": "사장님 면전에서 마이크 테스트를 진행하셨습니다.",
  "오픈채팅 박제왕": "전체방에서 본인 얘기만 여덟 번 이상 나왔습니다.",
};
export function incidentReason(g) {
  return (
    [...g.achievements]
      .reverse()
      .map((k) => reasons[k])
      .find(Boolean) ||
    (g.earplugs
      ? "옆자리에서 귀마개를 배급하는 상황까지 이르렀습니다."
      : g.manager.parked
        ? "사장님이 의자째 출장 상담을 오셨습니다."
        : g.counts.snack
          ? "열람실에서 감자칩 봉지의 음향을 점검하셨습니다."
          : "좌석 이용 내역에 별다른 특이 사항은 없습니다.")
  );
}

export function canAim(p, target) {
  const dx = target.x - p.x,
    dz = target.z - p.z;
  return (
    -Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz > 0.76 * Math.hypot(dx, dz) &&
    Math.abs(p.pitch + 0.18) < 0.64
  );
}

export function incidents(g, random, sound, note, post, deliver) {
  const p = g.player,
    m = g.manager;
  let next = 6 + random() * 10,
    nextVisit = 0,
    appearances = 0,
    lastSeat;
  const visits = random() < 0.5 ? ["chip", "plugs"] : ["plugs", "chip"];
  const thresholds = [12 + random() * 8, 31 + random() * 12];
  m.rolling = random() < 0.55;
  function nearby() {
    const a = g.gathering;
    return a && a.phase === "talk" && distance(p, a) <= 2.5;
  }
  function aim() {
    return nearby() && p.seat < 0 && canAim(p, g.gathering);
  }
  function pressure(value) {
    const a = g.gathering;
    if (a?.phase !== "talk") return;
    a.pressure = Math.min(100, a.pressure + value);
    if (a.pressure >= 100) {
      a.phase = "leave";
      a.exit = Math.max(g.time, a.replyUntil);
      g.life.dispersals++;
      g.achievements.add("스카 자경단");
      note("스카 자경단 · 1인석 인원 정상화");
    }
  }
  function respond(key) {
    const a = g.gathering;
    if (!a || a.phase !== "talk") return false;
    const points = { stern: 42, point: 33, slap: 25 };
    if (Object.hasOwn(points, key)) {
      if (!nearby() || a[key] !== undefined || g.time < a.replyUntil)
        return false;
      a[key] = g.time;
      a.replyUntil = g.time + (key === "slap" ? 1 : 2.25);
      a.silentUntil = a.replyUntil;
      if (key === "slap") {
        deliver({
          sender: "공시생",
          text: "방금 포스트잇 붙이는 소리가 제일 컸어요.",
          rank: 4,
        });
      }
      pressure(points[key]);
      return true;
    }
    if (key === "callout" && g.time >= a.nextPost) {
      post(
        "익명",
        a.reports++ % 2
          ? "속닥속닥 다 들려요"
          : "1인석에 " +
              (a.size === 2 ? "세" : "네") +
              " 분 모이셨는데 여기 카페 아니거든요^^",
        4,
      );
      a.nextPost = g.time + 3;
      pressure(38);
      return true;
    }
    if (key === "prank" && aim() && !a.bag && !g.prank) {
      a.bag = true;
      a.thrownAt = g.time;
      g.typing = 0;
      sound("crinkle");
      m.diversion = { x: a.x, z: a.z, until: g.time + 12 };
      note("사장님 시선 이동 · " + a.seat);
      pressure(55);
      return true;
    }
    if (nearby() && (key === "cough" || key === "ice")) {
      a.silentUntil = Math.max(a.silentUntil, g.time + 1);
      pressure(key === "ice" ? 23 : 27);
      return true;
    }
    return false;
  }
  function groupTick(dt) {
    let a = g.gathering,
      t = g.time;
    if (!a && appearances < 2 && t >= next) {
      const options = g.crowd.filter(
        (n) =>
          !(n.away > t) &&
          !n.desk &&
          !n.closed &&
          !n.gone &&
          n.id !== lastSeat &&
          n !== g.prank?.victim &&
          n !== g.visit?.npc,
      );
      if (!options.length) return;
      const host = options[Math.floor(random() * options.length)];
      appearances++;
      lastSeat = host.id;
      a = g.gathering = {
        seat: host.id,
        x: Math.sign(host.x) * 0.37,
        z: host.z,
        size: random() < 0.55 ? 2 : 3,
        phase: "arrive",
        start: t,
        travel: (host.z + 7.65) / 1.7,
        pressure: 0,
        nextPost: 0,
        reports: 0,
        silentUntil: 0,
        replyUntil: 0,
      };
      sound("door", 0, 1.5);
    }
    if (!a) return;
    if (a.phase === "arrive" && t >= a.start + a.travel + 0.65) {
      a.phase = "talk";
      a.talk = t;
      a.nextSound = t;
    }
    if (a.phase === "talk") {
      if (t >= a.nextSound && t >= a.silentUntil) {
        sound(random() < 0.5 ? "pen" : "straw");
        a.nextSound = t + 1.1 + random() * 1.3;
      }
      a.staring =
        aim() &&
        Math.sign(a.x) * (p.x - a.x) < 0 &&
        t >= a.silentUntil &&
        !g.reading;
      if (a.staring) pressure(dt * 15);
      if (t - a.talk > 40 && a.phase === "talk") {
        a.phase = "leave";
        a.exit = Math.max(t, a.replyUntil);
      }
    }
    if (a.phase === "leave" && t - a.exit > a.travel + 2.3) {
      g.gathering = null;
      next = t + 70 + random() * 20;
    }
  }
  function visitTick(dt) {
    const t = g.time;
    if (
      !g.visit &&
      visits.length &&
      g.risk >= thresholds[0] &&
      t >= nextVisit
    ) {
      const slot = visits.findIndex(
        (kind) => kind !== "chip" || g.counts.snack > 0,
      );
      if (slot < 0) return;
      const kind = visits[slot];
      const candidates = g.crowd
        .slice(0, 4)
        .filter(
          (n) =>
            !(n.away > t) &&
            !n.desk &&
            !n.closed &&
            !n.beat &&
            n.id !== g.gathering?.seat &&
            n !== g.prank?.victim,
        );
      const npc =
        candidates[Math.floor(random() * Math.min(candidates.length, 2))];
      if (!npc || (kind === "chip" && g.prank)) return;
      const seat = seats.find((s) => s.id === p.id);
      const side = kind === "chip" ? -1 : 1;
      const home = { x: Math.sign(npc.x) * 0.4, z: npc.z };
      const dest = { x: seat.x + side * 0.65, z: 1.74 };
      const path = route(home, dest);
      path.push(dest);
      visits.splice(slot, 1);
      thresholds.shift();
      g.visit = {
        npc,
        kind,
        seat,
        side,
        home,
        ...home,
        path,
        back: [...path].reverse().slice(1).concat(home),
        yaw: 0,
        phase: "go",
      };
    }
    const v = g.visit;
    if (!v) return;
    if (v.phase === "act") {
      const age = t - v.arrival;
      if (age >= 0.55 && !v.taken) {
        v.taken = true;
        if (v.kind === "chip") {
          sound("crinkle");
          post("토익990", "어 지금 저분도 드셨는데요", 5);
          note("감자칩 수량 불일치 · 한 개 부족");
        } else {
          g.earplugs = v.seat;
          g.earplugTime = t;
          note("무언의 3M 투하 · " + v.seat.id);
        }
      }
      if (
        v.kind === "chip" &&
        v.taken &&
        age < 2.4 &&
        !g.reading &&
        distance(p, v) < 4 &&
        canAim(p, v)
      )
        g.achievements.add("배신자 목격");
      if (age >= 2.5) {
        v.phase = "return";
        v.path = v.back;
      }
      return;
    }
    let budget = dt * 1.14;
    while (v.path.length && budget > 0) {
      const n = v.path[0],
        d = distance(n, v);
      if (d < 0.001) {
        v.path.shift();
        continue;
      }
      v.yaw = Math.atan2(n.x - v.x, n.z - v.z);
      const k = Math.min(1, budget / d);
      v.x += (n.x - v.x) * k;
      v.z += (n.z - v.z) * k;
      budget -= d * k;
      if (k === 1) v.path.shift();
    }
    if (!v.path.length) {
      if (v.phase === "go") {
        v.phase = "act";
        v.arrival = t;
        v.yaw = -v.side * 2.65;
      } else {
        g.visit = null;
        nextVisit = t + 1 + random() * 2;
      }
    }
  }
  return {
    nearby,
    pressure,
    aim,
    respond,
    tick(dt) {
      groupTick(dt);
      visitTick(dt);
    },
  };
}
