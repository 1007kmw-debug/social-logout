export const items = [
  ["볼펜", "딸깍", "책상 톡", "pen", "tap"],
  ["감자칩", "먹기", "바스락", "snack", "rustle"],
  ["텀블러", "얼음 흔들기", "호로록", "ice", "straw"],
  ["휴대폰", "진동", "알람", "buzz", "alarm"],
  ["문제집", "넘기기", "탁 닫기", "page", "slam"],
];
const effects = {
  pen: ["pen", 54, 3],
  tap: ["pen", 64, 5],
  rustle: ["crinkle", 67, 5],
  buzz: ["chair", 55, 3],
  alarm: ["ping", 84, 10],
  page: ["crinkle", 51, 2],
  slam: ["stamp", 78, 8],
};
export function inventory(g, { alert, note, addRisk, sound }) {
  const hand = (g.hand = { index: 0, last: 0, used: -9, alt: false });
  function select(index) {
    if (g.ending !== null) return;
    hand.index = index;
    hand.used = -9;
    if (index >= 0) hand.last = index;
    note(
      index < 0
        ? "빈손 · E 다시 들기"
        : items[index][0] + " · " + items[index][1] + " / " + items[index][2],
    );
  }
  function use(alt = false) {
    if (g.ending !== null || g.player.seat >= 0) return;
    if (hand.index < 0) return g.action(alt ? "defend" : "cough");
    const item = items[hand.index],
      key = item[alt ? 4 : 3];
    if (hand.index === 1 && (g.prank || g.gathering?.bag))
      return note("봉지부터 회수하세요.");
    if (
      key === "tap" &&
      !g.crowd.some(
        (n) => Math.hypot(n.x - g.player.x, n.z - g.player.z) < 1.75,
      ) &&
      g.nearestSeat() < 0
    )
      return note("책상에 더 가까이 가세요.");
    hand.used = g.time;
    hand.alt = alt;
    g.life.until = 0;
    g.sandbox.stop();
    if (key === "snack" || key === "ice") return g.action(key);
    if (key === "straw") return g.sandbox.doAction(0);
    const [clip, db, cost] = effects[key];
    sound(clip);
    if (key === "alarm") {
      sound(clip, 0.24);
      sound(clip, 0.48);
    }
    if (key === "tap") sound(clip, 0.12);
    g.hit = g.time;
    g.lastAction = key;
    g.db = db;
    g.peak = Math.max(db, g.peak);
    g.kick = 0.26;
    const n = g.sandbox.target();
    alert(key);
    note((n?.role ? n.id + " · " : "") + item[alt ? 2 : 1]);
    addRisk(g.noise ? Math.ceil(cost * 0.3) : cost, key);
  }
  return { select, use };
}
