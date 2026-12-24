export const noises = [
  ["유리문 개폐", "door", 71],
  ["에어컨 강풍", "fan", 66],
  ["옆자리 폭풍 타이핑", "keys", 64],
  ["오토바이 통과", "bike", 79],
];
const messages = [
  "C-14번 과자 드시는 분 나가서 드세요;;",
  "기침 하실 거면 집에 가세요ㅠㅠ",
  "C-14님 봉지 접는 소리도 다 들려요",
  "사장님 여기 음식물 반입 되나요?",
  "C-14 자리 근처만 영화관인가요?",
];
export const endings = [
  "전설의 완식 퇴실 (양심 사망)",
  "눈치 박살 완식 (출입금지 예정)",
  "야반도주 성공",
  "즉시 강제 퇴실 (당일권 환불 불가)",
];
export function game(sound = () => {}, random = Math.random) {
  const range = (min, max) => min + random() * (max - min);
  let next = 2,
    watchAt = Infinity,
    chatAt = Infinity,
    patrolAt = Infinity,
    step = 0,
    previous = -1;
  const g = {
    time: 0,
    food: 0,
    dry: 0,
    risk: 0,
    peak: 40,
    lucky: 0,
    chats: 0,
    act: 1,
    ending: null,
    reason: "",
    noise: null,
    until: 0,
    lock: 0,
    watch: 0,
    student: 0,
    hidden: false,
    approach: 0,
    near: 0,
    react: 0,
    hit: -10,
    kick: 0,
    notice: "",
    noticeEnd: 0,
    chat: "",
    chatEnd: 0,
    tick,
    action,
  };
  function note(msg) {
    g.notice = msg;
    g.noticeEnd = g.time + 1.45;
  }
  function finish(n, msg) {
    g.ending = n;
    g.reason = msg;
    sound("stop");
    if (n === 3) sound("excuse_me");
  }
  function alertBy(amount) {
    g.risk = Math.min(100, Math.max(0, g.risk + amount));
    if (g.risk >= 100) finish(3, "눈치 100% · 민원이 접수됐습니다.");
  }
  function disturb(type) {
    const forced = type === "forced",
      eat = type === "snack",
      last = eat && g.food === 95;
    let cost = forced ? 36 : last ? 29 : eat ? 17 : 21;
    g.peak = Math.max(g.peak, forced ? 97 : last ? 86 : eat ? 69 : 81);
    g.hit = g.time;
    g.kick = eat ? -1 : 1;
    g.lock = g.time + 3.05;
    sound(eat ? "crinkle" : "cough");
    if (!eat) g.dry = 0;
    if (g.noise) {
      cost = forced ? 12 : last ? 4 : 2;
      if (!forced) g.lucky++;
      note(
        (forced ? "강제 기침이 묻혔다" : "꿀! 소리에 묻혔다") +
          "  ·  눈치 +" +
          cost +
          "%",
      );
    } else {
      g.react = g.time + 1.65;
      sound("sigh", 0.26);
      note((forced ? "강제 기침!" : "들켰다…") + "  ·  눈치 +" + cost + "%");
    }
    alertBy(cost);
    if (g.ending !== null || !eat) return;
    g.food += 5;
    if (g.food === 100)
      return finish(g.risk < 70 ? 0 : 1, "부스러기까지 완식하고 퇴실했습니다.");
    g.dry = Math.min(100, g.dry + 19);
    if (g.food === 30) {
      g.act = 2;
      watchAt = g.time + range(3, 6);
      chatAt = g.time + 1;
    }
    if (g.food === 70) {
      g.act = 3;
      g.watch = 0;
      patrolAt = g.time + 2;
    }
    if (g.dry >= 100) disturb("forced");
  }
  function action(key) {
    if (g.ending !== null) return;
    if (key === "run") {
      let roll = random(),
        accident = roll < 0.18 ? "cup" : roll < 0.45 ? "chair" : "";
      if (accident) {
        g.peak = Math.max(g.peak, accident === "cup" ? 96 : 83);
        alertBy(accident === "cup" ? 30 : 16);
        if (g.ending !== null) return;
      }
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
    if (key === "defend") {
      if (g.watch) {
        g.watch = 0;
        alertBy(-5);
        sound("keys", 0, 0.65);
        note("타이핑 성공 · 눈치 −5%");
      } else if (g.near && !g.hidden) {
        g.hidden = true;
        note("봉지 숨김 · 지나갈 때까지 대기");
      }
      return;
    }
    if (g.hidden || g.time < g.lock) return;
    if (g.near) return finish(3, "사장님이 바로 앞에서 봉지를 발견했습니다.");
    disturb(key);
  }
  function tick(dt) {
    if (g.ending !== null) return;
    g.time += dt;
    const t = g.time;
    if (g.noise && t >= g.until) g.noise = null;
    if (t >= next) {
      previous =
        (previous + 1 + Math.floor(random() * (previous < 0 ? 4 : 3))) % 4;
      g.noise = noises[previous];
      let length = range(1.5, 3);
      g.length = length;
      g.until = t + length;
      next = g.until + range(3.1, 4.7);
      g.peak = Math.max(g.peak, g.noise[2]);
      sound(g.noise[1], 0, length);
    }
    if (g.food) {
      g.dry = Math.min(100, g.dry + dt * (0.32 + g.food * 0.003));
      if (g.dry >= 100) disturb("forced");
      if (g.ending !== null) return;
    }
    if (g.act === 2) {
      if (t >= chatAt) {
        g.chat = messages[g.chats++ % messages.length];
        g.chatEnd = t + 3.6;
        chatAt = t + range(10, 14);
        sound("ping");
      }
      if (t >= watchAt) {
        g.student = Math.floor(random() * 2);
        g.watch = t + 2.65;
        watchAt = t + range(9, 14);
        sound("ping");
      }
      if (g.watch && t >= g.watch) {
        g.watch = 0;
        g.react = t + 1.3;
        note("시선을 피하지 못했다 · 눈치 +15%");
        sound("sigh");
        alertBy(15);
      }
    }
    if (g.act === 3 && t >= patrolAt) {
      let elapsed = t - patrolAt;
      g.retreat = elapsed >= 8 && elapsed < 11;
      g.approach = Math.max(0, Math.min(1, elapsed / 5, (11 - elapsed) / 3));
      if (elapsed < 11 && t >= step) {
        sound("step");
        step = t + 0.55;
      }
      if (elapsed >= 5 && elapsed < 8) {
        g.near = patrolAt + 8;
        if (elapsed >= 7 && !g.hidden)
          return finish(3, "순찰 중인 사장님에게 과자를 들켰습니다.");
      } else if (elapsed >= 8) {
        g.near = 0;
        if (g.hidden) {
          g.hidden = false;
          note("순찰 통과!");
        } else if (elapsed - dt < 7)
          return finish(3, "순찰 중 봉지를 들켰습니다.");
        if (elapsed >= 11) patrolAt = t + range(3, 6);
      }
    }
  }
  return g;
}
