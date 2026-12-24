// Store the cause when a sound happens, before delayed replies are queued.
const scripts = {
  tap: [
    "책상",
    "…제 책상인데요.",
    "박자가 바뀌었네요.",
    "책상 두드리는 분 멈춰 주세요.",
  ],
  rustle: [
    "봉지",
    "…바스락?",
    "안 드실 거면 좀…",
    "계속 봉지만 만지시는 분이요.",
  ],
  buzz: ["진동", "제 폰인가…", "좀 받으세요.", "진동도 다 들립니다."],
  alarm: [
    "알람",
    "지금 몇 시죠?",
    "저는 깼어요.",
    "알람 주인만 못 듣고 계세요.",
  ],
  page: [
    "책장",
    "…벌써 다 읽었어요?",
    "또 1페이지네요.",
    "책 넘기는 바람이 여기까지 와요.",
  ],
  slam: ["책", "…깜짝이야.", "또 끝나셨어요?", "책은 살살 닫아 주세요."],
  pen: ["볼펜", "…딸깍?", "그거 잘 나와요.", "볼펜 확인은 한 번이면 됩니다."],
  snack: [
    "감자칩",
    "…과자예요?",
    "한 입씩 다 들려요.",
    "감자칩은 휴게실에서 드세요.",
  ],
  cough: [
    "기침",
    "…괜찮으세요?",
    "물 좀 드릴까요?",
    "기침하시는 분 물 좀 드세요.",
  ],
  ice: ["얼음", "얼음 좀…", "아직 안 녹았어요?", "텀블러로 칵테일 만드세요?"],
  chair: [
    "의자",
    "의자 소리…",
    "높이 아직도 안 맞아요?",
    "의자 높이 결정되면 알려주세요.",
  ],
  defend: [
    "타자",
    "…키보드요.",
    "엔터 좀 살살…",
    "키보드랑 싸우시는 분 계세요?",
  ],
  straw: [
    "빨대",
    "다 드신 것 같은데…",
    "이제 공기잖아요.",
    "빨대로 바닥까지 드시네요.",
  ],
  plastic: ["비닐", "비닐 소리요…", "몇 장이에요?", "비닐 정리 언제 끝나요?"],
  speaker: [
    "강의",
    "이어폰 빠졌어요.",
    "저도 수강해야 돼요?",
    "강의 틀어 놓으신 분 이어폰 좀요.",
  ],
  stretch: [
    "파티션",
    "…벽이 흔들려요.",
    "제 책상도 움직여요.",
    "파티션에 기대지 말아주세요.",
  ],
  egg: ["계란 냄새", "…계란?", "냄새가 여기까지…", "계란 드시는 분 환기 좀요."],
  plug: [
    "충전기",
    "어? 배터리가…",
    "제 선인데요.",
    "충전기 뽑으신 분 다시 꽂아주세요.",
  ],
};
export const extraCauses = [
  "straw",
  "plastic",
  "chair",
  "speaker",
  "stretch",
  "egg",
  "plug",
];
export const slips = Object.values(scripts).map((row) => row[3]);
export function script(key) {
  const [name, first, again, message] = scripts[key];
  return {
    name,
    lines: [
      first,
      again,
      "…저기요",
      key === "egg" ? "노캔으로 냄새는 안 되네요." : again,
    ],
    message,
  };
}
export function interrupt(g, n, key) {
  const t = g.time;
  if (
    !n ||
    !g.crowd.includes(n) ||
    n === g.prank?.victim ||
    n.closed ||
    n.closeAt ||
    t < n.nextBeat
  )
    return;
  const { name, lines } = script(key);
  const stage = (n.beat || 0) + 1;
  if (!n.reaction) return;
  n.memory ??= [];
  n.memory.push({ key, time: t, seat: n.id, x: g.player.x, z: g.player.z });
  n.beat = stage;
  n.nextBeat = t + 1.65;
  n.speaking = 0;
  const r = n.reaction;
  if (!r) return;
  if (t >= r.turn && t < r.release) {
    r.arrive = Math.min(r.arrive, t + 0.32);
    r.reply = t + 0.42;
    r.release = t + 2.1;
    r.end = r.release + 0.8;
    r.answered = false;
  }
  if (t >= r.release) {
    r.start = t;
    r.turn = t + 0.2;
    r.arrive = t + 0.7;
    r.reply = t + 0.9;
    r.release = t + 2.45;
    r.end = t + 3.1;
    r.answered = false;
  }
  n.nextBeat = Math.max(n.nextBeat, r.reply + 0.25);
  n.line =
    stage === 1
      ? lines[0]
      : stage === 2
        ? n.cause === key
          ? lines[1]
          : "이번엔 " + name + "까지…"
        : "제가 접을게요.";
  n.cause = key;
  if (n.desk && stage === 1) n.line = "아니 왜 따라오세요?";
  if (n.desk && stage === 2) {
    n.line = "그냥 집에 갈게요.";
    n.closeAt = r.reply + 0.6;
  }
  if (stage === 2 && !n.desk) n.putOn = r.reply;
  if (stage === 3) n.closeAt = r.reply + 0.45;
}
