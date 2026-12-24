import { actions, badges } from "./sandbox.js";
const $ = (id) => document.getElementById(id);
const menu = $("menu"),
  options = $("options");
const album = new Set();
try {
  for (const a of JSON.parse(localStorage.getItem("on-study-badges") || "[]"))
    album.add(a);
} catch {}
export function remember(g) {
  let changed = false;
  for (const a of g.achievements)
    if (!album.has(a)) {
      album.add(a);
      changed = true;
    }
  if (changed)
    try {
      localStorage.setItem("on-study-badges", JSON.stringify([...album]));
    } catch {}
}
export function menus(state, reset, act, chat) {
  function show(title, labels, fn, wheel = false) {
    if (document.pointerLockElement) document.exitPointerLock();
    reset();
    $("menuTitle").textContent = title;
    options.replaceChildren();
    options.classList.toggle("wheel", wheel);
    labels.forEach((label, i) => {
      const el = document.createElement(fn ? "button" : "div");
      el.textContent = label;
      if (wheel) {
        const a = (i * Math.PI) / 4;
        el.style.left = 50 + (i % 2 ? 41 : 35) * Math.sin(a) + "%";
        el.style.top = 50 - (i % 2 ? 32 : 41) * Math.cos(a) + "%";
      }
      if (fn)
        el.onclick = () => {
          menu.close();
          fn(i);
        };
      options.append(el);
    });
    menu.showModal();
  }
  $("back").onclick = () => menu.close();
  $("collection").onclick = () => $("album").click();
  $("album").onclick = () =>
    show(
      "업적 도감  ·  " + album.size + " / " + badges.length,
      badges.map((b) => (album.has(b) ? "✓  " : "○  ") + b),
    );
  $("quick").onclick = () =>
    show(
      "오늘은 뭘 해볼까",
      actions.map((a) => a[0]),
      (i) => act(null, i),
      true,
    );
  $("prank").onclick = () => {
    const g = state(),
      n = g.sandbox.target();
    if (g.prank) return act(null, -1);
    if (!n) return;
    show(
      n === g.manager ? "사장님" : n.seat || n.id,
      g.sandbox.choices(n),
      (i) => act(n, i),
    );
  };
  for (const id of ["expose", "mom", "erase", "vote"])
    $(id).onclick = () => chat(id);
  menu.onkeydown = (e) => {
    if (["KeyQ", "KeyF", "KeyR"].includes(e.code)) {
      e.stopPropagation();
      menu.close();
    }
  };
}
export function menuHud(g) {
  const s = g.life,
    n = g.sandbox.target(),
    v = s.vote;
  $("vote").hidden = !v;
  if (v) {
    $("vote").disabled = !!(v.done || v.cast);
    $("vote").textContent =
      (v.done ? "마감" : v.cast ? "참여 완료" : "퇴실 찬성") +
      " " +
      v.yes +
      "표";
  }
  if (n && !g.prank && g.ending === null) {
    $("prank").hidden = false;
    $("prank").textContent =
      (n === g.manager ? "사장님" : n.seat || n.id) + " 행동 F";
  }
  const line = s.duel
    ? "눈을 피하지 마세요 · " + Math.max(0, s.duel - g.time).toFixed(1) + "초"
    : s.reading
      ? "1페이지 · 공부 " +
        Math.floor(s.study) +
        "초" +
        (s.study >= 30 ? " · 과제 제출 완료" : "")
      : g.time < s.until && s.effect === 3
        ? "🔊 스피커  “자, 이건 시험에 안 나옵니다.”"
        : "";
  $("caption").hidden = !line || g.ending !== null;
  if (line) $("caption").textContent = line;
  remember(g);
}
