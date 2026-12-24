import { studying } from "./departure.js";
import { extraCauses } from "./disruption.js";
import { distance } from "./world.js";
import { canAim } from "./incidents.js";

export const actions = [
  ["빨대 호로록", "straw", 73, 6, "얼음밖에 없습니다. 계속 빨고 있습니다."],
  ["비닐 정리", "crinkle", 74, 6, "정리할 봉지가 한 장 더 나왔습니다."],
  ["의자 높이", "chair", 64, 3, "의자 높이 조절 중"],
  ["블루투스", "ping", 93, 14, "연결 실패 · 스피커로 재생 중"],
  ["스트레칭", "chair", 69, 4, "파티션과 하이파이브했습니다."],
  ["계란 까기", "pen", 55, 9, "냄새는 노이즈 캔슬링이 안 됩니다."],
  ["콘센트 찾기", "cup", 78, 8, "옆자리 충전기가 빠졌습니다."],
  ["공부하는 척", "keys", 46, 0, "1페이지 정독 중 · 움직이면 중단"],
];
export const badges = [
  "열람실 조기 종강",
  "정숙한 스터디카페",
  "스카 자경단",
  "누명 씌우기 성공",
  "배신자 목격",
  "타이핑 붕괴",
  "사장님 코앞 기침",
  "오픈채팅 박제왕",
  "기싸움 합격",
  "공동정범",
  "여론조작 실패",
  "본말전도",
  "전 좌석 이용 완료",
  "당일권 7분 사용",
  "공부하러 왔는데요",
  "퇴실 후 재입실",
];
export const stations = [
  { id: "관리실", x: -1.28, z: -7.94 },
  { id: "키오스크", x: 1.28, z: -7.94 },
];
const roles = [
  "다리 떨기",
  "형광펜",
  "한숨",
  "자리 맡기",
  "합격 수기",
  "키보드",
  "먹방 공범",
];
const lines = [
  "저 안 떨고 있는데요.",
  "중요한 부분만 칠했어요.",
  "하……",
  "자리 맡아 주세요.",
  "공부법 영상만 4시간째",
  "키보드 좀 조용히요.",
  "저도 간식 시간입니다.",
];
export function sandbox(
  g,
  { random, sound, note, post, deliver, addRisk, alert },
) {
  const p = g.player,
    m = g.manager,
    pool = [...roles];
  const s = (g.life = {
    goal: "과자 1봉지 완식",
    study: 0,
    wins: 0,
    losses: 0,
    dispersals: 0,
    seats: new Set([0]),
    shared: new Set(),
    height: 0,
    bags: 0,
    lowUntil: 0,
    until: 0,
    complaints: 0,
    disturbances: 0,
  });
  let next = 16,
    turn = 0;
  for (const n of g.crowd)
    n.role = pool.splice(Math.floor(random() * pool.length), 1)[0];
  const award = (name) => g.achievements.add(name);
  function say(n, line, seconds = 3) {
    n.speech = line;
    n.speaking = g.time + seconds;
  }
  function relax(value) {
    g.risk = Math.max(0, g.risk - value);
  }
  function stop() {
    s.reading = false;
  }
  function doAction(i) {
    if (g.ending !== null) return;
    if ((i === 2 || i === 7) && p.seat < 0)
      return note("착석 후 이용해 주세요.");
    stop();
    const [, clip, db, cost, msg] = actions[i];
    s.effect = i;
    s.start = g.time;
    s.until = g.time + [5, 2, 1, 4, 2, 6, 2, 5][i];
    g.lastAction = "extra";
    g.db = db;
    g.hit = g.time;
    g.kick = 0.35;
    g.peak = Math.max(db, g.peak);
    sound(clip);
    note(msg);
    if (i === 0) {
      g.dry = Math.max(0, g.dry - 30);
      for (let j = 1; j < 5; j++) sound(clip, j);
    }
    if (i === 1) {
      s.bags++;
      sound(clip, 0.35);
      note("비닐 정리 완료 · 남은 봉지 " + (s.bags + 1) + "장");
    }
    if (i === 2) {
      s.height = (s.height + 1) % 4;
      note("의자 높이 · " + ["정상", "낮음", "매우 낮음", "책상 밑"][s.height]);
    }
    if (i === 3) post("토익990", "강사님 목소리가 복도까지 들려요.", 4);
    if (i === 5) {
      post("익명", "혹시 여기 찜질방인가요?", 3);
      for (const n of g.crowd) n.maskUntil = g.time + 5 + distance(p, n);
    }
    if (i === 6) {
      s.lowUntil = g.time + 2;
      post("충전 2%", "제 노트북이 퇴실했어요.", 4);
    }
    if (i === 7) {
      s.reading = true;
      g.typing = 0;
      return;
    }
    alert(extraCauses[i]);
    addRisk(Math.ceil(cost * (g.noise && i !== 5 ? 0.3 : 1)), extraCauses[i]);
  }
  function target() {
    if (p.seat >= 0) return null;
    const a = g.gathering;
    const list = [...stations, m, ...g.crowd.filter((n) => studying(g, n))];
    if (a?.phase === "talk") list.push(a);
    const score = (n) =>
      distance(p, n) +
      3 * (1 - Math.cos(p.yaw - Math.atan2(p.x - n.x, p.z - n.z)));
    return list
      .filter(
        (n) =>
          distance(p, n) <= (n === a ? 2.5 : n === m ? 3 : 1.85) &&
          canAim(p, n),
      )
      .sort((a, b) => score(a) - score(b))[0];
  }
  function choices(n) {
    if (n === stations[0]) return ["몰래 관찰하기"];
    if (n === stations[1]) return ["재입실하기"];
    if (n === m) return ["눈싸움 시작", "과자 권하기"];
    if (n === g.gathering)
      return [
        "합류하기",
        "같이 웃기",
        "기출문제 보여주기",
        ...(n.bag ? [] : ["봉지 씌우기"]),
      ];
    return [
      "과자 나눠주기",
      "봉지 씌우기",
      ...(n.closed ? [] : ["옆에서 볼펜 딸깍"]),
    ];
  }
  function interact(n, i) {
    if (!n || target() !== n) return note("대상이 이동했습니다.");
    const label = choices(n)[i];
    if (label === "옆에서 볼펜 딸깍") {
      sound("pen");
      g.hit = g.time;
      g.db = 54;
      g.peak = Math.max(54, g.peak);
      g.kick = 0.24;
      g.lastAction = "pen";
      alert("pen");
      note(n.id + " 옆에서 딸깍");
      addRisk(g.noise ? 1 : 4, "pen");
      return;
    }
    if (label === "봉지 씌우기") return g.directPrank(n);
    if (n === stations[0]) {
      if (distance(n, m) > 2) return note("관리실 · 순찰 중입니다.");
      say(m, "저는 여기서 일하잖아요.");
      s.caught = g.time + 3;

      note("같은 감자칩을 서랍에 넣고 있습니다.");
      return;
    }
    if (n === stations[1]) {
      award("퇴실 후 재입실");
      return "reset";
    }
    if (n === m) {
      if (i === 0 && !s.duel && !m.diversion && !(m.rest > g.time)) {
        s.duel = g.time + 5;
        say(m, "……", 5);
      } else if (i === 1 && !s.offered) {
        s.offered = true;
        say(m, "한 개만요.");
        relax(9);
      } else note("지금은 바쁘시답니다.");
      return;
    }
    if (n === g.gathering) {
      if (g.time < n.replyUntil) return note("잠시 대답을 기다려 주세요.");
      n.retort = [
        "근데 누구세요?",
        "웃긴 부분 아직 안 나왔는데요.",
        "야 일단 나가자.",
      ][i];
      n.retortEnd = g.time + 2;
      n.silentUntil = n.retortEnd;
      n.replyUntil = n.retortEnd;
      if (i === 0) post("총무", "1인석에 한 분 더 들어가셨네요.", 3);
      g.events.pressure([18, 25, 100][i]);
      return;
    }
    if (s.shared.has(n.originalSeat)) return note("이미 한 개 받으셨습니다.");
    s.shared.add(n.originalSeat);
    say(n, "저는 안 먹… 감사합니다.");
    sound("crinkle");
    relax(4);
    if (s.shared.size === 6) award("공동정범");
  }
  function chat(key) {
    const sender = "익명(" + p.id + ")";
    stop();
    if (key === "erase") {
      const entry = g.chat.findLast((e) => e.mine && !e.deleted);
      if (!entry) return;
      entry.text = "삭제된 메시지입니다.";
      entry.deleted = true;
      return;
    }
    if (key === "vote") {
      if (!s.vote || s.vote.done || s.vote.cast) return;
      s.vote.cast = true;
      s.vote.yes++;
      return;
    }
    deliver({
      sender,
      text:
        key === "mom"
          ? "엄마 나 진짜 공부 중이야."
          : "여기 과자 드시는 분 누구세요?",
      rank: 0,
      mine: true,
    });
    if (key === "mom") post("익명", "어머님도 이 방에 계세요?", 3);
    else {
      award("여론조작 실패");
      post("토익990", "님이잖아요. 좌석 번호 떠요.", 5);
      post("총무", p.id + " 이용자분 잠시 나와주세요.", 4);
      addRisk(5);
    }
  }
  function tick(dt) {
    const t = g.time;
    if (p.seat >= 0) {
      s.seats.add(p.seat);
      if (s.seats.size === 3) award("전 좌석 이용 완료");
    } else {
      s.height = 0;
      stop();
    }
    if (s.reading && !g.reading) {
      s.study += dt;
      if (s.study >= 30 && !g.achievements.has("본말전도")) {
        award("본말전도");
        note("과제 제출 완료 · 진짜 해버렸다.");
      }
    }
    if (
      t >= 180 &&
      g.counts.snack + g.counts.ice + g.counts.cough === 0 &&
      !s.disturbances &&
      g.risk === 0
    )
      award("공부하러 왔는데요");
    if (s.duel) {
      if (g.reading || !canAim(p, m) || distance(p, m) > 3 || m.diversion) {
        s.losses++;
        s.duel = 0;
        say(m, "피하셨죠?");
        addRisk(7);
      } else if (t >= s.duel) {
        s.wins++;
        s.duel = 0;
        award("기싸움 합격");
        m.rest = t + 8;
        relax(12);
        say(m, "물 좀 마시려고요.");
      }
    }
    if (g.ending !== null) return;
    if (g.risk >= 45 && !s.vote) {
      s.vote = { start: t, yes: 0 };
      post("총무", "C-14 퇴실에 동의하십니까? 본인도 참여 가능합니다.", 4);
    }
    const vote = s.vote;
    if (vote && !vote.done) {
      const votes = Math.min(6, Math.floor((t - vote.start) / 2));
      if (votes > (vote.count || 0)) {
        vote.count = votes;
        if (random() < 0.5) vote.yes++;
      }
      if (t - vote.start >= 14) {
        vote.done = true;
        post(
          "총무",
          "퇴실 찬성 " +
            vote.yes +
            "표 · " +
            (vote.yes >= 4 ? "자리 확인 갑니다." : "계속 이용하세요."),
          3,
        );
        if (vote.yes >= 4) addRisk(6);
        else relax(3);
      }
    }
    if (g.ending !== null || t < next) return;
    next = t + 9 + random() * 6;
    const n = g.crowd[turn++ % 6];
    if (
      n === g.visit?.npc ||
      n.id === g.gathering?.seat ||
      n === g.prank?.victim
    )
      return;
    const k = roles.indexOf(n.role);
    if (!studying(g, n) || n.reaction || n.beat) return;
    say(n, lines[k]);
    n.perform = t + 4;
    if (k === 0) {
      sound("ice");
      s.tremor = t + 2;
    }
    if (k === 2) sound("sigh");
    if (k === 3) n.away = t + 15;
    if (k === 4) post(n.id, "공부법 영상 추천 좀요.");
    if (k === 5) {
      sound("keys");
      post(n.id, lines[k]);
      post("토익990", "본인 키보드부터요.");
      relax(6);
    }
    if (k === 6) {
      sound("crinkle");
      relax(3);
    }
  }
  return { doAction, target, choices, interact, chat, tick, stop, say };
}
