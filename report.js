import { incidentReason } from "./incidents.js";
import { endings } from "./game.js";
const el = (id) => document.getElementById(id);
const paper = el("paper"),
  stamp = el("stamp");
export function report(g) {
  let c = paper.getContext("2d");
  c.fillStyle = "#fffdf5";
  c.fillRect(0, 0, 960, 1410);
  function text(str, x, y, size, color = "#252925", align = "left") {
    c.font = "bold " + size + "px sans-serif";
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(str, x, y, 826);
  }
  function line(y, h = 2) {
    c.fillStyle = h === 2 ? "#dad7c9" : "#33382f";
    c.fillRect(64, y, 832, h);
  }
  text("온 스터디카페    /    이용 관리팀", 64, 80, 27);
  text("좌석번호   " + g.player.id, 896, 80, 27, "#595d55", "right");
  line(110, 5);
  text("스터디카페 퇴실/경위 통지서", 480, 201, 55, "#222822", "center");
  line(245, 4);
  text(endings[g.ending], 64, 323, 43, "#923b2c");
  text(g.reason, 64, 368, 28);
  text(incidentReason(g), 64, 411, 26, "#78533b");
  let t = Math.floor(g.time);
  const life = g.life;
  const study = Math.floor(life.study);
  text("오늘의 목표   " + life.goal, 64, 467, 30, "#315844");
  [
    ["실제 공부 시간", Math.floor(study / 60) + "분 " + (study % 60) + "초"],
    [
      "공부 30초 달성률",
      Math.min(100, Math.floor((life.study * 100) / 30)) + "%",
    ],
    ["중딩 무리 해산", life.dispersals + "회"],
    ["민원 접수 · 채팅 및 쪽지", life.complaints + "건"],
    ["사장님과 눈싸움", life.wins + "승 " + life.losses + "패"],
    ["최대 소음", g.peak + " dB"],
    ["과자 완식률", g.food + "%"],
    ["꿀타이밍 성공", g.lucky + "회"],
    ["공부 중단 / 실제 퇴실", g.closed + "명 / " + g.departed + "명"],
    ["플레이 시간", Math.floor(t / 60) + "분 " + (t % 60) + "초"],
  ].forEach(([k, v], i) => {
    let y = 488 + i * 49;
    line(y);
    text(k, 72, y + 42, 31);
    text(v, 885, y + 42, 33, "#252925", "right");
  });
  line(980, 4);
  text("베스트 오픈채팅 저격 1줄", 64, 1020, 27, "#923b2c");
  text(
    g.best
      ? g.best.sender + "  ·  " + g.best.text
      : "아직 아무도 눈치채지 못했습니다.",
    64,
    1061,
    31,
  );
  line(1080, 2);
  text("달성 업적", 64, 1120, 27, "#923b2c");
  const awards = [...g.achievements];
  if (!awards.length) awards.push("획득한 업적 없음");
  awards.forEach((a, i) =>
    text(a, 64 + (i % 2) * 291, 1158 + 29 * Math.floor(i / 2), 25),
  );

  text("칭호   " + g.title, 64, 1370, 32);

  let s = stamp.getContext("2d");
  s.resetTransform();
  s.clearRect(0, 0, 220, 220);
  s.translate(110, 110);
  s.rotate(-0.19);
  s.strokeStyle = s.fillStyle = "#bc2c21ed";
  s.lineWidth = 8;
  s.strokeRect(-85, -85, 170, 170);
  s.lineWidth = 2;
  s.strokeRect(-76, -76, 152, 152);
  s.font = "900 62px sans-serif";
  s.textAlign = "center";
  s.fillText("퇴실", 0, -7);
  s.fillText("처리", 0, 57);
  el("result").hidden = false;
  el("link").hidden = true;
  el("copy").textContent = "링크 복사";
}
el("save").onclick = () => {
  let img = document.createElement("canvas");
  img.width = 960;
  img.height = 1410;
  let c = img.getContext("2d");
  c.drawImage(paper, 0, 0);
  c.drawImage(stamp, 692, 1172);
  let a = document.createElement("a");
  a.download = "사회생활-로그아웃-퇴실통지서.png";
  a.href = img.toDataURL();
  a.click();
};
el("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    el("copy").textContent = "복사 완료";
  } catch {
    let input = el("link");
    input.hidden = false;
    input.value = location.href;
    input.select();
    if (document.execCommand("copy")) {
      input.hidden = true;
      el("copy").textContent = "복사 완료";
    }
  }
};
